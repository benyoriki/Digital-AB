/* ADS v21 — Bonsai akar: cabang di hero + pohon akar di footer + titik bunga/sulur untuk serangga. DOM statis, dibuat sekali. */
(() => {
  "use strict";
  const d = document, mk = (c, p, st, tag) => { const e = d.createElement(tag || "div"); e.className = c; if (st) e.style.cssText = st; p.appendChild(e); return e; };
  const put = (el, w, h, fl, tw) => {
    fl.forEach(([x, y]) => mk("bz-fp bz-fl", el, `left:${x / w * 100}%;top:${y / h * 100}%`));
    tw.forEach(([x, y, a]) => { const t = mk("bz-fp bz-tw", el, `left:${x / w * 100}%;top:${y / h * 100}%;transform:rotate(${a}rad)`); t.dataset.a = a; });
  };
  const hero = d.querySelector(".hero");
  if (hero) {
    const b = mk("bz-branch", hero); b.setAttribute("aria-hidden", "true");
    put(b, 720, 337, [[48, 57], [188, 197], [438, 209], [376, 73], [344, 289]], [[192, 97, 3.5]]);
  }
  const ft = d.querySelector("footer");
  if (ft) {
    mk("bz-floor", ft).setAttribute("aria-hidden", "true");
    const s = mk("bz-stage", ft); s.setAttribute("aria-hidden", "true");
    const im = mk("bz-tree", s, "", "img"); im.src = "assets/bonsai/root.webp"; im.alt = ""; im.width = 820; im.height = 1250; im.loading = "lazy"; im.decoding = "async";
    // koordinat gambar sumber 1024x1536, area terpotong x 16–1023 → persen elemen
    const X = x => (x - 16) / 1007 * 820, Y = y => y / 1536 * 1250;
    put(s, 820, 1250,
      [[790, 60], [615, 235], [600, 548], [345, 1030], [770, 470], [620, 845], [500, 430], [800, 765]].map(([x, y]) => [X(x), Y(y)]),
      [[745, 235, .4], [765, 1055, .3], [552, 795, 3.4], [745, 14, -1.2]].map(([x, y, a]) => [X(x), Y(y), a]));
    mk("bz-plaque", ft).setAttribute("aria-hidden", "true");
  }
})();
