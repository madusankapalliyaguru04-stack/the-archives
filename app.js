/* The Archives: menu, plates, cocktail shelf, opening status. */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Opening hours, always in Galle time ---------- */
  const OPEN = 11, CLOSE = 22;
  const status = () => {
    const h = +new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", hourCycle: "h23" }).format(new Date());
    const el = $("status"), open = h >= OPEN && h < CLOSE;
    el.classList.toggle("open", open);
    el.textContent = open ? "Open now, until 10 pm" : h < OPEN ? "Opens today at 11 am" : "Closed now. Opens tomorrow at 11 am";
  };
  status();
  setInterval(status, 60000);

  /* ---------- Top bar ---------- */
  const top = $("top");
  const bar = () => top.classList.toggle("solid", scrollY > (document.documentElement.classList.contains("still") ? innerHeight * .6 : $("walk").offsetHeight - 80));
  addEventListener("scroll", bar, { passive: true });
  bar();

  /* ---------- Menu ---------- */
  const VAT = 0.18;
  let tab = "Food", vat = false, query = "";
  const rs = n => "Rs. " + Math.round(vat ? n * (1 + VAT) : n).toLocaleString("en-US");
  const row = ([n, d, p]) => Array.isArray(p)
    ? `<div class="item"><b>${esc(n)}</b>${d ? `<small>${esc(d)}</small>` : ""}<div class="opts">${p.map(([l, v]) => `<span>${esc(l)} ${rs(v)}</span>`).join("")}</div></div>`
    : `<div class="item"><b>${esc(n)}</b><span class="pr">${rs(p)}</span>${d ? `<small>${esc(d)}</small>` : ""}</div>`;
  const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function drawMenu() {
    $("tabs").querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", !query && b.dataset.t === tab));
    const src = query ? Object.values(MENU).flat() : MENU[tab];
    const q = plain(query);
    const secs = src.map(([h, items]) => [h, q ? items.filter(i => plain([h, i[0], i[1], Array.isArray(i[2]) ? i[2].map(o => o[0]).join(" ") : ""].join(" ")).includes(q)) : items]).filter(s => s[1].length);
    $("sheet").innerHTML = secs.length
      ? secs.map(([h, items]) => `<section><h3>${esc(h)}</h3>${items.map(row).join("")}</section>`).join("")
      : `<p class="none">Nothing on the menu matches “${esc(query)}”. Try prawn, gin or coconut.</p>`;
    $("note").textContent = vat ? "Prices in Sri Lankan rupees, with 18% VAT included." : "Prices in Sri Lankan rupees. 18% VAT is added to the bill.";
  }
  $("tabs").innerHTML = Object.keys(MENU).map(t => `<button type="button" role="tab" data-t="${t}" aria-controls="sheet">${t}</button>`).join("");
  $("tabs").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    tab = b.dataset.t; query = ""; $("find").value = ""; drawMenu();
  });
  $("find").addEventListener("input", e => { query = e.target.value.trim(); drawMenu(); });
  $("vat").addEventListener("change", e => { vat = e.target.checked; drawMenu(); drawPlates(); drawPour(); });

  /* ---------- Plates, drawn from above ---------- */
  const P = (r, a) => [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
  const f = n => n.toFixed(1);
  const leaf = (x, y, s, a, c) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(s)})" d="M0 0C6-9 18-9 26 0 18 9 6 9 0 0Z" fill="${c}"/><path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(s)})" d="M2 0H23" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>`;

  const octopus = () => {
    const r = rnd(41), out = [], inn = [], cups = [];
    for (let i = 0; i <= 130; i++) {
      const t = i / 130, a = 0.5 + t * 13.2, rad = 92 * Math.exp(-t * 1.75) + 3, w = 25 * (1 - t * .8);
      out.push(P(rad + w * .52, a)); inn.push(P(Math.max(rad - w * .52, 1), a));
      if (i % 4 === 0 && i < 116) { const c = P(rad - w * .26, a); cups.push(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(w * .2)}" fill="#e7b39c"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(w * .09)}" fill="#6b241d"/>`); }
    }
    const d = "M" + out.concat(inn.reverse()).map(p => p.map(f).join(" ")).join("L") + "Z";
    const pot = [[118, 118], [286, 132], [292, 262], [126, 286], [206, 314]].map(([x, y]) => `<ellipse cx="${x + 3}" cy="${y + 5}" rx="23" ry="18" fill="#5c6a1a" opacity=".5"/><ellipse cx="${x}" cy="${y}" rx="22" ry="17" fill="#e9b84f"/><ellipse cx="${x - 3}" cy="${y - 3}" rx="16" ry="11" fill="#f8d984"/><path d="M${x - 9} ${y - 4}l16 4M${x - 7} ${y + 3}l12 3" stroke="#a5662a" stroke-width="2.4" stroke-linecap="round"/>`).join("");
    let g = "";
    for (let i = 0; i < 12; i++) { const a = r() * 6.3, p = P(20 + r() * 50, a); g += leaf(p[0], p[1], .9 + r() * .7, r() * 360, r() > .5 ? "#3f7a35" : "#5d9a3f"); }
    return `<path d="M96 188C88 122 150 86 212 92s106 48 100 112-52 108-118 106S104 262 96 188Z" fill="#a9b437"/><path d="M116 190C112 136 160 104 208 108s88 42 84 94" fill="none" stroke="#dbe27a" stroke-width="7" stroke-linecap="round" opacity=".7"/>${pot}<path d="${d}" fill="#3a0f10" opacity=".35" transform="translate(4 7)"/><path d="${d}" fill="url(#oct)"/>${cups.join("")}${g}`;
  };
  const pomelo = () => {
    const r = rnd(77); let g = "";
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.3, p = P(Math.sqrt(r()) * 82, a), rot = r() * 360, c = ["#f58f86", "#ffb9a6", "#ffd9b0", "#ee6f70"][i % 4];
      g += `<g transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(rot)})"><path d="M-24 3C-14-14 14-14 25 0 14 13-12 15-24 3Z" fill="#7a1f1f" opacity=".22" transform="translate(2 4)"/><path d="M-24 3C-14-14 14-14 25 0 14 13-12 15-24 3Z" fill="${c}"/><path d="M-17 1C-8-7 8-8 18-1M-14 5C-5 0 8-1 16 3" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none"/></g>`;
      if (i % 4 === 1) { const q = P(Math.sqrt(r()) * 92, r() * 6.3); g += leaf(q[0], q[1], 1.05, r() * 360, r() > .5 ? "#3f8a48" : "#6fae4d"); }
      if (i % 3 === 0) { const q = P(Math.sqrt(r()) * 90, r() * 6.3); g += `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="8" ry="5.4" fill="#c98a45" transform="rotate(${f(r() * 180)} ${f(q[0])} ${f(q[1])})"/>`; }
      if (i % 2) { const q = P(Math.sqrt(r()) * 96, r() * 6.3); g += `<path d="M${f(q[0])} ${f(q[1])}q9-6 18 2" stroke="${r() > .4 ? "#fffaf0" : "#c08146"}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
    }
    return `<circle cx="200" cy="206" r="102" fill="#c9b79a" opacity=".5"/>${g}`;
  };
  const tataki = () => {
    const r = rnd(19); let g = "";
    for (let i = 0; i < 8; i++) {
      const t = i / 7, x = 96 + t * 206, y = 236 - Math.sin(t * Math.PI) * 58, a = -28 + t * 56;
      g += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><rect x="-17" y="-46" width="46" height="98" rx="18" fill="#3c1210" opacity=".28"/><rect x="-23" y="-52" width="46" height="100" rx="19" fill="#8d6a56"/><rect x="-18" y="-47" width="36" height="90" rx="15" fill="#c98b77"/><rect x="-14.500" y="-42" width="29" height="80" rx="12" fill="url(#tun)"/><path d="M-6-32q8 34 0 62M4-34q6 30 1 60" stroke="#f3a0a0" stroke-opacity=".5" stroke-width="1.6" fill="none"/></g>`;
    }
    for (let i = 0; i < 70; i++) { const x = 84 + r() * 232, y = 226 - Math.sin((x - 84) / 232 * Math.PI) * 58 + (r() - .5) * 78; g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.400" ry="2" fill="${i % 3 ? "#fff3d6" : "#2a1a14"}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`; }
    for (let i = 0; i < 9; i++) { const p = [150 + r() * 100, 268 + r() * 26]; g += leaf(p[0], p[1], .9, r() * 360, i % 2 ? "#4b8f46" : "#7cb557"); }
    return `<path d="M84 262q116 76 232 0" stroke="#9c5a22" stroke-width="14" fill="none" stroke-linecap="round" opacity=".75"/><path d="M96 262q104 64 200 4" stroke="#d99a4d" stroke-width="4" fill="none" stroke-linecap="round"/>${g}`;
  };
  const curry = () => {
    const r = rnd(63); let g = "";
    const prawn = (x, y, a, s) => {
      let segs = "";
      for (let i = 0; i < 7; i++) { const q = -2.5 + i * .56, w = 17 - i * 1.4; segs += `<ellipse cx="${f(31 * Math.cos(q))}" cy="${f(31 * Math.sin(q))}" rx="${f(w * .62)}" ry="${f(w)}" transform="rotate(${f(q * 57.3)} ${f(31 * Math.cos(q))} ${f(31 * Math.sin(q))})" fill="${i % 2 ? "#ff9a63" : "#f4743f"}"/><path d="M${f(24 * Math.cos(q))} ${f(24 * Math.sin(q))}L${f(38 * Math.cos(q))} ${f(38 * Math.sin(q))}" stroke="#ffd2ad" stroke-width="2" stroke-linecap="round"/>`; }
      return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><g transform="translate(3 6)" opacity=".28"><path d="M-25-19A31 31 0 1 1 18 25" stroke="#4a1a00" stroke-width="24" fill="none" stroke-linecap="round"/></g>${segs}<path d="M18 26l20 13-4-17 16-6-24-4z" fill="#e2562c"/></g>`;
    };
    for (let i = 0; i < 26; i++) { const p = P(Math.sqrt(r()) * 108, r() * 6.3); g += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(2 + r() * 6)}" fill="#f7a52b" opacity=".8"/>`; }
    g += prawn(150, 160, -20, 1.02) + prawn(252, 176, 95, 1.05) + prawn(176, 256, 210, 1);
    for (let i = 0; i < 9; i++) { const p = P(18 + r() * 82, r() * 6.3); g += leaf(p[0], p[1], 1.15, r() * 360, i % 2 ? "#2f6b35" : "#4c8b3f"); }
    g += `<path d="M252 266c18-6 30-20 34-38M118 214c0 24 10 40 24 52" stroke="#fff2d2" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/><path d="M226 116l18 9M112 190l5-19" stroke="#d3201f" stroke-width="7" stroke-linecap="round"/>`;
    return `<circle cx="200" cy="200" r="138" fill="#24292a"/><circle cx="200" cy="200" r="130" fill="#3a4344"/><circle cx="200" cy="206" r="122" fill="#1b1f20"/><circle cx="200" cy="203" r="119" fill="url(#cur)"/>${g}`;
  };
  const DISHES = [
    ["Grilled octopus", "Baby potatoes and a sharp arugula salad", "", 4650, octopus],
    ["Pomelo salad", "Toasted coconut, peanuts, dried shrimp", "", 1850, pomelo],
    ["Tuna tataki", "Barely seared, with nutty sesame dressing", "", 2650, tataki],
    ["Signature curry", "Crab, prawn, fish or pumpkin, slow-cooked in coconut", "From ", 3250, curry]
  ];
  const plateSvg = (art, i) => `<svg viewBox="0 0 400 400" aria-hidden="true"><defs>
    <radialGradient id="pl${i}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fffefa"/><stop offset=".7" stop-color="#f1ebdf"/><stop offset="1" stop-color="#cfc5b3"/></radialGradient>
    <linearGradient id="oct" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b2503c"/><stop offset="1" stop-color="#5a1a1c"/></linearGradient>
    <linearGradient id="tun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e04a55"/><stop offset="1" stop-color="#a81731"/></linearGradient>
    <radialGradient id="cur" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f39a1f"/><stop offset="1" stop-color="#b9560c"/></radialGradient></defs>
    <ellipse cx="212" cy="222" rx="172" ry="170" fill="#22020500"/><circle cx="210" cy="220" r="172" fill="#250206" opacity=".55"/>
    <circle cx="200" cy="200" r="176" fill="url(#pl${i})"/><circle cx="200" cy="200" r="175" fill="none" stroke="#8a6a3a" stroke-width="2.5"/>
    <circle cx="200" cy="200" r="132" fill="#e4dccd"/><circle cx="202" cy="203" r="130" fill="#fbf8f0"/>${art()}</svg>`;
  function drawPlates() {
    const host = $("plates");
    if (!host.children.length) host.innerHTML = DISHES.map(([n, d, , , art], i) => `<div class="plate">${plateSvg(art, i)}<h3>${n}</h3><p>${d}</p><p class="rs"></p></div>`).join("");
    host.querySelectorAll(".rs").forEach((el, i) => el.textContent = DISHES[i][2] + rs(DISHES[i][3]) + (vat ? " with VAT" : ""));
  }

  /* ---------- Cocktail shelf ---------- */
  const GLASS = {
    coupe:   { bowl: "M28 34H132C132 78 108 96 80 96S28 78 28 34Z", drink: "M31 46H129C126 78 106 92 80 92S34 78 31 46Z", stem: "M80 96V172", foot: 34, rim: [28, 132, 34], top: [31, 129, 46] },
    martini: { bowl: "M24 30H136L80 104Z", drink: "M36 46H124L80 101Z", stem: "M80 102V172", foot: 34, rim: [24, 136, 30], top: [36, 124, 46] },
    wine:    { bowl: "M42 20H118C128 74 116 112 80 114 44 112 32 74 42 20Z", drink: "M37 52H123C124 88 110 110 80 110S36 88 37 52Z", stem: "M80 114V172", foot: 32, rim: [42, 118, 20], top: [37, 123, 52] },
    tall:    { bowl: "M46 22H114L108 178H52Z", drink: "M48 44H112L106.500 172H53.500Z", rim: [46, 114, 22], top: [48, 112, 44], ice: [[58, 58], [78, 74], [60, 98], [80, 116], [62, 138]] },
    rocks:   { bowl: "M34 88H126L118 178H42Z", drink: "M36 108H124L117 172H43Z", rim: [34, 126, 88], top: [36, 124, 108], ice: [[50, 114], [80, 122]] }
  };
  const garnish = (g, G) => {
    const [x0, x1, y] = G.top, mx = (x0 + x1) / 2, rx = G.rim[1], ry = G.rim[2];
    const wheel = (c1, c2, r = 19) => `<g transform="translate(${rx - 6} ${ry - 3})"><circle r="${r}" fill="${c1}"/><circle r="${r - 3.5}" fill="${c2}"/>${[0, 60, 120].map(a => `<path d="M0 ${4 - r}V${r - 4}" stroke="#fff" stroke-opacity=".75" stroke-width="2" transform="rotate(${a})"/>`).join("")}</g>`;
    const lf = (x, y, a, s, c) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C8-13 24-13 36 0 24 13 8 13 0 0Z" fill="${c}"/>`;
    return {
      lime: () => wheel("#5e9c2f", "#c7e07c"),
      orange: () => wheel("#ec7a14", "#ffbe5c"),
      peach: () => `<path d="M${rx - 26} ${ry - 4}c4-24 34-26 40-4-10 10-30 12-40 4z" fill="#ffb27a"/><path d="M${rx - 26} ${ry - 4}c4-24 34-26 40-4" fill="none" stroke="#e2543c" stroke-width="4"/>`,
      basil: () => lf(mx - 2, y - 1, -152, .9, "#3f8b3b") + lf(mx + 2, y - 1, -30, .95, "#58a748") + lf(mx, y - 2, -92, .75, "#74bd58"),
      pandan: () => `<path d="M${mx + 4} ${y + 14}L${rx - 2} ${ry - 26}l9 6L${mx + 14} ${y + 14}z" fill="#2f7d3a"/><path d="M${mx + 8} ${y + 12}L${rx + 2} ${ry - 22}" stroke="#9bd98a" stroke-width="1.5"/>`,
      cucumber: () => `<path d="M58 170C50 130 108 120 102 84S62 62 70 30" stroke="#7fbf5e" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M58 170C50 130 108 120 102 84S62 62 70 30" stroke="#dcf3b8" stroke-width="10" fill="none" stroke-linecap="round"/>`,
      flower: () => `<g transform="translate(${mx + 8} ${y - 1})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="6.500" ry="10" fill="#fff" transform="scale(1 .62) rotate(${a})"/>`).join("")}<circle r="4" fill="#f5c542"/></g>`
    }[g]();
  };
  const glassSvg = (c, i) => {
    const G = GLASS[c.glass], [tx0, tx1, ty] = G.top, [rx0, rx1, ry] = G.rim;
    const ell = (a, b, y, k, o) => `<ellipse cx="${(a + b) / 2}" cy="${y}" rx="${(b - a) / 2}" ry="${k}" ${o}/>`;
    const inside = c.g === "cucumber" ? garnish(c.g, G) : "";
    return `<svg viewBox="0 0 160 190" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="dr${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient></defs>
      ${G.stem ? `<path d="${G.stem}" stroke="#fff" stroke-opacity=".6" stroke-width="4"/><ellipse cx="80" cy="176" rx="${G.foot}" ry="6" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>` : ""}
      <path d="${G.bowl}" fill="#fff" fill-opacity=".1"/><path d="${G.drink}" fill="url(#dr${i})"/>${inside}
      ${(G.ice || []).map(([x, y], k) => `<rect x="${x}" y="${y}" width="24" height="24" rx="4" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-opacity=".5" transform="rotate(${k % 2 ? 14 : -12} ${x + 12} ${y + 12})"/>`).join("")}
      ${ell(tx0, tx1, ty, 5, `fill="${c.a}" stroke="#fff" stroke-opacity=".5"`)}
      <path d="${G.bowl}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>${ell(rx0, rx1, ry, 4.5, `fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2"`)}
      ${inside ? "" : garnish(c.g, G)}</svg>`;
  };
  let pick = 6, spirit = "";
  function drawPour() {
    const c = COCKTAILS[pick];
    $("pour").innerHTML = `<h3>${esc(c.n)}</h3><div><p>${esc(c.d)}</p><p class="rs">${rs(c.p)}${vat ? " with VAT" : ""}</p></div>`;
    $("shelf").querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-pressed", i === pick);
      b.classList.toggle("dim", !!spirit && COCKTAILS[i].s !== spirit);
    });
    $("chips").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === spirit));
  }
  $("shelf").innerHTML = COCKTAILS.map((c, i) => `<button type="button" class="glass" data-i="${i}" ><span class="niche">${glassSvg(c, i)}</span><span class="nm">${esc(c.n)}</span></button>`).join("");
  $("chips").innerHTML = [["", "All"]].concat(["Gin", "Rum", "Vodka", "Tequila", "Arrack"].map(s => [s, s])).map(([s, l]) => `<button type="button" data-s="${s}">${l}</button>`).join("");
  $("shelf").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    pick = +b.dataset.i;
    if (spirit && COCKTAILS[pick].s !== spirit) spirit = "";
    drawPour();
  });
  $("chips").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    spirit = b.dataset.s;
    if (spirit && COCKTAILS[pick].s !== spirit) pick = COCKTAILS.findIndex(c => c.s === spirit);
    drawPour();
  });

  /* ---------- Palm mural behind the rooms ---------- */
  const palm = (x, y, h, lean, c, s, r) => {
    const tx = x + lean, ty = y - h; let g = `<path d="M${f(x - 5 * s)} ${y}Q${f(x + lean * .2)} ${f(y - h * .6)} ${f(tx)} ${f(ty)}Q${f(x + lean * .2 + 9 * s)} ${f(y - h * .55)} ${f(x + 7 * s)} ${y}Z" fill="${c}"/>`;
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + (i / 10) * Math.PI + (r() - .5) * .22, L = (92 + r() * 34) * s, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + L * .42, cx = tx + Math.cos(a) * L * .55, cy = ty + Math.sin(a) * L * .85;
      let d = `M${f(tx)} ${f(ty)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`, comb = "";
      for (let k = 2; k < 19; k++) {
        const t = k / 19, u = 1 - t, px = u * u * tx + 2 * u * t * cx + t * t * ex, py = u * u * ty + 2 * u * t * cy + t * t * ey, l = 30 * s * Math.sin(t * 2.5 + .45);
        const th = Math.atan2(2 * u * (cy - ty) + 2 * t * (ey - cy), 2 * u * (cx - tx) + 2 * t * (ex - cx));
        for (const q of [-.85, .85]) comb += `M${f(px)} ${f(py)}l${f(Math.cos(th + q) * l)} ${f(Math.sin(th + q) * l + l * .22)}`;
      }
      g += `<path d="${d}" stroke="${c}" stroke-width="${f(3.4 * s)}" fill="none"/><path d="${comb}" stroke="${c}" stroke-width="${f(1.7 * s)}" stroke-linecap="round" fill="none"/>`;
    }
    return g;
  };
  const drawMural = () => {
    const r = rnd(7);
    const far = [[90, 1.05], [330, .8], [560, 1], [840, .82], [1090, 1.05], [1330, .9]].map(([x, s]) => palm(x, 590, 250 * s + r() * 50, (r() - .5) * 70, "#c49c66", s * .8, r)).join("");
    const mid = [[210, 1], [690, 1.15], [980, .95], [1230, 1.2]].map(([x, s]) => palm(x, 680, 350 * s, (r() - .5) * 110, "#a1743f", s * 1.05, r)).join("");
    const near = [[760, 1.5], [1370, 1.65]].map(([x, s]) => palm(x, 830, 350 * s, (r() - .5) * 120, "#6d4622", s * 1.05, r)).join("");
    $("mural").innerHTML = `<svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dfb8"/><stop offset="1" stop-color="#d6af78"/></linearGradient></defs><rect width="1440" height="800" fill="url(#msky)"/><circle cx="1010" cy="210" r="88" fill="#fbeecb"/><path d="M0 470Q240 400 480 452T960 430T1440 462V800H0Z" fill="#d9b680"/>${far}<path d="M0 580Q300 530 620 572T1180 556T1440 590V800H0Z" fill="#c39459"/>${mid}<path d="M0 676Q360 628 760 664T1440 650V800H0Z" fill="#94652f"/>${near}<path d="M0 760Q420 720 800 748T1440 730V800H0Z" fill="#5f3b1b"/></svg>`;
  };

  /* ---------- Instagram loads only when someone gets close to it ---------- */
  const near = new IntersectionObserver(e => {
    if (!e[0].isIntersecting) return;
    near.disconnect();
    const s = document.createElement("script"); s.async = true; s.src = "https://www.instagram.com/embed.js"; document.body.append(s);
  }, { rootMargin: "900px" });
  near.observe($("posts"));

  drawMenu();
  drawPlates();
  drawPour();
  drawMural();
})();
