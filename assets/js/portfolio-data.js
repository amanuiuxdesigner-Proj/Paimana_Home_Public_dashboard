/* PAIMANA portfolio data layer.
   ─────────────────────────────────────────────────────────────────────────────
   PROTOTYPE: project-level rows below are GENERATED sample data. They are calibrated so the
   portfolio totals equal the figures published on paimana-proj.mospi.gov.in for October 2026
   (1,862 projects; original cost ₹34,82,840.04 cr; latest revised cost ₹38,11,291.87 cr;
   cumulative expenditure ₹17,86,757.01 cr), and so MoRTH and MoM match their published totals.
   Breakdowns (by ministry, sector, State, progress, overruns) are illustrative only.
   To go live, replace generateProjects() with a fetch from the PAIMANA API that returns the
   same row shape; every page reads only window.PAIMANA_DATA. */
(function () {
  const AS_OF = new Date(2026, 9, 31);
  const AS_OF_LABEL = 'October 2026';

  const OFFICIAL = { count: 1862, orig: 3482840.04, rev: 3811291.87, exp: 1786757.01, completed: 0, added: 0 };

  const STATES = {
    AN:'Andaman & Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh', AS:'Assam', BR:'Bihar', CH:'Chandigarh',
    CT:'Chhattisgarh', DL:'Delhi', DN:'Dadra & Nagar Haveli and Daman & Diu', GA:'Goa', GJ:'Gujarat', HP:'Himachal Pradesh',
    HR:'Haryana', JH:'Jharkhand', JK:'Jammu & Kashmir', KA:'Karnataka', KL:'Kerala', LA:'Ladakh', LD:'Lakshadweep',
    MH:'Maharashtra', ML:'Meghalaya', MN:'Manipur', MP:'Madhya Pradesh', MZ:'Mizoram', NL:'Nagaland', OR:'Odisha',
    PB:'Punjab', PY:'Puducherry', RJ:'Rajasthan', SK:'Sikkim', TG:'Telangana', TN:'Tamil Nadu', TR:'Tripura',
    UK:'Uttarakhand', UP:'Uttar Pradesh', WB:'West Bengal',
  };
  // Relative weight of each State in the infrastructure pipeline (illustrative).
  const STATE_W = { UP:10, MH:9, RJ:7, GJ:7, MP:7, KA:6, TN:6, AP:6, OR:5, BR:5, WB:5, TG:4, JH:4, CT:4, HR:3, PB:3, KL:3,
    AS:3, UK:2.5, HP:2, JK:2.5, DL:2.5, AR:1.5, LA:.6, SK:.5, ML:.6, MN:.6, MZ:.5, NL:.5, TR:.6, GA:.6, AN:.3, PY:.3, DN:.3, LD:.1 };
  const CITY = {
    UP:['Lucknow','Kanpur','Varanasi','Prayagraj','Gorakhpur','Agra','Jhansi','Meerut'], MH:['Mumbai','Pune','Nagpur','Nashik','Aurangabad','Solapur'],
    RJ:['Jaipur','Jodhpur','Bikaner','Kota','Udaipur','Barmer'], GJ:['Ahmedabad','Surat','Vadodara','Kutch','Rajkot','Bhavnagar'],
    MP:['Bhopal','Indore','Jabalpur','Gwalior','Sagar','Rewa'], KA:['Bengaluru','Mysuru','Mangaluru','Hubballi','Belagavi'],
    TN:['Chennai','Coimbatore','Madurai','Tiruchirappalli','Tuticorin'], AP:['Visakhapatnam','Vijayawada','Tirupati','Kurnool','Nellore'],
    OR:['Bhubaneswar','Paradip','Cuttack','Rourkela','Sambalpur','Talcher'], BR:['Patna','Gaya','Bhagalpur','Muzaffarpur','Darbhanga'],
    WB:['Kolkata','Haldia','Durgapur','Siliguri','Kharagpur'], TG:['Hyderabad','Warangal','Karimnagar','Ramagundam'],
    JH:['Ranchi','Dhanbad','Jamshedpur','Bokaro','Hazaribagh'], CT:['Raipur','Bilaspur','Korba','Bhilai','Raigarh'],
    HR:['Gurugram','Faridabad','Panipat','Hisar','Nangal Chaudhary'], PB:['Ludhiana','Amritsar','Jalandhar','Bathinda'],
    KL:['Kochi','Thiruvananthapuram','Kozhikode','Kannur'], AS:['Guwahati','Dibrugarh','Silchar','Numaligarh'],
    UK:['Dehradun','Rishikesh','Haridwar','Karnaprayag'], HP:['Shimla','Mandi','Kullu','Bilaspur (HP)'], JK:['Srinagar','Jammu','Udhampur','Baramulla'],
    DL:['New Delhi','Dwarka','Narela'], LA:['Leh','Kargil'],
  };

  const MINISTRIES = [
    // code, full name, project count, sectors, agencies, relative project size
    ['MoRTH','Ministry of Road Transport & Highways',972,['Roads & Highways'],['NHAI','NHIDCL','MoRTH (State PWD)'],1],
    ['MoR','Ministry of Railways',226,['Railways'],['RVNL','IRCON','DFCCIL','NHSRCL','Northern Railway','Central Railway'],2.2],
    ['MoPNG','Ministry of Petroleum & Natural Gas',150,['Oil & Gas','Energy Storage'],['IOCL','BPCL','HPCL','GAIL','ONGC','NRL'],2.4],
    ['MoP','Ministry of Power',140,['Electricity Generation','Transmission & Distribution'],['NTPC','POWERGRID','NHPC','SJVN','THDC India','NEEPCO','DVC'],2.3],
    ['MoC','Ministry of Coal',110,['Coal'],['NCL – CIL','MCL – CIL','SECL – CIL','CCL – CIL','WCL – CIL','NLCIL'],1.4],
    ['MoHUA','Ministry of Housing & Urban Affairs',70,['Urban Public Transport','Real Estate','Construction'],['DMRC','CMRL','BMRCL','NCRTC','NBCC','CPWD'],2.6],
    ['MoPSW','Ministry of Ports, Shipping & Waterways',35,['Shipping'],['Deendayal Port','JNPA','Paradip Port','V.O. Chidambaranar Port','Cochin Shipyard'],1.1],
    ['DWR','Department of Water Resources, RD & GR',30,['Water Resources','Waste & Water'],['NMCG','NWDA','Brahmaputra Board'],1.3],
    ['MoS','Ministry of Steel',25,['Steel'],['SAIL','NMDC','RINL'],1.2],
    ['MoHFW','Ministry of Health & Family Welfare',25,['Healthcare'],['AIIMS / PMSSY','HSCC (India) Ltd'],.7],
    ['DoT','Department of Telecommunications',20,['Telecommunication'],['BSNL','BBNL'],2],
    ['MoCA','Ministry of Civil Aviation',20,['Aviation & Aviation Infrastructure'],['Airports Authority of India'],.9],
    ['DHE','Department of Higher Education',15,['Education'],['IIT Palakkad','IIT Tirupati','IIT Jammu','IIT Bhilai'],.5],
    ['DPIIT','Department for Promotion of Industry & Internal Trade',10,['Logistics Infrastructure'],['NICDC'],1],
    ['MoM','Ministry of Mines',6,['Metals & Mining'],['NALCO','Hindustan Copper','MECL'],1],
    ['MoLE','Ministry of Labour & Employment',5,['Healthcare'],['ESIC'],.4],
    ['DoS','Department of Space',3,['Construction'],['ISRO'],1],
  ].map(([code, name, count, sectors, agencies, size]) => ({ code, name, count, sectors, agencies, size }));

  // Ministries whose totals are published on the live site and pinned here.
  const PINNED = {
    MoRTH: { orig: 940730.85, rev: 955244.51, exp: 487363.99 },
    MoM: { orig: 8244.73, rev: 12342.54, exp: 7711.83 },
  };

  const NAME = {
    'Roads & Highways': (c, r) => pick(r, [`Four-laning of NH section near ${c} (Package ${1 + Math.floor(r() * 6)})`, `Six-lane access-controlled corridor, ${c} bypass`, `Construction of elevated corridor at ${c}`, `Two-laning with paved shoulders, ${c} – ${pick(r, ['North','South','East','West'])} section`, `Ring road around ${c} (Phase ${pick(r, ['I','II'])})`]),
    'Railways': (c, r) => pick(r, [`New line: ${c} – ${pick(r, ['Junction','Cantt.','Road'])} (${Math.floor(40 + r() * 180)} km)`, `Doubling of ${c} section (${Math.floor(30 + r() * 150)} km)`, `Third line between ${c} and adjoining junction`, `Gauge conversion, ${c} section (${Math.floor(60 + r() * 200)} km)`]),
    'Oil & Gas': (c, r) => pick(r, [`${c} Refinery expansion project`, `Cross-country gas pipeline via ${c}`, `City gas distribution network, ${c} GA`, `Polypropylene unit at ${c}`]),
    'Energy Storage': (c, r) => pick(r, [`Crude oil storage terminal at ${c}`, `Strategic petroleum reserve, ${c}`, `LPG import terminal at ${c}`]),
    'Electricity Generation': (c, r) => pick(r, [`${c} Super Thermal Power Project Stage-${pick(r, ['II','III'])} (${pick(r, [2, 3])}×800 MW)`, `${c} Hydro Electric Project (${pick(r, [300, 500, 800, 1200])} MW)`, `${c} Pumped Storage Project`, `Flue-gas desulphurisation, ${c} TPS`]),
    'Transmission & Distribution': (c, r) => pick(r, [`765 kV D/C ${c} transmission line`, `400/220 kV GIS substation at ${c}`, `Transmission system for RE zone near ${c}`]),
    'Coal': (c, r) => pick(r, [`${c} Opencast Project expansion (${Math.floor(5 + r() * 30)} MTPA)`, `First-mile connectivity, ${c} coalfield`, `${c} Underground Mine`]),
    'Urban Public Transport': (c, r) => pick(r, [`${c} Metro Rail Project Phase-${pick(r, ['II','III'])}`, `Regional Rapid Transit corridor via ${c}`, `${c} Metro extension (${Math.floor(8 + r() * 30)} km)`]),
    'Real Estate': (c, r) => pick(r, [`Redevelopment of GPRA colonies, ${c}`, `General pool residential accommodation, ${c}`]),
    'Construction': (c, r) => pick(r, [`Integrated office complex at ${c}`, `Construction of campus buildings at ${c}`, `Technical facility complex, ${c}`]),
    'Shipping': (c, r) => pick(r, [`Container terminal development at ${c} Port`, `Mechanisation of berths at ${c}`, `Outer harbour project, ${c}`]),
    'Water Resources': (c, r) => pick(r, [`Irrigation & multipurpose project near ${c}`, `River-linking canal works, ${c} reach`, `Flood management works, ${c}`]),
    'Waste & Water': (c, r) => pick(r, [`Sewerage scheme at ${c} (Namami Gange)`, `Interception & diversion works, ${c}`, `STP of ${Math.floor(20 + r() * 200)} MLD at ${c}`]),
    'Steel': (c, r) => pick(r, [`Coke oven battery at ${c} steel plant`, `Blast furnace modernisation, ${c}`, `Pellet plant at ${c}`]),
    'Healthcare': (c, r) => pick(r, [`AIIMS ${c} – hospital & academic blocks`, `Super-speciality block at ${c}`, `ESIC hospital & medical college, ${c}`]),
    'Telecommunication': (c, r) => pick(r, [`4G saturation – ${c} circle`, `BharatNet Phase-III, ${c} cluster`]),
    'Aviation & Aviation Infrastructure': (c, r) => pick(r, [`New terminal building at ${c} airport`, `Runway extension & apron, ${c} airport`]),
    'Education': (c, r) => pick(r, [`Permanent campus (Phase B) at ${c}`, `Academic & hostel complex, ${c}`]),
    'Logistics Infrastructure': (c, r) => pick(r, [`Integrated multi-modal logistics hub at ${c}`, `Industrial smart city trunk infrastructure, ${c}`]),
    'Metals & Mining': (c, r) => pick(r, [`Alumina refinery capacity expansion, ${c}`, `Copper mine expansion near ${c}`, `Smelter modernisation at ${c}`]),
  };

  const SECTORS = Object.keys(NAME);

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function addMonths(d, m) { const x = new Date(d); x.setMonth(x.getMonth() + Math.round(m)); return x; }
  function weighted(r, entries) { const tot = entries.reduce((s, e) => s + e[1], 0); let x = r() * tot; for (const e of entries) { x -= e[1]; if (x <= 0) return e[0]; } return entries[entries.length - 1][0]; }

  function generateProjects() {
    const r = mulberry(20261031);
    const stateEntries = Object.entries(STATE_W);
    const out = [];
    let n = 0;
    for (const m of MINISTRIES) {
      for (let i = 0; i < m.count; i++) {
        const sector = m.sectors[Math.floor(r() * m.sectors.length)];
        let state = weighted(r, stateEntries);
        if (sector === 'Shipping') state = pick(r, ['GJ', 'MH', 'OR', 'TN', 'KL', 'AP', 'WB']);
        if (sector === 'Coal') state = pick(r, ['JH', 'OR', 'CT', 'MP', 'MH', 'TG', 'WB']);
        if (m.code === 'MoM') state = pick(r, ['OR', 'RJ', 'JH', 'MP']);
        const city = CITY[state] ? pick(r, CITY[state]) : STATES[state];
        // lognormal cost ≥ ₹150 cr
        const orig0 = 150 + Math.exp(Math.log(420 * m.size) + (r() + r() + r() - 1.5) * 1.6);
        const start = new Date(2017 + Math.floor(Math.sqrt(r()) * 9.8), Math.floor(r() * 12), 1);
        if (start > addMonths(AS_OF, -3)) start.setFullYear(2025);
        const plan = 24 + Math.floor(r() * 54);
        const origEnd = addMonths(start, plan);
        const elapsed = Math.max(0, (AS_OF - start) / (origEnd - start));
        const lateRisk = origEnd < AS_OF ? 0.72 : 0.16;
        const delayed = r() < lateRisk;
        const delayM = delayed ? Math.max(1, Math.round(Math.exp(1.6 + r() * 2.6))) : 0;
        const revEnd = addMonths(origEnd, delayM);
        const costRev = r() < (delayed ? 0.34 : 0.06);
        const esc0 = costRev ? orig0 * (0.03 + Math.pow(r(), 1.7) * 1.3) : 0;
        const progressT = Math.min(1, (AS_OF - start) / (revEnd - start));
        const phys = Math.max(0, Math.min(99, Math.round(100 * Math.pow(progressT, 1.15) * (0.5 + r() * 0.55))));
        out.push({
          id: 'PMS-' + String(++n).padStart(5, '0'), name: NAME[sector](city, r), ministry: m.code, agency: pick(r, m.agencies),
          sector, state, city, orig0, esc0, physical: phys, spend0: Math.min(0.98, phys / 100 * (0.75 + r() * 0.4)),
          start, origEnd, revEnd, delayMonths: delayM, elapsed,
        });
      }
    }
    calibrate(out);
    return out;
  }

  // Scale generated costs so group totals equal the published totals.
  function calibrate(rows) {
    const groups = {};
    const restT = { orig: OFFICIAL.orig, rev: OFFICIAL.rev, exp: OFFICIAL.exp };
    for (const [k, v] of Object.entries(PINNED)) { restT.orig -= v.orig; restT.rev -= v.rev; restT.exp -= v.exp; }
    rows.forEach((p) => { const g = PINNED[p.ministry] ? p.ministry : '_rest'; (groups[g] = groups[g] || []).push(p); });
    for (const [g, list] of Object.entries(groups)) {
      const T = g === '_rest' ? restT : PINNED[g];
      const so = list.reduce((s, p) => s + p.orig0, 0);
      list.forEach((p) => { p.orig = p.orig0 * T.orig / so; });
      let se = list.reduce((s, p) => s + p.esc0 * T.orig / so, 0);
      const escT = T.rev - T.orig;
      if (se <= 0) { list[0].esc0 = 1; se = T.orig / so; }
      list.forEach((p) => { p.rev = p.orig + (p.esc0 * T.orig / so) * escT / se; });
      list.forEach((p) => { p.exp = p.rev * p.spend0; });
      for (let it = 0; it < 8; it++) {
        const sx = list.reduce((s, p) => s + p.exp, 0);
        const k = T.exp / sx;
        list.forEach((p) => { p.exp = Math.min(p.rev * 0.995, p.exp * k); });
      }
      const sx = list.reduce((s, p) => s + p.exp, 0); // absorb rounding on the largest project
      const big = list.reduce((a, b) => (b.rev - b.exp > a.rev - a.exp ? b : a));
      big.exp += T.exp - sx;
    }
    rows.forEach((p) => {
      p.costOverrunPct = (p.rev - p.orig) / p.orig * 100;
      p.costRevised = p.costOverrunPct > 0.05;
      p.timeRevised = p.delayMonths > 0;
      delete p.orig0; delete p.esc0; delete p.spend0;
    });
  }

  function aggregate(list) {
    const a = { count: list.length, orig: 0, rev: 0, exp: 0, timeOverrun: 0, costOverrun: 0, completed: 0, added: 0 };
    for (const p of list) {
      a.orig += p.orig; a.rev += p.rev; a.exp += p.exp;
      if (p.timeRevised) a.timeOverrun++;
      if (p.costRevised) a.costOverrun++;
    }
    return a;
  }

  function groupBy(list, key) {
    const m = new Map();
    for (const p of list) { const k = typeof key === 'function' ? key(p) : p[key]; if (!m.has(k)) m.set(k, []); m.get(k).push(p); }
    return m;
  }

  const projects = generateProjects();

  window.PAIMANA_DATA = {
    isSample: true,
    asOf: AS_OF, asOfLabel: AS_OF_LABEL,
    official: OFFICIAL,
    states: STATES, ministries: MINISTRIES, sectors: SECTORS,
    projects, aggregate, groupBy,
  };
})();
