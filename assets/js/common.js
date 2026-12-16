/* PAIMANA — shared chrome (government strip, header, navigation, footer), accessibility
   controls and number formatting. In the ASP.NET MVC app, the header/footer markup below maps
   1:1 to _Layout.cshtml; it is rendered from JS here only so the prototype pages stay in sync. */
(function () {
  const LIVE = 'https://paimana-proj.mospi.gov.in';
  const page = document.body.dataset.page || '';

  const I = {
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>',
    dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    contrast: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
  };
  window.PAIMANA_ICONS = I;

  const cur = (p) => (page === p ? ' aria-current="page"' : '');
  const inPubs = page === 'project-monitoring' || page === 'performance-monitoring';

  const top = `
  <a class="sr-only" href="#main" style="position:absolute" onfocus="this.classList.remove('sr-only')" onblur="this.classList.add('sr-only')">Skip to main content</a>
  <div class="gov-strip" role="region" aria-label="Government of India">
    <div class="wrap">
      <a class="flag" href="https://www.india.gov.in" target="_blank" rel="noopener"><i aria-hidden="true"></i><span>Government of India</span><span class="sr-only">(opens in a new tab)</span></a>
      <span class="spacer"></span>
      <a class="hide-sm" href="#main">Skip to main content</a>
      <span class="sep hide-sm" aria-hidden="true"></span>
      <div class="a11y" role="group" aria-label="Text size">
        <button type="button" data-fs="14" aria-label="Decrease text size">A-</button>
        <button type="button" data-fs="16" aria-label="Normal text size">A</button>
        <button type="button" data-fs="18" aria-label="Increase text size">A+</button>
      </div>
      <span class="sep" aria-hidden="true"></span>
      <div class="a11y"><button type="button" id="themeBtn" aria-pressed="false" aria-label="Switch to high-contrast dark theme">${I.contrast}</button></div>
      <span class="sep" aria-hidden="true"></span>
      <div class="a11y"><button type="button" lang="hi" aria-label="हिन्दी में देखें">हिन्दी</button></div>
    </div>
  </div>
  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="index.html" aria-label="PAIMANA home">
        <img class="mospi" src="assets/img/logo-mospi.png" alt="Ministry of Statistics and Programme Implementation, Government of India">
        <span class="div" aria-hidden="true"></span>
        <img class="dfd" src="assets/img/logo-dfd.png" alt="Data for Development">
        <span class="div d2" aria-hidden="true"></span>
        <img class="paimana" src="assets/img/logo-paimana.png" alt="PAIMANA">
      </a>
      <div class="header-cta">
        <a class="btn btn-saffron" href="https://paimana-crip.mospi.gov.in/" aria-label="Add Project / Update">${I.plus}<span>Add Project<span class="long"> / Update</span></span></a>
        <a class="btn btn-brand" href="${LIVE}/User/Login" aria-label="Reports login">${I.lock}<span>Reports<span class="long"> Login</span></span></a>
      </div>
    </div>
  </header>
  <nav class="main-nav" aria-label="Main">
    <div class="wrap">
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="navList" aria-label="Open menu">${I.menu}</button>
      <ul id="navList">
        <li><a class="nav-link" href="index.html"${cur('home')}>Home</a></li>
        <li>
          <button class="nav-link${inPubs ? ' active' : ''}" type="button" aria-expanded="false" aria-controls="dd-pubs">Publications ${I.chev}</button>
          <div class="dropdown" id="dd-pubs">
            <a href="project-monitoring.html"${cur('project-monitoring')}><span class="ico">${I.doc}</span><span><strong>Project Monitoring</strong><small>Monthly Flash Reports &amp; Quarterly Reports on central sector projects of ₹150 crore and above</small></span></a>
            <a href="performance-monitoring.html"${cur('performance-monitoring')}><span class="ico">${I.trend}</span><span><strong>Performance Monitoring</strong><small>Monthly review reports on infrastructure sector performance against targets</small></span></a>
          </div>
        </li>
        <li>
          <button class="nav-link${page === 'dashboard' ? ' active' : ''}" type="button" aria-expanded="false" aria-controls="dd-dash">Dashboard ${I.chev}</button>
          <div class="dropdown" id="dd-dash">
            <a href="public-dashboard.html"${cur('dashboard')}><span class="ico">${I.dash}</span><span><strong>Public Dashboard</strong><small>Interactive portfolio view by ministry, sector and State / UT</small></span></a>
          </div>
        </li>
      </ul>
      <div class="nav-right"><span class="dot" aria-hidden="true"></span>Latest data: Flash Report, October 2026</div>
    </div>
  </nav>`;

  const foot = `
  <footer class="site-footer">
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <div class="foot-logos"><img src="assets/img/logo-mospi.png" alt="MoSPI"><img src="assets/img/logo-paimana.png" alt="PAIMANA" style="filter:none;opacity:1"></div>
          <address>Infrastructure &amp; Project Monitoring Division (IPMD)<br>Ministry of Statistics and Programme Implementation, Government of India<br>Khurshid Lal Bhawan, Janpath, New Delhi – 110001</address>
          <div class="foot-contact">
            <span>${I.phone}<a href="tel:01123455604">011-23455604</a></span>
            <span>${I.mail}<a href="mailto:dir-ipmd@mospi.gov.in">dir-ipmd[at]mospi[dot]gov[dot]in</a></span>
          </div>
        </div>
        <div><h3>Publications</h3><ul>
          <li><a href="project-monitoring.html">Project Monitoring</a></li>
          <li><a href="performance-monitoring.html">Performance Monitoring</a></li>
          <li><a href="${LIVE}/ReportPage/ArchiveProjectMonitoring">Archive — Project Monitoring</a></li>
          <li><a href="${LIVE}/ProjectMonitoring/ArchiveProjectPerformance">Archive — Performance Monitoring</a></li>
        </ul></div>
        <div><h3>Explore</h3><ul>
          <li><a href="public-dashboard.html">Public Dashboard</a></li>
          <li><a href="https://paimana-crip.mospi.gov.in/">Add Project / Update</a></li>
          <li><a href="https://www.mospi.gov.in/">MoSPI website</a></li>
          <li><a href="https://www.dic.gov.in/">Data for Development</a></li>
        </ul></div>
        <div><h3>Quick links</h3><ul>
          <li><a href="${LIVE}/ContactUs/Contact">Contact Us</a></li>
          <li><a href="${LIVE}/FAQ">FAQs</a></li>
          <li><a href="${LIVE}/QuickLink/SiteMap">Site Map</a></li>
          <li><a href="${LIVE}/QuickLink/HyperLinkPolicy">Hyperlinking Policy</a></li>
          <li><a href="${LIVE}/QuickLink/PrivacyPolicy">Privacy Policy</a></li>
        </ul></div>
      </div>
      <div class="foot-bottom">
        <span>Content owned and maintained by Infrastructure &amp; Project Monitoring Division (IPMD), MoSPI. © ${new Date().getFullYear()} Ministry of Statistics and Programme Implementation.</span>
        <span>Designed and developed by <a href="https://negd.gov.in/">NeGD</a></span>
      </div>
    </div>
  </footer>`;

  const topEl = document.getElementById('site-top');
  const footEl = document.getElementById('site-footer');
  if (topEl) topEl.outerHTML = top;
  if (footEl) footEl.outerHTML = foot;

  /* ---- Dropdowns & mobile nav ---- */
  const closeAll = (except) => document.querySelectorAll('.main-nav [aria-controls^="dd-"]').forEach((b) => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false');
    document.getElementById(b.getAttribute('aria-controls')).classList.remove('open');
  });
  document.querySelectorAll('.main-nav [aria-controls^="dd-"]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = b.getAttribute('aria-expanded') !== 'true';
      closeAll(b);
      b.setAttribute('aria-expanded', String(open));
      document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', open);
    });
  });
  document.addEventListener('click', () => closeAll());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  const tog = document.querySelector('.nav-toggle');
  tog && tog.addEventListener('click', () => {
    const open = tog.getAttribute('aria-expanded') !== 'true';
    tog.setAttribute('aria-expanded', String(open));
    document.getElementById('navList').classList.toggle('open', open);
  });

  /* ---- Text size & theme (persisted) ---- */
  const root = document.documentElement;
  const setFs = (v) => {
    root.style.setProperty('--fs', v + 'px');
    document.querySelectorAll('[data-fs]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fs == v)));
    try { localStorage.setItem('paimana-fs', v); } catch (e) {}
  };
  document.querySelectorAll('[data-fs]').forEach((b) => b.addEventListener('click', () => setFs(b.dataset.fs)));
  let fs = 16; try { fs = localStorage.getItem('paimana-fs') || 16; } catch (e) {}
  setFs(fs);

  const themeBtn = document.getElementById('themeBtn');
  const setTheme = (t) => {
    if (t === 'dark') root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    themeBtn && themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
    try { localStorage.setItem('paimana-theme', t); } catch (e) {}
    document.dispatchEvent(new CustomEvent('paimana:theme', { detail: t }));
  };
  themeBtn && themeBtn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
  let th = 'light'; try { th = localStorage.getItem('paimana-theme') || 'light'; } catch (e) {}
  setTheme(th);

  /* ---- Formatting helpers (Indian digit grouping) ---- */
  const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
  const inr2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  window.PAIMANA_FMT = {
    n: (v) => inr.format(Math.round(v)),
    cr: (v) => '₹' + inr.format(Math.round(v)),
    cr2: (v) => '₹' + inr2.format(v),
    lakhCr: (v) => '₹' + (v / 1e5).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + ' lakh cr',
    pct: (v, d = 1) => (v).toFixed(d) + '%',
    css: (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
  };
})();
