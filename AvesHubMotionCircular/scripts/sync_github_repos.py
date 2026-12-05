#!/usr/bin/env python3
"""
sync_github_repos.py — Deterministic Auto-Sync & 3-Tier Repo Classifier for GitHub_Aves_Cheong.

Produces `data/repos-live.json` consumed by `shelf/`, Cosmos, and Circle Book.
Zero external pip dependencies (Python 3.9+ stdlib only).

Graft Invariants Enforced:
- Logs script absolute path + SHA-256 checksum to stderr.
- Prints 5-part cardinality accounting (Total N = Matched M + Unmatched U;
  N = Errors E + Silently Empty S + Parsed P) to stderr.
- Skips noisy no-op file writes when payload content (excluding `syncedAt`)
  is unchanged unless `--force` is passed.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

VALID_ARCHETYPES = {"app", "game", "media", "tool", "book"}

PILLAR_KEYWORDS: Dict[str, Tuple[str, ...]] = {
    "hero-kai": (
        "kai", "pythonia", "capybara", "san_jie", "sanjie", "colab",
        "advance-py", "pygame", "pygamestudio", "mission", "guardian",
    ),
    "aveslution": (
        "aveslution", "hyperframe", "swift_cut", "swift-cut", "motion_studio",
        "motion-studio", "voice", "animator", "video", "cinema", "reel", "inkbeat",
    ),
    "ai-os": (
        "steward", "continuity", "research-intelligence", "graft", "trail-code",
        "agent", "skill", "knowledge-graph", "llm", "mcp",
    ),
    "community": (
        "kindness", "tzu-chi", "tzuchi", "spin_wheel", "spin-wheel",
        "classroom", "workshop", "tgl", "mossline", "environment",
    ),
}

ARCHETYPE_KEYWORDS: Dict[str, Tuple[str, ...]] = {
    "game": ("game", "arcade", "rpg", "capybara", "loop", "traffic-light", "ice-cream", "quest", "play"),
    "media": ("video", "voice", "audio", "anim", "hyperframe", "motion", "cut", "film", "reel", "studio"),
    "book": ("comic", "manga", "story", "book", "colab", "notebook", "guide", "assets"),
    "tool": ("steward", "engine", "cli", "os", "script", "parser", "sync", "research", "mcp", "skill"),
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()


def humanize_repo_name(name: str) -> str:
    cleaned = re.sub(r"[-_]+", " ", name).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned


def make_short_title(title: str, max_len: int = 20) -> str:
    if len(title) <= max_len:
        return title
    return title[: max_len - 1].rstrip() + "…"


def slug_to_label(slug: str) -> str:
    parts = [p for p in re.split(r"[-_]+", slug.strip()) if p]
    return " ".join(p.upper() if len(p) <= 2 else p.capitalize() for p in parts) or "Custom"


def normalize_url(url: Optional[str]) -> Optional[str]:
    if not url or not isinstance(url, str):
        return None
    u = url.strip()
    if re.match(r"^https?://", u, re.I):
        return u
    return None


def has_keyword_boundary(haystack: str, kw: str) -> bool:
    return re.search(rf"(?<![a-z0-9]){re.escape(kw)}(?![a-z0-9])", haystack) is not None


def det_color_from_palette(key: str, palette: List[str]) -> str:
    digest = hashlib.sha256(key.encode("utf-8")).digest()
    idx = int.from_bytes(digest[:4], "big") % len(palette)
    return palette[idx]


def http_get_json(url: str, token: Optional[str] = None, timeout: int = 20) -> Tuple[Any, Dict[str, str]]:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "avescheong-shelfos-sync/3.0",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")
        resp_headers = {k.lower(): v for k, v in resp.headers.items()}
        return json.loads(raw), resp_headers


def parse_next_link(link_header: Optional[str]) -> Optional[str]:
    if not link_header:
        return None
    for part in link_header.split(","):
        m = re.search(r'<([^>]+)>;\s*rel="next"', part)
        if m:
            return m.group(1)
    return None


def fetch_all_github_repos(user: str, token: Optional[str]) -> List[Dict[str, Any]]:
    repos: List[Dict[str, Any]] = []
    next_url: Optional[str] = (
        f"https://api.github.com/users/{user}/repos?per_page=100&sort=updated&type=owner"
    )
    while next_url:
        page_data, headers = http_get_json(next_url, token=token)
        if not isinstance(page_data, list):
            raise ValueError(f"Expected list from GitHub API, got {type(page_data).__name__}")
        repos.extend(page_data)
        next_url = parse_next_link(headers.get("link"))
    return repos


def fetch_optional_shelf_json(
    user: str, repo_name: str, default_branch: str, token: Optional[str]
) -> Optional[Dict[str, Any]]:
    url = f"https://raw.githubusercontent.com/{user}/{repo_name}/{default_branch}/shelf.json"
    try:
        data, _ = http_get_json(url, token=token, timeout=8)
        return data if isinstance(data, dict) else None
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return None


def classify_pillar(
    repo_name: str,
    description: str,
    topics: List[str],
    curated: Optional[Dict[str, Any]],
    shelf_cfg: Optional[Dict[str, Any]],
    pillars_by_id: Dict[str, Dict[str, Any]],
    dynamic_palette: List[str],
) -> Tuple[str, str]:
    """
    3-Tier Pillar Classifier:
      Tier 1: GitHub topics (`pillar-<slug>`) -> dynamically creates pillar if new
      Tier 2: Per-repo `shelf.json` (`pillar`) or `curated-overrides.json`
      Tier 3: Multi-signal keyword scoring -> fallback to `labs` (never misfiled!)
    Returns (pillar_id, classification_tier).
    """
    numeric_pillar_aliases = {
        "1": "hero-kai",
        "2": "aveslution",
        "3": "ai-os",
        "4": "community",
    }
    # Tier 1: Explicit GitHub topic `pillar-<slug>`
    for t in topics:
        tl = t.lower().strip()
        if tl.startswith("pillar-") and len(tl) > 7:
            slug = numeric_pillar_aliases.get(tl[7:], tl[7:])
            if slug not in pillars_by_id:
                color = det_color_from_palette(slug, dynamic_palette)
                pillars_by_id[slug] = {
                    "id": slug,
                    "name": slug_to_label(slug),
                    "shortName": slug_to_label(slug),
                    "color": color,
                    "palette": [color],
                    "focus": "Auto-discovered via GitHub topic",
                    "order": 50,
                    "dynamic": True,
                }
            return slug, "tier1_topic"

    # Tier 2a: Per-repo shelf.json
    if shelf_cfg and isinstance(shelf_cfg.get("pillar"), str) and shelf_cfg["pillar"].strip():
        slug = shelf_cfg["pillar"].strip().lower()
        if slug not in pillars_by_id:
            color = det_color_from_palette(slug, dynamic_palette)
            pillars_by_id[slug] = {
                "id": slug,
                "name": slug_to_label(slug),
                "shortName": slug_to_label(slug),
                "color": color,
                "palette": [color],
                "focus": "Configured via shelf.json",
                "order": 50,
                "dynamic": True,
            }
        return slug, "tier2_shelf_json"

    # Tier 2b: Curated overrides
    if curated and isinstance(curated.get("pillar"), str):
        return curated["pillar"], "tier2_curated"

    # Tier 3: Smart keyword scoring across name + description
    haystack = f"{repo_name} {description}".lower()
    best_pillar = "labs"
    best_score = 0
    for pid, keywords in PILLAR_KEYWORDS.items():
        score = sum(1 for kw in keywords if has_keyword_boundary(haystack, kw))
        if score > best_score:
            best_score = score
            best_pillar = pid
    return best_pillar, ("tier3_heuristic" if best_score > 0 else "tier3_labs_fallback")


def classify_archetype(
    repo_name: str,
    description: str,
    topics: List[str],
    live_url: Optional[str],
    language: Optional[str],
    curated: Optional[Dict[str, Any]],
    shelf_cfg: Optional[Dict[str, Any]],
) -> str:
    # Tier 1: GitHub topic `shelf-<archetype>`
    for t in topics:
        tl = t.lower().strip()
        if tl.startswith("shelf-"):
            cand = tl[6:]
            if cand in VALID_ARCHETYPES:
                return cand

    # Tier 2: shelf.json or curated override
    if shelf_cfg and str(shelf_cfg.get("archetype", "")).lower() in VALID_ARCHETYPES:
        return str(shelf_cfg["archetype"]).lower()
    if curated and str(curated.get("archetype", "")).lower() in VALID_ARCHETYPES:
        return str(curated["archetype"]).lower()

    # Tier 3: Live web app or keyword heuristics
    haystack = f"{repo_name} {description}".lower()
    for arch, kws in ARCHETYPE_KEYWORDS.items():
        if any(has_keyword_boundary(haystack, kw) for kw in kws):
            return arch
    if live_url:
        return "app"
    if (language or "").lower() == "python":
        return "tool"
    return "app"


def build_live_payload(
    gh_repos: List[Dict[str, Any]],
    curated_doc: Dict[str, Any],
    user: str,
    source_label: str,
    fetch_shelf_json: bool = False,
    token: Optional[str] = None,
) -> Tuple[Dict[str, Any], Dict[str, int]]:
    curated_repos: Dict[str, Dict[str, Any]] = curated_doc.get("repositories", {})
    curated_lookup: Dict[str, Tuple[str, Dict[str, Any]]] = {
        k.lower(): (k, v) for k, v in curated_repos.items()
    }
    if "image_effects_animator" in curated_lookup and "aveslution_kinoframe" not in curated_lookup:
        curated_lookup["aveslution_kinoframe"] = curated_lookup["image_effects_animator"]
    elif "aveslution_kinoframe" in curated_lookup and "image_effects_animator" not in curated_lookup:
        curated_lookup["image_effects_animator"] = curated_lookup["aveslution_kinoframe"]
    pillars_by_id: Dict[str, Dict[str, Any]] = {
        p["id"]: dict(p) for p in curated_doc.get("corePillars", [])
    }
    dynamic_palette: List[str] = curated_doc.get(
        "dynamicPillarPalette", ["#0d7c66", "#2563eb", "#be123c", "#9333ea"]
    )

    counts = {
        "total": len(gh_repos),
        "matched": 0,
        "unmatched": 0,
        "errors": 0,
        "silently_empty": 0,
        "parsed": 0,
        "excluded_hidden_or_fork": 0,
    }

    output_repos: List[Dict[str, Any]] = []
    seen_lower: set[str] = set()

    for raw in gh_repos:
        try:
            if not isinstance(raw, dict) or not raw.get("name"):
                counts["silently_empty"] += 1
                counts["unmatched"] += 1
                continue

            repo_name = str(raw["name"]).strip()
            repo_key = repo_name.lower()
            topics = [str(t).lower().strip() for t in (raw.get("topics") or []) if isinstance(t, str)]

            # Skip forks, archived repos, self-hub repo, or explicit `shelf-hide`
            if raw.get("fork") or raw.get("archived") or "shelf-hide" in topics or repo_key == "github_aves_cheong":
                counts["excluded_hidden_or_fork"] += 1
                counts["unmatched"] += 1
                counts["parsed"] += 1
                continue

            seen_lower.add(repo_key)
            curated_entry = curated_lookup.get(repo_key, (None, None))[1]

            shelf_cfg: Optional[Dict[str, Any]] = raw.get("_mock_shelf_json")
            if shelf_cfg is None and fetch_shelf_json:
                branch = str(raw.get("default_branch") or "main")
                shelf_cfg = fetch_optional_shelf_json(user, repo_name, branch, token)

            raw_description = str(raw.get("description") or "").strip()
            description = re.sub(
                r"\s*(?:[·|—–-]\s*)?Hub:\s*https?://avescheong\.github\.io/GitHub_Aves_Cheong/?\s*$",
                "",
                raw_description,
                flags=re.IGNORECASE,
            ).strip()
            pillar_id, tier = classify_pillar(
                repo_name, description, topics, curated_entry, shelf_cfg, pillars_by_id, dynamic_palette
            )

            # Live URL resolution priority: shelf.json -> curated -> gh.homepage -> GitHub Pages
            live_url = (
                normalize_url((shelf_cfg or {}).get("liveUrl"))
                or normalize_url((curated_entry or {}).get("liveUrl"))
                or normalize_url(raw.get("homepage"))
                or (f"https://{user}.github.io/{repo_name}/" if raw.get("has_pages") else None)
            )

            language = str(raw.get("language") or (curated_entry or {}).get("language") or "Code")
            archetype = classify_archetype(
                repo_name, description, topics, live_url, language, curated_entry, shelf_cfg
            )

            title = (
                (shelf_cfg or {}).get("title")
                or (curated_entry or {}).get("title")
                or humanize_repo_name(repo_name)
            )
            short_title = (
                (shelf_cfg or {}).get("shortTitle")
                or (curated_entry or {}).get("shortTitle")
                or make_short_title(title)
            )

            pillar_meta = pillars_by_id[pillar_id]
            color = (
                (shelf_cfg or {}).get("color")
                or (curated_entry or {}).get("color")
                or det_color_from_palette(repo_name, pillar_meta.get("palette", [pillar_meta["color"]]))
            )

            featured = bool(
                ("shelf-featured" in topics)
                or (shelf_cfg or {}).get("featured")
                or (curated_entry or {}).get("featured")
            )
            pinned = bool((curated_entry or {}).get("pinned") or ("shelf-featured" in topics))
            stars = int(raw.get("stargazers_count") or 0)
            status = (
                (shelf_cfg or {}).get("status")
                or (curated_entry or {}).get("status")
                or ("Live Web App" if live_url else "GitHub Repo")
            )
            curated_role = (curated_entry or {}).get("role")
            role = (
                (shelf_cfg or {}).get("role")
                or (description if (len(description) >= 24 or not curated_role) else curated_role)
                or curated_role
                or f"Public repository {repo_name} on GitHub."
            )

            output_repos.append({
                "repo": repo_name,
                "title": title,
                "shortTitle": short_title,
                "pillar": pillar_id,
                "pillarName": pillar_meta["shortName"],
                "archetype": archetype,
                "language": language,
                "color": color,
                "status": status,
                "role": role,
                "githubUrl": normalize_url(raw.get("html_url")) or f"https://github.com/{user}/{repo_name}",
                "liveUrl": live_url,
                "coverImage": (shelf_cfg or {}).get("coverImage"),
                "pinned": pinned,
                "featured": featured,
                "stars": stars,
                "topics": topics,
                "pushedAt": raw.get("pushed_at"),
                "createdAt": raw.get("created_at"),
                "pathway": (shelf_cfg or {}).get("pathway") or (curated_entry or {}).get("pathway"),
                "neighbors": (curated_entry or {}).get("neighbors", []),
                "classificationTier": tier,
            })

            counts["matched"] += 1
            counts["parsed"] += 1
        except Exception as exc:  # noqa: BLE001
            counts["errors"] += 1
            counts["unmatched"] += 1
            print(f"[ERROR] Failed processing repo entry: {exc}", file=sys.stderr)

    # Sort deterministically: featured first, then pillar order, then pushedAt desc, then title asc
    output_repos.sort(key=lambda r: r["title"].lower())
    output_repos.sort(key=lambda r: r.get("pushedAt") or "", reverse=True)
    output_repos.sort(
        key=lambda r: (
            0 if r["featured"] else 1,
            pillars_by_id[r["pillar"]].get("order", 50),
        )
    )

    # Build active pillar summary list (only pillars with >=1 repo, plus core 4)
    pillar_counts: Dict[str, int] = {}
    for r in output_repos:
        pillar_counts[r["pillar"]] = pillar_counts.get(r["pillar"], 0) + 1

    active_pillars: List[Dict[str, Any]] = []
    for pid, pmeta in sorted(pillars_by_id.items(), key=lambda kv: (kv[1].get("order", 50), kv[0])):
        cnt = pillar_counts.get(pid, 0)
        if cnt > 0 or pid in {"hero-kai", "aveslution", "ai-os", "community"}:
            active_pillars.append({
                "id": pid,
                "name": pmeta["name"],
                "shortName": pmeta["shortName"],
                "color": pmeta["color"],
                "focus": pmeta.get("focus", ""),
                "repoCount": cnt,
                "dynamic": bool(pmeta.get("dynamic", False)),
            })

    lang_counts: Dict[str, int] = {}
    for r in output_repos:
        lang = r["language"]
        lang_counts[lang] = lang_counts.get(lang, 0) + 1

    payload = {
        "schemaVersion": "3.0.0",
        "syncedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": source_label,
        "owner": curated_doc.get("owner", {}),
        "stats": {
            "totalRepos": len(output_repos),
            "liveApps": sum(1 for r in output_repos if r["liveUrl"]),
            "featuredCount": sum(1 for r in output_repos if r["featured"]),
            "pillarCount": sum(1 for p in active_pillars if p["repoCount"] > 0),
            "languages": dict(sorted(lang_counts.items(), key=lambda kv: (-kv[1], kv[0]))),
        },
        "pillars": active_pillars,
        "pathways": curated_doc.get("pathways", []),
        "repositories": output_repos,
    }
    return payload, counts


def build_offline_curated_records(curated_doc: Dict[str, Any], user: str) -> List[Dict[str, Any]]:
    records: List[Dict[str, Any]] = []
    for repo_name, meta in curated_doc.get("repositories", {}).items():
        records.append({
            "name": repo_name,
            "description": meta.get("role", ""),
            "html_url": f"https://github.com/{user}/{repo_name}",
            "homepage": meta.get("liveUrl"),
            "has_pages": bool(meta.get("liveUrl") and "github.io" in str(meta.get("liveUrl"))),
            "language": meta.get("language", "Code"),
            "topics": [],
            "stargazers_count": 0,
            "fork": False,
            "archived": False,
            "default_branch": "main",
            "pushed_at": "2026-12-05T00:00:00Z",
            "created_at": "2026-11-01T00:00:00Z",
        })
    return records


def payload_fingerprint(payload: Dict[str, Any]) -> str:
    clone = dict(payload)
    clone.pop("syncedAt", None)
    canonical = json.dumps(clone, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def main() -> int:
    script_path = Path(__file__).resolve()
    script_sha = sha256_file(script_path)
    print(f"[PROVENANCE] script={script_path} sha256={script_sha}", file=sys.stderr)

    parser = argparse.ArgumentParser(description="Sync avescheong GitHub repositories into data/repos-live.json")
    parser.add_argument("--user", default=os.environ.get("GITHUB_USER", "avescheong"))
    parser.add_argument(
        "--curated",
        default=str(script_path.parent.parent / "data" / "curated-overrides.json"),
        help="Path to curated-overrides.json",
    )
    parser.add_argument(
        "--output",
        default=str(script_path.parent.parent / "data" / "repos-live.json"),
        help="Path to write repos-live.json",
    )
    parser.add_argument(
        "--offline-curated",
        action="store_true",
        help="Build repos-live.json directly from curated-overrides.json without network calls",
    )
    parser.add_argument(
        "--mock-input",
        default=None,
        help="Path to local mock GitHub API JSON array for offline testing",
    )
    parser.add_argument(
        "--fetch-shelf-json",
        action="store_true",
        help="Also fetch optional per-repo shelf.json overrides from raw.githubusercontent.com",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Always write output file even if non-timestamp content is unchanged",
    )
    args = parser.parse_args()

    curated_path = Path(args.curated).resolve()
    output_path = Path(args.output).resolve()
    curated_doc = json.loads(curated_path.read_text(encoding="utf-8"))
    token = os.environ.get("GITHUB_TOKEN") or None

    if args.mock_input:
        gh_repos = json.loads(Path(args.mock_input).read_text(encoding="utf-8"))
        source_label = f"mock:{Path(args.mock_input).name}"
    elif args.offline_curated:
        gh_repos = build_offline_curated_records(curated_doc, args.user)
        source_label = "offline-curated-snapshot"
    else:
        gh_repos = fetch_all_github_repos(args.user, token=token)
        source_label = "github-rest-api"

    payload, counts = build_live_payload(
        gh_repos=gh_repos,
        curated_doc=curated_doc,
        user=args.user,
        source_label=source_label,
        fetch_shelf_json=args.fetch_shelf_json and not args.offline_curated and not args.mock_input,
        token=token,
    )

    # Graft 5-part cardinality accounting
    n = counts["total"]
    m = counts["matched"]
    u = counts["unmatched"]
    e = counts["errors"]
    s = counts["silently_empty"]
    p = counts["parsed"]
    assert n == m + u, f"Cardinality mismatch: N({n}) != M({m}) + U({u})"
    assert n == e + s + p, f"Cardinality mismatch: N({n}) != E({e}) + S({s}) + P({p})"
    print(
        f"[CARDINALITY] Total N={n} = Matched M={m} + Unmatched U={u} "
        f"(excluded_fork_or_hidden={counts['excluded_hidden_or_fork']}) | "
        f"N={n} = Errors E={e} + SilentlyEmpty S={s} + Parsed P={p}",
        file=sys.stderr,
    )

    # Idempotent no-op check to prevent noisy timestamp-only commits
    new_fp = payload_fingerprint(payload)
    if output_path.exists() and not args.force:
        try:
            existing_doc = json.loads(output_path.read_text(encoding="utf-8"))
            if payload_fingerprint(existing_doc) == new_fp:
                print(f"[SYNC] No content delta (sha256={new_fp[:12]}). Skipped rewrite of {output_path}.", file=sys.stderr)
                return 0
        except Exception:  # noqa: BLE001
            pass

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(
        f"[SYNC SUCCESS] Wrote {output_path} ({payload['stats']['totalRepos']} repos, "
        f"{payload['stats']['pillarCount']} active pillars, {payload['stats']['liveApps']} live apps, "
        f"fingerprint={new_fp[:12]})",
        file=sys.stderr,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
