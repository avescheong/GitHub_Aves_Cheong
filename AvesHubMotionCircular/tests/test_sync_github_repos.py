#!/usr/bin/env python3
"""Automated end-to-end verification tests for scripts/sync_github_repos.py."""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "sync_github_repos.py"
CURATED = ROOT / "data" / "curated-overrides.json"
LIVE_OUT = ROOT / "data" / "repos-live.json"


def run_cmd(args):
    res = subprocess.run(
        [sys.executable, str(SCRIPT), *args],
        capture_output=True,
        text=True,
        check=False,
    )
    return res


def test_offline_curated_baseline():
    res = run_cmd(["--offline-curated", "--curated", str(CURATED), "--output", str(LIVE_OUT), "--force"])
    assert res.returncode == 0, f"Expected exit 0, got {res.returncode}: {res.stderr}"
    assert "[PROVENANCE]" in res.stderr
    assert "[CARDINALITY]" in res.stderr
    assert "[SYNC SUCCESS]" in res.stderr

    data = json.loads(LIVE_OUT.read_text(encoding="utf-8"))
    assert data["stats"]["totalRepos"] == 24, f"Expected 24 curated repos, got {data['stats']['totalRepos']}"
    assert data["stats"]["liveApps"] == 13, f"Expected 13 live apps, got {data['stats']['liveApps']}"
    pillar_ids = {p["id"] for p in data["pillars"]}
    assert {"hero-kai", "aveslution", "ai-os", "community"}.issubset(pillar_ids)

    # Idempotency check: second run without --force must skip rewrite
    res2 = run_cmd(["--offline-curated", "--curated", str(CURATED), "--output", str(LIVE_OUT)])
    assert res2.returncode == 0
    assert "No content delta" in res2.stderr, f"Expected idempotent skip, got: {res2.stderr}"
    print("PASS: test_offline_curated_baseline + idempotency")


def test_future_repo_3tier_classification():
    mock_repos = [
        # 1. Existing curated repo updated with stars
        {
            "name": "Hero-Kai-Pythonia-Adventures",
            "description": "Interactive Python storybook · Hub: https://avescheong.github.io/GitHub_Aves_Cheong/",
            "html_url": "https://github.com/avescheong/Hero-Kai-Pythonia-Adventures",
            "homepage": "https://kaipy.netlify.app/",
            "has_pages": False,
            "language": "HTML",
            "topics": ["pillar-1", "shelf-book", "shelf-featured"],
            "stargazers_count": 7,
            "fork": False,
            "archived": False,
            "pushed_at": "2026-12-05T03:00:00Z",
        },
        # 2. Future repo spawning a brand-new 5th Pillar via GitHub Topic
        {
            "name": "SSR-Bursa-Dividend-Tracker",
            "description": "Institutional Bursa Malaysia dividend and YoC monitor",
            "html_url": "https://github.com/avescheong/SSR-Bursa-Dividend-Tracker",
            "homepage": "",
            "has_pages": True,
            "language": "Python",
            "topics": ["pillar-finance", "shelf-tool", "shelf-featured"],
            "stargazers_count": 3,
            "fork": False,
            "archived": False,
            "pushed_at": "2026-12-05T04:00:00Z",
        },
        # 3. Future untagged repo -> must land in `labs`, NOT `community`
        {
            "name": "Quantum-Origami-Experiment",
            "description": "Procedural paper folding playground",
            "html_url": "https://github.com/avescheong/Quantum-Origami-Experiment",
            "homepage": "",
            "has_pages": True,
            "language": "JavaScript",
            "topics": [],
            "stargazers_count": 0,
            "fork": False,
            "archived": False,
            "pushed_at": "2026-12-05T02:00:00Z",
        },
        # 4. Scratch repo with `shelf-hide` -> must be excluded
        {
            "name": "temp-scratch-test",
            "description": "Throwaway test",
            "html_url": "https://github.com/avescheong/temp-scratch-test",
            "topics": ["shelf-hide"],
            "fork": False,
            "archived": False,
        },
        # 5. Forked repo -> must be excluded
        {
            "name": "some-upstream-fork",
            "description": "Forked repo",
            "html_url": "https://github.com/avescheong/some-upstream-fork",
            "topics": [],
            "fork": True,
            "archived": False,
        },
    ]

    with tempfile.TemporaryDirectory() as tmp:
        mock_in = Path(tmp) / "mock_gh.json"
        mock_out = Path(tmp) / "repos-live.json"
        mock_in.write_text(json.dumps(mock_repos), encoding="utf-8")

        res = run_cmd(["--mock-input", str(mock_in), "--curated", str(CURATED), "--output", str(mock_out), "--force"])
        assert res.returncode == 0, f"Mock sync failed: {res.stderr}"
        assert "Total N=5 = Matched M=3 + Unmatched U=2" in res.stderr, f"Unexpected cardinality: {res.stderr}"

        data = json.loads(mock_out.read_text(encoding="utf-8"))
        by_name = {r["repo"]: r for r in data["repositories"]}
        assert len(by_name) == 3

        # Dynamic 5th pillar check + GitHub Pages auto-detection
        fin = by_name["SSR-Bursa-Dividend-Tracker"]
        assert fin["pillar"] == "finance"
        assert fin["archetype"] == "tool"
        assert fin["featured"] is True
        assert fin["liveUrl"] == "https://avescheong.github.io/SSR-Bursa-Dividend-Tracker/"
        assert any(p["id"] == "finance" and p["dynamic"] is True for p in data["pillars"])

        # Untagged fallback check -> must be `labs`
        lab = by_name["Quantum-Origami-Experiment"]
        assert lab["pillar"] == "labs", f"Expected labs fallback, got {lab['pillar']}"
        assert lab["liveUrl"] == "https://avescheong.github.io/Quantum-Origami-Experiment/"
        assert lab["archetype"] == "app"

        # Exclusions verified
        assert "temp-scratch-test" not in by_name
        assert "some-upstream-fork" not in by_name
    print("PASS: test_future_repo_3tier_classification")


if __name__ == "__main__":
    test_offline_curated_baseline()
    test_future_repo_3tier_classification()
    print("ALL STEP 1 TESTS PASSED")
