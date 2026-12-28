/* The Archives: the walk through the red doors.
   A real-time room drawn in code: no image files. Scroll position moves the visitor. */
(() => {
  const root = document.documentElement, canvas = document.getElementById("scene");
  const walk = document.getElementById("walk"), cue = document.getElementById("cue");
  const veil = document.querySelector(".veil");
  const caps = [...document.querySelectorAll(".cap")].map(el => ({ el, a: +el.dataset.from, b: +el.dataset.to }));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const still = () => root.classList.add("still");
  if (!window.THREE) return still();

  const T = THREE;
  let gl;
  try { gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); }
  catch (e) { return still(); }
  if (calm) still();

  if ("enabled" in T.ColorManagement) T.ColorManagement.enabled = true; else T.ColorManagement.legacyMode = false;
  gl.outputEncoding = T.sRGBEncoding;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.12;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  scene.background = new T.Color("#0b0507");
  const cam = new T.PerspectiveCamera(48, 1, .05, 60);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  let seed = 11;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Painted textures ---------- */
  const paint = (w, h, fn, rep) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  };
  const veins = (g, x, y, s, dark) => {
    g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip();
    for (let i = 0; i < 9; i++) {
      let px = x + R() * s, py = y + R() * s; g.beginPath(); g.moveTo(px, py);
      for (let k = 0; k < 6; k++) { px += (R() - .35) * s * .34; py += (R() - .5) * s * .3; g.lineTo(px, py); }
      g.strokeStyle = dark ? `rgba(215,220,215,${.05 + R() * .13})` : `rgba(70,66,62,${.05 + R() * .13})`; g.lineWidth = .6 + R() * 2; g.stroke();
    }
    g.restore();
  };
  const checker = paint(1024, 1024, (g, w) => {
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const d = (i + j) % 2, l = d ? 12 + R() * 8 : 222 + R() * 18;
      g.fillStyle = d ? `rgb(${l},${l + 3},${l + 4})` : `rgb(${l},${l - 5},${l - 15})`;
      g.fillRect(i * s, j * s, s, s); veins(g, i * s, j * s, s, d);
      g.strokeStyle = "rgba(90,84,76,.55)"; g.lineWidth = 1.5; g.strokeRect(i * s, j * s, s, s);
    }
  }, [1, 1]);
  const marble = paint(512, 512, (g, w) => { g.fillStyle = "#ddd2c4"; g.fillRect(0, 0, w, w); for (let i = 0; i < 6; i++) veins(g, 0, 0, w, false); });
  const glowTex = paint(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, "rgba(255,255,255,.42)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const spark = paint(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.07, .62], [.16, .26], [.32, .09], [.6, .02], [1, 0]].forEach(([o, a]) => r.addColorStop(o, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const shade = paint(128, 128, g => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 63); r.addColorStop(0, "rgba(0,0,0,.85)"); r.addColorStop(.55, "rgba(0,0,0,.5)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const weave = paint(256, 256, g => {
    g.fillStyle = "#d9cdb8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#1c2022";
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.beginPath(); g.moveTo(i * 16 + 8, j * 16 + 1); g.lineTo(i * 16 + 15, j * 16 + 8); g.lineTo(i * 16 + 8, j * 16 + 15); g.lineTo(i * 16 + 1, j * 16 + 8); g.fill(); }
  }, [2.4, 2.4]);
  const garden = paint(256, 256, g => {
    g.fillStyle = "#c8622b"; g.fillRect(0, 0, 256, 256); const c = ["#1f6f6d", "#e9a63c", "#7f1d1d", "#f0d9a8", "#134b52"];
    for (let i = 0; i < 90; i++) { g.save(); g.translate(R() * 256, R() * 256); g.rotate(R() * 6); g.fillStyle = c[i % 5]; g.beginPath(); g.ellipse(0, 0, 9 + R() * 16, 4 + R() * 7, 0, 0, 7); g.fill(); g.restore(); }
  }, [1.4, 1.4]);
  const tray = paint(512, 512, (g, w) => {
    g.fillStyle = "#8f7a50"; g.fillRect(0, 0, w, w);
    [[0, 0, w, 0], [w, 0, 0, 0], [0, 0, 0, w], [0, w, 0, 0]].forEach(([a, b, c, d]) => { const l = g.createLinearGradient(a, b, c, d); l.addColorStop(0, "rgba(255,226,128,.95)"); l.addColorStop(.2, "rgba(255,206,110,.42)"); l.addColorStop(.5, "rgba(255,200,110,0)"); g.fillStyle = l; g.fillRect(0, 0, w, w); });
  });
  const dusk = paint(16, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#050d1c"); l.addColorStop(.45, "#0b2540"); l.addColorStop(.72, "#1c4a69"); l.addColorStop(1, "#c08a68"); g.fillStyle = l; g.fillRect(0, 0, w, h); });
  /* Two original pictures for the dining room wall */
  const picA = paint(384, 512, (g, w, h) => {
    g.fillStyle = "#12343a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e7b04b"; g.beginPath(); g.arc(262, 130, 82, 0, 7); g.fill();
    g.fillStyle = "#d9d2bf"; g.beginPath(); g.moveTo(70, h); g.lineTo(98, 160); g.lineTo(158, 160); g.lineTo(186, h); g.fill();
    g.fillStyle = "#9c2a22"; for (let i = 0; i < 4; i++) g.fillRect(94 - i * 7, 200 + i * 78, 70 + i * 13, 36);
    g.fillStyle = "#0c1f24"; g.fillRect(90, 118, 76, 44); g.fillStyle = "#f6dc8b"; g.fillRect(106, 126, 44, 30);
    g.fillStyle = "#2f7c78"; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(190, 370, w, 440); g.lineTo(w, h); g.fill();
    g.fillStyle = "#d8693a"; g.beginPath(); g.ellipse(276, 372, 66, 26, -.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(330, 350); g.lineTo(374, 318); g.lineTo(366, 380); g.fill();
  });
  const picB = paint(384, 512, (g, w, h) => {
    g.fillStyle = "#c9a26a"; g.fillRect(0, 0, w, h); g.fillStyle = "#1b2a3a"; g.fillRect(0, 300, w, 212);
    g.fillStyle = "#a3231f"; g.beginPath(); g.ellipse(200, 262, 104, 74, .25, 0, 7); g.fill();
    g.fillStyle = "#d98b2b"; g.beginPath(); g.moveTo(128, 236); g.quadraticCurveTo(80, 150, 118, 92); g.quadraticCurveTo(170, 130, 178, 214); g.fill();
    g.fillStyle = "#c3221d"; g.beginPath(); g.arc(112, 84, 26, 0, 7); g.fill();
    g.strokeStyle = "#123b3f"; g.lineWidth = 17; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(282, 254); g.quadraticCurveTo(352 - i * 6, 90 + i * 42, 372 - i * 16, 200 + i * 48); g.stroke(); }
    g.strokeStyle = "#e9dcc0"; g.lineWidth = 7; g.beginPath(); g.moveTo(182, 330); g.lineTo(172, 440); g.moveTo(222, 332); g.lineTo(236, 440); g.stroke();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(106, 80, 5, 0, 7); g.fill();
  });

  /* ---------- Materials ---------- */
  const mat = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, roughness: .7, metalness: 0 }, o));
  /* cloth, paint and leaves have no shine, so they use a much cheaper material */
  const matte = (color, o) => { const p = Object.assign({ color }, o); delete p.roughness; delete p.metalness; return new T.MeshLambertMaterial(p); };
  const lit = (color, o) => new T.MeshBasicMaterial(Object.assign({ color, toneMapped: true }, o));
  const m = {
    red: mat("#8c0d15", { roughness: .42 }), redTrim: mat("#9d141c", { roughness: .35 }),
    ink: matte("#1e292c", { roughness: .62 }), inkTrim: matte("#2e3c40", { roughness: .5 }),
    white: mat("#d8cfbd", { roughness: .55 }), door: mat("#cfc6b5", { roughness: .45 }), ceil: matte("#b9ab92", { roughness: .9 }),
    velvet: matte("#a50f1c", { roughness: .86 }), velvetDark: matte("#6d0912", { roughness: .9 }),
    brass: mat("#c0924a", { metalness: 1, roughness: .26 }), black: mat("#0c0d0e", { roughness: .4, metalness: .4 }),
    marble: mat("#ffffff", { map: marble, roughness: .22 }), wood: mat("#2c170d", { roughness: .4 }), woodRed: mat("#3c1d10", { roughness: .45 }),
    weave: matte("#ffffff", { map: weave, roughness: .9 }), floral: matte("#ffffff", { map: garden, roughness: .9 }),
    pane: mat("#ffe3b8", { transparent: true, opacity: .13, roughness: .05, metalness: .2, depthWrite: false }),
    glass: mat("#ffffff", { transparent: true, opacity: .24, roughness: .04, metalness: .3, depthWrite: false }),
    warm: lit("#ffd9a0"), cove: lit("#ffe08a"), amber: lit("#ffae52"), flame: lit("#ffcf7a"),
    garden: matte("#d8d5c8", { roughness: .95 }), pave: matte("#8d8a82", { roughness: .95 }), iron: matte("#e8e6dd", { roughness: .5 }), pot: mat("#1b1f20", { roughness: .6 })
  };

  /* ---------- Building helpers ---------- */
  const room = new T.Group(); scene.add(room);
  const add = (g, material, x = 0, y = 0, z = 0, parent = room) => { const o = new T.Mesh(g, material); o.position.set(x, y, z); parent.add(o); return o; };
  const box = (w, h, d, material, x, y, z, parent) => add(new T.BoxGeometry(w, h, d), material, x, y, z, parent);
  const cyl = (a, b, h, material, x, y, z, parent, seg = 28) => add(new T.CylinderGeometry(a, b, h, seg), material, x, y, z, parent);
  const lathe = (pts, material, x, y, z, parent, seg = 32) => add(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), material, x, y, z, parent);
  const glow = (color, size, x, y, z, opacity = 1, parent = room) => { const s = new T.Sprite(new T.SpriteMaterial({ map: spark, color, blending: T.AdditiveBlending, transparent: true, opacity, depthWrite: false })); s.scale.set(size, size, 1); s.position.set(x, y, z); parent.add(s); return s; };
  const wash = (color, w, h, x, y, z, ry, opacity) => { const p = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: glowTex, color, blending: T.AdditiveBlending, transparent: true, opacity, depthWrite: false }), x, y, z); p.rotation.y = ry; return p; };
  const blobs = new T.Group(); scene.add(blobs);
  const blob = (w, d, x, z, o = .8) => { const p = add(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: shade, transparent: true, opacity: o, depthWrite: false }), x, .006, z, blobs); p.rotation.x = -Math.PI / 2; p.renderOrder = 3; };
  const many = (g, material, list, parent = room) => {
    const im = new T.InstancedMesh(g, material, list.length), o = new T.Object3D();
    list.forEach((l, i) => { o.position.set(l[0], l[1], l[2]); o.rotation.set(l[3] || 0, l[4] || 0, l[5] || 0); const s = l[6] || 1; Array.isArray(s) ? o.scale.set(s[0], s[1], s[2]) : o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (l[7]) im.setColorAt(i, new T.Color(l[7])); });
    im.frustumCulled = false; parent.add(im); return im;
  };
  /* raised panel moulding on a wall facing +z, or turned by ry */
  const panel = (w, h, x, y, z, ry, material) => {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; room.add(g); const t = .035, d = .03;
    box(w, t, d, material, 0, h / 2, 0, g); box(w, t, d, material, 0, -h / 2, 0, g); box(t, h, d, material, -w / 2, 0, 0, g); box(t, h, d, material, w / 2, 0, 0, g);
  };

  /* ---------- Sizes ---------- */
  const HW = 4.2, HH = 4.5, BACK = -13, DW = 1.18, DH = 3.45;

  /* ---------- Red hall ---------- */
  box(HW + 1.6 - DW, 5, .3, m.red, -(DW + (HW + 1.6 - DW) / 2), 2.5, 0);
  box(HW + 1.6 - DW, 5, .3, m.red, DW + (HW + 1.6 - DW) / 2, 2.5, 0);
  box(DW * 2, 5 - DH, .3, m.red, 0, DH + (5 - DH) / 2, 0);
  for (const s of [-1, 1]) {
    box(.2, 5, 9, m.red, s * 5.2, 2.5, 4.6);
    for (const [x, w] of [[2.5, 1.3], [4.15, 1.3]]) { panel(w, 2.35, s * x, 2.35, .165, 0, m.redTrim); panel(w, .62, s * x, .62, .165, 0, m.redTrim); }
    box(5.8 - DW, .06, .07, m.redTrim, s * (DW + (5.8 - DW) / 2), 1.05, .17);
    box(5.8 - DW, .2, .06, m.redTrim, s * (DW + (5.8 - DW) / 2), .1, .17);
    /* door case */
    box(.17, DH + .16, .42, m.white, s * (DW + .085), (DH + .16) / 2, 0); box(.06, DH + .2, .5, m.white, s * (DW + .19), (DH + .2) / 2, 0);
    /* wall lights */
    box(.11, .2, .05, m.brass, s * 1.72, 2.12, .17); cyl(.012, .012, .16, m.brass, s * 1.72, 2.1, .25).rotation.x = Math.PI / 2;
    cyl(.055, .075, .3, m.warm, s * 1.72, 2.26, .3); cyl(.06, .06, .02, m.brass, s * 1.72, 2.1, .3);
    glow("#ffb060", 1.15, s * 1.72, 2.26, .36, .5); wash("#ff8a4a", 1.7, 3.6, s * 1.72, 2.5, .172, 0, .5);
  }
  box(DW * 2 + .5, .17, .42, m.white, 0, DH + .085, 0); box(DW * 2 + .62, .07, .54, m.white, 0, DH + .2, 0);
  box(12, .2, 9.4, m.velvetDark, 0, 5.05, 4.6); box(10.4, .16, .14, m.redTrim, 0, 4.88, .2); box(10.4, .07, .22, m.redTrim, 0, 4.93, .2);

  /* ---------- Doors ---------- */
  const leaves = [-1, 1].map(s => {
    const p = new T.Group(); p.position.set(s * DW, 0, -.12); scene.add(p);
    const w = DW - .012, g = new T.Group(); g.position.x = -s * w / 2; p.add(g);
    const st = .1, d = .05;
    box(st, DH, d, m.door, -w / 2 + st / 2, DH / 2, 0, g); box(st, DH, d, m.door, w / 2 - st / 2, DH / 2, 0, g);
    box(w, .14, d, m.door, 0, DH - .07, 0, g); box(w, .16, d, m.door, 0, .08, 0, g); box(w, .1, d, m.door, 0, .78, 0, g); box(w - .16, .6, .025, m.door, 0, .46, 0, g);
    box(w - .36, .36, .045, m.door, 0, .45, 0, g);
    box(.032, DH - .95, .04, m.door, 0, (DH + .7) / 2, 0, g);
    for (let i = 1; i < 5; i++) box(w - .18, .032, .04, m.door, 0, .83 + i * .5, 0, g);
    add(new T.PlaneGeometry(w - .18, DH - .97), m.pane, 0, (DH + .7) / 2, 0, g);
    for (const z of [-.05, .05]) { cyl(.016, .016, .26, m.brass, -s * (w / 2 - .05), 1.13, z * 1.4, g, 12); add(new T.SphereGeometry(.03, 16, 12), m.brass, -s * (w / 2 - .05), 1.28, z * 1.4, g); }
    return { p, s };
  });

  /* ---------- Dining room shell ---------- */
  const depth = -BACK, mid = BACK / 2;
  box(.2, HH, depth, m.ink, -HW - .1, HH / 2, mid); box(.2, HH, depth, m.ink, HW + .1, HH / 2, mid);
  for (const s of [-1, 1]) {
    box(HW - DW, HH, .02, m.ink, s * (DW + (HW - DW) / 2), HH / 2, -.165);
    box(.08, .2, depth, m.white, s * (HW - .03), HH - .1, mid); box(.05, .09, depth, m.white, s * (HW - .02), HH - .29, mid);
    box(.05, .06, depth, m.inkTrim, s * (HW - .02), 1.18, mid); box(.05, .18, depth, m.inkTrim, s * (HW - .02), .09, mid);
    /* white pilasters */
    for (const z of [-.75, -10.1, -12.6]) { box(.14, HH - .3, .46, m.white, s * (HW - .07), (HH - .3) / 2, z); box(.2, .14, .56, m.white, s * (HW - .1), HH - .42, z); box(.2, .24, .56, m.white, s * (HW - .1), .12, z); }
  }
  for (const z of [-2.35, -4.55, -6.75, -8.95]) panel(1.85, 2.35, HW - .012, 2.62, z, -Math.PI / 2, m.inkTrim);
  panel(1.9, 2.35, -HW + .012, 2.62, -2.2, Math.PI / 2, m.inkTrim);
  /* ceiling with a warm recessed tray */
  for (const s of [-1, 1]) box(1.35, .12, depth, m.ceil, s * (HW - .675), HH, mid);
  box(HW * 2, .12, 1.1, m.ceil, 0, HH, -.6); box(HW * 2, .12, 1.1, m.ceil, 0, HH, BACK + .55); box(5.8, .12, .5, m.ceil, 0, HH, -6.5);
  for (const [z, l] of [[-3.68, 5.1], [-9.33, 5.16]]) {
    const c = add(new T.PlaneGeometry(5.8, l + .3), lit("#ffffff", { map: tray }), 0, HH + .34, z); c.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { box(.05, .05, l, m.cove, s * 2.86, HH + .09, z); box(5.7, .05, .05, m.cove, 0, HH + .09, z + s * l / 2); }
    const lip = matte("#e8c98c", { roughness: .9, emissive: "#ffc65c", emissiveIntensity: .42 });
    for (const s of [-1, 1]) { box(.06, .46, l + .3, lip, s * 2.92, HH + .17, z); box(5.9, .46, .06, lip, 0, HH + .17, z + s * (l / 2 + .1)); }
  }

  /* ---------- Banquette, tables and tub chairs (right) ---------- */
  const benchFrom = -1.35, benchTo = -9.7, benchLen = benchFrom - benchTo, benchZ = (benchFrom + benchTo) / 2;
  box(.62, .34, benchLen, m.velvetDark, HW - .33, .2, benchZ);
  { const seat = cyl(.12, .12, benchLen, m.velvet, HW - .56, .4, benchZ); seat.rotation.x = Math.PI / 2; box(.52, .2, benchLen, m.velvet, HW - .3, .42, benchZ); }
  { const l = []; for (let z = benchFrom - .1; z > benchTo; z -= .19) l.push([HW - .1, .86, z]); many(new T.CylinderGeometry(.105, .105, .78, 14), m.velvet, l); many(new T.SphereGeometry(.105, 14, 10), m.velvet, l.map(a => [a[0], 1.25, a[2]])); }

  const tubShape = (() => { const s = new T.Shape(), a0 = .42, a1 = Math.PI * 2 - .42; s.absarc(0, 0, .37, a0, a1, false); s.absarc(0, 0, .265, a1, a0, true); return new T.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelSegments: 4, curveSegments: 26 }); })();
  const tub = (x, z, ry, cloth) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g);
    const b = add(tubShape, cloth, 0, .3, 0, g); b.rotation.x = -Math.PI / 2; b.castShadow = true;
    lathe([[0, .3], [.33, .3], [.34, .36], [.33, .45], [.29, .48], [0, .49]], cloth, 0, 0, 0, g);
    lathe([[0, .22], [.36, .22], [.37, .3], [0, .31]], cloth, 0, 0, 0, g);
    for (const a of [.8, 2.35, 3.9, 5.5]) cyl(.022, .012, .23, m.wood, Math.cos(a) * .27, .115, Math.sin(a) * .27, g, 10);
    blob(1.15, 1.15, x, z, .9);
  };
  const coupe = [[.004, 0], [.036, .004], [.006, .012], [.005, .09], [.01, .1], [.045, .125], [.056, .165]];
  const drinks = ["#f0687e", "#f3b56a", "#a9c95a", "#e2413a", "#ffd84f"];
  const table = (x, z, i, r = .4) => {
    lathe([[0, .735], [r, .735], [r + .012, .75], [r, .768], [0, .768]], m.marble, x, 0, z).castShadow = true;
    const e = add(new T.TorusGeometry(r + .004, .009, 8, 48), m.brass, x, .748, z); e.rotation.x = Math.PI / 2;
    lathe([[.0, .0], [.23, 0], [.235, .02], [.06, .05], [.032, .12], [.03, .6], [.07, .7], [.12, .735]], m.black, x, 0, z);
    blob(1.3, 1.3, x, z, .85);
    /* candle */
    cyl(.034, .03, .07, m.glass, x + .1, .803, z + .1, room, 16); cyl(.024, .024, .035, m.flame, x + .1, .79, z + .1, room, 14); glow("#ffa040", .5, x + .1, .83, z + .1, .55);
    /* two glasses */
    [[-.13, .1], [.05, -.17]].forEach(([dx, dz], k) => { lathe(coupe, m.glass, x + dx, .768, z + dz, room, 20); const d = add(new T.CircleGeometry(.05, 20), lit(drinks[(i + k) % 5]), x + dx, .918, z + dz); d.rotation.x = -Math.PI / 2; const u = cyl(.05, .016, .04, mat(drinks[(i + k) % 5], { roughness: .2, emissive: drinks[(i + k) % 5], emissiveIntensity: .3 }), x + dx, .897, z + dz, room, 18); u.scale.y = .9; });
  };
  [-2.3, -4.2, -6.1, -8].forEach((z, i) => { table(3.02, z, i); tub(2.2, z, Math.PI + (i % 2 ? .22 : -.18), i % 2 ? m.floral : m.weave); });
  table(-2.9, -2.35, 4, .36); tub(-3.45, -1.75, -.7, m.floral); tub(-2.55, -3.1, 1.75, m.floral);

  const picture = (tex, z, w = 1.15, h = 1.5) => {
    const g = new T.Group(); g.position.set(HW - .03, 2.62, z); g.rotation.y = -Math.PI / 2; room.add(g);
    box(w + .14, h + .14, .05, m.brass, 0, 0, 0, g); box(w + .05, h + .05, .056, m.black, 0, 0, 0, g);
    add(new T.PlaneGeometry(w, h), mat("#ffffff", { map: tex, roughness: .6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: .28 }), 0, 0, .032, g);
    const bar = cyl(.02, .02, .5, m.brass, 0, h / 2 + .2, .2, g); bar.rotation.z = Math.PI / 2; box(.02, .02, .2, m.brass, 0, h / 2 + .2, .1, g);
    wash("#ffcf8a", 2.4, 2.9, HW - .036, 2.9, z, -Math.PI / 2, .42);
  };
  picture(picA, -4.55); picture(picB, -8.95);

  /* ---------- The bar (left) ---------- */
  const bz0 = -4.5, bz1 = -9.5, bl = bz0 - bz1, bz = (bz0 + bz1) / 2, bx = -2.35;
  box(.62, 1.02, bl, m.wood, bx - .1, .51, bz).castShadow = true;
  { const l = []; for (let z = bz0 - .035; z > bz1; z -= .078) l.push([bx + .215, .52, z]); for (let x = bx - .4; x < bx + .2; x += .078) l.push([x, .52, bz0 + .005]); many(new T.CylinderGeometry(.037, .037, .94, 10), m.woodRed, l); }
  box(.86, .055, bl + .14, m.marble, bx - .06, 1.06, bz); box(.02, .03, bl + .06, m.amber, bx + .29, 1.015, bz); box(.6, .03, .02, m.amber, bx - .1, 1.015, bz0 + .045);
  wash("#ff9a3c", bl + .6, 1.5, bx + .262, .78, bz, Math.PI / 2, .75);
  { const rail = cyl(.018, .018, bl, m.brass, bx + .4, .2, bz, room, 12); rail.rotation.x = Math.PI / 2; }
  blob(1.7, bl + .9, bx, bz, .8);
  /* lit back bar */
  box(.1, 2.5, bl - .3, m.wood, -HW + .06, 2.2, bz);
  add(new T.PlaneGeometry(bl - .5, 2.2), lit("#d9782a", { map: glowTex, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false }), -HW + .13, 2.2, bz).rotation.y = Math.PI / 2;
  const bottle = new T.LatheGeometry([[0, 0], [.038, 0], [.04, .02], [.04, .17], [.032, .205], [.013, .235], [.012, .29], [.016, .292], [.016, .315], [0, .316]].map(p => new T.Vector2(p[0], p[1])), 14);
  const btl = [], hues = ["#2e5a34", "#c98a3a", "#d8d0b8", "#7d2a1c", "#e0a94a", "#355f73", "#b8552c", "#dfe6e0", "#4a2a18"];
  for (const y of [1.18, 1.78, 2.38, 2.98]) {
    box(.32, .035, bl - .4, m.wood, -HW + .24, y, bz); box(.015, .02, bl - .4, m.amber, -HW + .4, y - .006, bz);
    for (let z = bz0 - .4; z > bz1 + .35; z -= .115 + R() * .05) if (R() > .08) btl.push([-HW + .2 + R() * .1, y + .02, z, 0, 0, 0, [.95 + R() * .35, .85 + R() * .4, .95 + R() * .35], hues[Math.floor(R() * 9)]]);
  }
  many(bottle, mat("#ffffff", { roughness: .12, metalness: .1, emissive: "#ff8c30", emissiveIntensity: .07 }), btl);
  for (const z of [-5.35, -7, -8.65]) {
    cyl(.008, .008, HH - 2.95, m.brass, bx - .05, (HH + 2.95) / 2, z, room, 8);
    cyl(.15, .15, .03, m.brass, bx - .05, 2.95, z); cyl(.155, .155, .025, m.brass, bx - .05, 2.42, z); cyl(.055, .055, .44, m.warm, bx - .05, 2.68, z);
    const l = []; for (let a = 0; a < 26; a++) { const q = a / 26 * 6.283; l.push([bx - .05 + Math.cos(q) * .142, 2.685, z + Math.sin(q) * .142]); } many(new T.CylinderGeometry(.013, .013, .5, 6), mat("#ffe2b0", { transparent: true, opacity: .62, roughness: .1, emissive: "#ffb45c", emissiveIntensity: .8 }), l);
    glow("#ffb255", 1.5, bx - .05, 2.68, z, .55);
    coupeOnBar(z);
  }
  function coupeOnBar(z) {
    [["#e2413a", .18], ["#a9c95a", -.14], ["#f3b56a", -.42]].forEach(([c, dz]) => { const g = lathe(coupe, m.glass, bx + .12, 1.088, z + dz, room, 20); g.scale.setScalar(1.25); cyl(.062, .02, .045, mat(c, { roughness: .2, emissive: c, emissiveIntensity: .5 }), bx + .12, 1.255, z + dz, room, 18); });
  }
  const stool = z => { lathe([[0, .72], [.18, .72], [.2, .75], [.19, .8], [0, .815]], m.velvet, bx + .72, 0, z); cyl(.02, .02, .7, m.brass, bx + .72, .36, z, room, 10); lathe([[0, 0], [.2, 0], [.2, .015], [.03, .04]], m.brass, bx + .72, 0, z); const t = add(new T.TorusGeometry(.14, .01, 8, 28), m.brass, bx + .72, .28, z); t.rotation.x = Math.PI / 2; blob(.75, .75, bx + .72, z, .7); };
  [-5.2, -6.2, -7.2, -8.2, -9.1].forEach(stool);

  /* ---------- Far wall: tall doors to the courtyard ---------- */
  const far = (w, h, x, y, material = m.ink) => box(w, h, .24, material, x, y, BACK - .02);
  far(.75, HH, -3.83, HH / 2); far(.75, HH, 3.83, HH / 2); far(.62, HH, -1.6, HH / 2); far(.62, HH, 1.6, HH / 2); far(HW * 2, HH - 3.3, 0, 3.3 + (HH - 3.3) / 2);
  const frame = (x, w) => { for (const s of [-1, 1]) box(.09, 3.3, .34, m.white, x + s * (w / 2 - .045), 1.65, BACK); box(w + .1, .1, .36, m.white, x, 3.27, BACK); };
  frame(0, 2.6); frame(-2.68, 1.56); frame(2.68, 1.56);
  for (const x of [-2.68, 2.68]) { box(.05, 3.2, .06, m.white, x, 1.6, BACK); for (let i = 1; i < 6; i++) box(1.4, .03, .05, m.white, x, i * .55, BACK); box(1.4, .5, .06, m.white, x, .25, BACK); }
  for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * 1.24, 0, BACK - .1); g.rotation.y = s * 1.32; room.add(g); const w = 1.18, c = -s * w / 2; for (const k of [-1, 1]) box(.08, 3.2, .05, m.white, c + k * (w / 2 - .04), 1.6, 0, g); for (const y of [.08, .7, 1.2, 1.7, 2.2, 2.7, 3.16]) box(w, y < .1 || y > 3 ? .12 : .035, .045, m.white, c, y, 0, g); box(w - .1, .55, .03, m.white, c, .38, 0, g); }

  /* ---------- Courtyard ---------- */
  const yard = new T.Group(); scene.add(yard);
  { const s = add(new T.PlaneGeometry(26, 13), lit("#ffffff", { map: dusk, fog: false }), 0, 5.6, -22, yard); s.renderOrder = -2; }
  { const p = add(new T.PlaneGeometry(16, 8.8), m.pave, 0, 0, BACK - 4.5, yard); p.rotation.x = -Math.PI / 2; const l = []; for (let x = -7.5; x < 8; x += .9) l.push([x, .004, BACK - 4.5, 0, 0, 0, [.02, .004, 8.8]]); for (let z = -1; z > -9; z -= .9) l.push([0, .004, BACK + z, 0, 0, 0, [16, .004, .02]]); many(new T.BoxGeometry(1, 1, 1), mat("#5b5953", { roughness: 1 }), l, yard); }
  box(16, 2.7, .3, m.garden, 0, 1.35, BACK - 8.7, yard); box(16.2, .1, .42, m.garden, 0, 2.74, BACK - 8.7, yard);
  const leafG = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.11, .35, 0, 1); s.quadraticCurveTo(-.11, .35, 0, 0); const g = new T.ShapeGeometry(s, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, y * y * .34 + Math.abs(p.getX(i)) * .4); } g.computeVertexNormals(); return g; })();
  const leafM = matte("#ffffff", { roughness: .55, side: T.DoubleSide });
  const broadG = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.3, .16, .26, .7, 0, 1); s.bezierCurveTo(-.26, .7, -.3, .16, 0, 0); const g = new T.ShapeGeometry(s, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, y * y * .5 + Math.abs(p.getX(i)) * .55); } g.computeVertexNormals(); return g; })();
  const greens = ["#2f6b35", "#1f5130", "#4a8a3c", "#6aa147", "#285f3c", "#88b556"];
  { const l = [], b = [];
    const bush = (x, z, n, h, sp) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, t = R(); (R() < .42 ? b : l).push([x + Math.cos(a) * sp * t, h * R() * .72, z + Math.sin(a) * sp * t * .6, .3 + R() * .95, a, 0, .4 + R() * .6, greens[Math.floor(R() * 6)]]); } };
    for (let x = -6.6; x < 7; x += .75) bush(x + R() * .3, BACK - 7.9 + R() * .5, 58, 2.3 + R() * 1.4, .75);
    bush(-3.9, BACK - 2.6, 110, 2.7, .7); bush(4.1, BACK - 2.9, 110, 2.5, .7); bush(-3.6, BACK - 5.2, 90, 2.9, .75); bush(3.7, BACK - 5.6, 90, 3.1, .75);
    many(leafG, leafM, l, yard); many(broadG, leafM, b, yard); }
  for (const x of [-5.2, -1.9, 1.7, 5]) { const p = wash("#ffb35c", 2.6, 4, x, .7, BACK - 8.52, 0, .62); room.remove(p); yard.add(p); }
  /* palm by the wall */
  const palmTree = (x, z, h) => { const t = cyl(.07, .12, h, mat("#7d6a52", { roughness: 1 }), x, h / 2, z, yard, 10); const l = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; for (let k = 1; k < 16; k++) { const q = k / 16, r = q * 1.75, y = h + Math.sin(q * 2.5) * .62 - q * q * .75; for (const s of [-1, 1]) l.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r, 1.9, -a + Math.PI / 2 + s * .95, 0, .5 * Math.sin(q * 2.7 + .35), greens[(i + k) % 3]]); } } many(leafG, leafM, l, yard); };
  palmTree(-2.2, BACK - 7.4, 4.1); palmTree(2.9, BACK - 7, 3.5);
  const gardenChair = (x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; yard.add(g); lathe([[0, .43], [.21, .43], [.215, .45], [0, .46]], m.iron, 0, 0, 0, g); for (const a of [.8, 2.4, 3.9, 5.5]) cyl(.011, .011, .44, m.iron, Math.cos(a) * .17, .22, Math.sin(a) * .17, g, 8); const h = add(new T.TorusGeometry(.2, .013, 8, 24, Math.PI), m.iron, 0, .68, -.17, g); for (const s of [-1, 1]) cyl(.013, .013, .26, m.iron, s * .2, .56, -.17, g, 8); for (const s of [-.1, 0, .1]) cyl(.008, .008, .4, m.iron, s, .64, -.17, g, 6); return h; };
  const gardenTable = (x, z) => { lathe([[0, .71], [.36, .71], [.37, .725], [.36, .74], [0, .74]], m.iron, x, 0, z, yard); cyl(.022, .022, .7, m.iron, x, .36, z, yard, 10); lathe([[0, 0], [.22, 0], [.03, .05]], m.iron, x, 0, z, yard); gardenChair(x - .62, z + .06, Math.PI / 2); gardenChair(x + .62, z - .06, -Math.PI / 2); cyl(.034, .034, .06, m.flame, x, .78, z, yard, 14); glow("#ffa647", .95, x, .82, z, .7, yard); };
  gardenTable(-1.55, BACK - 3.1); gardenTable(1.6, BACK - 3.5); gardenTable(-.2, BACK - 5.8);
  /* festoon lights */
  { const l = []; for (const [z, a] of [[-2.4, .1], [-4.4, -.12], [-6.4, .08]]) for (let i = 0; i <= 14; i++) { const t = i / 14, x = -5.6 + t * 11.2, y = 3.95 - Math.sin(t * Math.PI) * .62 + a * (t - .5); l.push([x, y, BACK + z]); glow("#ffb554", .62, x, y, BACK + z, 1, yard); } many(new T.SphereGeometry(.036, 10, 8), m.flame, l, yard); }

  /* ---------- Floor and its reflection ---------- */
  const floorG = new T.PlaneGeometry(10.4, 22.2);
  { const p = floorG.attributes.position, u = floorG.attributes.uv, k = 1 / (2.1 * Math.SQRT2); for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + p.getY(i)) * k, (p.getY(i) - p.getX(i)) * k); }
  const floorM = mat("#ffffff", { map: checker, roughness: .2, transparent: true, opacity: .84 });
  const floor = add(floorG, floorM, 0, 0, 9.1 - 11.1, scene); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 2; floor.receiveShadow = true;

  /* ---------- Light ---------- */
  scene.add(new T.HemisphereLight("#ffe6c4", "#2a1412", .34));
  const lamp = (c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 1.7); l.position.set(x, y, z); scene.add(l); return l; };
  lamp("#ffc088", 1.5, 9, 0, 3.6, 3.4);
  const inA = lamp("#ffd3a0", 1.55, 8.5, .6, 3.5, -3.2);
  lamp("#ffd3a0", 1.35, 8.5, .8, 3.5, -8.4);
  lamp("#ffa050", 1.5, 5, bx + .7, 1.5, -5.6);
  lamp("#ffa050", 1.4, 5, bx + .7, 1.7, -8.3);
  lamp("#ffb770", 1.6, 9, 0, 2.7, BACK - 4.4); lamp("#ffd2a0", 1.9, 9, 0, 3.4, BACK - .9);
  lamp("#5fa0d8", 1.1, 12, 0, 6, BACK - 6);
  const spot = new T.SpotLight("#ffe0b4", 1.5, 9, .95, .7, 1.4); spot.position.set(1.4, 4.35, -5.2); spot.target.position.set(2.9, 0, -5.2); scene.add(spot, spot.target);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.002; spot.shadow.radius = 5;
  gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true;

  /* soft studio for brass and marble to reflect */
  { const env = new T.Scene(); env.background = new T.Color("#1b0d0b"); const e = (c, w, h, x, y, z, k) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); env.add(o); };
    e("#ffd9a0", 6, 2, 0, 5, 0, 3.4); e("#ffb060", 1, 4, -5, 1, 1, 3); e("#ffe8c8", 1, 4, 5, 1, -2, 2); e("#5f86a8", 3, 3, 0, 1, -6, .35); e("#c02828", 5, 3, 0, 1, 6, .8); e("#30201a", 12, 12, 0, -5, 0, 1);
    const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(env, .03).texture; pm.dispose(); }
  Object.values(m).forEach(x => { if (x.isMeshStandardMaterial) x.envMapIntensity = x.metalness > .5 ? 1.15 : .32; }); floorM.envMapIntensity = .34;

  /* mirror copy, seen through the polished floor */
  const mirror = room.clone(true); mirror.scale.y = -1; scene.add(mirror);
  const dull = new Map();
  const simple = o => {
    o.castShadow = false; const k = o.material; if (!k || !k.isMeshStandardMaterial) return;
    if (!dull.has(k)) dull.set(k, new T.MeshLambertMaterial({ color: k.color, map: k.map, transparent: k.transparent, opacity: k.opacity, emissive: k.emissive, emissiveMap: k.emissiveMap, emissiveIntensity: k.emissiveIntensity, side: k.side, depthWrite: k.depthWrite }));
    o.material = dull.get(k);
  };
  mirror.traverse(simple);
  const mLeaves = leaves.map(l => { const c = l.p.clone(true), g = new T.Group(); c.traverse(simple); g.scale.y = -1; g.add(c); scene.add(g); return c; });

  /* ---------- The walk ---------- */
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const path = [
    [0, V(0, 1.62, 7.2), V(0, 1.72, 0)],
    [.09, V(0, 1.62, 6.7), V(0, 1.72, 0)],
    [.32, V(0, 1.58, .35), V(.25, 1.62, -8)],
    [.44, V(.05, 1.56, -1.1), V(.3, 1.55, -8)],
    [.60, V(.75, 1.52, -4.1), V(-3.3, 1.5, -7.5)],
    [.71, V(.55, 1.52, -5.3), V(-3.5, 1.5, -8)],
    [.88, V(.05, 1.58, -10.6), V(0, 1.62, -18)],
    [1, V(0, 1.58, -11.6), V(0, 1.66, -18)]
  ];
  const pos = V(0, 0, 0), look = V(0, 0, 0);
  const at = p => { let i = 0; while (i < path.length - 2 && p > path[i + 1][0]) i++; const a = path[i], b = path[i + 1], t = smooth(a[0], b[0], p); pos.lerpVectors(a[1], b[1], t); look.lerpVectors(a[2], b[2], t); };

  let W = 0, H = 0, tall = false, want = 0, now = 0, mx = 0, my = 0, px = 0, py = 0, seen = true, ready = false, last = 0, avg = 16, frames = 0, quality = 1;
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (w === W && Math.abs(h - H) < 2) return; W = w; H = h; tall = W / H < 1;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 1.4 : 1.5) * quality); gl.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = tall ? 60 : W / H < 1.4 ? 54 : 48; cam.updateProjectionMatrix();
  };
  const progress = () => { const span = walk.offsetHeight - innerHeight; want = calm ? .09 : clamp((scrollY - walk.offsetTop) / Math.max(span, 1)); };
  const captions = () => {
    let on = 0;
    caps.forEach((c, i) => { const v = calm || (now >= c.a && now < c.b); c.el.classList.toggle("on", v); if (v && i) { on = 1; veil.classList.toggle("flip", c.el.classList.contains("right")); } });
    veil.style.setProperty("--veil", calm ? 0 : clamp(on ? 1 : 0)); cue.classList.toggle("off", now > .04);
  };
  const draw = t => {
    at(now);
    /* on wide screens the door stands to the right of the title, then swings to centre */
    const off = 1 - smooth(.08, .27, now);
    if (tall) cam.setViewOffset(W, H, 0, -H * (W > 600 ? .18 : .13) * off, W, H); else cam.setViewOffset(W, H, -W * .2 * off, 0, W, H);
    cam.position.copy(pos); if (tall) cam.position.z += 1.1 * off;
    cam.position.x += px * .16; cam.position.y += py * .07;
    const turn = tall ? smooth(.24, .36, now) * (1 - smooth(.46, .57, now)) : 0; look.x += 2.3 * turn; cam.position.x -= 1.1 * turn;
    cam.lookAt(look.x + px * .3, look.y + py * .12, look.z);
    const open = calm ? .62 : .06 + .94 * smooth(.05, .25, now);
    leaves.forEach((l, i) => { l.p.rotation.y = mLeaves[i].rotation.y = l.s * open * 1.72; });
    if (!calm) inA.intensity = 1.55 + Math.sin(t * .0021) * .035 + Math.sin(t * .0057) * .02;
    gl.render(scene, cam);
    if (!ready) { ready = true; canvas.classList.add("on"); }
  };
  /* On a slow phone or laptop, draw fewer pixels until the walk is smooth again. */
  const pace = dt => {
    if (dt > 250) { frames = 0; avg = 16; return; }
    avg += (dt - avg) * .06; frames++;
    if (frames > 40 && avg > 25 && quality > .7) { quality *= .88; frames = 0; avg = 16; W = 0; size(); }
  };
  const loop = t => {
    const dt = t - last; last = t;
    if (seen && !document.hidden) {
      pace(dt); const d = Math.min(dt, 100), k = 1 - Math.exp(-d * .0053), j = 1 - Math.exp(-d * .0031);
      now += (want - now) * k; if (Math.abs(want - now) < .0002) now = want;
      px += (mx - px) * j; py += (my - py) * j; captions(); draw(t);
    }
    if (!calm) requestAnimationFrame(loop);
  };
  addEventListener("scroll", progress, { passive: true });
  addEventListener("resize", () => { size(); progress(); if (calm) draw(0); });
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = .5 - e.clientY / innerHeight; }, { passive: true });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(walk);
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); canvas.classList.remove("on"); still(); });

  /* For making the share picture: Archives3D.snap(progress) draws one exact frame. */
  window.Archives3D = { snap(p) { size(); now = want = p; px = py = 0; captions(); draw(0); return gl.info.render; }, get quality() { return quality; } };
  size(); progress(); now = want; captions();
  requestAnimationFrame(loop);
})();
