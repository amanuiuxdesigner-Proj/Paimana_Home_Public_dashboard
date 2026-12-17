/* Publications listing — shared by project-monitoring.html and performance-monitoring.html.
   <body data-kind="project|performance"> picks the report sets. */
(function () {
  const R = window.PAIMANA_REPORTS;
  const kind = document.body.dataset.kind;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
  const Q_END = { Q1: 'June', Q2: 'September', Q3: 'December', Q4: 'March' }; // quarter → last month, for ordering
  const calYear = (r) => { const a = +r.fy.split('-')[0]; return ['January', 'February', 'March'].includes(Q_END[r.period] || r.period) ? a + 1 : a; };
  const order = (r) => { const p = Q_END[r.period] || r.period; const m = MONTHS.indexOf(p); return calYear(r) * 12 + (m >= 0 ? m : 3) + (r.part ? (2 - r.part) * 0.01 : 0) + (r.type === 'quarterly' ? 0.1 : 0); };

  // Archive (Project Monitoring only): Flash and Quarterly Reports from 2001-02 to 2024-25.
  const LIVE = 'https://paimana-proj.mospi.gov.in';
  const ARCHIVE = kind === 'project' && window.PAIMANA_ARCHIVE ? window.PAIMANA_ARCHIVE.project.map(([id, fy, label, path]) => {
    const m = /^(.*?)\s*\(Part\s*(\d+)\)$/.exec(label);
    const period = m ? m[1] : label, part = m ? +m[2] : 0;
    const type = path.startsWith('quarterly') ? 'quarterly' : 'flash';
    const r = { id, fy, period, part, type, url: `${LIVE}/ReportPage/ViewPdf?id=${id}&path=Content\\ArchiveReport\\${path.replace(/\//g, '\\')}` };
    const when = type === 'quarterly' ? `${period} ${fy}` : `${period} ${calYear(r)}`;
    r.title = `${type === 'quarterly' ? 'Quarterly Report' : 'Flash Report'} — ${when}${part ? ` (Part ${part})` : ''}`;
    r.sub = `${type === 'quarterly' ? 'Quarterly Report' : 'Monthly Flash Report'} · Archive`;
    r.periodLabel = label;
    return r;
  }) : [];

  const SHOW_QUARTERLY = false; // Quarterly Report tab hidden for now; set to true to bring it back.
  const SETS = kind === 'project'
    ? [{ key: 'flash', label: 'Monthly Flash Report', short: 'Flash Report', rows: R.flash },
       ...(SHOW_QUARTERLY ? [{ key: 'quarterly', label: 'Quarterly Report', short: 'Quarterly Report', rows: R.quarterly }] : []),
       ...(ARCHIVE.length ? [{ key: 'archive', label: 'Archive Reports', short: '', rows: ARCHIVE }] : [])]
    : [{ key: 'performance', label: 'Monthly Review Report', short: 'Review Report', rows: R.performance }];

  SETS.forEach((s) => s.rows.forEach((r) => { if (!r.title) r.title = `${s.short} — ${r.period}${MONTHS.includes(r.period) ? ' ' + calYear(r) : ''}`; r._o = order(r); }));

  const state = { set: SETS[0], fy: '', period: '', q: '', page: 1, size: 10, sortDesc: true };
  const $ = (id) => document.getElementById(id);

  /* tabs */
  const tabs = $('pubTabs');
  if (SETS.length > 1) {
    tabs.innerHTML = SETS.map((s, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-k="${s.key}">${s.label}<span class="ct">${s.rows.length}</span></button>`).join('');
    tabs.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => selectTab(b.dataset.k)));
  } else {
    tabs.innerHTML = `<button type="button" role="tab" aria-selected="true">${SETS[0].label}<span class="ct">${SETS[0].rows.length}</span></button>`;
  }

  function selectTab(k) {
    tabs.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.k === k)));
    state.set = SETS.find((s) => s.key === k); state.fy = ''; state.period = ''; state.page = 1;
    fillFilters(); render();
    const cur = tabs.querySelector(`[data-k="${k}"]`);
    if (cur) tabs.scrollLeft = Math.max(0, cur.offsetLeft - tabs.offsetLeft - 8); // keep the active tab visible on phones
    if (location.hash !== (k === SETS[0].key ? '' : '#' + k)) history.replaceState(null, '', k === SETS[0].key ? location.pathname : '#' + k);
  }
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-goto]'); if (g) selectTab(g.dataset.goto); });

  function fillFilters() {
    const rows = state.set.rows;
    const fys = [...new Set(rows.map((r) => r.fy))];
    $('fFy').innerHTML = '<option value="">All financial years</option>' + fys.map((f) => `<option>${f}</option>`).join('');
    const isQ = state.set.key === 'quarterly', isA = state.set.key === 'archive';
    const FY_MONTHS = MONTHS.slice(3).concat(MONTHS.slice(0, 3));
    $('fPeriodLabel').textContent = isA ? 'Month / Quarter' : isQ ? 'Quarter' : 'Month';
    $('fQ').placeholder = isA ? 'e.g. March 2015 or Quarterly' : isQ ? 'e.g. Q1 2025-26' : 'e.g. September 2026';
    $('fPeriod').innerHTML = isA
      ? `<option value="">All periods</option><optgroup label="Monthly Flash Report">${FY_MONTHS.map((p) => `<option>${p}</option>`).join('')}</optgroup><optgroup label="Quarterly Report">${QUARTERS.map((p) => `<option>${p}</option>`).join('')}</optgroup>`
      : `<option value="">All ${isQ ? 'quarters' : 'months'}</option>` + (isQ ? [...new Set(rows.map((r) => r.period))] : FY_MONTHS).map((p) => `<option>${p}</option>`).join('');
    $('fFy').value = state.fy; $('fPeriod').value = state.period; $('fQ').value = state.q;
  }

  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return state.set.rows
      .filter((r) => (!state.fy || r.fy === state.fy) && (!state.period || r.period === state.period) && (!q || (r.title + ' ' + r.fy + ' ' + (r.sub || '')).toLowerCase().includes(q)))
      .sort((a, b) => (state.sortDesc ? b._o - a._o : a._o - b._o));
  }

  function render() {
    const rows = filtered();
    const pages = Math.max(1, Math.ceil(rows.length / state.size));
    state.page = Math.min(state.page, pages);
    const slice = rows.slice((state.page - 1) * state.size, state.page * state.size);

    // chips
    const chips = [];
    if (state.fy) chips.push(['fy', 'FY ' + state.fy]);
    if (state.period) chips.push(['period', state.period]);
    if (state.q) chips.push(['q', `“${state.q}”`]);
    $('chips').innerHTML = chips.map(([k, l]) => `<span class="chip">${esc(l)}<button type="button" data-clear="${k}" aria-label="Remove filter ${esc(l)}">×</button></span>`).join('');
    $('chips').querySelectorAll('[data-clear]').forEach((b) => b.addEventListener('click', () => { state[b.dataset.clear] = ''; state.page = 1; fillFilters(); render(); }));
    $('count').textContent = rows.length ? `Showing ${(state.page - 1) * state.size + 1}–${Math.min(rows.length, state.page * state.size)} of ${rows.length} reports` : 'No reports';

    let lastFy = null, body = '', sn = (state.page - 1) * state.size;
    for (const r of slice) {
      if (r.fy !== lastFy) { body += `<tr class="fy-group"><td colspan="5">Financial Year ${r.fy}</td></tr>`; lastFy = r.fy; }
      body += `<tr>
        <td class="hide-sm muted num">${++sn}</td>
        <td><div class="rep-title"><span class="pdf-ic" aria-hidden="true">PDF</span><span><strong>${esc(r.title)}</strong><small>${esc(r.sub || state.set.label)}</small></span></div></td>
        <td class="hide-sm num">${r.fy}</td>
        <td class="hide-sm">${esc(r.periodLabel || r.period)}</td>
        <td class="r"><span class="act">
          <a href="${r.url}" target="_blank" rel="noopener" aria-label="View ${esc(r.title)} (opens in new tab)">${EYE}<span>View</span></a>
          <a class="primary" href="${r.url}" download aria-label="Download ${esc(r.title)} PDF">${DL}<span>Download</span></a>
        </span></td></tr>`;
    }
    $('tbody').innerHTML = body || `<tr><td colspan="5"><div class="empty"><strong>No reports match these filters.</strong><br>Try another financial year${kind === 'project' ? (state.set.key === 'archive' ? ' or a shorter search' : ', or look in <button type="button" class="link-inline" data-goto="archive">Archive Reports</button>') : `, or see the <a href="${R.archive.performance}">archive</a>`}.</div></td></tr>`;

    // pager
    const btn = (p, label, dis, curr) => `<button type="button" data-p="${p}" ${dis ? 'disabled' : ''} ${curr ? 'aria-current="page"' : ''} aria-label="${label === p ? 'Page ' + p : label}">${label}</button>`;
    let pb = btn(state.page - 1, '‹', state.page === 1);
    for (let p = 1; p <= pages; p++) {
      if (p === 1 || p === pages || Math.abs(p - state.page) <= 1) pb += btn(p, p, false, p === state.page);
      else if (Math.abs(p - state.page) === 2) pb += '<span aria-hidden="true" style="padding:0 4px">…</span>';
    }
    pb += btn(state.page + 1, '›', state.page === pages);
    $('pages').innerHTML = pb;
    $('pages').querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { state.page = +b.dataset.p; render(); $('tableTop').scrollIntoView({ block: 'nearest' }); }));
  }

  $('fFy').addEventListener('change', (e) => { state.fy = e.target.value; state.page = 1; render(); });
  $('fPeriod').addEventListener('change', (e) => { state.period = e.target.value; state.page = 1; render(); });
  $('fQ').addEventListener('input', (e) => { state.q = e.target.value; state.page = 1; render(); });
  $('fReset').addEventListener('click', () => { Object.assign(state, { fy: '', period: '', q: '', page: 1 }); fillFilters(); render(); });
  $('pageSize').addEventListener('change', (e) => { state.size = +e.target.value; state.page = 1; render(); });
  $('sortBtn').addEventListener('click', () => {
    state.sortDesc = !state.sortDesc;
    $('sortBtn').querySelector('span').textContent = state.sortDesc ? '↓' : '↑';
    $('sortTh').setAttribute('aria-sort', state.sortDesc ? 'descending' : 'ascending');
    render();
  });

  // Latest card
  const latest = SETS[0].rows.slice().sort((a, b) => b._o - a._o)[0];
  $('latestTitle').textContent = latest.title;
  $('latestFy').textContent = 'Financial Year ' + latest.fy;
  $('latestView').href = latest.url; $('latestDl').href = latest.url;

  const startTab = SETS.find((s) => '#' + s.key === location.hash);
  if (startTab && SETS.length > 1) selectTab(startTab.key); else { fillFilters(); render(); }
})();
