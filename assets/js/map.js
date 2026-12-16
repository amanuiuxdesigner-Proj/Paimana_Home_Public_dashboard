/* Choropleth India map shared by Home and the Public Dashboard.
   drawIndiaMap(svgEl, values{code:number}, {names, onHover(code|null), onSelect(code|null), selected, legendEl, label}) */
(function () {
  const SEQ = ['--seq-1', '--seq-2', '--seq-3', '--seq-4', '--seq-5'];
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  window.drawIndiaMap = function (svg, values, opts = {}) {
    const M = window.INDIA_MAP;
    const names = opts.names || {};
    const max = Math.max(1, ...Object.values(values));
    const bin = (v) => (v > 0 ? Math.min(4, Math.floor((v / max) * 5 - 1e-9)) : -1);
    let selected = opts.selected || null;

    svg.setAttribute('viewBox', `0 0 ${M.w} ${M.h}`);
    svg.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    const paths = {};
    for (const [code, d] of Object.entries(M.states)) {
      if (!d) continue;
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', 'st');
      p.dataset.code = code;
      const v = values[code] || 0;
      p.setAttribute('tabindex', '0');
      p.setAttribute('role', 'button');
      p.setAttribute('aria-label', `${names[code] || code}: ${v.toLocaleString('en-IN')} ${opts.label || 'projects'}`);
      const t = document.createElementNS(ns, 'title');
      t.textContent = `${names[code] || code} — ${v.toLocaleString('en-IN')} ${opts.label || 'projects'}`;
      p.appendChild(t);
      p.addEventListener('mouseenter', () => opts.onHover && opts.onHover(code));
      p.addEventListener('focus', () => opts.onHover && opts.onHover(code));
      p.addEventListener('mouseleave', () => opts.onHover && opts.onHover(null));
      const sel = () => { selected = selected === code ? null : code; paint(); opts.onSelect && opts.onSelect(selected); };
      p.addEventListener('click', sel);
      p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(); } });
      svg.appendChild(p);
      paths[code] = p;
    }

    function paint() {
      for (const [code, p] of Object.entries(paths)) {
        const b = bin(values[code] || 0);
        p.style.fill = b < 0 ? css('--map-empty') : css(SEQ[b]);
        p.style.stroke = code === selected ? css('--saffron') : css('--surface');
        p.style.strokeWidth = code === selected ? '2.5' : '0.8';
        if (code === selected) svg.appendChild(p);
        p.setAttribute('aria-pressed', String(code === selected));
      }
    }
    paint();

    if (opts.legendEl) {
      const steps = SEQ.map((s, i) => `<i style="background:${css(s)}" title="${Math.ceil(max * i / 5)}–${Math.floor(max * (i + 1) / 5)}"></i>`).join('');
      opts.legendEl.innerHTML = `<span class="lg-l">${opts.legendLabel || 'Projects'}</span><i style="background:${css('--map-empty')}" title="None"></i><span class="num">0</span>${steps}<span class="num">${max.toLocaleString('en-IN')}</span>`;
    }
    return { repaint: paint, select: (c) => { selected = c; paint(); } };
  };
})();
