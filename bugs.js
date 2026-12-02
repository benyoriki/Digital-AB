/* ADS v22 — serangga canvas (sprite detail, layer belakang/tengah/depan) + ekosistem bonsai: lebah mencari bunga & mengisap nektar, capung hinggap di ranting, terbang melintas depan layar.
   (dasar: serangga canvas v4 (ringan, tanpa library, satu canvas).
   - Capung: meluncur cepat lalu melayang, hinggap di tombol/judul. Lebah: berdengung & melayang.
   Berhenti saat tab tersembunyi / reduce-motion / hemat data.) */
(() => {
  "use strict";
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const conn = navigator.connection || {};
  if (mq.matches || conn.saveData || (navigator.deviceMemory && navigator.deviceMemory < 1)) return;

  const TAU = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  const cvb = document.createElement("canvas");           // layer BELAKANG: di bawah teks, kartu & pohon
  cvb.setAttribute("aria-hidden", "true");
  cvb.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1";
  document.body.insertBefore(cvb, document.body.firstChild);
  const bctx = cvb.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  const small = () => W < 700;
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, small() ? 1.5 : 2);
    W = innerWidth; H = innerHeight;
    cv.width = cvb.width = Math.round(W * DPR); cv.height = cvb.height = Math.round(H * DPR);
  }
  resize();
  addEventListener("resize", resize, { passive: true });

  /* ================= SPRITE (digambar SEKALI ke canvas luar layar, lalu dipakai ulang) ================= */
  const RES = 5;
  let sd = 7; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const spr = (w, h, ox, oy, fn, res = RES) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * res); c.height = Math.ceil(h * res); const g = c.getContext("2d"); g.scale(res, res); g.translate(ox, oy); fn(g); return { c, ox, oy, res }; };
  const put = (g, s, z) => g.drawImage(s.c, -s.ox * z, -s.oy * z, s.c.width / s.res * z, s.c.height / s.res * z);
  const hair = (g, cx, cy, rx, ry, n, cols, len, sweep, lw) => {
    g.lineCap = "round"; g.lineWidth = lw;
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, q = Math.sqrt(rr()), x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q, d = sweep + (rr() - .5) * 1.2, l = len * (.6 + rr() * .8);
      g.strokeStyle = cols[(rr() * cols.length) | 0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(d) * l, y + Math.sin(d) * l); g.stroke();
    }
  };
  /* --- lebah madu --- */
  const BEEBODY = spr(22, 32, 11, 17, g => {
    const ab = () => { g.beginPath(); g.ellipse(0, 6.8, 4.6, 7.2, 0, 0, TAU); };
    let gr = g.createRadialGradient(-1.6, 4, .4, 0, 6.8, 8.4); gr.addColorStop(0, "#ffd652"); gr.addColorStop(.55, "#e29a10"); gr.addColorStop(1, "#7c4b06"); g.fillStyle = gr; ab(); g.fill();
    g.save(); ab(); g.clip();
    for (const [y, h] of [[2.9, 2], [6.9, 2.3], [10.9, 2.7]]) { g.fillStyle = "#160e05"; g.beginPath(); g.moveTo(-6, y); g.quadraticCurveTo(0, y + 1.7, 6, y); g.lineTo(6, y + h); g.quadraticCurveTo(0, y + h + 1.7, -6, y + h); g.closePath(); g.fill(); }
    g.fillStyle = "rgba(22,14,5,.6)"; g.beginPath(); g.ellipse(0, 13.6, 3, 2.2, 0, 0, TAU); g.fill();
    gr = g.createLinearGradient(-4, 0, 1, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.5, "rgba(255,246,210,.34)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(-1.4, 6, 1.5, 6, 0, 0, TAU); g.fill();
    hair(g, 0, 6.8, 4.4, 7, 180, ["rgba(255,228,150,.28)", "rgba(70,42,10,.22)"], .9, 1.57, .2);
    g.restore();
    g.lineWidth = .2; for (let i = 0; i < 90; i++) { const a = rr() * TAU, x = Math.cos(a) * 4.5, y = 6.8 + Math.sin(a) * 7.2; g.strokeStyle = rr() < .6 ? "rgba(255,226,150,.5)" : "rgba(60,36,8,.4)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (.5 + rr() * .9), y + Math.sin(a) * (.5 + rr() * .9)); g.stroke(); }
    // dada berbulu lebat
    gr = g.createRadialGradient(-1, -3.6, .3, 0, -2.4, 5); gr.addColorStop(0, "#f3c866"); gr.addColorStop(.6, "#94651c"); gr.addColorStop(1, "#3a260c"); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -2.4, 4.3, 4, 0, 0, TAU); g.fill();
    hair(g, 0, -2.4, 4.3, 4, 420, ["rgba(255,224,140,.6)", "rgba(204,146,52,.55)", "rgba(112,72,22,.5)", "rgba(240,200,110,.5)"], 1.5, 1.57, .26);
    hair(g, 0, -5.8, 2.6, 1.2, 60, ["rgba(250,214,130,.6)"], 1, -1.57, .22);
    // kepala + mata majemuk + antena
    g.fillStyle = "#1d130a"; g.beginPath(); g.ellipse(0, -8.1, 2.9, 2.55, 0, 0, TAU); g.fill();
    for (const s of [-1, 1]) {
      gr = g.createRadialGradient(s * 2 - .3, -8.9, .1, s * 2.1, -8.1, 1.9); gr.addColorStop(0, "#5a4126"); gr.addColorStop(.55, "#1d130a"); gr.addColorStop(1, "#070503"); g.fillStyle = gr; g.beginPath(); g.ellipse(s * 2.1, -8.1, 1.15, 1.75, s * -.12, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(s * 2.1 - .35, -8.9, .32, 0, TAU); g.fill();
    }
    hair(g, 0, -7.4, 1.4, 1.4, 30, ["rgba(235,200,120,.6)"], .7, -1.57, .2);
    g.strokeStyle = "#1b1209"; g.lineCap = "round"; g.lineWidth = .42;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .7, -10); g.quadraticCurveTo(s * 1.4, -12.6, s * 3.4, -13.6); g.stroke(); g.lineWidth = .62; g.beginPath(); g.moveTo(s * 2.8, -13.4); g.lineTo(s * 3.6, -13.7); g.stroke(); g.lineWidth = .42; }
  });
  const legs = (feed) => spr(22, 32, 11, 17, g => {
    g.strokeStyle = "#2a1c0b"; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = .55;
    const L = feed ? [[[2, -4.5], [4.5, -8.6], [6.4, -9.6]], [[3, -2.4], [6.8, -3.8], [8.8, -1.2]], [[2.6, -.4], [6.2, 2], [7.6, 6.4]]] : [[[2, -4.5], [3.8, -6.8], [3.6, -9.6]], [[2.6, -2.2], [5.8, -1.2], [6.2, 2.6]], [[2.2, -.2], [4.8, 3], [4.2, 7.4]]];
    for (const s of [-1, 1]) for (const p of L) { g.beginPath(); g.moveTo(s * p[0][0], p[0][1]); g.lineTo(s * p[1][0], p[1][1]); g.lineTo(s * p[2][0], p[2][1]); g.stroke(); }
    g.fillStyle = "#f2b32c"; for (const s of [-1, 1]) { const p = L[2]; g.beginPath(); g.ellipse(s * (p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2, .75, 1.3, s * .5, 0, TAU); g.fill(); }
  });
  const BLEG = legs(false), BLEGF = legs(true);
  const beeWing = (L, Wd) => spr(L + 1, Wd + 1.5, .5, Wd / 2 + .75, g => {
    const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(L * .18, -Wd * .55, L * .72, -Wd * .62, L, -Wd * .12); p.bezierCurveTo(L * 1.03, Wd * .2, L * .8, Wd * .5, L * .5, Wd * .5); p.bezierCurveTo(L * .22, Wd * .48, L * .06, Wd * .25, 0, 0);
    let gr = g.createLinearGradient(0, -Wd / 2, 0, Wd / 2); gr.addColorStop(0, "rgba(238,246,255,.42)"); gr.addColorStop(.5, "rgba(214,232,250,.26)"); gr.addColorStop(1, "rgba(255,232,205,.22)"); g.fillStyle = gr; g.fill(p);
    g.save(); g.clip(p); g.strokeStyle = "rgba(92,66,36,.62)"; g.lineWidth = .2;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .2, -Wd * .5, L * .7, -Wd * .55, L, -Wd * .1); g.stroke();
    for (const k of [.12, .3, .48]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, Wd * (k - .3), L * (.88 - k * .3), Wd * (k - .25)); g.stroke(); }
    g.lineWidth = .14; for (let x = L * .25; x < L * .9; x += L * .13) { g.beginPath(); g.moveTo(x, -Wd * .4); g.lineTo(x + 1, Wd * .4); g.stroke(); }
    g.restore(); g.strokeStyle = "rgba(70,90,112,.5)"; g.lineWidth = .16; g.stroke(p);
  }, 8);
  const BWF = beeWing(11.5, 4.6), BWH = beeWing(7.6, 3.2);
  /* --- capung --- */
  const dragonWing = (hind) => {
    const L = hind ? 32 : 33.5, hw = hind ? 6.4 : 5, k = L / 78, W = hw * 2.6;
    return spr(L + 1, hw + 3, .5, hw * .55 + 1, g => {
      g.scale(k, k * (hind ? 1 : 1)); const w = hind ? 14 : 11;
      const p = new Path2D(`M0 ${w * .35} C8 ${-w * .1} 44 ${-w * .55} 76 ${w * .12} C78 ${w * .5} 70 ${w * .95} 46 ${w * 1.05} C24 ${w * 1.1} 8 ${w * .95} 0 ${w * .6} Z`);
      let gr = g.createLinearGradient(0, 0, 78, 0); gr.addColorStop(0, "rgba(176,208,222,.5)"); gr.addColorStop(.6, "rgba(214,234,246,.3)"); gr.addColorStop(1, "rgba(236,246,252,.2)"); g.fillStyle = gr; g.fill(p);
      gr = g.createLinearGradient(0, -w * .5, 0, w * 1.1); gr.addColorStop(0, "rgba(140,200,255,.16)"); gr.addColorStop(1, "rgba(255,226,196,.1)"); g.fillStyle = gr; g.fill(p);
      gr = g.createRadialGradient(2, w * .5, 0, 2, w * .5, 22); gr.addColorStop(0, "rgba(214,162,64,.34)"); gr.addColorStop(1, "rgba(214,162,64,0)"); g.fillStyle = gr; g.fill(p);
      g.save(); g.clip(p); g.strokeStyle = "rgba(38,56,66,.5)"; g.lineWidth = .5;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, w * (.32 + i * .1)); g.lineTo(78, w * (-.1 + i * .22)); g.stroke(); }
      g.lineWidth = .32; g.strokeStyle = "rgba(38,56,66,.38)";
      for (let x = 7; x < 76; x += 2.3) { const j = (rr() - .5) * 1.2; g.beginPath(); g.moveTo(x, -w * .6); g.lineTo(x + 1.6 + j, w * 1.3); g.stroke(); }
      g.lineWidth = .25; for (let x = 8; x < 74; x += 2.3) for (const y of [.25, .5, .75]) { g.beginPath(); g.moveTo(x + 1.1, w * y - 1); g.lineTo(x + 1.1 + (rr() - .3) * 1.6, w * y + 1.6); g.stroke(); }
      g.restore(); g.strokeStyle = "rgba(30,46,58,.8)"; g.lineWidth = 1; g.stroke(p);
      g.strokeStyle = "rgba(24,36,44,.9)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, w * .35); g.bezierCurveTo(8, -w * .1, 44, -w * .55, 76, w * .12); g.stroke();
      g.fillStyle = "#3a2a1c"; g.beginPath(); g.moveTo(62, -w * .22); g.lineTo(69.5, -w * .12); g.lineTo(69, w * .1); g.lineTo(62.5, 0); g.closePath(); g.fill();
    }, 8);
  };
  const DWF = dragonWing(false), DWH = dragonWing(true);
  const DFBODY = spr(16, 58, 8, 25, g => {
    g.lineCap = "round";
    for (const s of [-1, 1]) for (const [y, ex, ey] of [[-14.5, 4.6, -3.6], [-12.4, 5.4, -.6], [-10.4, 4.8, 2.4]]) { g.strokeStyle = "#241810"; g.lineWidth = .4; g.beginPath(); g.moveTo(s * 1.6, y); g.lineTo(s * ex, y + ey); g.lineTo(s * (ex + .8), y + ey + 1.8); g.stroke(); }
    const rad = [2.3, 2.2, 1.7, 1.5, 1.5, 1.5, 1.5, 1.45, 1.4, 1.3];
    for (let i = 0; i < 10; i++) {
      const y0 = -7.2 + i * 3.45, y1 = y0 + 3.45, r = rad[i], t = i / 9;
      const c1 = `hsl(${168 + t * 36},70%,${50 - t * 8}%)`, c2 = `hsl(${176 + t * 34},82%,${28 - t * 4}%)`, c3 = `hsl(${160 + t * 40},60%,${78 - t * 10}%)`;
      const gr = g.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, c2); gr.addColorStop(.3, c3); gr.addColorStop(.55, c1); gr.addColorStop(1, c2);
      g.fillStyle = gr; g.beginPath(); g.roundRect(-r, y0, r * 2, y1 - y0 + .15, r * .55); g.fill();
      g.fillStyle = "rgba(4,16,24,.82)"; g.fillRect(-r, y1 - .35, r * 2, .4);
      if (i > 0 && i < 9) { g.fillStyle = "rgba(190,242,255,.65)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * .45, y0 + 1.1, .38, .8, 0, 0, TAU); g.fill(); } }
      g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(-r * .45, y0 + .4, r * .35, 2.2);
    }
    g.strokeStyle = "#0b2c40"; g.lineWidth = .5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .5, 27.4); g.lineTo(s * 1.6, 30.2); g.stroke(); }
    let gr = g.createRadialGradient(-1.2, -14.2, .4, 0, -12.5, 6.4); gr.addColorStop(0, "#b3f484"); gr.addColorStop(.5, "#4aa334"); gr.addColorStop(1, "#1a5420"); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -12.5, 3.6, 5.7, 0, 0, TAU); g.fill();
    g.strokeStyle = "rgba(8,44,12,.62)"; g.lineWidth = .5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3.3, -16); g.lineTo(s * 1.2, -10.5); g.moveTo(s * 3.5, -12); g.lineTo(s * 1.4, -7.4); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.ellipse(-1.2, -14, .8, 3, 0, 0, TAU); g.fill();
    g.fillStyle = "#9fcf52"; g.beginPath(); g.ellipse(0, -20.4, 2.5, 2.2, 0, 0, TAU); g.fill();
    for (const s of [-1, 1]) {
      gr = g.createRadialGradient(s * 2.9, -22.6, .2, s * 2.3, -21.2, 3.9); gr.addColorStop(0, "#e2f9ff"); gr.addColorStop(.32, "#58bdea"); gr.addColorStop(.75, "#145f95"); gr.addColorStop(1, "#052a46");
      g.fillStyle = gr; g.beginPath(); g.ellipse(s * 2.2, -21.2, 2.9, 3.4, s * .2, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.ellipse(s * 2.2, -21.2, 2.9, 3.4, s * .2, 0, TAU); g.clip(); g.strokeStyle = "rgba(255,255,255,.1)"; g.lineWidth = .12; for (let k = -4; k < 5; k++) { g.beginPath(); g.moveTo(s * 2.8 - 4, -21 + k * .8); g.lineTo(s * 2.8 + 4, -21 + k * .8); g.moveTo(s * 2.8 + k * .8, -25); g.lineTo(s * 2.8 + k * .8, -17); g.stroke(); } g.restore();
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(s * 2.9 - .5, -22.4, .45, 0, TAU); g.fill();
    }
  });

  /* ================= PETUNJUK & POINTER ================= */
  const mouse = { x: -999, y: -999 };
  addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  addEventListener("pointerdown", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  const PERCH_SEL = ".btn,.tag,.chip,h2,.stats b,.badge,.why .ic";
  const vis = (r, m) => r.top > 80 && r.bottom < H - 20 && r.left > -5 && r.right < W + 5;
  const pickFlower = (bx, by) => { const ok = []; for (const el of document.querySelectorAll(".bz-fp:not(.bz-tw)")) { const r = el.getBoundingClientRect(); if (vis(r)) ok.push({ el, u: .5, fl: 1, d: Math.hypot(r.left - bx, r.top - by) }); } if (!ok.length) return null; ok.sort((a, b) => a.d - b.d); return ok[(Math.random() * Math.min(3, ok.length)) | 0]; };

  function pickPerch() {
    if (Math.random() < .7) { const tw = [...document.querySelectorAll(".bz-tw")].filter(e => vis(e.getBoundingClientRect())); if (tw.length) return { el: tw[(Math.random() * tw.length) | 0], u: .5, twig: 1 }; }
    const els = document.querySelectorAll(PERCH_SEL), ok = [];
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.width > 40 && r.top > 90 && r.top < H - 60 && r.left > -5 && r.right < W + 5) ok.push([el, r]);
    }
    if (!ok.length) return null;
    const [el, r] = ok[(Math.random() * ok.length) | 0];
    return { el, u: R(.15, .85) };
  }
  const perchPoint = t => { const r = t.el.getBoundingClientRect(); if (t.twig || t.fl) return { x: r.left + r.width / 2, y: r.top + r.height / 2, ok: vis(r) }; return { x: r.left + r.width * t.u, y: r.top + 1, ok: r.top > 80 && r.top < H - 30 && r.width > 0 }; };

  /* ================= KELAS SERANGGA ================= */
  class Bug {
    constructor(kind, i) {
      this.k = kind;
      this.x = R(40, W - 40); this.y = R(100, H - 80);
      this.vx = R(-20, 20); this.vy = R(-20, 20);
      this.h = R(0, TAU); this.bank = 0;
      this.t = R(0, 50); this.ph = R(0, TAU);
      this.n1 = R(0, TAU); this.n2 = R(0, TAU); this.n3 = R(0, TAU);
      this.z = (kind === "df" ? R(1, 1.15) : R(.95, 1.1)) * (small() ? .82 : 1);
      this.mode = "fly"; this.mt = R(.5, 1.5); this.amp = .4; this.openW = .6;
            this.perch = null; this.pt = 0; this.perchCd = R(3, 9);
      this.dep = 0; this.depT = 0; this.dcd = R(2, 6); this.fcd = R(3, 8); this.d = 0; this.fb = null; this.ft = 0;
      this.wp = { x: this.x, y: this.y }; this.newWp();
    }
    newWp(far) {
      const r = far ? R(200, 420) : R(90, 260), a = R(0, TAU), top = 90, m = 36;
      this.wp = { x: clamp(this.x + Math.cos(a) * r, m, W - m), y: clamp(this.y + Math.sin(a) * r, top, H - 50) };
    }
    noise(t) { return Math.sin(t * 1.7 + this.n1) * .55 + Math.sin(t * 2.9 + this.n2) * .3 + Math.sin(t * 5.3 + this.n3) * .15; }

    update(dt) {
      this.t += dt;
      /* ----- layer kedalaman: belakang (di balik cabang/teks) ↔ tengah ↔ depan (flyby) ----- */
      if ((this.dcd -= dt) <= 0) { this.dcd = R(4, 10); this.depT = (!this.perch && !this.fb && this.mode !== "feed" && this.mode !== "perched" && Math.random() < .42) ? -1 : 0; }
      if (this.perch || this.fb || this.mode === "feed" || this.mode === "perched") this.depT = 0;
      this.dep += (this.depT - this.dep) * Math.min(1, dt * 1.4);
      if (this.fb) return this.flyby(dt);
      /* ----- mengisap nektar: mendarat di bunga, kepala ke tengah, sayap melambat ----- */
      if (this.mode === "feed") {
        const p = perchPoint(this.perch), m = Math.hypot(mouse.x - this.x, mouse.y - this.y);
        this.ft -= dt; this.x += (p.x - this.x) * Math.min(1, dt * 7); this.y += (p.y - this.y) * Math.min(1, dt * 7) + Math.sin(this.t * 4.1) * .08;
        this.d *= .9; this.vx = this.vy = 0;
        if (!p.ok || this.ft <= 0 || m < 100) { this.mode = "buzz"; this.mt = R(1, 2); this.fcd = R(8, 18); this.vy = -R(35, 60); this.vx = R(-45, 45); this.perch = null; this.newWp(true); }
        else { this.h += Math.sin(this.t * 2.3 + this.n1) * dt * .5; this.ph += dt * 2 * Math.PI * (Math.sin(this.t * .9 + this.n2) > .55 ? 9 : 38); return; }
      }
      const sp = Math.hypot(this.vx, this.vy);
      /* ----- hinggap ----- */
      if (this.mode === "perched") {
        const p = perchPoint(this.perch);
        const m = Math.hypot(mouse.x - this.x, mouse.y - this.y);
        this.pt -= dt; this.x = p.x; this.y = p.y;
        if (this.perch.twig) this.h += angDiff(this.h, +this.perch.el.dataset.a || 0) * Math.min(1, dt * 6);
        if (!p.ok || this.pt <= 0 || m < 110) { this.mode = "fly"; this.perchCd = R(8, 18); this.vy = -R(30, 55); this.vx = R(-40, 40); this.mt = R(.8, 1.6); this.amp = 0; this.perch = null; this.newWp(true); }
        else { this.wing(dt, 0); return; }
      }
      /* ----- ganti mode kepak/meluncur (kupu-kupu) atau melesat/melayang (capung, lebah) ----- */
      this.mt -= dt;
      if (this.mt <= 0) {
        if (this.k === "df") { this.mode = this.mode === "dart" ? "hover" : "dart"; this.mt = this.mode === "dart" ? R(.7, 1.4) : R(.6, 1.8); if (this.mode === "dart") this.newWp(true); }
        else { this.mode = this.mode === "buzz" ? "hover" : "buzz"; this.mt = this.mode === "buzz" ? R(1, 2.4) : R(.4, 1); if (this.mode === "buzz") this.newWp(); }
      }
      if (this.mode === "fly") this.mode = this.k === "df" ? "dart" : "buzz";

      /* ----- arah tujuan ----- */
      let tx = this.wp.x, ty = this.wp.y;
      if (this.perch) { const p = perchPoint(this.perch); if (!p.ok) { this.perch = null; this.newWp(); } else { tx = p.x; ty = p.y; } }
      let dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1;
      if (d < 36 && !this.perch) this.newWp();
      if (this.perch && d < 9) { if (this.k === "bee") { this.mode = "feed"; this.ft = R(3, 6.5); } else { this.mode = "perched"; this.pt = R(3, 7); } this.vx = this.vy = 0; return; }

      let speed, acc;
      if (this.k === "df") { speed = this.mode === "dart" ? 215 : 0; acc = this.mode === "dart" ? 5 : 4; }
      else { speed = this.mode === "buzz" ? 125 : 6; acc = 6; }
      speed *= this.z * .95;
      if (this.perch) speed = Math.min(speed, 20 + d * 1.4);
      let ux = dx / d, uy = dy / d;
      // lengkung alami: tambah komponen tegak lurus yang berayun halus
      const wob = this.noise(this.t) * (this.k === "bee" ? 1.5 : .22);
      { const bx = ux, by = uy; ux = bx - by * wob; uy = by + bx * wob; }
      const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
      // hindari kursor / jari
      const mx = this.x - mouse.x, my = this.y - mouse.y, md = Math.hypot(mx, my);
      if (md < 140) { ux = mx / md; uy = my / md; speed = Math.max(speed, 170) * 1.15; acc = 8; if (this.k === "df" && this.mode === "hover") this.mode = "dart"; }
      let dvx = ux * speed - this.vx, dvy = uy * speed - this.vy;
      this.vx += dvx * acc * dt; this.vy += dvy * acc * dt;
      if (this.mode === "hover" || (this.k === "bee" && this.mode === "hover")) {        // gemetar kecil saat melayang
        this.vx += Math.sin(this.t * 31 + this.n1) * 14 * dt * 8; this.vy += Math.cos(this.t * 27 + this.n2) * 14 * dt * 8;
      }
      this.x += this.vx * dt; this.y += this.vy * dt;
      if (this.x < -50 || this.x > W + 50 || this.y < 20 || this.y > H + 50) this.newWp(true);

      /* ----- arah hadap & kemiringan ----- */
      const s2 = Math.hypot(this.vx, this.vy);
      if (s2 > 12) {
        const tgt = Math.atan2(this.vy, this.vx), diff = angDiff(this.h, tgt);
        const rate = this.k === "df" ? 9 : 10;
        this.h += diff * Math.min(1, dt * rate);
        this.bank += (clamp(diff, -1, 1) * 0.7 - this.bank) * Math.min(1, dt * 5);
      } else this.bank *= .9;
      this.wing(dt, s2);
    }

    startFlyby() {
      const l = this.x < W / 2;
      this.perch = null; this.mode = "buzz";
      this.fb = { t: 0, dur: R(3.4, 4.8), x0: this.x, y0: this.y, x1: l ? R(.55, .9) * W : R(.1, .45) * W, y1: R(.3, .7) * H, arc: R(40, 110) };
    }
    flyby(dt) {
      const f = this.fb; f.t += dt; const p = Math.min(1, f.t / f.dur), e = p * p * (3 - 2 * p);
      const nx = f.x0 + (f.x1 - f.x0) * e + Math.sin(p * 7 + this.n1) * 18, ny = f.y0 + (f.y1 - f.y0) * e - Math.sin(p * Math.PI) * f.arc + Math.sin(p * 11 + this.n2) * 8;
      const vx = nx - this.x, vy = ny - this.y; this.x = nx; this.y = ny; this.vx = vx / dt; this.vy = vy / dt;
      this.d = Math.sin(Math.PI * p);
      if (Math.hypot(vx, vy) > .3) { const diff = angDiff(this.h, Math.atan2(vy, vx)); this.h += diff * Math.min(1, dt * 8); this.bank += (clamp(diff, -1, 1) * .7 - this.bank) * Math.min(1, dt * 5); }
      this.wing(dt, 200);
      if (p >= 1) { this.fb = null; this.d = 0; this.mt = R(1, 2); this.newWp(true); }
    }
    wing(dt, s) {
      if (this.k === "df") {
        this.ph += dt * (this.mode === "perched" ? 0 : 2 * Math.PI * (this.mode === "hover" ? 26 : 22));
      } else this.ph += dt * 2 * Math.PI * 70;
    }

    draw(g) {
      const perched = this.mode === "perched", back = g === bctx, lo = Math.min(this.dep, 0);
      const z = this.z * (1 + .22 * lo) * (1 + this.d * (small() ? 1 : 1.5)), dd = this.d;
      if (!perched && !back) {                         // bayangan lembut di permukaan (lebih kuat saat mendekat)
        g.save(); g.translate(this.x + (14 + dd * 30) * this.z, this.y + (20 + dd * 46) * this.z); g.rotate(this.h);
        const sr = (this.k === "df" ? 22 : 9) * z * (1 + dd * .5);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, sr);
        gr.addColorStop(0, `rgba(0,0,0,${(.16 + dd * .14).toFixed(3)})`); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.scale(1, .55); g.beginPath(); g.arc(0, 0, sr, 0, TAU); g.fill(); g.restore();
      }
      // sedikit perubahan fokus: foreground melebur lembut, background agak kabur & pudar
      let f = "";
      if (!small() && "filter" in g) { if (dd > .5) f = `blur(${((dd - .5) * 2.2).toFixed(1)}px)`; else if (back) f = "blur(.5px)"; }
      if (f) g.filter = f;
      g.save(); g.globalAlpha = back ? .93 : 1; g.translate(this.x, this.y); g.rotate(this.h + Math.PI / 2 + (perched ? 0 : this.bank * .35));
      if (this.k === "df") this.drawDf(g, z, perched); else this.drawBee(g, z);
      g.restore(); if (f) g.filter = "none";
    }

    drawDf(g, z, perched) {
      const ty = -13 * z;
      const wings = (a, fl) => {
        for (const s of [-1, 1]) {
          g.save(); g.translate(0, ty); g.scale(s, 1); g.globalAlpha *= a;
          g.save(); g.rotate(-.16 - fl * .9); g.scale(1, 1 - Math.abs(fl) * .35); put(g, DWF, z); g.restore();
          g.save(); g.translate(0, 3.5 * z); g.rotate(.2 + fl * .9); g.scale(1, 1 - Math.abs(fl) * .35); put(g, DWH, z); g.restore();
          g.restore();
        }
      };
      put(g, DFBODY, z);
      if (perched) wings(.95, 0);
      else { const f = Math.sin(this.ph) * .34; wings(.78, f); wings(.38, f * .35); }
    }

    drawBee(g, z) {
      const feed = this.mode === "feed", f = Math.sin(this.ph);
      g.save(); if (feed) g.rotate(Math.sin(this.t * 7 + this.n2) * .04); put(g, feed ? BLEGF : BLEG, z); g.restore();
      for (const a of feed ? [1] : [1, .5]) {
        const ga = g.globalAlpha;
        for (const s of [-1, 1]) {
          g.globalAlpha = ga * (feed ? .85 : (a === 1 ? .95 : .5));
          g.save(); g.translate(s * 2.5 * z, -3.6 * z); g.scale(s, 1); g.rotate(-.5 + f * (feed ? .2 : .7) * a); put(g, BWF, z); g.restore();
          g.save(); g.translate(s * 2.2 * z, -2.4 * z); g.scale(s, 1); g.rotate(-.15 + f * (feed ? .15 : .55) * a); put(g, BWH, z); g.restore();
        }
        g.globalAlpha = ga;
      }
      put(g, BEEBODY, z);
    }
  }

  /* ================= POPULASI ================= */
  const kinds = small() ? ["df", "bee", "bee"] : ["df", "df", "bee", "bee"];
  const bugs = kinds.map((k, i) => new Bug(k, i));

  let last = 0, raf = 0, slow = 0, fbCd = R(8, 14);
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H); bctx.setTransform(DPR, 0, 0, DPR, 0, 0); bctx.clearRect(0, 0, W, H);
    if (dt > .034) slow++; else if (slow > 0) slow--;
    if (slow > 45 && bugs.length > 2) { bugs.pop(); slow = 0; document.documentElement.classList.add("bz-lite"); }
    for (const b of bugs) { b.update(dt); b.draw(b.dep < -.45 && !b.fb ? bctx : ctx); }
  }
  const start = () => { if (!raf && !document.hidden && !mq.matches) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
  mq.addEventListener && mq.addEventListener("change", e => e.matches ? (stop(), (cv.remove(), cvb.remove())) : start());
  // coba hinggap secara berkala (kupu-kupu & capung)
  setInterval(() => {
    if (document.hidden) return;
    for (const b of bugs) {                       // lebah: cari bunga terdekat
      if (b.k !== "bee" || b.perch || b.fb || b.mode === "feed") continue;
      if ((b.fcd -= 1) <= 0) { const f = pickFlower(b.x, b.y); if (f) b.perch = f; b.fcd = R(9, 20); }
    }
    if ((fbCd -= 1) <= 0 && !bugs.some(b => b.fb)) {   // sesekali melintas di depan layar
      const c = bugs.filter(b => b.mode !== "perched" && b.mode !== "feed" && !b.perch); fbCd = R(22, 45);
      if (c.length) c[(Math.random() * c.length) | 0].startFlyby();
    }
    for (const b of bugs) {
      if (b.k !== "df" || b.mode === "perched" || b.perch) continue;
      b.perchCd -= 1; if (b.perchCd <= 0) { const t = pickPerch(); if (t) { b.perch = t; if (b.k === "df") b.mode = "dart"; } b.perchCd = R(10, 20); }
    }
  }, 1000);
  start();
})();
