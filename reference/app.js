/* FinHealth branch dashboard: prototype script.
   The address hash (#home, #board, #help, #didit, #coverage, ...) picks the page.
   All member data is synthetic sample data. */
{
  /* ---------- Menu ---------- */
  const barIcon = '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="5" width="2" height="7"/><rect x="6" y="2" width="2" height="10"/><rect x="10" y="7" width="2" height="5"/></svg>';
  const pages = [
    { id: 'home', name: 'Home' },
    { id: 'board', name: 'FinHealth Board' },
    { id: 'help', name: 'Asked for Help' },
    { id: 'didit', name: 'Did it Work' },
    { id: 'coverage', name: 'Coverage' },
    { gap: true },
    { id: 'settings', name: 'Settings' },
    { id: 'payment', name: 'Payment' },
    { id: 'accounts', name: 'Accounts' },
    { id: 'helpdesk', name: 'Help' }
  ];

  /* ---------- Shared pieces ---------- */
  const statCards = () => `
    <div class="stats">
      <div class="stat"><small>Fragile members</small><b>612</b><span class="up-bad">▲ 38 since May</span></div>
      <div class="stat"><small>Surveyed users</small><b>31%</b><span class="up-good">▲ 6 pts since May</span></div>
      <div class="stat"><small>Asked for help</small><b>23</b><span class="up-bad">9 unanswered</span></div>
      <div class="stat"><small>Healthy members</small><b>700</b><span class="up-good">▲ 6 pts since May</span></div>
    </div>`;
  const search = (ph = 'Search') => `<div class="search"><input type="search" placeholder="${ph}" aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></div>`;
  const head = (title, sub) => `<h2 class="page-title">${title}</h2>${sub ? `<p class="page-sub">${sub}</p>` : ''}`;
  const tagClass = { Fragile: 't-fragile', Exposed: 't-exposed', Surveyed: 't-surveyed', Estimated: 't-estimated' };
  const tags = list => list.map(t => `<span class="tag ${tagClass[t] || 't-topic'}">${t}</span>`).join('');
  const colorFor = v => v < 40 ? '#B23A2E' : v < 60 ? '#C98A2E' : '#2E7D5B';
  const shape = p => `<span class="shape"><span class="bars">${p.map(v => `<i style="height:${Math.max(6, v / 100 * 22)}px;background:${colorFor(v)}"></i>`).join('')}</span><span class="letters">DRGC</span></span>`;

  /* ---------- Sample members ---------- */
  const members = [
    { id: 'm1', name: 'Marilou Bantayan', work: 'Fisherfolk', brgy: 'Tibungco', tags: ['Fragile', 'Exposed', 'Surveyed'], p: [41, 28, 55, 47], why: 'Deposits shrank three months running. Two loan top-ups in the same period.', change: -11, survey: '14 Mar 2026',
      note: 'Answers on file from 14 March. Anything older than 90 days is the model\'s guess. Say so out loud before quoting a number to her.',
      recs: [['Mar 2026', 'Emergency Share Savings, ₱50/wk', 'Not started. Amount too high', 'bad'], ['Nov 2025', 'Debt counselling', 'Attended twice', 'good'], ['Jun 2025', 'Daily savings', 'Declined', 'bad']] },
    { id: 'm2', name: 'Precy Ramos', work: 'Sari-sari store', brgy: 'Waan', tags: ['Fragile', 'Estimated'], p: [44, 30, 50, 38], why: 'No survey in 8 months. Score estimated from transaction pattern. Confidence is low.', change: -12, survey: '30 Nov 2025',
      note: 'No answers in 8 months. Every figure here is the model\'s guess. Ask the three survey questions on her next visit.',
      recs: [['Feb 2026', 'Loan restructuring', 'Discussed, no decision yet', 'bad']] },
    { id: 'm3', name: 'Danilo Ceniza', work: 'Banana farmworker', brgy: 'Katipunan', tags: ['Fragile', 'Exposed', 'Estimated'], p: [22, 35, 40, 30], why: 'Wage deposits stopped in April. No withdrawal pattern since. Possible income loss.', change: -9, survey: '07 Oct 2025',
      note: 'Last answers from October 2025. He asked for help yesterday about lost work.',
      recs: [['Jan 2026', 'Livelihood loan referral', 'Not started', 'bad']] },
    { id: 'm4', name: 'Editha Solano', work: 'Market vendor', brgy: 'Bangkas Heights', tags: ['Exposed', 'Surveyed'], p: [62, 48, 58, 60], why: 'Steady, but supplier prices rise ahead of a forecast dry spell.', change: -3, survey: '21 Jan 2026',
      note: 'Answers on file from 21 January.',
      recs: [['Jan 2026', 'Daily savings', 'Taken, saving weekly', 'good']] },
    { id: 'm5', name: 'Luz Amparo', work: 'Fisherfolk', brgy: 'Salvacion', tags: ['Fragile', 'Exposed', 'Estimated'], p: [40, 18, 45, 35], why: 'Savings drawn to zero twice this year. Estimated score. No recent survey.', change: -8, survey: '18 Sep 2025',
      note: 'She asked for help two hours ago about an outside debt for tuition.',
      recs: [['Oct 2025', 'Emergency Share Savings, ₱20/wk', 'Started, then stopped', 'bad']] }
  ];

  /* ---------- Did it work: products ---------- */
  const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const products = [
    { name: 'Regular Savings Deposit', kind: 'Deposit · withdrawable, 1.5%', holders: '1,842', effect: '+6.8 pts', raw: '+9.1', conf: ['High', 'c-high'], color: '#2E7D5B',
      took: [50, 51, 52.5, 53.5, 55, 57], matched: [50, 50.3, 50.6, 50.9, 51.2, 51.5], note: 'Builds the buffer that resilience depends on. The gap widens steadily: a real effect, not a one-month bump.' },
    { name: 'Rice & Corn Crop Loan', kind: 'Rice & Corn Crop Loan', holders: '876', effect: '+3.1 pts', raw: '+4.4', conf: ['Moderate', 'c-mod'], color: '#2E7D5B',
      took: [50, 49.4, 50.6, 52, 53.5, 53.8], matched: [50, 50.1, 50.3, 50.5, 50.6, 50.7], note: 'Helps when the harvest lands. Note the dip mid-season before repayment. Effect is real but weather-sensitive.' },
    { name: 'Calamity Loan', kind: 'Other · post-disaster, by class', holders: '310', effect: '+0.4 pts', raw: '+2.1', conf: ['Low', 'c-low'], color: '#2E7D5B',
      took: [50, 47, 48, 49.5, 50, 50.2], matched: [50, 47.6, 48.6, 49.3, 49.6, 49.8], note: 'Barely beats not having it. It softens the shock but adds debt. Right product, but pair it with relief, not alone.' },
    { name: 'Petty Cash Loan', kind: 'Other · instant, over-the-counter', holders: '1,097', effect: '−4.6 pts', raw: '+1.4', conf: ['High', 'c-high'], color: '#B23A2E',
      took: [50, 49.2, 47.8, 46.8, 46.1, 45.6], matched: [50, 50, 50.1, 50.1, 50.2, 50.2], note: 'Takers decline while matched members hold steady. Convenience becomes a rollover habit: the raw +1.4 hides real harm.' }
  ];
  const spark = pr => {
    const W = 600, H = 92, lo = 44, hi = 58;
    const x = i => 14 + i * (W - 28) / 5, y = v => H - 10 - (v - lo) / (hi - lo) * (H - 22);
    const pts = a => a.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    const area = pr.took.map((v, i) => `${x(i)},${y(v)}`).concat(pr.matched.slice().reverse().map((v, i) => `${x(5 - i)},${y(v)}`)).join(' ');
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Six-month score gap for ${pr.name}">
      <polygon points="${area}" fill="${pr.color}" fill-opacity=".1"/>
      <polyline points="${pts(pr.matched)}" fill="none" stroke="#8A8F96" stroke-width="1.5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>
      <polyline points="${pts(pr.took.slice(0, 4))}" fill="none" stroke="${pr.color}" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      <polyline points="${pr.took.slice(3).map((v, i) => `${x(i + 3)},${y(v)}`).join(' ')}" fill="none" stroke="${pr.color}" stroke-width="1.5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>
      <circle cx="${x(5)}" cy="${y(pr.took[5])}" r="4" fill="${pr.color}"/><circle cx="${x(5)}" cy="${y(pr.matched[5])}" r="3" fill="#8A8F96"/>
    </svg><div style="display:flex;justify-content:space-between;font:400 11px var(--font-mono);color:#8A8F96;padding:4px 10px 0">${months.map(m => `<span>${m}</span>`).join('')}</div>`;
  };

  /* ---------- Pages ---------- */
  const view = {
    home: () => `
      ${head('Home', 'Where Tagum Coop members are across the Philippines, and how many are fragile.')}
      ${statCards()}
      <section class="card map-card">
        <div class="card-head">
          <div><h2>Tagum Coop members by area</h2><p>Pick a region, province, or city, or click the map to zoom in. All branches combined.</p></div>
          <div class="toggle" role="group" aria-label="Map shows">
            <button data-mode="fragile" class="on">Fragile members</button>
            <button data-mode="members">Member count</button>
          </div>
        </div>
        <div class="map-tools">
          <label>Region<select id="sel-r"></select></label>
          <label>Province<select id="sel-p" disabled></select></label>
          <label>City or municipality<select id="sel-c" disabled></select></label>
          <div class="btns"><button class="btn" data-jump="country">Whole country</button><button class="btn btn-soft" data-jump="branches">Our branches</button></div>
        </div>
        <div class="crumbs" id="crumbs"></div>
        <div class="map-wrap"><div id="map" role="region" aria-label="Map of the Philippines"></div><div class="map-side" id="map-side"></div></div>
        <div class="map-legend" id="map-legend"></div>
      </section>
      <p class="sample-note">Member figures are synthetic sample data. Boundaries: NAMRIA and PSA, through OCHA COD-AB (CC BY-IGO), PSGC 3Q 2026.</p>`,

    board: () => `
      ${head('Members needing attention', 'Ranked by how far scores have fallen, not by loan size.')}
      ${statCards()}${search()}
      <section class="card">
        <div class="card-head"><div><h2>Ranked by need</h2><p>612 members · showing the steepest ${members.length} falls this quarter. Click a member to see more.</p></div></div>
        <table>
          <thead><tr><th class="idx">#</th><th>Member</th><th>Shape</th><th class="hide-m">Why they're here</th><th>Change</th><th class="hide-m">Last survey</th></tr></thead>
          <tbody>${members.map((m, i) => `
            <tr class="clickable" data-member="${m.id}" tabindex="0">
              <td class="num idx">${String(i + 1).padStart(2, '0')}</td>
              <td><div class="m-name">${m.name}</div><div class="m-meta">${m.work} · ${m.brgy}</div>${tags(m.tags)}</td>
              <td>${shape(m.p)}</td>
              <td class="hide-m" style="padding-top:18px">${m.why}</td>
              <td class="change">${m.change}</td>
              <td class="date hide-m">${m.survey}</td>
            </tr>`).join('')}</tbody>
        </table>
      </section>`,

    help: () => `
      ${head('Asked for help', 'Members who tapped "I need help with this" in their own app.')}
      ${statCards()}${search()}
      <section class="card">
        <div class="card-head"><div><h2>They came to you</h2><p>Cheaper and better timed than any list the model can build</p></div>
          <div class="toggle"><button class="on">Unanswered (9)</button><button>All (23)</button></div></div>
        ${[['Luz Amparo', 'Salvacion', 'Outside debt', '2 hours ago', 'Nagkuha ko ug utang sa gawas para sa tuition. Dili nako kaya bayran tanan.'],
           ['Danilo Ceniza', 'Katipunan', 'Lost income', 'Yesterday', 'Wala na koy trabaho sukad Abril. Unsa akong pwede buhaton?'],
           ['Marites Quinto', 'Cabantian', 'Benefits', '2 days ago', 'Asked what the crop insurance covers before she files.'],
           ['Roland Espina', 'Tibungco', 'Product change', '3 days ago', 'Wants to lower his weekly savings deduction instead of stopping it.']]
          .map(r => `<div class="req"><div class="req-top"><div><span class="m-name">${r[0]}</span> <span class="m-meta">· ${r[1]}</span> <span class="tag t-topic">${r[2]}</span></div><span class="date" style="padding:0">${r[3]}</span></div>
            <q>${r[4]}</q><div class="btns"><button class="btn btn-soft">Book a visit</button><button class="btn">Reply in the app</button></div></div>`).join('')}
      </section>`,

    didit: () => `
      ${head('Did it work?', 'Members who got a recommendation 3 or 6 months ago, against members who didn\'t.')}
      <div class="stats stats-small">
        <div class="stat"><small>Members on a health-positive product</small><b>2,918</b><span class="flat">68% of the branch</span></div>
        <div class="stat"><small>Average member score lift</small><b class="green">+4.9 pts</b><span class="up-good">▲ 1.3 vs last quarter</span></div>
        <div class="stat"><small>Loan losses avoided, estimate</small><b class="green">₱2.4M</b><span class="up-good">rolling 12 months</span></div>
        <div class="stat"><small>Products dragging health down</small><b class="red">1</b><span class="up-bad">flagged below</span></div>
      </div>
      ${search()}
      <section class="card">
        <div class="card-head"><div><h2>What each product does to health, month by month</h2><p>Each product's takers, against similar members who didn't take it</p></div></div>
        <table>
          <thead><tr><th class="idx">#</th><th>Product</th><th>Effect vs matched</th><th class="hide-m">Confidence</th><th class="hide-m" style="width:40%">Six-month divergence</th></tr></thead>
          <tbody>${products.map((pr, i) => `
            <tr><td class="num idx">${String(i + 1).padStart(2, '0')}</td>
              <td><div class="m-name">${pr.name}</div><div class="m-meta" style="line-height:1.7">${pr.kind}<br>${pr.holders} holders</div></td>
              <td><div class="effect">${pr.effect}</div><div class="effect-sub">vs similar members<br>who didn't take it<br>raw: ${pr.raw} pts before matching</div></td>
              <td class="hide-m"><span class="conf ${pr.conf[1]}">${pr.conf[0]}</span></td>
              <td class="hide-m">${spark(pr)}<div class="spark-note">${pr.note}</div></td></tr>`).join('')}</tbody>
        </table>
        <div class="alert-red"><b>Petty Cash Loan is pulling members down, not up</b>
          <p>Holders lose ground against matched members while repayment stays near-perfect, which is why the ledger never flagged it. The instant, over-the-counter design invites repeat borrowing: 58% take another within 30 days of clearing the last. This is the same pattern that would sink any "quick loan," and it's structural, not a collections problem.</p>
          <small>Flagged 24 Jul 2026 · Referred to head-office product review</small></div>
      </section>`,

    coverage: () => `
      ${head('Coverage')}
      ${statCards()}${search()}
      <section class="card">
        <div class="card-head"><div><h2>Surveyed against estimated</h2><p>Thin coverage quietly weakens every score in that barangay</p></div></div>
        <div class="legend"><span><i style="background:var(--good)"></i>Answered in the last 90 days</span><span><i style="background:var(--track)"></i>Estimated from transaction data</span></div>
        ${[['Tibungco', 684, 41], ['Mandug', 512, 36], ['Bangkas Heights', 598, 33], ['Cabantian', 743, 29], ['Waan', 461, 22], ['Katipunan', 702, 11], ['Salvacion', 612, 8]]
          .map(r => `<div class="cov-row"><div><b>${r[0]}</b><span class="m">${r[1]} members</span></div><div class="bar"><i style="width:${r[2]}%"></i></div><div class="pct${r[2] < 15 ? ' low' : ''}">${r[2]}% surveyed</div></div>`).join('')}
      </section>`
  };
  ['settings', 'payment', 'accounts', 'helpdesk'].forEach(id => {
    const name = pages.find(p => p.id === id).name;
    view[id] = () => `${head(name)}<section class="card" style="margin-top:30px"><div class="empty">${name} is not part of this prototype.</div></section>`;
  });

  /* ---------- Member drawer ---------- */
  const drawer = document.getElementById('drawer'), scrim = document.getElementById('scrim');
  function openDrawer(id) {
    const m = members.find(x => x.id === id);
    const labels = ['Day-to-day', 'Resilience', 'Goals', 'Confidence'];
    drawer.innerHTML = `
      <button class="d-close" data-close aria-label="Close">×</button>
      <div class="d-sec d-head"><h2>${m.name}</h2><p>${m.work} · Brgy. ${m.brgy}</p>${tags(m.tags)}</div>
      <div class="d-sec"><p class="d-label">Four elements</p>
        ${m.p.map((v, i) => `<div class="el"><span>${labels[i]}</span><b>${v}</b><div class="bar"><i style="width:${v}%;background:${colorFor(v)}"></i></div></div>`).join('')}</div>
      <div class="d-sec"><p class="d-label">What the transaction data shows</p><p class="d-text">${m.why}</p><p class="d-text d-quiet">${m.note}</p></div>
      <div class="d-sec"><p class="d-label">Recommendations and what came of them</p>
        ${m.recs.map(r => `<div class="rec"><time>${r[0]}</time><div><b>${r[1]}</b><span class="r-${r[3]}">${r[2]}</span></div></div>`).join('')}</div>
      <div class="d-sec"><div class="btns"><button class="btn btn-soft">Book a visit</button><button class="btn">Check benefits she can claim</button></div></div>
      <div class="d-sec"><p class="d-label">Not available here</p><p class="d-text d-quiet">Credit decisions, loan limits and application screening. This score cannot reach those screens.</p></div>`;
    drawer.hidden = false; scrim.hidden = false;
    drawer.querySelector('[data-close]').focus();
  }
  function closeDrawer() { drawer.hidden = true; scrim.hidden = true; }

  /* ---------- Map ---------- */
  const geo = window.PH_MAP;
  const rnd = (n, salt) => { const s = Math.sin(n / 1e5 * 12.9898 + salt * 78.233) * 43758.5453; return s - Math.floor(s); };
  // Synthetic Tagum Coop membership: concentrated in Davao Region, thinner across the rest of Mindanao.
  const regionWeight = { 1100000000: 1, 1200000000: .35, 1000000000: .25, 1600000000: .2, 1900000000: .06, 900000000: .05 };
  const fixedCount = { 1130700000: 18400, 1102319000: 22600, 1102315000: 9100 }; // Davao City, Tagum, Panabo
  const branchCities = [[1130700000, 'Mintal Branch 1, Davao City'], [1102319000, 'Tagum Main, City of Tagum'], [1102315000, 'Panabo Branch, City of Panabo']];
  const cityStats = new Map();
  geo.cities.features.forEach(f => {
    const c = f.properties.c, w = regionWeight[f.properties.r] || 0;
    let count = 0;
    if (fixedCount[c]) count = fixedCount[c];
    else if (w && rnd(c, 1) < .35 + w * .6) count = Math.round(w * (120 + rnd(c, 2) * (f.properties.p === 1102300000 ? 5200 : 2600)));
    const share = (5 + rnd(c, 3) * 14) * (0.75 + rnd(f.properties.r, 4) * 0.7);
    cityStats.set(c, { count, fragile: Math.round(count * share / 100) });
  });
  const sumBy = key => {
    const m = new Map();
    geo.cities.features.forEach(f => { const s = cityStats.get(f.properties.c), k = f.properties[key]; const t = m.get(k) || { count: 0, fragile: 0 }; t.count += s.count; t.fragile += s.fragile; m.set(k, t); });
    return m;
  };
  const provStats = sumBy('p'), regStats = sumBy('r');
  const statOf = (level, code) => (level === 'r' ? regStats : level === 'p' ? provStats : cityStats).get(code) || { count: 0, fragile: 0 };
  const shareOf = s => s.count ? s.fragile / s.count * 100 : 0;

  const fragileColors = ['#FDE7D8', '#F9C3A3', '#F29A73', '#E0684A', '#B23A2E'];
  const memberColors = ['#E6E5F6', '#C3C3EA', '#9A9CD8', '#6E73C0', '#4A4F9C'];
  const fragileCuts = [10, 13, 16, 19];
  const fmt = n => n.toLocaleString('en-PH');

  let map = null;
  const st = { mode: 'fragile', r: 0, p: 0, c: 0 };

  function visible() {
    if (!st.r) return { level: 'r', list: geo.regions.features, ctx: [] };
    if (!st.p) return { level: 'p', list: geo.provinces.features.filter(f => f.properties.r === st.r), ctx: geo.regions.features.filter(f => f.properties.c !== st.r) };
    return { level: 'c', list: geo.cities.features.filter(f => f.properties.p === st.p), ctx: geo.provinces.features.filter(f => f.properties.r === st.r && f.properties.c !== st.p) };
  }

  function scaleFor(level, list) {
    if (st.mode === 'fragile') return { colors: fragileColors, cuts: fragileCuts, val: s => shareOf(s), label: i => ['under 10%', '10 to 13%', '13 to 16%', '16 to 19%', 'over 19%'][i] };
    const vals = list.map(f => statOf(level, f.properties.c).count).filter(v => v > 0).sort((a, b) => a - b);
    const q = t => vals.length ? vals[Math.min(vals.length - 1, Math.floor(t * vals.length))] : 0;
    const cuts = [q(.2), q(.4), q(.6), q(.8)];
    return { colors: memberColors, cuts, val: s => s.count, label: i => i === 0 ? `under ${fmt(cuts[0])}` : i === 4 ? `${fmt(cuts[3])} or more` : `${fmt(cuts[i - 1])} to ${fmt(cuts[i])}` };
  }
  const pick = (scale, v) => { let i = 0; while (i < 4 && v >= scale.cuts[i]) i++; return i; };

  function drawMap() {
    const el = document.getElementById('map');
    if (!el || !window.L || !geo) return;
    if (!map) { map = L.map(el, { zoomSnap: .25, attributionControl: false, minZoom: 4 }); map.setView([12.3, 122.6], 5); }
    map.eachLayer(l => map.removeLayer(l));
    const { level, list, ctx } = visible();
    const scale = scaleFor(level, list);

    if (ctx.length) L.geoJSON({ type: 'FeatureCollection', features: ctx }, { style: { className: 'area faint', fillColor: '#ECECF0', color: '#fff', weight: 1, fillOpacity: 1 }, interactive: false }).addTo(map);
    const layer = L.geoJSON({ type: 'FeatureCollection', features: list }, {
      style: f => {
        const s = statOf(level, f.properties.c);
        const fill = s.count ? scale.colors[pick(scale, scale.val(s))] : '#E6E6EA';
        return { className: 'area' + (f.properties.c === st.c ? ' sel' : ''), fillColor: fill, color: f.properties.c === st.c ? '#1F2A37' : '#fff', weight: f.properties.c === st.c ? 2.5 : 1, fillOpacity: 1 };
      },
      onEachFeature: (f, lyr) => {
        const s = statOf(level, f.properties.c);
        lyr.bindTooltip(s.count ? `<b>${f.properties.n}</b><br>${fmt(s.count)} members · ${fmt(s.fragile)} fragile (${shareOf(s).toFixed(0)}%)` : `<b>${f.properties.n}</b><br>No Tagum Coop members`, { className: 'map-tip', sticky: true });
        lyr.on('click', () => drill(level, f.properties.c));
      }
    }).addTo(map);

    branchCities.forEach(([code, label]) => {
      const f = geo.cities.features.find(x => x.properties.c === code);
      if (f) L.circleMarker(L.geoJSON(f).getBounds().getCenter(), { radius: 6, className: 'branch', fillColor: '#F08A5D', color: '#fff', weight: 2, fillOpacity: 1 }).bindTooltip(label, { className: 'map-tip' }).addTo(map);
    });

    const focus = st.c ? L.geoJSON(list.find(f => f.properties.c === st.c)) : layer;
    map.fitBounds(focus.getBounds(), { padding: [16, 16], maxZoom: st.c ? 11 : 10 });
    setTimeout(() => map && map.invalidateSize(), 0);

    // Legend
    document.getElementById('map-legend').innerHTML = `<span>${st.mode === 'fragile' ? 'Share of members who are fragile' : 'Tagum Coop members'}</span>
      ${scale.colors.map((c, i) => `<span class="scale"><span class="steps"><i style="background:${c}"></i></span>${scale.label(i)}</span>`).join('')}
      <span class="scale"><span class="steps"><i style="background:#E6E6EA"></i></span>no members</span><span class="dot-branch">Branch</span>`;

    // Side summary
    const areaName = st.c ? name(geo.cities, st.c) : st.p ? name(geo.provinces, st.p) : st.r ? name(geo.regions, st.r) : 'Philippines';
    const total = st.c ? statOf('c', st.c) : st.p ? statOf('p', st.p) : st.r ? statOf('r', st.r) : [...regStats.values()].reduce((a, s) => ({ count: a.count + s.count, fragile: a.fragile + s.fragile }), { count: 0, fragile: 0 });
    const ranked = list.map(f => ({ f, s: statOf(level, f.properties.c) })).filter(x => x.s.count)
      .sort((a, b) => st.mode === 'fragile' ? shareOf(b.s) - shareOf(a.s) : b.s.count - a.s.count).slice(0, 8);
    const childWord = { r: 'region', p: 'province', c: 'city or municipality' }[level];
    document.getElementById('map-side').innerHTML = `<h3>${areaName}</h3><div class="sub">All Tagum Coop branches combined</div>
      <div class="kpi"><div><small>Members</small><b>${fmt(total.count)}</b></div><div><small>Fragile</small><b>${fmt(total.fragile)}</b><div class="m-meta" style="margin:0">${shareOf(total).toFixed(0)}% of members</div></div></div>
      ${st.c ? '' : `<p class="d-label" style="margin-bottom:6px">${st.mode === 'fragile' ? 'Highest fragile share' : 'Most members'}, by ${childWord}</p>
      <ul class="top-list">${ranked.length ? ranked.map(x => `<li data-drill="${level}:${x.f.properties.c}"><span>${x.f.properties.n}</span><span>${st.mode === 'fragile' ? shareOf(x.s).toFixed(0) + '%' : fmt(x.s.count)}</span></li>`).join('') : '<li>No members in this area</li>'}</ul>`}`;
  }
  const name = (coll, code) => (coll.features.find(f => f.properties.c === code) || { properties: { n: '' } }).properties.n;

  function drill(level, code) {
    if (level === 'r') Object.assign(st, { r: code, p: 0, c: 0 });
    else if (level === 'p') Object.assign(st, { p: code, c: 0 });
    else st.c = code;
    syncControls(); drawMap();
  }

  function fill(sel, list, value, blank) {
    sel.innerHTML = `<option value="0">${blank}</option>` + list.slice().sort((a, b) => a.properties.n.localeCompare(b.properties.n))
      .map(f => `<option value="${f.properties.c}"${f.properties.c === value ? ' selected' : ''}>${f.properties.n}</option>`).join('');
  }
  function syncControls() {
    const sr = document.getElementById('sel-r'); if (!sr) return;
    const sp = document.getElementById('sel-p'), sc = document.getElementById('sel-c');
    fill(sr, geo.regions.features, st.r, 'All regions');
    fill(sp, geo.provinces.features.filter(f => f.properties.r === st.r), st.p, st.r ? 'All provinces' : 'Pick a region first');
    fill(sc, geo.cities.features.filter(f => f.properties.p === st.p), st.c, st.p ? 'All cities and municipalities' : 'Pick a province first');
    sp.disabled = !st.r; sc.disabled = !st.p;
    const parts = ['<button data-crumb="0">Philippines</button>'];
    if (st.r) parts.push(`<button data-crumb="1">${name(geo.regions, st.r)}</button>`);
    if (st.p) parts.push(`<button data-crumb="2">${name(geo.provinces, st.p)}</button>`);
    if (st.c) parts.push(`<span>${name(geo.cities, st.c)}</span>`);
    document.getElementById('crumbs').innerHTML = parts.join(' › ');
    document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === st.mode));
  }

  /* ---------- Drawing pages ---------- */
  function draw() {
    const id = (location.hash || '#home').slice(1);
    const key = view[id] ? id : 'home';
    document.getElementById('nav').innerHTML = pages.map(p => p.gap ? '<div class="gap"></div>' :
      `<a href="#${p.id}" class="${p.id === key ? 'on' : ''}"><span class="ico">${barIcon}</span>${p.name}</a>`).join('');
    if (map) { map.remove(); map = null; }
    closeDrawer();
    document.getElementById('view').innerHTML = view[key]();
    if (key === 'home') { syncControls(); drawMap(); }
    window.scrollTo(0, 0);
  }

  /* ---------- Events ---------- */
  document.addEventListener('change', e => {
    const v = Number(e.target.value);
    if (e.target.id === 'sel-r') Object.assign(st, { r: v, p: 0, c: 0 });
    else if (e.target.id === 'sel-p') Object.assign(st, { p: v, c: 0 });
    else if (e.target.id === 'sel-c') st.c = v;
    else return;
    syncControls(); drawMap();
  });
  document.addEventListener('click', e => {
    const t = e.target;
    const mode = t.closest('[data-mode]');
    if (mode) { st.mode = mode.dataset.mode; syncControls(); drawMap(); return; }
    const jump = t.closest('[data-jump]');
    if (jump) { Object.assign(st, jump.dataset.jump === 'branches' ? { r: 1100000000, p: 0, c: 0 } : { r: 0, p: 0, c: 0 }); syncControls(); drawMap(); return; }
    const crumb = t.closest('[data-crumb]');
    if (crumb) { const n = Number(crumb.dataset.crumb); if (n === 0) Object.assign(st, { r: 0, p: 0, c: 0 }); if (n === 1) Object.assign(st, { p: 0, c: 0 }); if (n === 2) st.c = 0; syncControls(); drawMap(); return; }
    const d = t.closest('[data-drill]');
    if (d) { const [lvl, code] = d.dataset.drill.split(':'); drill(lvl, Number(code)); return; }
    const row = t.closest('[data-member]');
    if (row) { openDrawer(row.dataset.member); return; }
    if (t.closest('[data-close]') || t === scrim) { closeDrawer(); return; }
    const tg = t.closest('.toggle button');
    if (tg && !tg.dataset.mode) { tg.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('on')); tg.classList.add('on'); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer();
    const row = e.target.closest && e.target.closest('[data-member]');
    if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openDrawer(row.dataset.member); }
  });

  window.addEventListener('hashchange', draw);
  draw();
}
