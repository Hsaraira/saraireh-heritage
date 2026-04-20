/* ============================================================
   Saraireh of Karak — client-side rendering & interactions
   Reads from window.CONTENT (set by content.js)
   ============================================================ */

(function () {
  'use strict';

  const C = window.CONTENT;
  if (!C) {
    console.error('content.js did not load — window.CONTENT is undefined.');
    return;
  }

  /* ---------- tiny helpers ---------- */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class')       node.className = v;
      else if (k === 'html')   node.innerHTML = v;
      else if (k === 'text')   node.textContent = v;
      else if (k.startsWith('data-')) node.setAttribute(k, v);
      else if (k === 'lang' || k === 'dir') node.setAttribute(k, v);
      else                     node[k] = v;
    }
    for (const c of children) {
      if (c == null) continue;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return node;
  };

  /* =================================================================
     HISTORIC CONTEXT (pre-Saraireh deep history of the land)
     ================================================================= */
  function renderContext() {
    if (!C.historicContext) return;
    const intro = $('#context-intro');
    if (intro) {
      intro.innerHTML = '';
      intro.appendChild(el('span', { 'data-lang': 'en', text: C.historicContext.intro }));
      if (C.historicContext.introAr) {
        intro.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: C.historicContext.introAr, style: 'display:block;margin-top:0.6rem;font-family:var(--arabic);' }));
      }
    }

    const list = $('#eras-list');
    if (!list) return;
    list.innerHTML = '';
    C.historicContext.eras.forEach((era) => {
      const li = el('li', { class: 'era' });
      li.appendChild(el('span', { class: 'era-label', text: era.label }));
      li.appendChild(el('span', { class: 'era-period', text: era.period }));

      // title — English (always) + Arabic (if provided)
      const titleH = el('h3', { class: 'era-title' });
      titleH.appendChild(el('span', { 'data-lang': 'en', text: era.title }));
      if (era.titleAr) titleH.appendChild(el('span', { class: 'era-title-ar', lang: 'ar', dir: 'rtl', text: era.titleAr }));
      li.appendChild(titleH);

      // description
      li.appendChild(el('p', { class: 'era-body', 'data-lang': 'en', text: era.description }));
      if (era.descriptionAr) li.appendChild(el('p', { class: 'era-body era-body-ar', lang: 'ar', dir: 'rtl', text: era.descriptionAr }));

      list.appendChild(li);
    });
  }

  /* =================================================================
     MIGRATION MAP (SVG overlay of Yemen → Karak stops)
     ================================================================= */
  function renderMap() {
    if (!C.migrationMap) return;
    const note = $('#map-note');
    if (note) {
      note.innerHTML = '';
      note.removeAttribute('data-lang');
      note.appendChild(el('span', { 'data-lang': 'en', text: C.migrationMap.note }));
      if (C.migrationMap.noteAr) {
        note.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: C.migrationMap.noteAr, style: 'display:block;margin-top:0.4rem;font-family:var(--arabic);' }));
      }
    }

    const svg = $('#migration-svg');
    if (!svg) return;

    // remove any previously-rendered overlay
    $$('.mig-overlay', svg).forEach((n) => n.remove());

    const NS = 'http://www.w3.org/2000/svg';
    const g  = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'mig-overlay');

    // dotted migration path between stops
    const stops = C.migrationMap.stops;
    const pathD = stops.map((s, i) => (i === 0 ? `M ${s.x} ${s.y}` : `L ${s.x} ${s.y}`)).join(' ');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', pathD);
    path.setAttribute('class', 'mig-path');
    path.setAttribute('fill', 'none');
    g.appendChild(path);

    // stops with labels
    stops.forEach((s, i) => {
      const halo = document.createElementNS(NS, 'circle');
      halo.setAttribute('cx', s.x); halo.setAttribute('cy', s.y);
      halo.setAttribute('r', '2.8');
      halo.setAttribute('class', 'mig-halo');
      g.appendChild(halo);

      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', s.x); dot.setAttribute('cy', s.y);
      dot.setAttribute('r', '1.2');
      dot.setAttribute('class', 'mig-dot');
      g.appendChild(dot);

      const label = document.createElementNS(NS, 'text');
      // nudge labels off the dot; alternate sides for legibility
      const side = i % 2 === 0 ? 4 : -4;
      label.setAttribute('x', s.x + side);
      label.setAttribute('y', s.y + 0.6);
      label.setAttribute('text-anchor', side > 0 ? 'start' : 'end');
      label.setAttribute('class', 'mig-label');
      label.textContent = s.label;
      g.appendChild(label);

      const num = document.createElementNS(NS, 'text');
      num.setAttribute('x', s.x);
      num.setAttribute('y', s.y - 3);
      num.setAttribute('text-anchor', 'middle');
      num.setAttribute('class', 'mig-num');
      num.textContent = String(i + 1);
      g.appendChild(num);
    });

    svg.appendChild(g);

    // textual legend below the map
    const legend = $('#map-legend');
    if (legend) {
      legend.innerHTML = '';
      stops.forEach((s, i) => {
        const li = el('li', { class: 'map-legend-item' });
        li.appendChild(el('span', { class: 'map-legend-num', text: String(i + 1) }));
        const body = el('div', { class: 'map-legend-body' });
        body.appendChild(el('span', { class: 'map-legend-name', 'data-lang': 'en', text: s.label }));
        body.appendChild(el('span', { class: 'map-legend-name-ar', lang: 'ar', dir: 'rtl', text: s.labelAr }));
        const periodWrap = el('span', { class: 'map-legend-period-wrap' });
        periodWrap.appendChild(el('span', { class: 'map-legend-period', 'data-lang': 'en', text: s.period }));
        if (s.periodAr) periodWrap.appendChild(el('span', { class: 'map-legend-period-ar', lang: 'ar', dir: 'rtl', text: s.periodAr }));
        body.appendChild(periodWrap);
        if (s.description) {
          body.appendChild(el('span', { class: 'map-legend-desc', 'data-lang': 'en', text: s.description }));
        }
        if (s.descriptionAr) {
          body.appendChild(el('span', { class: 'map-legend-desc-ar', lang: 'ar', dir: 'rtl', text: s.descriptionAr }));
        }
        li.appendChild(body);
        legend.appendChild(li);
      });
    }
  }

  /* =================================================================
     ORIGINS
     ================================================================= */
  function renderOrigins() {
    const o = C.origins;
    const lede = $('#origins-intro');
    if (lede) {
      lede.innerHTML = '';
      lede.classList.add('dropcap');
      lede.removeAttribute('data-lang');
      lede.appendChild(el('span', { 'data-lang': 'en', text: o.intro }));
      if (o.introAr) {
        lede.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: o.introAr, style: 'display:block;margin-top:0.6rem;font-family:var(--arabic);' }));
      }
    }

    const mono = $('#origins-monograph');
    if (mono && o.monograph) {
      mono.innerHTML = '';
      mono.removeAttribute('data-lang');

      const enWrap = el('span', { 'data-lang': 'en' });
      enWrap.appendChild(el('em', { text: o.monograph.title }));
      enWrap.appendChild(document.createTextNode(' · '));
      enWrap.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: o.monograph.titleAr }));
      enWrap.appendChild(el('br'));
      enWrap.appendChild(document.createTextNode(`${o.monograph.authors} (${o.monograph.year}). ${o.monograph.note}`));
      mono.appendChild(enWrap);

      if (o.monograph.noteAr) {
        const arWrap = el('span', { lang: 'ar', dir: 'rtl', style: 'display:block;margin-top:0.4rem;font-family:var(--arabic);' });
        arWrap.appendChild(document.createTextNode(`${o.monograph.titleAr} — `));
        arWrap.appendChild(document.createTextNode(o.monograph.noteAr));
        mono.appendChild(arWrap);
      }
    }

    const yemenWrap = $('#origins-yemen');
    if (yemenWrap) {
      yemenWrap.innerHTML = '';
      o.yemeniRoots.forEach((para, i) => {
        const p = el('p', { 'data-lang': 'en', text: para });
        if (i === 0) p.classList.add('dropcap');
        yemenWrap.appendChild(p);
      });
      if (Array.isArray(o.yemeniRootsAr)) {
        o.yemeniRootsAr.forEach((para) => {
          yemenWrap.appendChild(el('p', { lang: 'ar', dir: 'rtl', text: para, style: 'font-family:var(--arabic);' }));
        });
      }
    }

    const palestineWrap = $('#origins-palestine');
    if (palestineWrap) {
      palestineWrap.innerHTML = '';
      o.palestineToJordan.forEach((para, i) => {
        const p = el('p', { 'data-lang': 'en', text: para });
        if (i === 0) p.classList.add('dropcap');
        palestineWrap.appendChild(p);
      });
      if (Array.isArray(o.palestineToJordanAr)) {
        o.palestineToJordanAr.forEach((para) => {
          palestineWrap.appendChild(el('p', { lang: 'ar', dir: 'rtl', text: para, style: 'font-family:var(--arabic);' }));
        });
      }
    }
  }

  /* =================================================================
     TRIBAL TREE (recursive — extensible to arbitrary depth)
     ================================================================= */
  function renderTree() {
    const t = C.tribalTree;
    const note = $('#tree-note');
    if (note) {
      note.innerHTML = '';
      note.removeAttribute('data-lang');
      note.appendChild(el('span', { 'data-lang': 'en', text: t.note }));
      if (t.noteAr) {
        note.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: t.noteAr, style: 'display:block;margin-top:0.5rem;font-family:var(--arabic);' }));
      }
    }

    const container = $('#tree-container');
    if (!container) return;
    container.innerHTML = '';

    // --- legend ---
    if (t.legend) {
      const legendWrap = el('div', { class: 'tree-legend' });
      t.legend.forEach((l) => {
        const item = el('div', { class: 'legend-item' });
        item.appendChild(el('span', { class: `swatch swatch-${l.key}` }));
        const labelSpan = el('span', { class: 'legend-label' });
        labelSpan.appendChild(el('span', { 'data-lang': 'en', text: l.label }));
        if (l.labelAr) {
          labelSpan.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: l.labelAr, style: 'display:block;font-family:var(--arabic);font-size:0.9em;' }));
        }
        item.appendChild(labelSpan);
        legendWrap.appendChild(item);
      });
      container.appendChild(legendWrap);
    }

    // --- the recursive tree itself ---
    const treeRoot = el('ul', { class: 'tree-ul' });
    treeRoot.appendChild(buildNodeLi(t.root));
    container.appendChild(treeRoot);
  }

  function buildNodeLi(node) {
    const li = el('li', { class: 'tree-li branch-' + (node.branch || 'common') });
    li.appendChild(buildNodeCard(node));
    if (node.children && node.children.length > 0) {
      const ul = el('ul');
      node.children.forEach((child) => ul.appendChild(buildNodeLi(child)));
      li.appendChild(ul);
    }
    return li;
  }

  function buildNodeCard(node) {
    const classes = ['tree-card', 'branch-' + (node.branch || 'common')];
    if (node.placeholder) classes.push('is-placeholder');

    const card = el('div', {
      class: classes.join(' '),
      tabindex: '0',
      role: 'button',
      'aria-expanded': 'false',
      'data-id': node.id || ''
    });

    // bilingual name block
    card.appendChild(el('span', { class: 'card-ar', lang: 'ar', dir: 'rtl', text: node.nameAr }));
    card.appendChild(el('span', { class: 'card-en', 'data-lang': 'en', text: node.nameEn }));
    if (node.dates) card.appendChild(el('span', { class: 'card-dates', text: node.dates }));

    // branch badge (only when meaningful) — badges carry Arabic equivalents too
    if (node.branch === 'yahya') {
      const b = el('span', { class: 'card-badge badge-yahya' });
      b.appendChild(el('span', { 'data-lang': 'en', text: "Yahya's line" }));
      b.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: 'فرع يحيى' }));
      card.appendChild(b);
    }
    if (node.branch === 'saleh') {
      const b = el('span', { class: 'card-badge badge-saleh' });
      b.appendChild(el('span', { 'data-lang': 'en', text: "Saleh's line" }));
      b.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: 'فرع صالح' }));
      card.appendChild(b);
    }
    if (node.branch === 'gap') {
      const b = el('span', { class: 'card-badge badge-gap' });
      b.appendChild(el('span', { 'data-lang': 'en', text: 'Gap in the record' }));
      b.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: 'فراغ في السجل' }));
      card.appendChild(b);
    }

    if (node.role) {
      const r = el('span', { class: 'card-role' });
      r.appendChild(el('span', { 'data-lang': 'en', text: node.role }));
      if (node.roleAr) r.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: node.roleAr, style: 'display:block;margin-top:0.3rem;' }));
      card.appendChild(r);
      // Expand-hint chevron: subtle affordance showing the card is interactive
      card.appendChild(el('span', { class: 'card-expand-hint', 'aria-hidden': 'true' }));
    }

    const toggle = () => {
      const open = card.classList.toggle('expanded');
      card.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });

    return card;
  }

  /* =================================================================
     TIMELINE
     ================================================================= */
  function renderTimeline() {
    const list = $('#timeline-list');
    if (!list) return;
    list.innerHTML = '';

    C.timeline.forEach((entry) => {
      const li = el('li', { class: 't-item', tabindex: '0' });
      li.appendChild(el('span', { class: 't-year', text: entry.year }));
      li.appendChild(el('span', { class: 't-dot', 'aria-hidden': 'true' }));

      const title = el('p', { class: 't-title' });
      title.appendChild(el('span', { 'data-lang': 'en', text: entry.title }));
      if (entry.titleAr) title.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: entry.titleAr, style: 'display:block;font-family:var(--arabic);color:var(--accent);font-weight:500;' }));
      if (entry.label) title.appendChild(el('span', { class: 't-label', text: entry.label }));
      li.appendChild(title);

      const body = el('div', { class: 't-body' });
      body.appendChild(el('p', { 'data-lang': 'en', text: entry.description, style: 'margin:0;' }));
      if (entry.descriptionAr) body.appendChild(el('p', { lang: 'ar', dir: 'rtl', text: entry.descriptionAr, style: 'margin:0.5rem 0 0 0;' }));
      if (entry.sources && entry.sources.length) {
        const s = el('span', { class: 't-sources' });
        s.appendChild(document.createTextNode('Sources: '));
        entry.sources.forEach((src) => s.appendChild(el('span', { text: src })));
        body.appendChild(s);
      }
      li.appendChild(body);

      const toggle = () => li.classList.toggle('open');
      li.addEventListener('click', toggle);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
      list.appendChild(li);
    });
  }

  /* =================================================================
     FIGURES
     ================================================================= */
  function renderFigures() {
    const grid = $('#figure-grid');
    if (!grid) return;
    grid.innerHTML = '';

    C.figures.forEach((f) => {
      const card = el(
        'article',
        { class: 'figure-card', tabindex: '0', role: 'button', 'data-figure-id': f.id }
      );
      card.appendChild(el('p', { class: 'f-ar', lang: 'ar', dir: 'rtl', text: f.nameAr }));
      card.appendChild(el('h3', { class: 'f-en', 'data-lang': 'en', text: f.nameEn }));
      if (f.dates) card.appendChild(el('p', { class: 'f-dates', text: f.dates }));
      card.appendChild(el('p', { class: 'f-short', 'data-lang': 'en', text: f.short }));
      if (f.shortAr) card.appendChild(el('p', { class: 'f-short f-short-ar', lang: 'ar', dir: 'rtl', text: f.shortAr }));

      card.addEventListener('click', () => openModal(f));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(f); }
      });
      grid.appendChild(card);
    });
  }

  /* =================================================================
     REVOLT 1910
     ================================================================= */
  function renderRevolt() {
    const r = C.revolt1910;
    const intro = $('#revolt-intro');
    if (intro) {
      intro.innerHTML = '';
      intro.removeAttribute('data-lang');
      intro.appendChild(el('span', { 'data-lang': 'en', text: r.intro }));
      if (r.introAr) {
        intro.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: r.introAr, style: 'display:block;margin-top:0.5rem;font-family:var(--arabic);' }));
      }
    }

    const makeList = (id, items) => {
      const ul = $(id);
      if (!ul) return;
      ul.innerHTML = '';
      items.forEach((m) => {
        const li = el('li');
        li.appendChild(el('span', { class: 'r-ar', lang: 'ar', dir: 'rtl', text: m.nameAr }));
        li.appendChild(el('span', { class: 'r-en', 'data-lang': 'en', text: m.nameEn }));
        if (m.note) li.appendChild(el('span', { class: 'r-note', 'data-lang': 'en', text: m.note }));
        if (m.noteAr) li.appendChild(el('span', { class: 'r-note r-note-ar', lang: 'ar', dir: 'rtl', text: m.noteAr, style: 'font-family:var(--arabic);' }));
        ul.appendChild(li);
      });
    };
    makeList('#revolt-martyrs', r.martyrs);
    makeList('#revolt-imprisoned', r.imprisoned);

    const outro = $('#revolt-outro');
    if (outro) {
      outro.innerHTML = '';
      outro.removeAttribute('data-lang');
      outro.appendChild(el('span', { 'data-lang': 'en', text: r.outro + ' ' }));
      if (r.outroAr) {
        outro.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: r.outroAr, style: 'display:block;margin-top:0.4rem;font-family:var(--arabic);font-style:normal;' }));
      }
      if (r.sources && r.sources.length) {
        const srcSpan = el('span', { style: 'display:block; margin-top:0.5rem; font-size:0.8rem; font-style:normal;' });
        srcSpan.appendChild(document.createTextNode('Sources: '));
        r.sources.forEach((s) => {
          srcSpan.appendChild(el('span', { text: s, style: 'background:var(--bg-deeper);padding:0.1rem 0.4rem;border-radius:2px;margin-right:0.3rem;' }));
        });
        outro.appendChild(srcSpan);
      }
    }
  }

  /* =================================================================
     FIVE TRIBES
     ================================================================= */
  function renderFiveTribes() {
    const f = C.fiveTribes;
    const intro = $('#fivetribes-intro');
    if (intro) {
      intro.innerHTML = '';
      intro.removeAttribute('data-lang');
      intro.appendChild(el('span', { 'data-lang': 'en', text: f.intro }));
      if (f.introAr) {
        intro.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: f.introAr, style: 'display:block;margin-top:0.5rem;font-family:var(--arabic);' }));
      }
    }

    const grid = $('#tribe-grid');
    if (!grid) return;
    grid.innerHTML = '';
    f.tribes.forEach((t) => {
      const isPrimary = t.nameEn === 'Saraireh';
      const card = el('article', { class: 'tribe-card' + (isPrimary ? ' primary' : '') });
      card.appendChild(el('h4', { class: 'tribe-en', 'data-lang': 'en', text: t.nameEn }));
      card.appendChild(el('p', { class: 'tribe-ar', lang: 'ar', dir: 'rtl', text: t.nameAr }));
      card.appendChild(el('p', { class: 'tribe-note', 'data-lang': 'en', text: t.note }));
      if (t.noteAr) card.appendChild(el('p', { class: 'tribe-note', lang: 'ar', dir: 'rtl', text: t.noteAr }));
      grid.appendChild(card);
    });
  }

  /* =================================================================
     SOURCES & DISPUTES
     ================================================================= */
  function renderSourcesAndDisputes() {
    const sl = $('#sources-list');
    if (sl) {
      sl.innerHTML = '';
      C.sources.forEach((s) => {
        const li = el('li');
        li.appendChild(el('span', { class: 's-code', text: s.code }));
        li.appendChild(el('span', { class: 's-name', 'data-lang': 'en', text: s.nameEn }));
        if (s.nameAr) li.appendChild(el('span', { class: 's-name-ar', lang: 'ar', dir: 'rtl', text: s.nameAr }));
        if (s.note) li.appendChild(el('p', { class: 's-note', 'data-lang': 'en', text: s.note, style: 'margin:0.35rem 0 0 0;' }));
        if (s.noteAr) li.appendChild(el('p', { class: 's-note s-note-ar', lang: 'ar', dir: 'rtl', text: s.noteAr, style: 'margin:0.3rem 0 0 0;font-family:var(--arabic);' }));
        sl.appendChild(li);
      });
    }

    const dl = $('#disputes-list');
    if (dl) {
      dl.innerHTML = '';
      C.disputes.forEach((d) => {
        const li = el('li');
        const h = el('h4', { class: 'd-title' });
        h.appendChild(el('span', { 'data-lang': 'en', text: d.title }));
        if (d.titleAr) h.appendChild(el('span', { lang: 'ar', dir: 'rtl', text: d.titleAr, style: 'display:block;font-family:var(--arabic);color:var(--accent);margin-top:0.2rem;' }));
        li.appendChild(h);
        li.appendChild(el('p', { class: 'd-body', 'data-lang': 'en', text: d.description }));
        if (d.descriptionAr) li.appendChild(el('p', { class: 'd-body', lang: 'ar', dir: 'rtl', text: d.descriptionAr }));
        dl.appendChild(li);
      });
    }
  }

  /* =================================================================
     MODAL (figure bios)
     ================================================================= */
  const modal = $('#figure-modal');
  function openModal(f) {
    $('#modal-ar').textContent = f.nameAr;
    const mt = $('#modal-title');
    mt.innerHTML = '';
    mt.setAttribute('data-lang', 'en');
    mt.textContent = f.nameEn;
    $('#modal-dates').textContent = f.dates || '';
    const mb = $('#modal-body');
    mb.innerHTML = '';
    mb.setAttribute('data-lang', 'en');
    mb.textContent = f.long;
    // append Arabic long bio if present
    const existingArBio = $('.modal-body-ar');
    if (existingArBio) existingArBio.remove();
    if (f.longAr) {
      const arP = el('p', { class: 'modal-body modal-body-ar', lang: 'ar', dir: 'rtl', text: f.longAr });
      mb.parentNode.insertBefore(arP, mb.nextSibling);
    }
    const sHost = $('#modal-sources');
    sHost.innerHTML = '';
    (f.sources || []).forEach((s) => {
      sHost.appendChild(el('span', { class: 's-tag', text: s }));
    });
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('.modal-close', modal).focus();
  }
  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  $$('[data-close="modal"]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal();
  });

  /* =================================================================
     LANGUAGE TOGGLE (EN / Both / AR)  — persisted in localStorage
     ================================================================= */
  const langButtons = $$('.lang-toggle button');
  const htmlEl = document.documentElement;

  function applyLangMode(mode) {
    if (!['both', 'en', 'ar'].includes(mode)) mode = 'both';
    htmlEl.classList.remove('lang-both', 'lang-en', 'lang-ar');
    htmlEl.classList.add('lang-' + mode);
    langButtons.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.langMode === mode ? 'true' : 'false');
    });
    try { localStorage.setItem('saraireh-lang', mode); } catch (e) { /* ignore */ }
  }

  // restore saved preference (default: both)
  let savedMode = 'both';
  try { savedMode = localStorage.getItem('saraireh-lang') || 'both'; } catch (e) { /* ignore */ }
  applyLangMode(savedMode);

  langButtons.forEach((b) => {
    b.addEventListener('click', () => applyLangMode(b.dataset.langMode));
  });

  /* =================================================================
     NAV TOGGLE (mobile)
     ================================================================= */
  const toggle = $('.nav-toggle');
  const navLinks = $('#nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.nav-links a').forEach((a) =>
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  /* =================================================================
     INIT
     ================================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    try {
      renderContext();
      renderOrigins();
      renderMap();
      renderTree();
      renderTimeline();
      renderFigures();
      renderRevolt();
      renderFiveTribes();
      renderSourcesAndDisputes();
    } catch (err) {
      console.error('Render error:', err);
    }
  });
})();
      renderFigures();
      renderRevolt();
      renderFiveTribes();
      renderSourcesAndDisputes();
    } catch (e) {
      console.error('[Saraireh] Init error:', e);
    }
  });

})();
