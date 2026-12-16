/* Public Dashboard — same content as the live PAIMANA Public Dashboard
   (https://paimana-proj.mospi.gov.in/Home/PublicDashboardNew):
   filters Sector / Ministry / State / Project cost / Month & Year, four tiles that open the
   Project Overview list, and four panels (Sector-wise, Cost Overview, Physical Progress,
   State-wise), each with Charts / Data views and CSV / Excel downloads.

   Data: assets/data/live/<YYYY-MM>.js, captured from the live dashboard API
   (GetTileData + GetDashboardTileDataforChart). Unfiltered views use the API's own totals;
   filtered views are added up from the project rows of that month. */
(function () {
  const META = window.PAIMANA_LIVE_META, F = window.PAIMANA_FMT;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const crS = (v) => `₹ ${F.n(v)}`;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthLabel = (mm) => { const [y, m] = mm.split('-'); return `${MONTHS[+m - 1]} ${y}`; };

  /* ---------------- Month data (lazy-loaded) ---------------- */
  const CACHE = {}, WAIT = {};
  window.PAIMANA_LIVE = { add(mm, d) { CACHE[mm] = d; (WAIT[mm] || []).forEach((f) => f(d)); delete WAIT[mm]; } };
  function loadMonth(mm) {
    if (CACHE[mm]) return Promise.resolve(CACHE[mm]);
    return new Promise((res, rej) => {
      if (WAIT[mm]) { WAIT[mm].push(res); return; }
      WAIT[mm] = [res];
      const s = document.createElement('script');
      s.src = `assets/data/live/${mm}.js`;
      s.onerror = () => { delete WAIT[mm]; rej(new Error('Could not load ' + mm)); };
      document.head.appendChild(s);
    });
  }

  /* ---------------- Lookups ---------------- */
  const SECTORS = META.sectors, MINS = META.ministries, STATES = META.states; // [id, name]
  const byName = (list, name) => list.findIndex(([, n]) => n.toLowerCase() === String(name).toLowerCase());
  const sectorName = (v) => (typeof v === 'number' ? SECTORS[v][1] : v);
  const ministryName = (v) => (typeof v === 'number' ? MINS[v][1] : v);
  // Links from the Home page use short codes; accept codes, live ids or names.
  const MIN_CODE = { MoRTH: 'Ministry of Road Transport & Highways', MoR: 'Ministry of Railways', MoPNG: 'Ministry of Petroleum & Natural Gas', MoP: 'Ministry of Power', MoC: 'Ministry of Coal', MoHUA: 'Ministry of Housing & Urban Affairs', MoPSW: 'Ministry of Ports, Shipping and Waterways', DWR: 'Department of Water Resources, River Development & GR', MoS: 'Ministry of Steel', MoHFW: 'Ministry of Health & Family Welfare', DoT: 'Department of Telecommunications', MoCA: 'Ministry of Civil Aviation', DHE: 'Department of Higher Education', DPIIT: 'Department for Promotion of Industry & Internal Trade', MoM: 'Ministry of Mines', MoLE: 'Ministry of Labour and Employment' };
  const ST_CODE = { AN: 'Andaman & Nicobar', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CT: 'Chhattisgarh', DL: 'Delhi', DN: 'Dadra & Nagar Haveli and Daman & Diu', GA: 'Goa', GJ: 'Gujarat', HP: 'Himachal Pradesh', HR: 'Haryana', JH: 'Jharkhand', JK: 'Jammu & Kashmir', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep', MH: 'Maharashtra', ML: 'Meghalaya', MN: 'Manipur', MP: 'Madhya Pradesh', MZ: 'Mizoram', NL: 'Nagaland', OR: 'Odisha', PB: 'Punjab', PY: 'Puducherry', RJ: 'Rajasthan', SK: 'Sikkim', TG: 'Telangana', TN: 'Tamil Nadu', TR: 'Tripura', UK: 'Uttarakhand', UP: 'Uttar Pradesh', WB: 'West Bengal' };
  function resolve(list, v, codes) {
    if (v == null || v === '') return '';
    if (codes && codes[v]) v = codes[v];
    let i = list.findIndex(([id]) => String(id) === String(v));
    if (i < 0) i = byName(list, v);
    return i < 0 ? '' : String(i);
  }

  /* ---------------- State ---------------- */
  const qs = new URLSearchParams(location.search);
  const S = {
    sector: resolve(SECTORS, qs.get('sector')),
    ministry: resolve(MINS, qs.get('ministry'), MIN_CODE),
    state: resolve(STATES, qs.get('state'), ST_CODE),
    cost: ['1', '2'].includes(qs.get('cost')) ? qs.get('cost') : '',
    month: META.months.includes(qs.get('month')) ? qs.get('month') : META.latest,
    view: {}, sectorMetric: 'count',
  };
  const filtered = () => !!(S.sector || S.ministry || S.state || S.cost);

  /* ---------------- Filters UI ---------------- */
  const fill = (el, items, val) => { el.innerHTML = '<option value="">All</option>' + items.map(([, n], i) => `<option value="${i}">${esc(n)}</option>`).join(''); el.value = val; };
  fill($('fSector'), SECTORS, S.sector);
  fill($('fMinistry'), MINS, S.ministry);
  fill($('fState'), STATES, S.state);
  $('fCost').value = S.cost;
  $('fMonth').innerHTML = META.months.slice().reverse().map((mm) => `<option value="${mm}">${monthLabel(mm)}</option>`).join('');
  $('fMonth').value = S.month;
  [['fSector', 'sector'], ['fMinistry', 'ministry'], ['fState', 'state'], ['fCost', 'cost'], ['fMonth', 'month']].forEach(([id, k]) =>
    $(id).addEventListener('change', (e) => { S[k] = e.target.value; update(); }));
  $('resetBtn').addEventListener('click', () => { Object.assign(S, { sector: '', ministry: '', state: '', cost: '' }); update(); });

  function syncControls() {
    $('fSector').value = S.sector; $('fMinistry').value = S.ministry; $('fState').value = S.state; $('fCost').value = S.cost; $('fMonth').value = S.month;
    const p = new URLSearchParams();
    if (S.sector) p.set('sector', SECTORS[S.sector][1]);
    if (S.ministry) p.set('ministry', MINS[S.ministry][0]);
    if (S.state) p.set('state', STATES[S.state][0]);
    if (S.cost) p.set('cost', S.cost);
    if (S.month !== META.latest) p.set('month', S.month);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }

  /* ---------------- Rows + aggregates ---------------- */
  // row: [id, name, sectorIdx|name, ministryIdx|name, agencyIdx, orig, rev|null, exp|null, progress, sanction, origEnd, revEnd]
  const R = { id: 0, name: 1, sec: 2, min: 3, ag: 4, orig: 5, rev: 6, exp: 7, prog: 8, sanc: 9, oend: 10, rend: 11 };
  const revOf = (r) => (r[R.rev] != null ? r[R.rev] : r[R.orig]);
  function pass(r) {
    if (S.sector && r[R.sec] !== +S.sector) return false;
    if (S.ministry && r[R.min] !== +S.ministry) return false;
    if (S.cost === '1' && !(r[R.orig] > 500)) return false;
    if (S.cost === '2' && !(r[R.orig] <= 500)) return false;
    if (S.state) { const st = META.stateOf[r[R.id]]; if (!st || !st.includes(+S.state)) return false; }
    return true;
  }
  function group(rows, keyFn) {
    const m = new Map();
    for (const r of rows) for (const k of [].concat(keyFn(r))) {
      if (k == null) continue;
      if (!m.has(k)) m.set(k, [k, 0, 0, 0, 0]);
      const g = m.get(k); g[1]++; g[2] += r[R.orig]; g[3] += revOf(r); g[4] += r[R.exp] || 0;
    }
    return [...m.values()].sort((a, b) => b[1] - a[1] || b[3] - a[3]);
  }
  function compute(d) {
    const rows = d.rows.filter(pass);
    if (!filtered()) {
      return { rows, tiles: d.tiles, sectors: d.sectors, progress: d.progress, states: d.states };
    }
    const t = [rows.length, 0, 0, 0];
    rows.forEach((r) => { t[1] += r[R.orig]; t[2] += revOf(r); t[3] += r[R.exp] || 0; });
    const st = group(rows, (r) => (META.stateOf[r[R.id]] || []).filter((i) => !S.state || i === +S.state))
      .map((g) => [STATES[g[0]][1], ...g.slice(1)]);
    return {
      rows, tiles: t.map(Math.round),
      sectors: group(rows, (r) => sectorName(r[R.sec])),
      progress: group(rows, (r) => String(Math.min(100, Math.floor((r[R.prog] || 0) / 10) * 10))).sort((a, b) => +a[0] - +b[0]),
      states: st,
    };
  }

  /* ---------------- Scope line ---------------- */
  function renderScope(v) {
    $('asOf').textContent = `(as of ${monthLabel(S.month)})`;
    $('scopeCount').innerHTML = `Showing <strong>${F.n(v.tiles[0])}</strong> projects · ${monthLabel(S.month)}`;
    const chips = [];
    if (S.sector) chips.push(['sector', 'Sector: ' + SECTORS[S.sector][1]]);
    if (S.ministry) chips.push(['ministry', MINS[S.ministry][1]]);
    if (S.state) chips.push(['state', STATES[S.state][1]]);
    if (S.cost) chips.push(['cost', 'Project cost ' + (S.cost === '1' ? '>500 cr' : '<=500 cr')]);
    $('activeChips').innerHTML = chips.map(([k, l]) => `<span class="chip">${esc(l)}<button type="button" data-k="${k}" aria-label="Remove filter: ${esc(l)}">×</button></span>`).join('');
    $('activeChips').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { S[b.dataset.k] = ''; update(); }));
    $('resetBtn').hidden = chips.length < 2;
  }

  /* ---------------- Tiles ---------------- */
  const IC = {
    count: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></svg>',
    orig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"/></svg>',
    rev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
    exp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>',
  };
  function renderTiles(v) {
    const [n, o, r, e] = v.tiles;
    const t = (k, label, unit, val) => `<button type="button" class="kc kc-${k}" data-open="projects">
        <span class="kl"><span class="ki">${IC[k]}</span>${label} <em>(${unit})</em></span>
        <span class="kv">${val}</span>
        <span class="ks">View projects <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </button>`;
    $('kpis').innerHTML = t('count', 'Project Count', 'in no.', F.n(n)) + t('orig', 'Original Approved Cost', 'in cr.', crS(o)) +
      t('rev', 'Latest Revised Cost', 'in cr.', crS(r)) + t('exp', 'Cumulative Expenditure', 'in cr.', crS(e));
    $('kpis').querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', openProjects));
  }

  /* ---------------- Charts ---------------- */
  const charts = {};
  const valueLabels = {
    id: 'valueLabels',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      const horiz = chart.config.options.indexAxis === 'y';
      ctx.save();
      ctx.font = '600 11px "Noto Sans", sans-serif';
      ctx.fillStyle = css('--ink-2');
      chart.data.datasets.forEach((ds, i) => {
        if (!ds.fmt) return;
        chart.getDatasetMeta(i).data.forEach((bar, j) => {
          const v = ds.data[j]; if (v == null) return;
          if (horiz) { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(ds.fmt(v, j), bar.x + 6, bar.y); }
          else { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(ds.fmt(v, j), bar.x, bar.y - 4); }
        });
      });
      ctx.restore();
    },
  };
  function opts(extra) {
    const grid = css('--line'), ink = css('--ink-3');
    Chart.defaults.font.family = '"Noto Sans", "Segoe UI", system-ui, sans-serif';
    Chart.defaults.color = ink;
    const o = {
      responsive: true, maintainAspectRatio: false, animation: { duration: 250 },
      layout: { padding: { top: 20, right: 12 } },
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0F1B33', padding: 10, cornerRadius: 6, titleFont: { weight: '600' } } },
      scales: {
        x: { grid: { display: false }, border: { color: grid }, ticks: { color: ink, font: { size: 11 } } },
        y: { grid: { color: grid }, border: { display: false }, ticks: { color: ink, font: { size: 11 }, precision: 0 }, beginAtZero: true },
      },
    };
    if (extra && extra.horizontal) {
      o.indexAxis = 'y';
      o.layout.padding.right = 72;
      o.scales = {
        x: { grid: { color: grid }, border: { display: false }, ticks: { color: ink, font: { size: 11 }, precision: 0 }, beginAtZero: true },
        y: { grid: { display: false }, border: { color: grid }, ticks: { color: css('--ink-2'), font: { size: 11 }, autoSkip: false } },
      };
    }
    if (extra && extra.onClick) {
      o.onClick = extra.onClick;
      o.onHover = (e, els) => { e.native.target.style.cursor = els.length ? 'pointer' : 'default'; };
    }
    return o;
  }
  function draw(id, config) {
    if (charts[id]) charts[id].destroy();
    config.plugins = [valueLabels, ...(config.extraPlugins || [])];
    delete config.extraPlugins;
    charts[id] = new Chart($(id), config);
  }
  const NARROW = window.matchMedia('(max-width:600px)');
  const short = (s, n = 26) => { if (NARROW.matches) n = Math.min(n, 15); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

  const SECTOR_METRIC = {
    count: { i: 1, sub: 'number of projects', label: 'Projects', fmt: (x) => F.n(x), tip: (x) => `${F.n(x)} projects` },
    orig: { i: 2, sub: 'original approved cost', label: 'Original cost', fmt: (x) => '₹' + F.n(x), tip: (x) => `₹ ${F.n(x)} cr original cost` },
    rev: { i: 3, sub: 'latest revised cost', label: 'Revised cost', fmt: (x) => '₹' + F.n(x), tip: (x) => `₹ ${F.n(x)} cr revised cost` },
    exp: { i: 4, sub: 'cumulative expenditure', label: 'Expenditure', fmt: (x) => '₹' + F.n(x), tip: (x) => `₹ ${F.n(x)} cr spent` },
  };
  const TOP_N = 8;
  function renderSector(v) {
    const M = SECTOR_METRIC[S.sectorMetric];
    const sorted = v.sectors.slice().sort((a, b) => b[M.i] - a[M.i]);
    const top = sorted.slice(0, TOP_N), rest = sorted.slice(TOP_N);
    const bars = top.map((g) => ({ name: g[0], v: g[M.i] }));
    if (rest.length) bars.push({ name: 'Others', v: rest.reduce((s, g) => s + g[M.i], 0), others: rest.map((g) => g[0]) });
    const sel = S.sector ? SECTORS[S.sector][1] : null;
    const selInOthers = sel && rest.some((g) => g[0] === sel);
    $('sectorSub').textContent = `Sectors ranked by ${M.sub}${M.i > 1 ? ' (in cr.)' : ''}`;
    $('cSector').setAttribute('aria-label', `Bar chart of sectors ranked by ${M.sub}`);
    const colour = (b) => {
      const on = !sel || (b.others ? selInOthers : b.name === sel);
      return b.others ? (on ? css('--neutral') : css('--line-2')) : (on ? css('--s1') : css('--s1-soft'));
    };
    const o = opts({
      horizontal: true,
      onClick: (_e, els) => {
        if (!els.length) return;
        const b = bars[els[0].index]; if (b.others) return;
        const i = byName(SECTORS, b.name); S.sector = S.sector === String(i) ? '' : String(i); update();
      },
    });
    o.layout.padding = { top: 4, right: M.i > 1 ? (NARROW.matches ? 66 : 84) : 34, bottom: 0, left: 0 };
    o.scales.x.grid = { color: css('--line'), drawTicks: false };
    o.scales.x.ticks = { color: css('--ink-3'), font: { size: 12 }, padding: 8, maxTicksLimit: 6, precision: 0, callback: (x) => (M.i > 1 ? F.n(x) : x) };
    o.scales.y.ticks = { color: css('--ink-2'), font: { size: 12 }, autoSkip: false, padding: 6 };
    o.scales.y.border = { color: css('--line-2') };
    o.plugins.tooltip.callbacks = {
      title: (c) => bars[c[0].dataIndex].name,
      label: (c) => M.tip(c.raw),
      afterLabel: (c) => { const b = bars[c.dataIndex]; return b.others ? `${b.others.length} sectors: ${b.others.slice(0, 6).join(', ')}${b.others.length > 6 ? '…' : ''}` : ''; },
    };
    draw('cSector', {
      type: 'bar',
      data: { labels: bars.map((b) => short(b.name, NARROW.matches ? 12 : 24)), datasets: [{ label: M.label, data: bars.map((b) => b.v), backgroundColor: bars.map(colour), borderRadius: 4, borderSkipped: 'start', barPercentage: .72, categoryPercentage: .9, fmt: M.fmt }] },
      options: o,
    });
    table('sector', ['Sr. No.', 'Sector Name', 'Project Count (in no.)', 'Original Cost (in cr.)', 'Revised Cost (in cr.)', 'Expenditure (in cr.)'],
      sorted.map((g, i) => [i + 1, g[0], g[1], g[2], g[3], g[4]]), [2, 3, 4, 5]);
  }

  /* Cost Overview: two stacked bars.
     Left  "Total revised cost" = original cost + cost escalation (or revised cost + reduction when it fell).
     Right "Spending"           = expenditure + balance to spend. */
  const pct = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '0.0');
  const crL = (v) => `₹${F.n(v)} cr`;
  function axisFmt(max) {
    if (max >= 1e5) return (x) => `${+(x / 1e5).toFixed(x % 1e5 ? 1 : 0)}L cr`;
    if (max >= 1e3) return (x) => `${+(x / 1e3).toFixed(x % 1e3 ? 1 : 0)}K cr`;
    return (x) => `${x} cr`;
  }
  function stripes(fg, bg) {
    const c = document.createElement('canvas'); c.width = c.height = 8;
    const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, 8, 8);
    x.strokeStyle = fg; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(-2, 10); x.lineTo(10, -2); x.moveTo(-2, 2); x.lineTo(2, -2); x.moveTo(6, 10); x.lineTo(10, 6); x.stroke();
    return x.createPattern(c, 'repeat');
  }
  function renderCost(v) {
    const [, o, r, e] = v.tiles;
    const up = r >= o;
    const esc = Math.abs(r - o);
    const base = up ? o : r;                   // navy part of the left bar
    const bal = Math.max(0, r - e);
    const spentPct = r ? e / r * 100 : 0;
    const escPct = o ? esc / o * 100 : 0;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const C = {
      navy: dark ? css('--s1') : css('--brand'),
      esc: up ? css('--orange') : stripes(css('--line-2'), css('--surface')),
      spent: css('--teal'),
      left: css('--neutral'),
      gap: css('--surface'),
    };
    const SEG = [
      // [dataset][bar] -> label lines inside the segment
      [[crL(base), up ? `${pct(o ? base / r * 100 : 0)}% of revised` : `${pct(r && o ? r / o * 100 : 0)}% of original`], [crL(e), `${pct(spentPct)}% spent`]],
      [null, [crL(bal), `${pct(100 - Math.min(100, spentPct))}% remaining`]],
    ];
    const inside = {
      id: 'costInside',
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        ctx.save(); ctx.textAlign = 'center';
        chart.data.datasets.forEach((ds, di) => chart.getDatasetMeta(di).data.forEach((bar, bi) => {
          const lines = SEG[di] && SEG[di][bi];
          if (!lines || !ds.data[bi]) return;
          const h = Math.abs(bar.base - bar.y), w = bar.width;
          if (h < 40 || w < 84) return;
          const cy = (bar.y + bar.base) / 2;
          ctx.fillStyle = '#fff';
          ctx.font = `700 ${w < 150 ? 12 : 14}px "Noto Sans", sans-serif`; ctx.textBaseline = 'bottom'; ctx.fillText(lines[0], bar.x, cy - 1);
          ctx.font = `500 ${w < 150 ? 11 : 12}px "Noto Sans", sans-serif`; ctx.globalAlpha = .88; ctx.textBaseline = 'top'; ctx.fillText(lines[1], bar.x, cy + 3); ctx.globalAlpha = 1;
        }));
        // Escalation call-out above the left bar
        const top = chart.getDatasetMeta(1).data[0];
        if (top && esc > 0.5) {
          ctx.fillStyle = css('--ink'); ctx.font = '700 13px "Noto Sans", sans-serif'; ctx.textBaseline = 'bottom';
          ctx.fillText(`${up ? '+' : '−'}${crL(esc)}`, top.x, top.y - 22);
          ctx.fillStyle = css('--ink-3'); ctx.font = '500 12px "Noto Sans", sans-serif';
          ctx.fillText(`${up ? '+' : '−'}${pct(escPct)}%`, top.x, top.y - 6);
        }
        ctx.restore();
      },
    };
    const max = Math.max(up ? r : o, r);
    const op = opts();
    op.layout.padding = { top: 44, right: 8, left: 0, bottom: 0 };
    op.scales.x = { grid: { display: false }, border: { display: false }, stacked: true,
      ticks: { color: css('--ink'), font: { size: 13, weight: '700' }, padding: 10 } };
    op.scales.y = { stacked: true, beginAtZero: true, suggestedMax: max * 1.18, grid: { color: css('--line'), drawTicks: false }, border: { display: false },
      ticks: { color: css('--ink-3'), font: { size: 12 }, padding: 8, maxTicksLimit: 5, callback: axisFmt(max) } };
    op.plugins.tooltip.callbacks = { label: (c) => `${c.dataset.names[c.dataIndex]}: ${crL(c.raw)}` };
    const radius = (topSeg) => ({ topLeft: topSeg ? 8 : 0, topRight: topSeg ? 8 : 0, bottomLeft: topSeg ? 0 : 8, bottomRight: topSeg ? 0 : 8 });
    const labels = [['Total revised cost', crL(r)], ['Spending', `${pct(spentPct)}% spent`]];
    draw('cCost', {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { data: [base, e], names: [up ? 'Original cost' : 'Revised cost', 'Expenditure'], backgroundColor: [C.navy, C.spent], borderRadius: [esc > 0.5 ? radius(false) : 8, bal > 0.5 ? radius(false) : 8], borderSkipped: false, barPercentage: NARROW.matches ? .9 : .62, categoryPercentage: .9, maxBarThickness: 170 },
          { data: [esc, bal], names: [up ? 'Cost escalation' : 'Cost reduction', 'Balance to spend'], backgroundColor: [C.esc, C.left], borderColor: C.gap, borderWidth: { bottom: 2 }, borderRadius: radius(true), borderSkipped: false, barPercentage: NARROW.matches ? .9 : .62, categoryPercentage: .9, maxBarThickness: 170 },
        ],
      },
      options: op,
      extraPlugins: [inside],
    });
    const swatch = (c) => (typeof c === 'string' ? c : `repeating-linear-gradient(135deg,${css('--line-2')} 0 3px,${css('--surface')} 3px 6px)`);
    const item = (c, l, val, sub) => `<div class="cl"><i style="background:${swatch(c)}"></i><span>${l}</span><b>${val}<small>${sub}</small></b></div>`;
    $('costLegend').innerHTML = `
      <div class="cl-col"><h3>Total revised cost</h3>
        ${item(C.navy, up ? 'Original cost' : 'Revised cost', crL(base), up ? `${pct(r ? o / r * 100 : 0)}% of revised` : `${pct(o ? r / o * 100 : 0)}% of original`)}
        ${item(C.esc, up ? 'Cost escalation' : 'Cost reduction', `${up ? '+' : '−'}${crL(esc)}`, `${up ? '+' : ''}${pct(escPct)}% ${up ? 'over' : 'below'} original`)}</div>
      <div class="cl-col"><h3>Spending</h3>
        ${item(C.spent, 'Expenditure', crL(e), `${pct(spentPct)}% spent`)}
        ${item(C.left, 'Balance to spend', crL(bal), `${pct(100 - Math.min(100, spentPct))}% remaining`)}</div>`;
    $('cCost').setAttribute('aria-label', `Total revised cost ${crL(r)}: original cost ${crL(o)} ${up ? 'plus' : 'minus'} ${crL(esc)}. Spent ${crL(e)} (${pct(spentPct)}%), ${crL(bal)} still to spend.`);
    table('cost', ['Original Approved Cost (in cr.)', 'Revised Cost (in cr.)', 'Cumulative Expenditure (in cr.)'], [[o, r, e]], [0, 1, 2]);
  }

  const BINS = [['< 20', 0, 20], ['20-40', 20, 40], ['40-60', 40, 60], ['60-80', 60, 80], ['>= 80', 80, 101]];
  function renderProgress(v) {
    const slab = v.progress.map((g) => [+g[0], ...g.slice(1)]);
    const counts = BINS.map(([, a, b]) => slab.filter((g) => g[0] >= a && g[0] < b).reduce((s, g) => s + g[1], 0));
    const ramp = ['--seq-2', '--seq-3', '--seq-3', '--seq-4', '--seq-5'].map(css);
    const op = opts();
    op.scales.x.title = { display: true, text: 'Progress (%)', color: css('--ink-3'), font: { size: 11, weight: '600' } };
    op.scales.y.title = { display: true, text: 'Projects', color: css('--ink-3'), font: { size: 11, weight: '600' } };
    op.plugins.tooltip.callbacks = { title: (c) => `Physical progress ${c[0].label}%`, label: (c) => `${F.n(c.raw)} projects` };
    draw('cProgress', { type: 'bar', data: { labels: BINS.map((b) => b[0]), datasets: [{ data: counts, backgroundColor: ramp, borderRadius: 4, barPercentage: .7, fmt: (x) => F.n(x) }] }, options: op });
    table('progress', ['Sr. No.', 'Physical Progress slab (%)', 'Project Count (in no.)', 'Original Cost (in cr.)', 'Revised Cost (in cr.)', 'Expenditure (in cr.)'],
      slab.sort((a, b) => a[0] - b[0]).map((g, i) => [i + 1, g[0] === 100 ? '100' : `${g[0]}-${g[0] + 10}`, g[1], g[2], g[3], g[4]]), [2, 3, 4, 5]);
  }

  const CODE_OF = Object.fromEntries(Object.entries(ST_CODE).map(([c, n]) => [n, c]));
  const NAME_OF = ST_CODE;
  function renderState(v) {
    const list = v.states;
    const total = list.reduce((s, g) => s + g[1], 0) || 1;
    const sel = S.state ? STATES[S.state][1] : null;
    const byCode = {}, values = {};
    list.forEach((g) => { const c = CODE_OF[g[0]]; if (c) { byCode[c] = g; values[c] = g[1]; } });
    const setState = (name) => { const i = name ? byName(STATES, name) : -1; S.state = i < 0 ? '' : String(i); update(); };
    const tip = $('mapTip');
    const idle = sel ? `Showing <strong>${esc(sel)}</strong> · select it again to clear` : 'Hover a State for details · select to filter';
    tip.innerHTML = idle;
    drawIndiaMap($('dMap'), values, {
      names: NAME_OF, label: 'projects', legendEl: $('dLegend'), legendLabel: 'Projects', selected: sel ? CODE_OF[sel] : null,
      onHover: (c) => {
        const g = c && byCode[c];
        tip.innerHTML = !c ? idle : g
          ? `<strong>${esc(g[0])}</strong> · ${F.n(g[1])} projects (${(g[1] / total * 100).toFixed(1)}%) · ₹${F.n(g[3])} cr revised cost`
          : `<strong>${esc(NAME_OF[c])}</strong> · no projects`;
      },
      onSelect: (c) => setState(c ? NAME_OF[c] : ''),
    });
    const top = list.slice(0, 10), max = top.length ? top[0][1] : 1;
    $('stateRank').innerHTML = top.map((g) => `<li><button type="button" data-name="${esc(g[0])}" aria-pressed="${g[0] === sel}" title="${esc(g[0])}: ${F.n(g[1])} projects">
        <span class="nm">${esc(g[0])}</span><span class="b"><i style="width:${Math.max(3, g[1] / max * 100).toFixed(1)}%"></i></span><span class="v">${F.n(g[1])}</span></button></li>`).join('')
      || '<li class="muted">No projects match these filters.</li>';
    $('stateRank').querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => setState(b.dataset.name === sel ? '' : b.dataset.name));
      const c = CODE_OF[b.dataset.name];
      b.addEventListener('mouseenter', () => { const p = $('dMap').querySelector(`[data-code="${c}"]`); if (p) p.classList.add('hl'); });
      b.addEventListener('mouseleave', () => { const p = $('dMap').querySelector(`[data-code="${c}"]`); if (p) p.classList.remove('hl'); });
    });
    table('state', ['Sr. No.', 'State Name', 'Project Count (in no.)', 'Share (%)', 'Original Cost (in cr.)', 'Revised Cost (in cr.)', 'Expenditure (in cr.)'],
      list.map((g, i) => [i + 1, g[0], g[1], +(g[1] / total * 100).toFixed(1), g[2], g[3], g[4]]), [2, 3, 4, 5, 6]);
  }

  /* ---------------- Data tables (Data view) + exports ---------------- */
  const TABLES = {};
  const cell = (v, num) => (num && typeof v === 'number' ? (Number.isInteger(v) ? F.n(v) : v.toLocaleString('en-IN', { maximumFractionDigits: 2 })) : esc(v));
  function table(k, head, body, numCols) {
    TABLES[k] = { head, body, title: document.querySelector(`#p-${k} h2`).textContent.trim() };
    const el = document.querySelector(`#p-${k} .tbl`);
    el.innerHTML = `<table class="data"><thead><tr>${head.map((h, i) => `<th${numCols.includes(i) ? ' class="num"' : ''} scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${body.length ? body.map((r) => `<tr>${r.map((c, i) => `<td${numCols.includes(i) ? ' class="num"' : ''}>${cell(c, numCols.includes(i))}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${head.length}" class="empty">No projects match these filters.</td></tr>`}</tbody></table>`;
  }
  document.querySelectorAll('[data-toggle]').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = seg.dataset.toggle, isTable = b.dataset.v === 'table';
    S.view[k] = b.dataset.v;
    seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const pb = seg.closest('.panel').querySelector('.pb');
    pb.querySelector('.tbl').hidden = !isTable;
    [...pb.children].forEach((x) => { x.hidden = x.classList.contains('tbl') ? !isTable : isTable; });
  }));
  $('sectorMetric').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    S.sectorMetric = b.dataset.m;
    $('sectorMetric').querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    if (current) renderSector(current);
  });

  function scopeSuffix() {
    const p = [S.month];
    if (S.sector) p.push(SECTORS[S.sector][1]);
    if (S.ministry) p.push(MINS[S.ministry][1]);
    if (S.state) p.push(STATES[S.state][1]);
    if (S.cost) p.push(S.cost === '1' ? 'gt500cr' : 'le500cr');
    return p.join('-').replace(/[^\w-]+/g, '-').replace(/-+/g, '-');
  }
  function download(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  let xlsxLib = null;
  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (xlsxLib) return xlsxLib;
    xlsxLib = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = () => res(window.XLSX); s.onerror = () => { xlsxLib = null; rej(new Error('Excel library did not load')); };
      document.head.appendChild(s);
    });
    return xlsxLib;
  }
  async function exportData(k, fmt) {
    const t = k === 'projects' ? projectTable(true) : TABLES[k];
    if (!t) return;
    const NAMES = { projects: 'project-overview', sector: 'sector-wise-distribution', cost: 'cost-overview', progress: 'physical-progress', state: 'state-wise-distribution' };
    const base = `paimana-${NAMES[k]}-${scopeSuffix()}`;
    if (fmt === 'csv') {
      const q = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      const csv = [t.head, ...t.body].map((r) => r.map(q).join(',')).join('\r\n');
      download(base + '.csv', new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    } else {
      try {
        const X = await loadXlsx();
        const ws = X.utils.aoa_to_sheet([t.head, ...t.body]);
        ws['!cols'] = t.head.map((h, i) => ({ wch: Math.min(60, Math.max(String(h).length, ...t.body.slice(0, 200).map((r) => String(r[i] ?? '').length)) + 2) }));
        const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Data');
        X.writeFile(wb, base + '.xlsx');
      } catch (err) { alert('Excel download is unavailable right now. Please use CSV.'); }
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-export]');
    if (b) exportData(b.dataset.export, b.dataset.fmt);
  });

  /* ---------------- Project Overview dialog ---------------- */
  const PO = { q: '', sort: 'rev', desc: true, page: 1, size: 25 };
  const COLS = [
    ['sr', 'Sr. No.'], ['sector', 'Sector Name'], ['ministry', 'Line Ministry'], ['agency', 'Implementing Agency'], ['id', 'Project Code'],
    ['name', 'Project Name'], ['orig', 'Original Cost (in cr.)', 1], ['rev', 'Revised Cost (in cr.)', 1], ['exp', 'Expenditure (in cr.)', 1],
    ['prog', 'Physical Progress (in %)', 1], ['oend', 'Original Date of Commissioning'], ['rend', 'Revised Date of Commissioning'], ['sanc', 'Sanction Date'],
  ];
  const dmy = (s) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || ''); return m ? +(m[3] + m[2] + m[1]) : 0; };
  const KEY = {
    sector: (r) => sectorName(r[R.sec]), ministry: (r) => ministryName(r[R.min]), agency: (r) => current.data.agencies[r[R.ag]], id: (r) => r[R.id],
    name: (r) => r[R.name], orig: (r) => r[R.orig], rev: (r) => r[R.rev], exp: (r) => r[R.exp], prog: (r) => r[R.prog],
    oend: (r) => dmy(r[R.oend]), rend: (r) => dmy(r[R.rend]), sanc: (r) => dmy(r[R.sanc]),
  };
  function poRows() {
    const q = PO.q.trim().toLowerCase();
    let rows = current.rows;
    if (q) rows = rows.filter((r) => `${r[R.name]} ${r[R.id]} ${KEY.agency(r)} ${KEY.ministry(r)} ${KEY.sector(r)}`.toLowerCase().includes(q));
    const k = KEY[PO.sort] || KEY.rev, dir = PO.desc ? -1 : 1;
    return rows.slice().sort((a, b) => { const x = k(a) ?? -Infinity, y = k(b) ?? -Infinity; return (x > y ? 1 : x < y ? -1 : 0) * dir; });
  }
  function projectTable() {
    const rows = poRows();
    return {
      head: COLS.map((c) => c[1]),
      body: rows.map((r, i) => [i + 1, KEY.sector(r), KEY.ministry(r), KEY.agency(r), r[R.id], r[R.name], r[R.orig], r[R.rev] ?? '', r[R.exp] ?? '', r[R.prog], r[R.oend], r[R.rend], r[R.sanc]]),
    };
  }
  function renderPO() {
    const rows = poRows();
    const pages = Math.max(1, Math.ceil(rows.length / PO.size));
    PO.page = Math.min(PO.page, pages);
    const start = (PO.page - 1) * PO.size, slice = rows.slice(start, start + PO.size);
    $('poScope').textContent = `${F.n(current.rows.length)} projects · ${monthLabel(S.month)}${filtered() ? ' · ' + [...$('activeChips').querySelectorAll('.chip')].map((c) => c.firstChild.textContent).join(' · ') : ''}`;
    $('poHead').innerHTML = COLS.map(([k, l, num]) => k === 'sr' ? `<th scope="col">${l}</th>` :
      `<th scope="col"${num ? ' class="num"' : ''} aria-sort="${PO.sort === k ? (PO.desc ? 'descending' : 'ascending') : 'none'}"><button type="button" data-sort="${k}">${l}<span class="sort-ic" aria-hidden="true">${PO.sort === k ? (PO.desc ? '▼' : '▲') : '↕'}</span></button></th>`).join('');
    const n2 = (v) => (v == null || v === '' ? '—' : Number(v).toLocaleString('en-IN', { maximumFractionDigits: 2 }));
    $('poBody').innerHTML = slice.length ? slice.map((r, i) => `<tr>
        <td class="muted">${start + i + 1}</td><td>${esc(KEY.sector(r))}</td><td>${esc(KEY.ministry(r))}</td><td>${esc(KEY.agency(r))}</td>
        <td class="mono">${r[R.id]}</td><td class="pn"><strong>${esc(r[R.name])}</strong></td>
        <td class="num">${n2(r[R.orig])}</td><td class="num">${n2(r[R.rev])}</td><td class="num">${n2(r[R.exp])}</td>
        <td class="num"><span class="prog"><span class="t"><i style="width:${Math.min(100, r[R.prog] || 0)}%"></i></span><span>${r[R.prog] ?? '—'}</span></span></td>
        <td class="nowrap">${esc(r[R.oend] || '—')}</td><td class="nowrap">${esc(r[R.rend] || '—')}</td><td class="nowrap">${esc(r[R.sanc] || '—')}</td></tr>`).join('')
      : `<tr><td colspan="${COLS.length}" class="empty">No projects match your search.</td></tr>`;
    $('poInfo').textContent = rows.length ? `Showing ${F.n(start + 1)}–${F.n(start + slice.length)} of ${F.n(rows.length)}` : 'No results';
    const btn = (p, l, dis, cur) => `<button type="button" data-p="${p}"${dis ? ' disabled' : ''}${cur ? ' aria-current="page"' : ''}>${l}</button>`;
    let html = btn(PO.page - 1, '‹ Prev', PO.page === 1);
    const win = [...new Set([1, PO.page - 1, PO.page, PO.page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
    win.forEach((p, i) => { if (i && p - win[i - 1] > 1) html += '<span class="gap">…</span>'; html += btn(p, p, false, p === PO.page); });
    $('poPages').innerHTML = html + btn(PO.page + 1, 'Next ›', PO.page === pages);
  }
  function openProjects() {
    PO.page = 1; renderPO();
    const dlg = $('po');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    $('poQ').focus();
  }
  $('poClose').addEventListener('click', () => $('po').close());
  $('po').addEventListener('click', (e) => { if (e.target === $('po')) $('po').close(); });
  $('poQ').addEventListener('input', (e) => { PO.q = e.target.value; PO.page = 1; renderPO(); });
  $('poSize').addEventListener('change', (e) => { PO.size = +e.target.value; PO.page = 1; renderPO(); });
  $('poHead').addEventListener('click', (e) => { const b = e.target.closest('[data-sort]'); if (!b) return; const k = b.dataset.sort; PO.desc = PO.sort === k ? !PO.desc : !['name', 'sector', 'ministry', 'agency'].includes(k); PO.sort = k; renderPO(); });
  $('poPages').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; PO.page = +b.dataset.p; renderPO(); $('po').querySelector('.po-table').scrollTop = 0; });

  /* ---------------- Orchestration ---------------- */
  let current = null, seq = 0;
  async function update() {
    syncControls();
    const my = ++seq;
    $('overview').setAttribute('aria-busy', 'true');
    let d;
    try { d = await loadMonth(S.month); } catch (err) {
      $('scopeCount').textContent = 'Data for this month could not be loaded. Please try again.'; return;
    }
    if (my !== seq) return;
    const v = compute(d);
    current = Object.assign(v, { data: d });
    renderScope(v); renderTiles(v); renderSector(v); renderCost(v); renderProgress(v); renderState(v);
    $('overview').setAttribute('aria-busy', 'false');
  }
  const redraw = () => { if (current) { renderSector(current); renderCost(current); renderProgress(current); renderState(current); } };
  window.addEventListener('paimana:theme', redraw);
  NARROW.addEventListener('change', redraw);
  update();
})();
