/* Home page behaviour: ministry/sector explorer, State map, high-value carousel, publications. */
(function () {
  const D = window.PAIMANA_DATA, F = window.PAIMANA_FMT, R = window.PAIMANA_REPORTS;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const crS = (v) => `${F.cr(v)}<small> cr</small>`;
  const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------------- Ministry / sector explorer ---------------- */
  const list = document.getElementById('exList');
  const detail = document.getElementById('exDetail');
  const qIn = document.getElementById('xpQ');
  const sortSel = document.getElementById('xpSort');
  const emptyMsg = document.getElementById('xpEmpty');
  const ALL = '__all';
  const TOTAL = D.aggregate(D.projects);
  let by = 'ministry', sortBy = 'count', currentKey = ALL, items = [];

  const initials = (s) => s.replace(/^(Ministry|Department) of /, '').split(/[\s,&/-]+/)
    .filter((w) => w && !/^(and|of|the|RD|GR)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const METRIC = {
    count: { val: (g) => g.agg.count, fmt: (v) => F.n(v), hint: 'projects' },
    rev: { val: (g) => g.agg.rev, fmt: (v) => F.cr(v) + ' cr', hint: 'revised cost' },
    late: { val: (g) => g.agg.timeOverrun / g.agg.count * 100, fmt: (v) => v.toFixed(0) + '%', hint: 'running late' },
    esc: { val: (g) => (g.agg.rev - g.agg.orig) / g.agg.orig * 100, fmt: (v) => '+' + v.toFixed(1) + '%', hint: 'cost increase' },
  };

  function buildGroups(kind) {
    const g = D.groupBy(D.projects, kind);
    return [...g.entries()].map(([k, rows]) => {
      const m = kind === 'ministry' ? D.ministries.find((x) => x.code === k) : null;
      const label = m ? m.name : k;
      return { key: k, label, av: m ? initials(m.name) : initials(k), rows, agg: D.aggregate(rows) };
    });
  }
  const GROUPS = { ministry: buildGroups('ministry'), sector: buildGroups('sector') };
  document.getElementById('xpNMin').textContent = GROUPS.ministry.length;
  document.getElementById('xpNSec').textContent = GROUPS.sector.length;

  function renderList() {
    const M = METRIC[sortBy];
    const q = qIn.value.trim().toLowerCase();
    const gs = [...GROUPS[by]].sort((a, b) => M.val(b) - M.val(a));
    const max = Math.max(...gs.map(M.val));
    const shown = gs.filter((g) => !q || g.label.toLowerCase().includes(q) || g.key.toLowerCase().includes(q));
    const allLabel = by === 'ministry' ? 'All ministries & departments' : 'All sectors';
    items = [{ key: ALL, label: allLabel, rows: D.projects, agg: TOTAL }, ...gs];
    list.setAttribute('aria-label', by === 'ministry' ? 'Ministries' : 'Sectors');
    qIn.placeholder = by === 'ministry' ? 'Search ministries' : 'Search sectors';
    // Secondary line shows what the ranking value does not, so nothing is repeated
    const subOf = (g) => {
      const a = g.agg, spent = `${(a.exp / a.rev * 100).toFixed(0)}% spent`;
      if (sortBy === 'count') return `${F.cr(a.rev)} cr · ${spent}`;
      if (sortBy === 'late') return `${F.n(a.timeOverrun)} of ${F.n(a.count)} projects · ${spent}`;
      return `${F.n(a.count)} projects · ${spent}`;
    };
    const ALL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
    const row = (g) => {
      const isAll = g.key === ALL;
      const v = isAll ? null : M.val(g);
      const sel = g.key === currentKey;
      if (isAll) {
        return `<button type="button" class="xp-item is-all${by === 'sector' ? ' has-ic' : ''}" role="option" data-key="${ALL}" aria-selected="${sel}" tabindex="${sel ? 0 : -1}">
          ${by === 'sector' ? `<span class="xp-ic xp-ic-all">${ALL_ICON}</span>` : ''}<span class="xp-main"><span class="t">${esc(g.label)}</span><span class="s">${gs.length} ${by === 'ministry' ? 'ministries & departments' : 'sectors'} · ${F.cr(g.agg.rev)} cr</span></span>
          <span class="v"><b>${F.n(g.agg.count)}</b><small>projects</small></span>
        </button>`;
      }
      const ic = by === 'sector' && window.PAIMANA_SECTOR_ICON ? window.PAIMANA_SECTOR_ICON(g.key) : null;
      return `<button type="button" class="xp-item${ic ? ' has-ic hv-' + ic.group : ''}" role="option" data-key="${esc(g.key)}" aria-selected="${sel}" tabindex="${sel ? 0 : -1}" aria-label="${esc(g.label)}: ${M.fmt(v)} ${M.hint}">
        ${ic ? `<span class="xp-ic">${ic.svg}</span>` : ''}<span class="xp-main">
          <span class="t">${esc(g.label)}</span>
          <span class="s">${subOf(g)}</span>
        </span>
        <span class="v"><b>${M.fmt(v)}</b><small>${M.hint}</small></span>
        <span class="bar" aria-hidden="true"><i style="width:${Math.max(2, v / max * 100).toFixed(1)}%"></i></span>
      </button>`;
    };
    list.innerHTML = row(items[0]) + shown.map((g) => row(g)).join('');
    emptyMsg.hidden = shown.length > 0;
    list.querySelectorAll('.xp-item').forEach((b) => b.addEventListener('click', (e) => select(b.dataset.key, e.detail > 0)));
  }

  list.addEventListener('keydown', (e) => {
    const btns = [...list.querySelectorAll('.xp-item')];
    let i = btns.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') i++; else if (e.key === 'ArrowUp') i--;
    else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = btns.length - 1; else return;
    e.preventDefault();
    const n = btns[Math.max(0, Math.min(btns.length - 1, i))];
    n.focus(); select(n.dataset.key);
  });

  function select(key, fromTap) {
    currentKey = key;
    list.querySelectorAll('.xp-item').forEach((b) => {
      const on = b.dataset.key === key;
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    });
    renderDetail(items.find((g) => g.key === key));
    // On phones the detail sits below the list: bring it into view after a tap
    if (fromTap && window.matchMedia('(max-width:960px)').matches) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderDetail(g) {
    const a = g.agg, isAll = g.key === ALL;
    const escPct = (a.rev - a.orig) / a.orig * 100;
    const spentPct = a.exp / a.rev * 100;
    const latePct = a.timeOverrun / a.count * 100;
    const share = a.count / TOTAL.count * 100;
    // Breakdown: sectors within a ministry, ministries within a sector
    const otherKey = by === 'ministry' ? 'sector' : 'ministry';
    const mix = [...D.groupBy(g.rows, otherKey).entries()].map(([k, r]) => ({ k, n: r.length }))
      .sort((x, y) => y.n - x.n);
    // A single-sector ministry (or single-ministry sector) gets a State breakdown instead
    const mixKey = mix.length > 1 ? otherKey : 'state';
    const mixRows = mix.length > 1 ? mix : [...D.groupBy(g.rows, 'state').entries()].map(([k, r]) => ({ k, n: r.length })).sort((x, y) => y.n - x.n);
    const mixLabel = (k) => mixKey === 'ministry' ? (D.ministries.find((m) => m.code === k) || { name: k }).name : mixKey === 'state' ? D.states[k] : k;
    const mixTitle = mixKey === 'state' ? 'Top States / UTs' : mixKey === 'ministry' ? 'Ministries in this sector' : isAll ? 'Largest sectors' : 'Sectors covered';
    // Revision status
    let both = 0, timeOnly = 0, costOnly = 0, none = 0;
    for (const p of g.rows) {
      if (p.timeRevised && p.costRevised) both++; else if (p.timeRevised) timeOnly++; else if (p.costRevised) costOnly++; else none++;
    }
    const seg = [
      { n: none, cls: 'ok', label: 'No revision' },
      { n: timeOnly, cls: 'time', label: 'Schedule revised' },
      { n: costOnly, cls: 'cost', label: 'Cost revised' },
      { n: both, cls: 'both', label: 'Both revised' },
    ];
    const top = [...g.rows].sort((x, y) => y.rev - x.rev).slice(0, 4);
    const lateTone = latePct >= 45 ? 'crit' : latePct >= 25 ? 'warn' : 'good';
    const origMark = Math.min(100, a.orig / a.rev * 100);

    detail.innerHTML = `
      <header class="xd-head">
        <div class="xd-title">
          <p class="xd-kicker">${isAll ? 'Whole portfolio' : `${by === 'ministry' ? 'Ministry / Department' : 'Sector'} · ${share.toFixed(1)}% of all projects`}</p>
          <h3>${esc(g.label)}</h3>
          <p class="xd-sub">${isAll ? 'Central Sector infrastructure projects costing ₹150 crore & above' : `Spread across ${mix.length} ${otherKey === 'ministry' ? (mix.length === 1 ? 'ministry' : 'ministries') : (mix.length === 1 ? 'sector' : 'sectors')}`} · as of ${D.asOfLabel}</p>
        </div>
      </header>

      <div class="xd-stats">
        <div class="xs">
          <span class="xs-l">Projects</span>
          <span class="xs-v">${F.n(a.count)}</span>
          <span class="xs-s">${isAll ? `${GROUPS.ministry.length} ministries · ${GROUPS.sector.length} sectors` : `${share.toFixed(1)}% of ${F.n(TOTAL.count)}`}</span>
        </div>
        <div class="xs">
          <span class="xs-l">Revised cost</span>
          <span class="xs-v">${crS(a.rev)}</span>
          <span class="xs-s"><span class="delta ${escPct > 0.05 ? 'up' : ''}">${escPct > 0.05 ? '▲ ' + escPct.toFixed(1) + '%' : 'No change'}</span> vs ${F.cr(a.orig)} cr original</span>
        </div>
        <div class="xs xs-ring">
          <span class="ring" style="--p:${spentPct.toFixed(1)}" aria-hidden="true"><b>${spentPct.toFixed(0)}%</b></span>
          <span class="xs-body">
            <span class="xs-l">Spent so far</span>
            <span class="xs-v">${crS(a.exp)}</span>
            <span class="xs-s">of revised cost</span>
          </span>
        </div>
        <div class="xs">
          <span class="xs-l">Running late</span>
          <span class="xs-v">${F.n(a.timeOverrun)} <span class="tone tone-${lateTone}">${latePct.toFixed(0)}%</span></span>
          <span class="xs-s">past original completion date</span>
        </div>
      </div>

      <div class="xd-grid">
        <section class="xd-block">
          <h4>Where the money stands</h4>
          <div class="money" role="img" aria-label="Spent ${F.cr(a.exp)} crore of ${F.cr(a.rev)} crore revised cost; original cost ${F.cr(a.orig)} crore">
            <span class="money-bar"><i class="spent" style="width:${spentPct.toFixed(1)}%"></i><span class="orig" style="left:${origMark.toFixed(1)}%"><em>Original</em></span></span>
          </div>
          <ul class="keys">
            <li><i class="k-spent"></i>Spent <b>${F.cr(a.exp)} cr</b></li>
            <li><i class="k-left"></i>Still to spend <b>${F.cr(a.rev - a.exp)} cr</b></li>
            <li><i class="k-orig"></i>Original cost <b>${F.cr(a.orig)} cr</b></li>
          </ul>
        </section>
        <section class="xd-block">
          <h4>Cost and schedule revisions</h4>
          <div class="stack" role="img" aria-label="${seg.map((s) => `${s.label} ${s.n}`).join(', ')}">
            ${seg.filter((s) => s.n).map((s) => `<i class="st-${s.cls}" style="flex:${s.n}" title="${s.label}: ${F.n(s.n)}"></i>`).join('')}
          </div>
          <ul class="keys">
            ${seg.map((s) => `<li><i class="k-${s.cls}"></i>${s.label} <b>${F.n(s.n)}</b></li>`).join('')}
          </ul>
        </section>
      </div>

      <div class="xd-grid xd-grid-b">
        <section class="xd-block">
          <h4>Largest projects</h4>
          <ol class="xd-top">
            ${top.map((p, i) => `<li>
              <span class="rk">${i + 1}</span>
              <span class="nm"><b>${esc(p.name)}</b><small>${esc(D.states[p.state])} · ${esc(p.agency)}</small></span>
              <span class="amt"><b>${F.cr(p.rev)} cr</b><span class="mini" title="${p.physical.toFixed(0)}% physical progress"><i style="width:${p.physical.toFixed(0)}%"></i></span><small>${p.physical.toFixed(0)}% built</small></span>
            </li>`).join('')}
          </ol>
        </section>
        <section class="xd-block">
          <h4>${mixTitle}</h4>
          <ul class="mix">
            ${mixRows.slice(0, 6).map((m) => `<li><span>${esc(mixLabel(m.k))}</span><b>${F.n(m.n)}</b><span class="mix-bar"><i style="width:${(m.n / mixRows[0].n * 100).toFixed(1)}%"></i></span></li>`).join('')}
          </ul>
          ${mixRows.length > 6 ? `<p class="xd-more">+ ${mixRows.length - 6} more</p>` : ''}
        </section>
      </div>
      <p class="xd-foot">₹ in crore. Costs are the latest reported by implementing agencies.</p>`;
  }

  document.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => {
    if (by === b.dataset.by) return;
    by = b.dataset.by; currentKey = ALL; qIn.value = '';
    document.querySelectorAll('[data-by]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    renderList(); select(ALL);
  }));
  qIn.addEventListener('input', renderList);
  qIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); const f = list.querySelectorAll('.xp-item')[1] || list.querySelector('.xp-item'); f.focus(); select(f.dataset.key); }
  });
  sortSel.addEventListener('change', () => { sortBy = sortSel.value; renderList(); });
  renderList(); select(ALL);

  /* ---------------- State map ---------------- */
  const byState = D.groupBy(D.projects, 'state');
  const counts = {};
  byState.forEach((rows, k) => { counts[k] = rows.length; });
  const panel = document.getElementById('statePanel');
  let selected = null;

  function statePanel(code) {
    if (!code) {
      const ranked = [...byState.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 10);
      const max = ranked[0][1].length;
      panel.innerHTML = `
        <div><h3>All States &amp; UTs</h3><p class="muted" style="font-size:.8125rem">${byState.size} States / UTs with projects · select one on the map</p></div>
        <dl class="kpis">
          <div class="kpi"><dt>Projects</dt><dd>${F.n(D.official.count)}</dd></div>
          <div class="kpi"><dt>Revised cost</dt><dd>${F.lakhCr(D.official.rev)}</dd></div>
        </dl>
        <div class="muted" style="font-size:.75rem;font-weight:600">TOP 10 BY NUMBER OF PROJECTS</div>
        <ul class="top-list">${ranked.map(([k, rows]) => `<li><button type="button" data-st="${k}"><span>${esc(D.states[k])}</span><span class="tb" style="width:${(rows.length / max * 100).toFixed(0)}%"></span></button><span class="n">${rows.length}</span></li>`).join('')}</ul>`;
      panel.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => { selected = b.dataset.st; map.select(selected); statePanel(selected); }));
      return;
    }
    const rows = byState.get(code) || [];
    const a = D.aggregate(rows);
    const sec = [...D.groupBy(rows, 'sector').entries()].sort((x, y) => y[1].length - x[1].length).slice(0, 5);
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
        <div><h3>${esc(D.states[code])}</h3><p class="muted" style="font-size:.8125rem">as of ${D.asOfLabel}</p></div>
        <button type="button" class="btn btn-ghost btn-sm" id="stClear">All States</button>
      </div>
      <dl class="kpis">
        <div class="kpi"><dt>Projects</dt><dd>${F.n(a.count)}</dd></div>
        <div class="kpi"><dt>Revised cost</dt><dd>${crS(a.rev)}</dd></div>
        <div class="kpi"><dt>Expenditure</dt><dd>${crS(a.exp)}</dd></div>
        <div class="kpi"><dt>Time overrun</dt><dd>${F.n(a.timeOverrun)}<small> projects</small></dd></div>
      </dl>
      <div class="muted" style="font-size:.75rem;font-weight:600">BY SECTOR</div>
      <ul class="top-list">${sec.map(([k, r]) => `<li><span style="display:grid;grid-template-columns:130px 1fr;gap:8px;align-items:center"><span>${esc(k)}</span><span class="tb" style="width:${(r.length / sec[0][1].length * 100).toFixed(0)}%"></span></span><span class="n">${r.length}</span></li>`).join('')}</ul>
      <a class="link-arrow" href="public-dashboard.html?state=${code}">View ${esc(D.states[code])} in dashboard ${ARROW}</a>`;
    panel.querySelector('#stClear').addEventListener('click', () => { selected = null; map.select(null); statePanel(null); });
  }

  const mapEl = document.getElementById('homeMap');
  let map;
  const drawMap = () => {
    map = window.drawIndiaMap(mapEl, counts, {
      names: D.states, selected, legendEl: document.getElementById('homeLegend'),
      onSelect: (c) => { selected = c; statePanel(c); },
    });
  };
  drawMap();
  statePanel(null);
  document.addEventListener('paimana:theme', drawMap);

  /* ---------------- High-value projects ---------------- */
  const track = document.getElementById('hvTrack');
  track.innerHTML = window.PAIMANA_HIGH_VALUE.map((p) => {
    const diff = p.rev - p.orig;
    const ic = window.PAIMANA_SECTOR_ICON ? window.PAIMANA_SECTOR_ICON(p.sector) : { group: 'built', svg: '' };
    return `<article class="hv-card hv-${ic.group}">
      <div class="hv-head"><span class="hv-ic">${ic.svg}</span><div class="hv-meta"><div class="sec">${esc(p.sector)}</div><div class="ag">${esc(p.agency)}</div></div></div>
      <h3 title="${esc(p.name)}">${esc(p.name)}</h3>
      <div class="hv-prog"><div class="lab"><span>Physical progress</span><b>${p.progress}%</b></div><div class="track" role="progressbar" aria-valuenow="${p.progress}" aria-valuemin="0" aria-valuemax="100" aria-label="Physical progress"><i style="width:${p.progress}%"></i></div></div>
      <dl>
        <div><dt>Original cost</dt><dd>${F.cr(p.orig)} cr</dd></div>
        <div><dt>Latest revised cost</dt><dd class="${diff > 0 ? 'up' : diff < 0 ? 'dn' : ''}">${F.cr(p.rev)} cr</dd></div>
        <div style="grid-column:1/-1"><dt>Latest revised completion</dt><dd>${p.completion}</dd></div>
      </dl>
    </article>`;
  }).join('');
  const step = () => track.querySelector('.hv-card').getBoundingClientRect().width + 20;
  document.getElementById('hvPrev').addEventListener('click', () => track.scrollBy({ left: -step() * 2, behavior: 'smooth' }));
  document.getElementById('hvNext').addEventListener('click', () => track.scrollBy({ left: step() * 2, behavior: 'smooth' }));

  /* ---------------- Publications ---------------- */
  const DL = '<span class="dl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg></span>';
  const yr = (r) => { const [a] = r.fy.split('-'); const m = ['January', 'February', 'March'].includes(r.period); return m ? +a + 1 : +a; };
  const pdf = (r, kind) => `<a class="pdf-row" href="${r.url}" target="_blank" rel="noopener"><span class="pdf-ic">PDF</span><span><strong>${kind} — ${r.period} ${yr(r)}</strong><small>FY ${r.fy} · opens in new tab</small></span>${DL}</a>`;
  document.getElementById('pubFlash').innerHTML = R.flash.slice(0, 5).map((r) => `<li>${pdf(r, 'Flash Report')}</li>`).join('');
  document.getElementById('pubPerf').innerHTML = pdf(R.performance[0], 'Review Report');
  document.getElementById('heroFlash').href = R.flash[0].url;
  document.getElementById('heroFlash').target = '_blank';

  const news = [
    ...R.flash.slice(0, 3).map((r) => ({ r, cat: 'Project Monitoring', t: 'Monthly Flash Report' })),
    ...R.performance.slice(0, 2).map((r) => ({ r, cat: 'Performance Monitoring', t: 'Monthly Review Report' })),
    ...R.quarterly.slice(0, 1).map((r) => ({ r, cat: 'Project Monitoring', t: 'Quarterly Report ' + r.period })),
  ];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const sortKey = (r) => yr(r) * 12 + (MONTHS.indexOf(r.period) >= 0 ? MONTHS.indexOf(r.period) : 5);
  news.sort((a, b) => sortKey(b.r) - sortKey(a.r) || (a.cat < b.cat ? 1 : -1));
  document.getElementById('whatsNew').innerHTML = news.slice(0, 5).map(({ r, cat, t }, i) => {
    const mi = MONTHS.indexOf(r.period);
    return `<li><a href="${r.url}" target="_blank" rel="noopener">
      <span class="wn-date"><b>${mi >= 0 ? MONTHS[mi].slice(0, 3) : 'Q1'}</b><span>${yr(r)}</span></span>
      <span class="wn-body"><span class="wn-cat"><small>${cat}</small>${i < 2 ? '<span class="badge badge-new">New</span>' : ''}</span><strong>${t}${mi >= 0 ? ', ' + r.period + ' ' + yr(r) : ''}</strong></span>
    </a></li>`;
  }).join('');
})();
