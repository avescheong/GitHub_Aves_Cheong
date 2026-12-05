// ============================================================================
// MODULE: INTERACTIVE ECOSYSTEM CONSTELLATION MAP & INSPECTOR
// Powered by layoutConstellationNodes() so newly discovered GitHub repos (20,
// 35, 50+) automatically expand pillar zones with zero node overlaps.
// ============================================================================

import { escapeHtml, sanitizeUrl, layoutConstellationNodes } from '../github-sync.js?v=aa3b5e4a';

const SVG_NS = 'http://www.w3.org/2000/svg';

function makeSvg(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function compactLang(lang) {
  if (lang === 'JavaScript') return 'JS';
  if (lang === 'TypeScript') return 'TS';
  if (lang === 'Jupyter Notebook') return 'Colab';
  if (lang === 'Real-World Anchor') return 'Penang Anchor';
  return lang || 'Code';
}

function computeEdgePath(from, to, lowerOffsetY = 0, bottomEdgeY = 454) {
  const key = `${from.id}->${to.id}`;
  if (key === 'swift-cut->kindness-city') {
    const midY = Math.max(454 + lowerOffsetY, bottomEdgeY);
    return `M ${from.x + 74} ${from.y + 8} C ${from.x + 112} ${midY}, ${to.x - 110} ${midY}, ${to.x - 74} ${to.y + 8}`;
  }
  if (key === 'swift-cut->kai-adventures') {
    const midY = 206 + lowerOffsetY;
    return `M ${from.x} ${from.y - 22} C ${from.x - 52} ${midY}, ${from.x - 168} ${midY}, ${to.x} ${to.y + 22}`;
  }
  if (key === 'agent-steward->kai-dashboard') {
    return `M ${from.x + 74} ${from.y} C 640 ${278 + lowerOffsetY}, 638 ${176 + lowerOffsetY * 0.5}, ${to.x} ${to.y + 22}`;
  }
  if (key === 'kai-dashboard->spin-wheel') {
    const midY = 202 + lowerOffsetY * 0.65;
    return `M ${from.x + 28} ${from.y + 22} C 668 ${midY}, 720 ${midY}, ${to.x} ${to.y - 22}`;
  }
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const cx1 = from.x + dx * 0.48;
  const cy1 = from.y + dy * 0.12;
  const cx2 = from.x + dx * 0.52;
  const cy2 = to.y - dy * 0.12;
  return `M ${from.x} ${from.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${to.x} ${to.y}`;
}

export const constellationModule = {
  id: 'constellation',
  mount(ctx) {
    const { store } = ctx;
    const svgEl = document.getElementById('constellationSvg');
    const inspectorEl = document.getElementById('nodeInspector');
    const hintEl = document.getElementById('constellationHint');
    if (!svgEl || !inspectorEl) return;

    function syncPathwayTabs(activePathway, registry) {
      document.querySelectorAll('.pathway-btn').forEach((b) => {
        const active = b.dataset.pathway === activePathway;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (hintEl) {
        hintEl.textContent = activePathway !== 'all' && registry.pathways[activePathway]
          ? registry.pathways[activePathway].name
          : 'Click any node to inspect or launch';
      }
    }

    function renderConstellation(state) {
      const { registry, selectedNodeId, activePathway, counts } = state;
      svgEl.innerHTML = '';

      const layout = layoutConstellationNodes(registry.repos, registry.anchorNode);
      const { nodes: positionedNodes, zones, viewBoxHeight, lowerOffsetY } = layout;
      const posById = Object.fromEntries(positionedNodes.map((n) => [n.id, n]));

      svgEl.setAttribute('viewBox', `0 0 880 ${viewBoxHeight}`);
      svgEl.setAttribute('aria-label', `Interactive node graph connecting ${counts.total} repositories across 4 pillars`);

      zones.forEach((z) => {
        svgEl.appendChild(makeSvg('rect', {
          x: z.x, y: z.y, width: z.w, height: z.h, rx: 16, class: 'map-zone'
        }));
        const t = makeSvg('text', { x: z.tx, y: z.ty, class: 'map-cluster-title' });
        t.textContent = z.text;
        svgEl.appendChild(t);
      });

      const edgesGroup = makeSvg('g');
      const nodesGroup = makeSvg('g');
      svgEl.appendChild(edgesGroup);
      svgEl.appendChild(nodesGroup);

      positionedNodes.forEach((from) => {
        (from.linksTo || []).forEach((targetId) => {
          const to = posById[targetId];
          if (!to) return;
          const d = computeEdgePath(from, to, lowerOffsetY, viewBoxHeight - 18);

          const edgeInPathway = activePathway === 'all'
            ? (from.id === selectedNodeId || to.id === selectedNodeId)
            : ((from.pathway || []).includes(activePathway) && (to.pathway || []).includes(activePathway));

          const edgeDim = activePathway !== 'all' && !edgeInPathway;

          const path = makeSvg('path', {
            d,
            class: 'map-edge' + (edgeInPathway ? ' is-lit' : '') + (edgeDim ? ' is-dim' : '')
          });
          edgesGroup.appendChild(path);
        });
      });

      positionedNodes.forEach((node) => {
        const inPathway = activePathway === 'all' || (node.pathway || []).includes(activePathway);
        const isSelected = node.id === selectedNodeId;
        const isAnchor = node.id === 'tgl-orcid';
        const statusClass = isAnchor
          ? 'is-anchor'
          : (node.status === 'Live' || node.status === 'Google Colab')
            ? 'is-live'
            : node.status === 'Local / CLI'
              ? 'is-cli'
              : 'is-next';

        const g = makeSvg('g', {
          class: `map-node ${statusClass}${isSelected ? ' is-selected' : ''}${!inPathway ? ' is-dim' : ''}${node.isNewFromGitHub ? ' is-new' : ''}`,
          tabindex: '0',
          role: 'button',
          'aria-label': `${node.name} — ${node.status}`
        });

        const boxW = 148;
        const boxH = 44;
        const rect = makeSvg('rect', {
          x: node.x - boxW / 2,
          y: node.y - boxH / 2,
          width: boxW,
          height: boxH,
          rx: 12,
          class: 'map-node-ring'
        });

        const dot = makeSvg('rect', {
          x: node.x - boxW / 2 + 10,
          y: node.y - 4,
          width: 8,
          height: 8,
          rx: 2.5,
          class: 'map-node-dot'
        });

        const title = makeSvg('text', {
          x: node.x - boxW / 2 + 24,
          y: node.y - 2,
          class: 'map-node-label'
        });
        title.textContent = node.short;

        const sub = makeSvg('text', {
          x: node.x - boxW / 2 + 24,
          y: node.y + 11.5,
          class: 'map-node-sub'
        });
        sub.textContent = `${compactLang(node.language)} · ${node.isSimulatedFuture ? 'Simulated' : node.status}`;

        g.appendChild(rect);
        g.appendChild(dot);
        g.appendChild(title);
        g.appendChild(sub);

        const onSelect = () => store.selectNode(node.id);
        g.addEventListener('click', onSelect);
        g.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        });

        nodesGroup.appendChild(g);
      });
    }

    function renderInspector(state) {
      const { registry, allNodes, nodeById, selectedNodeId, activePathway } = state;
      const node = nodeById[selectedNodeId] || registry.repos[0];
      if (!node) return;
      const pillar = registry.pillars[node.pillar] || registry.pillars[4];
      const primaryPathCode = activePathway !== 'all' && (node.pathway || []).includes(activePathway)
        ? activePathway
        : (node.pathway?.[0] || 'A');
      const pathObj = registry.pathways[primaryPathCode] || registry.pathways.A;

      const connectedIds = new Set(node.linksTo || []);
      allNodes.forEach((other) => {
        if ((other.linksTo || []).includes(node.id)) connectedIds.add(other.id);
      });
      const connected = Array.from(connectedIds).slice(0, 3).map((id) => nodeById[id]).filter(Boolean);

      const isAnchor = node.id === 'tgl-orcid';
      const safeLiveUrl = sanitizeUrl(node.liveUrl);
      const safeGithubUrl = sanitizeUrl(node.github);
      const topics = Array.isArray(node.topics) ? node.topics.slice(0, 4) : [];

      inspectorEl.innerHTML = `
        <div class="inspector-top">
          <div class="inspector-meta">
            <span>${escapeHtml(pillar.short)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(node.language)}</span>
            <span aria-hidden="true">·</span>
            <span style="color:${node.status === 'Live' ? 'var(--olive)' : 'inherit'};font-weight:${node.status === 'Live' ? '600' : '500'}">${escapeHtml(node.status)}</span>
            ${node.pinned ? '<span aria-hidden="true">·</span><span>Pinned</span>' : ''}
            ${node.isSimulatedFuture ? '<span aria-hidden="true">·</span><span class="repo-meta-new">Expansion Preview</span>' : (node.isNewFromGitHub ? '<span aria-hidden="true">·</span><span class="repo-meta-new">Auto-Synced</span>' : '')}
            ${node.pushedAt ? `<span aria-hidden="true">·</span><span class="repo-meta-updated">Updated ${escapeHtml(node.pushedAt)}</span>` : ''}
          </div>
          <h3 class="inspector-title">${escapeHtml(node.name)}</h3>
          <p class="inspector-role">${escapeHtml(node.role)}</p>

          ${topics.length ? `
            <div class="inspector-topics" aria-label="GitHub repository topics">
              ${topics.map((t) => `<span class="inspector-topic">#${escapeHtml(t)}</span>`).join('')}
            </div>
          ` : ''}

          <div class="inspector-pathway">
            <span class="inspector-pathway-label">${escapeHtml(pathObj.name)}</span>
            <p class="inspector-pathway-text">${escapeHtml(pathObj.summary)}</p>
            ${connected.length ? `
              <div class="inspector-related">
                ${connected.map((c) => `
                  <button class="related-link" type="button" data-jump-node="${escapeHtml(c.id)}">
                    <span>${escapeHtml(c.short)}</span>
                    <span style="color:var(--ink-muted);font-size:11.5px">${escapeHtml(c.status)} →</span>
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>

        <div class="inspector-actions">
          ${safeLiveUrl ? `<a class="btn" href="${escapeHtml(safeLiveUrl)}" target="_blank" rel="noopener noreferrer">${isAnchor ? 'Visit TGL Environmental ↗' : `Launch ${escapeHtml(node.liveLabel)} ↗`}</a>` : ''}
          ${safeGithubUrl ? `<a class="${safeLiveUrl ? 'btn-ghost' : 'btn'}" href="${escapeHtml(safeGithubUrl)}" target="_blank" rel="noopener noreferrer">${isAnchor ? 'View ORCID Record ↗' : 'Open GitHub Repository ↗'}</a>` : ''}
        </div>
      `;

      inspectorEl.querySelectorAll('[data-jump-node]').forEach((btn) => {
        btn.addEventListener('click', () => {
          store.selectNode(btn.dataset.jumpNode);
        });
      });
    }

    function renderAll(state) {
      syncPathwayTabs(state.activePathway, state.registry);
      renderConstellation(state);
      renderInspector(state);
    }

    document.querySelectorAll('.pathway-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.setPathway(btn.dataset.pathway);
      });
    });

    store.subscribe((state, eventType) => {
      if (eventType === 'registry' || eventType === 'selection' || eventType === 'pathway') {
        renderAll(state);
      }
    });

    renderAll(store.getState());
  }
};
