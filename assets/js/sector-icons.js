/* Line icons for infrastructure sectors (24×24, stroke = currentColor), grouped by colour family.
   window.PAIMANA_SECTOR_ICON(sectorName) -> { svg, group } */
(function () {
  const P = {
    'Roads & Highways': '<path d="M5 21 9.5 3M19 21 14.5 3"/><path d="M12 4.5v2.5M12 10.5v3M12 17v3"/>',
    'Railways': '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 3v7M15 3v7"/><circle cx="8.8" cy="13" r=".9" fill="currentColor"/><circle cx="15.2" cy="13" r=".9" fill="currentColor"/><path d="m8.5 16-2.5 5M15.5 16l2.5 5M7.2 19h9.6"/>',
    'Urban Public Transport': '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 3v8M16 3v8"/><circle cx="8" cy="14" r=".9" fill="currentColor"/><circle cx="16" cy="14" r=".9" fill="currentColor"/><path d="M8 17v3M16 17v3M2 21h20"/>',
    'Aviation & Aviation Infrastructure': '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    'Shipping': '<path d="M2 21c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1 2.5-1 4-1"/><path d="M3.5 17 2 12h20l-2 5"/><path d="M6 12V8h12v4M12 8V3M9 5h6"/>',
    'Logistics Infrastructure': '<path d="M2 5h12v11H2zM14 9h4.5l3.5 4v3h-8z"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
    'Electricity Generation': '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    'Transmission & Distribution': '<path d="M12 2 7 22M12 2l5 20M4.5 7h15M6 12h12M8.4 7 15 12M15.6 7 9 12M7.5 16.5h9M3 22h18"/>',
    'Energy Storage': '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/><path d="m11 9.5-2 3h3l-2 3"/>',
    'Oil & Gas': '<path d="M12 2.5c3.5 4.2 5.5 7.4 5.5 10a5.5 5.5 0 0 1-11 0c0-2.6 2-5.8 5.5-10z"/><path d="M9.2 13.5a2.8 2.8 0 0 0 2.8 2.8"/>',
    'Coal': '<path d="M3 10h18l-2.2 7.5H5.2z"/><circle cx="7.5" cy="20" r="1.5"/><circle cx="16.5" cy="20" r="1.5"/><path d="m6 10 2-3.5 3 1.5 2.5-3 2.5 2.5L18 10"/>',
    'Metals & Mining': '<path d="M14.5 4.5c2.5-.5 5 .5 6.5 2.5-2.4-.4-4.6.2-6.3 1.6"/><path d="M14.5 4.5c-2.2 1-3.6 3-4 5.3 1.3-1.6 3.2-2.4 5.2-2.2"/><path d="m12.5 9.5-9.5 10 1.5 1.5 10-9.5"/>',
    'Steel': '<path d="M4 4h16v3H4zM4 17h16v3H4zM10 7h4v10h-4z"/>',
    'Water Resources': '<path d="M3 20V9l5-4v15M8 9h13"/><path d="M11 13c1.2 0 1.8.8 3 .8s1.8-.8 3-.8 1.8.8 3 .8M11 17c1.2 0 1.8.8 3 .8s1.8-.8 3-.8 1.8.8 3 .8"/><path d="M2 20h20"/>',
    'Waste & Water': '<path d="M3 7h9a3 3 0 0 1 3 3v1.5"/><path d="M3 11h6a2 2 0 0 1 2 2v0"/><path d="M3 5v8"/><path d="M15 14.5c1.6 1.9 2.5 3.3 2.5 4.5a2.5 2.5 0 0 1-5 0c0-1.2.9-2.6 2.5-4.5z"/>',
    'Healthcare': '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7.5v9M7.5 12h9"/>',
    'Education': '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6"/>',
    'Real Estate': '<path d="M3 21V8l7-4v17M10 9h8a2 2 0 0 1 2 2v10M1.5 21h21"/><path d="M6.5 9v.01M6.5 13v.01M6.5 17v.01M14 13v.01M14 17v.01M17 13v.01M17 17v.01" stroke-width="2.4"/>',
    'Construction': '<path d="M6 21V3l13 3.5M6 6.5h15M19 6.5V11"/><path d="M17.5 11h3v2.5h-3zM6 10l4-3.5M3 21h7"/>',
    'Telecommunication': '<path d="M12 11v11M8.5 22h7M12 11l-3 11M12 11l3 11"/><circle cx="12" cy="9" r="1.4"/><path d="M8.5 5.5a5 5 0 0 1 7 0M6 3a8.5 8.5 0 0 1 12 0"/>',
  };
  const GROUP = {
    transport: ['Roads & Highways', 'Railways', 'Urban Public Transport', 'Aviation & Aviation Infrastructure', 'Shipping', 'Logistics Infrastructure'],
    energy: ['Electricity Generation', 'Transmission & Distribution', 'Energy Storage'],
    resources: ['Oil & Gas', 'Coal', 'Metals & Mining', 'Steel'],
    water: ['Water Resources', 'Waste & Water'],
    social: ['Healthcare', 'Education'],
    built: ['Real Estate', 'Construction', 'Telecommunication'],
  };
  const groupOf = (s) => Object.keys(GROUP).find((g) => GROUP[g].includes(s)) || 'built';
  const FALLBACK = '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M10 10v10"/>';
  window.PAIMANA_SECTOR_ICON = (sector) => {
    const key = String(sector).trim();
    return {
      group: groupOf(key),
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[key] || FALLBACK}</svg>`,
    };
  };
})();
