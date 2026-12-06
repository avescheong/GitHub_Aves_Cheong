// ============================================================================
// MODULE: HERO ATMOSPHERE, LENIS SCROLL, GSAP CHOREOGRAPHY & DYNAMIC COUNTS
// ============================================================================

import { summarizeLanguages, escapeHtml, sanitizeUrl } from '../github-sync.js?v=4c0f0031';

const PATHWAY_META = [
  { code: 'A', pillar: 1, title: 'Pathway A · Pillar 1 (Hero Kai)' },
  { code: 'B', pillar: 2, title: 'Pathway B · Pillar 2 (AvEsLution Suite)' },
  { code: 'C', pillar: 3, title: 'Pathway C · Pillar 3 (AI Continuity OS)' },
  { code: 'D', pillar: 4, title: 'Pathway D · Pillar 4 (Community + Real-World Anchor)' }
];

export const heroMotionModule = {
  id: 'hero-motion',
  mount(ctx) {
    const { store, lenis } = ctx;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth <= 760;

    let statsProgress = reduce ? 1 : 0;

    // ------------------------------------------------------------------------
    // 1) SPLIT TEXT FOR WORD REVEALS
    // ------------------------------------------------------------------------
    function splitWords(el) {
      const walk = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === 3) {
            const parts = child.nodeValue.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(part));
              } else {
                const span = document.createElement('span');
                span.className = 'w';
                span.textContent = part;
                frag.appendChild(span);
              }
            });
            child.replaceWith(frag);
          } else if (child.nodeType === 1 && child.tagName !== 'BR') {
            walk(child);
          }
        });
      };
      walk(el);
    }

    document.querySelectorAll('.split').forEach(splitWords);

    // ------------------------------------------------------------------------
    // 2) LIVE DYNAMIC COUNTS + PATHWAYS ACCORDION SYNCED FROM ECOSYSTEM STORE
    // ------------------------------------------------------------------------
    function setSplitSafeText(el, text) {
      const innerWord = el.querySelector('.w');
      if (innerWord) innerWord.textContent = String(text);
      else el.textContent = String(text);
    }

    function syncPathwayPanels(state) {
      const panels = Array.from(document.querySelectorAll('#loop .panel'));
      if (!panels.length) return;

      panels.forEach((panel, idx) => {
        const meta = PATHWAY_META[idx];
        if (!meta) return;
        const pillarRepos = state.registry.repos.filter((r) => r.pillar === meta.pillar);
        const liveInPillar = pillarRepos.filter((r) => Boolean(r.liveUrl)).length;
        const newRepos = pillarRepos.filter((r) => r.isNewFromGitHub || r.isSimulatedFuture);

        const kickerEl = panel.querySelector('.step-kicker');
        if (kickerEl) {
          const liveNote = liveInPillar > 0 ? ` · ${liveInPillar} live` : '';
          kickerEl.textContent = `${meta.title} · ${pillarRepos.length} repos${liveNote}`;
        }

        const linksWrap = panel.querySelector('.step-links');
        if (linksWrap) {
          linksWrap.querySelectorAll('[data-dynamic-step-link="true"]').forEach((el) => el.remove());

          const existingHrefs = new Set(
            Array.from(linksWrap.querySelectorAll('a')).map((a) => a.getAttribute('href') || '')
          );

          // Append up to 2 newly discovered/synced repos for this pillar cleanly
          newRepos.slice(0, 2).forEach((repo) => {
            const href = sanitizeUrl(repo.liveUrl || repo.github);
            if (!href || existingHrefs.has(href)) return;
            existingHrefs.add(href);
            const a = document.createElement('a');
            a.href = href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = 'step-link-new';
            a.dataset.dynamicStepLink = 'true';
            a.textContent = `+ ${repo.short} ↗`;
            linksWrap.appendChild(a);
          });

          if (newRepos.length > 2) {
            const more = document.createElement('a');
            more.href = '#atlas';
            more.className = 'step-link-new';
            more.dataset.dynamicStepLink = 'true';
            more.textContent = `+${newRepos.length - 2} more in Atlas →`;
            linksWrap.appendChild(more);
          }
        }
      });
    }

    function syncDynamicCounts(state) {
      const { total, live, pinned } = state.counts;
      const auditDate = state.registry.auditDate || '2026-11-30';
      const topLangs = summarizeLanguages(state.registry.repos);

      document.querySelectorAll('[data-bind="repo-count"]').forEach((el) => {
        setSplitSafeText(el, total);
      });
      document.querySelectorAll('[data-bind="live-count"]').forEach((el) => {
        setSplitSafeText(el, live);
      });
      document.querySelectorAll('[data-bind="pinned-count"]').forEach((el) => {
        setSplitSafeText(el, pinned);
      });
      document.querySelectorAll('[data-bind="audit-date"]').forEach((el) => {
        el.textContent = auditDate;
      });
      document.querySelectorAll('[data-bind="top-languages"]').forEach((el) => {
        el.textContent = topLangs;
      });

      const statMap = { total, live, pinned };
      document.querySelectorAll('.card b[data-stat]').forEach((b) => {
        const key = b.dataset.stat;
        if (statMap[key] !== undefined) {
          b.dataset.to = String(statMap[key]);
          const dec = parseInt(b.dataset.dec, 10) || 0;
          const suf = b.dataset.suf || '';
          const factor = statsProgress > 0 ? statsProgress : 1;
          b.textContent = (statMap[key] * factor).toFixed(dec) + suf;
        }
      });

      syncPathwayPanels(state);
    }

    syncDynamicCounts(store.getState());
    store.subscribe((state, eventType) => {
      if (eventType === 'registry') syncDynamicCounts(state);
    });

    // ------------------------------------------------------------------------
    // 3) GRID SQUARES, HERO GLASS SQUARES & FIREFLIES
    // ------------------------------------------------------------------------
    document.querySelectorAll('.sq-field').forEach((field) => {
      const count = parseInt(field.dataset.count || '16', 10);
      const used = new Set();
      for (let i = 0; i < count; i++) {
        let col, row, key, tries = 0;
        do {
          col = Math.floor(Math.random() * 30);
          row = Math.floor(Math.random() * 6);
          key = col + ':' + row;
          tries++;
        } while (used.has(key) && tries < 20);
        used.add(key);

        const sq = document.createElement('span');
        sq.className = 'grid-sq';
        sq.style.width = '46px';
        sq.style.height = '46px';
        sq.style.left = (col * 48 - 10) + 'px';
        sq.style.top = (row * 48 + 6) + 'px';
        field.appendChild(sq);

        if (!reduce && gsap) {
          gsap.fromTo(sq, { opacity: 0 }, {
            opacity: 1,
            duration: 1.2,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            delay: Math.random() * 4,
            repeatDelay: Math.random() * 3
          });
        }
      }
    });

    const heroGlass = document.getElementById('heroGlass');
    const glassCoords = [
      [1.8, 56], [5.8, 63], [1.4, 71], [6.2, 78],
      [27.5, 72], [31.5, 76],
      [91.5, 55], [94.8, 63], [91.8, 72], [94.6, 80]
    ];
    const glassEls = heroGlass
      ? glassCoords.map(([x, y], idx) => {
          const sq = document.createElement('span');
          sq.className = 'glass' + (idx % 2 === 1 ? ' is-odd' : '');
          const isRiverAccent = x > 24 && x < 40;
          sq.style.left = x + '%';
          sq.style.top = y + '%';
          sq.style.width = isRiverAccent ? 'clamp(26px,2.9vw,40px)' : 'clamp(34px,4.5vw,62px)';
          sq.style.aspectRatio = '1';
          if (isMobile && (idx % 2 === 1 || isRiverAccent)) sq.style.display = 'none';
          heroGlass.appendChild(sq);
          return sq;
        })
      : [];

    function startGlassFlicker() {
      if (reduce || !gsap) return;
      glassEls.forEach((sq) => {
        gsap.to(sq, {
          opacity: 0.16,
          duration: 0.95,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          delay: Math.random() * 3,
          repeatDelay: 1.2 + Math.random() * 3
        });
      });
    }

    const firefliesWrap = document.getElementById('fireflies');
    if (firefliesWrap) {
      for (let i = 0; i < 28; i++) {
        const f = document.createElement('span');
        f.className = 'firefly';
        f.style.left = (4 + Math.random() * 92).toFixed(2) + '%';
        f.style.top = (46 + Math.random() * 48).toFixed(2) + '%';
        f.style.setProperty('--sz', (4.2 + Math.random() * 5.2).toFixed(1) + 'px');
        f.style.setProperty('--dx', (Math.random() * 88 - 44).toFixed(1) + 'px');
        f.style.setProperty('--dy', (-22 - Math.random() * 48).toFixed(1) + 'px');
        f.style.setProperty('--dur', (6.5 + Math.random() * 7).toFixed(2) + 's');
        f.style.animationDelay = (-Math.random() * 12).toFixed(2) + 's';
        firefliesWrap.appendChild(f);
      }
    }

    // ------------------------------------------------------------------------
    // 4) LIVE TROPICAL HERO ATMOSPHERE CANVAS
    // ------------------------------------------------------------------------
    const heroCanvas = document.getElementById('heroAtmosphere');
    let resizeHeroCanvas = () => {};
    if (heroCanvas && !reduce) {
      const ctx2d = heroCanvas.getContext('2d');
      let cw = 0;
      let ch = 0;
      let heroVisible = true;
      const minBandY = () => (window.innerWidth <= 760 ? 0.50 : 0.44);
      resizeHeroCanvas = () => {
        const rect = heroCanvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cw = rect.width;
        ch = rect.height;
        heroCanvas.width = Math.max(1, Math.round(cw * dpr));
        heroCanvas.height = Math.max(1, Math.round(ch * dpr));
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeHeroCanvas();
      window.addEventListener('resize', resizeHeroCanvas);
      if (window.ResizeObserver) {
        new ResizeObserver(() => resizeHeroCanvas()).observe(heroCanvas);
      }

      const petals = Array.from({ length: 16 }, () => ({
        x: Math.random() * (cw || 1440),
        y: (ch || 900) * (minBandY() + Math.random() * (1 - minBandY())),
        vx: 0.24 + Math.random() * 0.42,
        vy: 0.14 + Math.random() * 0.26,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.024,
        r: 2.5 + Math.random() * 2.5,
        gold: Math.random() > 0.36
      }));
      const motes = Array.from({ length: 22 }, () => ({
        x: Math.random() * (cw || 1440),
        y: (ch || 900) * (minBandY() + Math.random() * (0.96 - minBandY())),
        r: 1.1 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.015
      }));
      const birds = Array.from({ length: 4 }, (_, i) => ({
        x: (cw || 1440) * (0.18 + i * 0.15),
        y: (ch || 900) * (0.48 + (i % 2) * 0.045),
        vx: 0.28 + i * 0.04,
        wing: i * 1.4,
        scale: 0.72 + (i % 3) * 0.16
      }));

      const io = new IntersectionObserver((entries) => {
        heroVisible = entries[0]?.isIntersecting ?? true;
      }, { threshold: 0.05 });
      io.observe(heroCanvas);

      const tickHeroAtmosphere = () => {
        if (heroVisible && cw > 0 && ch > 0) {
          const topFloor = ch * minBandY();
          ctx2d.clearRect(0, 0, cw, ch);
          for (const m of motes) {
            m.phase += m.speed;
            if (m.y < topFloor) m.y = topFloor + Math.random() * (ch - topFloor);
            const alpha = 0.2 + 0.36 * (0.5 + 0.5 * Math.sin(m.phase));
            ctx2d.beginPath();
            ctx2d.arc(m.x + Math.sin(m.phase * 0.7) * 8, m.y + Math.cos(m.phase * 0.5) * 6, m.r, 0, Math.PI * 2);
            ctx2d.fillStyle = `rgba(255, 241, 184, ${alpha.toFixed(3)})`;
            ctx2d.fill();
          }
          ctx2d.strokeStyle = 'rgba(255, 255, 255, 0.88)';
          ctx2d.lineWidth = 1.45;
          ctx2d.lineCap = 'round';
          for (const b of birds) {
            b.x += b.vx;
            b.wing += 0.055;
            if (b.x > cw + 40) b.x = -40;
            const by = Math.max(topFloor + 18, b.y);
            const flap = Math.sin(b.wing) * 4.2 * b.scale;
            const span = 8.5 * b.scale;
            ctx2d.beginPath();
            ctx2d.moveTo(b.x - span, by + flap);
            ctx2d.quadraticCurveTo(b.x - span * 0.45, by - 2.6 * b.scale, b.x, by);
            ctx2d.quadraticCurveTo(b.x + span * 0.45, by - 2.6 * b.scale, b.x + span, by + flap);
            ctx2d.stroke();
          }
          for (const p of petals) {
            p.x += p.vx + Math.sin(p.rot) * 0.24;
            p.y += p.vy;
            p.rot += p.vr;
            if (p.x > cw + 20) p.x = -20;
            if (p.y > ch + 20 || p.y < topFloor) {
              p.y = topFloor + Math.random() * (ch * 0.14);
              p.x = Math.random() * cw;
            }
            ctx2d.save();
            ctx2d.translate(p.x, p.y);
            ctx2d.rotate(p.rot);
            ctx2d.beginPath();
            ctx2d.ellipse(0, 0, p.r * 1.45, p.r * 0.72, 0, 0, Math.PI * 2);
            ctx2d.fillStyle = p.gold ? 'rgba(252, 224, 139, 0.82)' : 'rgba(255, 252, 242, 0.86)';
            ctx2d.fill();
            ctx2d.restore();
          }
        }
        requestAnimationFrame(tickHeroAtmosphere);
      };
      requestAnimationFrame(tickHeroAtmosphere);
    }

    // ------------------------------------------------------------------------
    // 5) ANCHOR SMOOTH SCROLL
    // ------------------------------------------------------------------------
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id && id.length > 1 && document.querySelector(id)) {
          e.preventDefault();
          if (lenis) lenis.scrollTo(id, { duration: 1.4 });
          else document.querySelector(id).scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // ------------------------------------------------------------------------
    // 6) SCROLLTRIGGERS, PATHWAYS ACCORDION & FOOTER CREST
    // ------------------------------------------------------------------------
    function setupScroll() {
      if (!gsap || !ScrollTrigger) return;

      gsap.to('.hero-head', {
        yPercent: -18,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: '#hero', start: '68% top', end: 'bottom top', scrub: true }
      });

      document.querySelectorAll('.hero [data-par]').forEach((el) => {
        const par = parseFloat(el.dataset.par || '0');
        gsap.to(el, {
          y: par * 2,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
        });
      });

      if (document.querySelector('.hero-media')) {
        gsap.to('.hero-media', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
        });
      }

      gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 16,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true }
        });
      });

      document.querySelectorAll('#stats .split, #constellation .split, #loop .split, #atlas .split, #architecture .split, #cta .split').forEach((el) => {
        gsap.from(el.querySelectorAll('.w'), {
          opacity: 0,
          y: 20,
          filter: 'blur(8px)',
          duration: 0.85,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 82%', once: true }
        });
      });

      const counterEls = Array.from(document.querySelectorAll('.card b[data-to]'));
      function setCounters(p) {
        statsProgress = p;
        counterEls.forEach((b) => {
          const to = parseFloat(b.dataset.to);
          const dec = parseInt(b.dataset.dec, 10) || 0;
          const suf = b.dataset.suf || '';
          b.textContent = (to * p).toFixed(dec) + suf;
        });
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 901px)', () => {
        gsap.from('.card', {
          y: 40,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#stats', start: 'top 70%', once: true }
        });

        const proxy = { p: 0 };
        gsap.to(proxy, {
          p: 1,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => setCounters(proxy.p),
          scrollTrigger: { trigger: '#stats', start: 'top 72%', once: true }
        });

        const statsTl = gsap.timeline({
          scrollTrigger: { trigger: '#stats', start: 'top top', end: '+=105%', pin: true, scrub: 0.75 }
        });
        statsTl.fromTo('#tree', { yPercent: 34 }, { yPercent: -10, ease: 'none', duration: 0.92 }, 0);
      });

      mm.add('(max-width: 900px)', () => {
        gsap.from('.card', {
          y: 30,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.cards', start: 'top 85%', once: true }
        });

        const proxy = { p: 0 };
        gsap.to(proxy, {
          p: 1,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => setCounters(proxy.p),
          scrollTrigger: { trigger: '.cards', start: 'top 80%', once: true }
        });

        gsap.fromTo('#tree', { yPercent: 40 }, {
          yPercent: 0,
          ease: 'none',
          scrollTrigger: { trigger: '#stats', start: 'top bottom', end: 'bottom bottom', scrub: true }
        });
      });

      mm.add('(min-width: 761px)', () => {
        const panels = Array.from(document.querySelectorAll('.panel'));
        const activate = (target) => {
          panels.forEach((p) => {
            const active = p === target;
            p.classList.toggle('is-active', active);
            p.setAttribute('aria-expanded', active ? 'true' : 'false');
          });
        };

        const cleanups = [];
        panels.forEach((panel) => {
          const onAct = () => activate(panel);
          const onKey = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activate(panel);
            }
          };
          panel.addEventListener('mouseenter', onAct);
          panel.addEventListener('focus', onAct);
          panel.addEventListener('click', onAct);
          panel.addEventListener('keydown', onKey);
          cleanups.push(() => {
            panel.removeEventListener('mouseenter', onAct);
            panel.removeEventListener('focus', onAct);
            panel.removeEventListener('click', onAct);
            panel.removeEventListener('keydown', onKey);
          });
        });

        gsap.from('.panel-in', {
          y: 110,
          opacity: 0,
          duration: 1,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#loop', start: 'top 60%', once: true }
        });

        gsap.to('.loop-cloud', {
          x: 60,
          ease: 'none',
          scrollTrigger: { trigger: '#loop', start: 'top bottom', end: 'bottom top', scrub: true }
        });

        return () => cleanups.forEach((fn) => fn());
      });

      mm.add('(max-width: 760px)', () => {
        document.querySelectorAll('.panel').forEach((panel) => {
          gsap.from(panel.querySelectorAll('.panel-in > *'), {
            y: 36,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: panel, start: 'top 86%', once: true }
          });
        });
      });

      gsap.fromTo('#ctaImg', { yPercent: -12 }, {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: { trigger: '#cta', start: 'top bottom', end: 'bottom bottom', scrub: true }
      });

      gsap.from('#ctaCard', {
        y: 70,
        scale: 0.94,
        opacity: 0,
        filter: 'blur(10px)',
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#cta', start: 'top 62%', once: true }
      });

      const playFooterLogo = () => {
        const fTl = gsap.timeline();
        fTl
          .fromTo('#fRing', { strokeDashoffset: 233 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0)
          .fromTo('#fTileGroup', { scale: 0.45, rotation: -12, opacity: 0, svgOrigin: '40 40' }, { scale: 1, rotation: 0, opacity: 1, duration: 0.7, ease: 'back.out(2.1)' }, 0.1)
          .fromTo('#fLogoA', { y: 7, x: -3, opacity: 0 }, { y: 0, x: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0.3)
          .fromTo('#fLogoWave', { x: -6, y: 4, opacity: 0, scale: 0.82 }, { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.52, ease: 'back.out(2.2)' }, 0.46);
        return fTl;
      };

      if (reduce) {
        gsap.set('#fRing', { strokeDashoffset: 0 });
      } else {
        gsap.set('#fTileGroup', { opacity: 0, scale: 0.45, svgOrigin: '40 40' });
        ScrollTrigger.create({
          trigger: '#footer',
          start: 'top 92%',
          once: true,
          onEnter: () => playFooterLogo()
        });
        const footerLogoEl = document.getElementById('footerLogo');
        if (footerLogoEl) {
          footerLogoEl.addEventListener('mouseenter', () => playFooterLogo());
        }
      }

      ScrollTrigger.refresh();
    }

    // Hero brand crest signature replayable animation
    const heroCrestEl = document.getElementById('heroCrest');
    const playHeroCrestMotion = () => {
      if (reduce || !heroCrestEl || !gsap) return;
      const cTl = gsap.timeline();
      cTl
        .fromTo('#heroCrest', { scale: 0.58, rotate: -10, opacity: 0.2 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.68, ease: 'back.out(2.2)' }, 0)
        .fromTo('#heroLogoA', { y: 7, x: -2.8, opacity: 0 }, { y: 0, x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.16)
        .fromTo('#heroLogoWave', { x: -6, y: 4, opacity: 0, scale: 0.8 }, { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.52, ease: 'back.out(2.3)' }, 0.3);
      return cTl;
    };
    if (heroCrestEl) {
      heroCrestEl.addEventListener('click', () => playHeroCrestMotion());
    }

    // ------------------------------------------------------------------------
    // 7) ZOOM-OUT INTRO
    // ------------------------------------------------------------------------
    const heroWords = document.querySelectorAll('#heroTitle .w');
    const finishIntro = () => {
      document.body.classList.remove('intro');
      if (gsap) {
        gsap.set('#app', { clearProps: 'all' });
        gsap.set(['.brand-mark', '#heroCrest', '#heroLogoA', '#heroLogoWave'], { clearProps: 'transform,opacity' });
      }
      const backdrop = document.querySelector('.backdrop');
      if (backdrop) backdrop.remove();
      window.scrollTo(0, 0);
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
        lenis.start();
      }
      resizeHeroCanvas();
      startGlassFlicker();
      setupScroll();
    };

    if (reduce || !gsap) {
      finishIntro();
    } else {
      if (lenis) lenis.stop();
      gsap.set(heroWords, { opacity: 0, y: 24, filter: 'blur(10px)' });
      gsap.set('.nav', { opacity: 0, y: -16 });
      gsap.set('.brand-mark', { scale: 0.45, rotate: -12 });
      gsap.set('#heroCrest', { opacity: 0, scale: 0.52, rotate: -10 });
      gsap.set('#heroLogoA', { y: 7, x: -3, opacity: 0 });
      gsap.set('#heroLogoWave', { x: -6, y: 4, opacity: 0, scale: 0.8 });
      gsap.set('.hero-byline, .hero-actions', { opacity: 0, y: 14 });

      const introTl = gsap.timeline({ delay: 0.15, onComplete: finishIntro });
      introTl
        .fromTo('#app', { scale: 0.9, borderRadius: 28 }, { scale: 1, borderRadius: 0, duration: 1.25, ease: 'expo.inOut' })
        .to('.nav', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.75)
        .to('.brand-mark', { scale: 1, rotate: 0, duration: 0.65, ease: 'back.out(2.2)' }, 0.82)
        .to('#heroCrest', { opacity: 1, scale: 1, rotate: 0, duration: 0.68, ease: 'back.out(2.2)' }, 0.85)
        .to('#heroLogoA', { y: 0, x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 1.0)
        .to('#heroLogoWave', { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2.3)' }, 1.12)
        .to('.hero-byline', { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 1.05)
        .to(heroWords, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.055, ease: 'power3.out' }, 1.1)
        .to('.hero-actions', { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }, 1.45);
      if (document.querySelector('.cloud-l')) {
        introTl.from('.cloud-l', { x: -120, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.35);
      }
      if (document.querySelector('.cloud-r')) {
        introTl.from('.cloud-r', { x: 120, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.35);
      }
      if (document.querySelector('#heroGlass .glass')) {
        introTl.from('#heroGlass .glass', { opacity: 0, scale: 0.6, duration: 0.6, stagger: { each: 0.04, from: 'random' }, ease: 'back.out(2)' }, 1.35);
      }
    }

    window.addEventListener('load', () => {
      if (ScrollTrigger) ScrollTrigger.refresh();
    });

    let stResizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(stResizeTimer);
      stResizeTimer = window.setTimeout(() => {
        if (window.innerWidth <= 900) {
          const statsEl = document.getElementById('stats');
          if (statsEl) {
            statsEl.style.width = '';
            statsEl.style.maxWidth = '';
          }
        }
        if (ScrollTrigger) ScrollTrigger.refresh(true);
      }, 160);
    }, { passive: true });
  }
};
