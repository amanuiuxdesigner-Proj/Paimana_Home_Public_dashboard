# PAIMANA — revamped public pages (prototype)

Static HTML/CSS/JS revamp of the public pages of https://paimana-proj.mospi.gov.in/.
There is no build step: open the pages through any static server, for example

```bash
python3 -m http.server 8080
```

then visit http://localhost:8080/.

| Page | File | Replaces on the live site |
|---|---|---|
| Home | `index.html` | `/` |
| Publications › Project Monitoring | `project-monitoring.html` | `/ReportPage` |
| Publications › Performance Monitoring | `performance-monitoring.html` | `/ProjectMonitoring` |
| Dashboard › Public Dashboard | `public-dashboard.html` | `/Home/PublicDashboardNew` |

## Structure

```
assets/css/paimana.css        design tokens + shared chrome (same palette as the Portfolio Dashboard)
assets/css/{home,publications,dashboard}.css
assets/js/common.js           gov strip, header, nav, footer, A-/A/A+, dark contrast, ₹ formatting
assets/js/reports.js          report listings (real, captured from the live site)
assets/js/archive-reports.js  Project Monitoring archive, 2001-02 to 2024-25 (real, captured from the live site)
assets/js/high-value.js       high-value project per sector (real, October 2026)
assets/js/portfolio-data.js   sample project rows for the Home page  ← replace with API
assets/data/live/             Public Dashboard data captured from the live API
assets/js/india-map.js        State outlines (from the reference dashboard)
assets/js/map.js              choropleth renderer used by Home + Dashboard
assets/js/{home,publications,dashboard}.js
```

The header/footer are injected by `common.js` so the prototype pages stay identical; in the
ASP.NET MVC app this markup belongs in `_Layout.cshtml`.

## Public Dashboard data (real)

`public-dashboard.html` shows the same content as the live Public Dashboard
(https://paimana-proj.mospi.gov.in/Home/PublicDashboardNew): filters for Sector, Ministry /
Department, States / UTs, Project Cost (>500 / <=500 cr) and Month & Year; four tiles (Project
Count, Original Approved Cost, Latest Revised Cost, Cumulative Expenditure) that open the
Project Overview list; and four panels (Sector-wise Distribution, Cost Overview, Physical
Progress, State-wise Distribution), each with Charts / Data views and CSV / Excel downloads.

Its data is a snapshot of the live dashboard API, captured on 15 Dec 2026 for every month from
July 2025 to October 2026:

* `assets/data/live/meta.js` — dropdown lists (`GetSectorList`, `GetMinistryList`, `GetStateList`),
  the month range (`GetFreezeDates`) and which State(s) each project belongs to.
* `assets/data/live/<YYYY-MM>.js` — that month's tiles, sector / progress / State aggregates
  (`GetDashboardTileDataforChart`) and project rows (`GetTileData`). Loaded only when the month is selected.

With no filters the page shows the API's own totals, so it matches the live dashboard exactly.
With filters it adds up the month's project rows. The live API returns those rows' costs rounded
to whole crores, so filtered totals can differ from the live page by a few crore (for example
Maharashtra original cost ₹4,75,444 cr here vs ₹4,75,439 cr live), and the >500 cr band counts
1,210 projects here vs 1,211 live. The State filter uses the October 2026 State list for all months.

In the ASP.NET app, point `loadMonth()` in `assets/js/dashboard.js` at the two POST endpoints instead
of the snapshot files to get exact figures for every filter combination.

## Home page: real vs sample data

* **Real:** headline totals (1,862 projects; ₹34,82,840.04 cr original; ₹38,11,291.87 cr revised;
  ₹17,86,757.01 cr expenditure), MoRTH and Ministry of Mines totals, high-value projects, and all
  report listings with their live PDF links.
* **Sample:** the Home page ministry / sector explorer and State map use generated rows in
  `portfolio-data.js`, scaled to the real totals. They show a "Prototype" label.

To go live, make `portfolio-data.js` load rows from the PAIMANA API with this shape and keep
`window.PAIMANA_DATA` as is:

```js
{ id, name, ministry /* code, e.g. 'MoRTH' */, agency, sector, state /* 2-letter code */,
  orig, rev, exp /* ₹ crore */, physical /* % */, origEnd, revEnd /* Date */,
  delayMonths, costOverrunPct, timeRevised, costRevised }
```

Then remove the sample label (`.sample-note` on Home).
