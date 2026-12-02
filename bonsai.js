/* ADS v22 — Bonsai akar: membangun cabang (hero) & pohon (footer) dari data aset (bonsai-data.js), titik target serangga tak terlihat, daun bergoyang pelan. */
(() => {
  "use strict";
  const d = document, D = window.BZD; if (!D) return;
  const mk = (c, p, st) => { const e = d.createElement("div"); e.className = c; if (st) e.style.cssText = st; p.appendChild(e); return e; };
  const small = innerWidth < 700, rnd = (a, b) => a + Math.random() * (b - a);
  function build(host, m, withLeaves) {
    const P = (x, y) => `left:${x / m.w * 100}%;top:${y / m.h * 100}%`;
    m.fl.forEach(([x, y]) => mk("bz-fp", host, P(x, y)));                       // target bunga (tak terlihat)
    m.tw.forEach(([x, y, a]) => { const t = mk("bz-fp bz-tw", host, P(x, y) + `;transform:rotate(${a}rad)`); t.dataset.a = a; });
    if (withLeaves) m.lv.slice(0, small ? 3 : 7).forEach(([x, y, a, v]) => mk("bz-lv", host, P(x, y) + `;--a:${a}rad;--vx:${v * 33.33}%;--dur:${rnd(6, 11).toFixed(1)}s;--dl:-${rnd(0, 8).toFixed(1)}s`));
  }
  const layers = h => { mk("bz-sh", h); mk("bz-img", h); };
  const hero = d.querySelector(".hero");
  if (hero) { const b = mk("bz-branch", hero); b.setAttribute("aria-hidden", "true"); layers(b); build(b, D.branch, true); }
  const ft = d.querySelector("footer");
  if (ft) {
    mk("bz-floor", ft).setAttribute("aria-hidden", "true");
    const s = mk("bz-stage", ft); s.setAttribute("aria-hidden", "true"); layers(s); mk("bz-gr", s); build(s, D.root, true);
    mk("bz-plaque", ft).setAttribute("aria-hidden", "true");
  }
})();
