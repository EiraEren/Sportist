'use strict';
/* ============ Sportist çizim seti ============
   Spor figürleri: eklem koordinatlarından yumuşak, yuvarlak hatlı karakterler.
   Renkler CSS değişkenlerinden gelir: --f1 (ön), --f2 (arka uzuv), --bgc (zemin). */

const P2 = { gold: '#E8B04B', sage: '#8DB07E', sky: '#8CC0D6', skyL: '#CFE6EF', red: '#D2553D', ink: '#6B4334', wood: '#C98A5A' };

function _line(pts, w, col) {
  return '<polyline points="' + pts.map(p => p.join(',')).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
}
/* j: h head, n neck, p pelvis, ae/ah ön kol, be/bh arka kol, ak/af ön bacak, bk/bf arka bacak */
function _fig(j) {
  const F1 = 'var(--f1)', F2 = 'var(--f2)';
  return _line([j.n, j.be, j.bh], 4.2, F2) + _line([j.p, j.bk, j.bf], 4.8, F2) +
    _line([j.n, j.p], 6.5, F1) +
    _line([j.p, j.ak, j.af], 4.8, F1) + _line([j.n, j.ae, j.ah], 4.2, F1) +
    '<circle cx="' + j.h[0] + '" cy="' + j.h[1] + '" r="5.2" fill="' + F1 + '"/>';
}
const _bg = '<circle cx="32" cy="32" r="30" fill="var(--bgc)"/>';
const _ground = (y, x1, x2) => '<line x1="' + (x1 || 14) + '" y1="' + y + '" x2="' + (x2 || 50) + '" y2="' + y + '" stroke="var(--f2)" stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/>';
const _mat = (y) => '<rect x="10" y="' + y + '" width="44" height="4" rx="2" fill="' + P2.sage + '" opacity=".55"/>';
const _speed = (x, y) => '<g stroke="var(--f2)" stroke-opacity=".35" stroke-width="2.2" stroke-linecap="round"><line x1="' + x + '" y1="' + y + '" x2="' + (x + 7) + '" y2="' + y + '"/><line x1="' + (x - 3) + '" y1="' + (y + 6) + '" x2="' + (x + 5) + '" y2="' + (y + 6) + '"/><line x1="' + x + '" y1="' + (y + 12) + '" x2="' + (x + 6) + '" y2="' + (y + 12) + '"/></g>';

const SPORT_ART = {
  kosu: () => _speed(7, 22) + _ground(54) +
    _fig({ h: [37, 13], n: [33, 20], p: [28, 34], ae: [38, 26], ah: [43, 21], be: [27, 27], bh: [21, 31], ak: [37, 40], af: [36, 51], bk: [23, 42], bf: [15, 45] }),
  yuruyus: () => _ground(54) +
    _fig({ h: [32, 12], n: [32, 19], p: [31, 34], ae: [35, 26], ah: [37, 33], be: [29, 26], bh: [26, 32], ak: [35, 43], af: [38, 52], bk: [29, 43], bf: [25, 52] }),
  sinav: () => _ground(48, 6, 58) +
    _fig({ h: [50, 28], n: [44, 32], p: [25, 37], ae: [42, 39], ah: [42, 46], be: [39, 39], bh: [38, 46], ak: [17, 41], af: [9, 45], bk: [17, 42], bf: [10, 46] }),
  mekik: () => _mat(47) +
    _fig({ h: [39, 25], n: [36, 31], p: [26, 44], ae: [44, 30], ah: [41, 24], be: [41, 33], bh: [38, 26], ak: [17, 33], af: [11, 45], bk: [19, 34], bf: [14, 45] }),
  bisiklet: () =>
    '<g fill="none" stroke="var(--f2)" stroke-width="3"><circle cx="16" cy="44" r="9"/><circle cx="48" cy="44" r="9"/></g>' +
    '<g fill="none" stroke="' + P2.gold + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="16,44 28,32 44,31 48,44"/><polyline points="28,32 32,44 16,44"/><line x1="32" y1="44" x2="44" y2="31"/></g>' +
    _fig({ h: [41, 14], n: [37, 21], p: [27, 30], ae: [42, 25], ah: [45, 30], be: [40, 26], bh: [43, 30], ak: [36, 36], af: [33, 46], bk: [32, 38], bf: [27, 42] }),
  fitness: () => _ground(55) +
    '<line x1="12" y1="12" x2="52" y2="12" stroke="' + P2.ink + '" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="12" y="6.5" width="5.5" height="11" rx="2" fill="' + P2.gold + '"/><rect x="46.5" y="6.5" width="5.5" height="11" rx="2" fill="' + P2.gold + '"/>' +
    _fig({ h: [32, 18], n: [32, 24], p: [32, 38], ae: [40, 20], ah: [41, 12], be: [24, 20], bh: [23, 12], ak: [38, 46], af: [40, 54], bk: [26, 46], bf: [24, 54] }),
  yuzme: () =>
    _fig({ h: [45, 29], n: [39, 31], p: [22, 35], ae: [47, 21], ah: [55, 25], be: [33, 39], bh: [29, 42], ak: [14, 35], af: [7, 33], bk: [14, 39], bf: [8, 41] }) +
    '<path d="M2 38q5-4 10 0t10 0 10 0 10 0 10 0 10 0V62H2z" fill="' + P2.sky + '" opacity=".75"/>' +
    '<path d="M6 48q5-3 10 0t10 0 10 0 10 0 10 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>',
  hiit: () => _ground(55) +
    '<path d="M52 24l-6 9h5l-3 8 8-11h-5l3-6z" fill="' + P2.gold + '"/>' +
    _fig({ h: [30, 12], n: [30, 19], p: [30, 33], ae: [38, 15], ah: [44, 9], be: [22, 15], bh: [16, 9], ak: [37, 41], af: [43, 48], bk: [23, 41], bf: [17, 48] }),
  yoga: () => '<ellipse cx="32" cy="48" rx="21" ry="3.5" fill="' + P2.sage + '" opacity=".55"/>' +
    _fig({ h: [32, 15], n: [32, 22], p: [32, 37], ae: [41, 30], ah: [46, 37], be: [23, 30], bh: [18, 37], ak: [44, 42], af: [27, 44], bk: [20, 42], bf: [37, 44] }) +
    '<circle cx="32" cy="6" r="2" fill="' + P2.gold + '"/><circle cx="24" cy="8" r="1.4" fill="' + P2.gold + '" opacity=".7"/><circle cx="40" cy="8" r="1.4" fill="' + P2.gold + '" opacity=".7"/>',
  pilates: () => _mat(48) +
    _fig({ h: [11, 43], n: [17, 45], p: [31, 46], ae: [23, 49], ah: [29, 49], be: [21, 48], bh: [26, 49], ak: [35, 35], af: [38, 22], bk: [33, 36], bf: [34, 23] }),
  futbol: () => _ground(55) +
    '<circle cx="49" cy="48" r="5.5" fill="#fff" stroke="' + P2.ink + '" stroke-width="1.6"/><path d="M49 45.3l2.3 1.7-.9 2.7h-2.8l-.9-2.7z" fill="' + P2.ink + '"/>' +
    _fig({ h: [27, 12], n: [27, 19], p: [27, 33], ae: [35, 23], ah: [40, 27], be: [19, 24], bh: [14, 28], ak: [35, 39], af: [42, 45], bk: [26, 43], bf: [25, 53] }),
  basketbol: () => _ground(55) +
    '<circle cx="45" cy="8" r="5.5" fill="' + P2.gold + '"/><path d="M39.5 8h11M45 2.5v11M41 4q4 4 0 8M49 4q-4 4 0 8" fill="none" stroke="' + P2.ink + '" stroke-width="1"/>' +
    _fig({ h: [30, 15], n: [30, 22], p: [30, 36], ae: [35, 15], ah: [39, 10], be: [33, 17], bh: [38, 13], ak: [34, 43], af: [35, 51], bk: [27, 44], bf: [28, 52] }),
  tenis: () => _ground(55) +
    '<line x1="43" y1="16" x2="48" y2="11" stroke="' + P2.ink + '" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="52" cy="7" rx="5" ry="6" transform="rotate(40 52 7)" fill="' + P2.skyL + '" stroke="' + P2.ink + '" stroke-width="2"/>' +
    '<circle cx="56" cy="22" r="2.6" fill="' + P2.gold + '"/>' +
    _fig({ h: [26, 13], n: [27, 20], p: [28, 34], ae: [36, 21], ah: [42, 17], be: [20, 26], bh: [15, 23], ak: [33, 43], af: [38, 52], bk: [24, 43], bf: [20, 52] }),
  ip: () => '<ellipse cx="32" cy="57" rx="11" ry="2" fill="var(--f2)" opacity=".18"/>' +
    '<path d="M21 33C10 -4 54 -4 43 33" fill="none" stroke="' + P2.gold + '" stroke-width="2.4" stroke-linecap="round"/>' +
    _fig({ h: [32, 14], n: [32, 21], p: [32, 35], ae: [39, 27], ah: [43, 33], be: [25, 27], bh: [21, 33], ak: [35, 43], af: [36, 50], bk: [29, 43], bf: [29, 50] }),
  dag: () => '<path d="M30 56L44 32l6 9 4-5 8 20z" fill="' + P2.sage + '" opacity=".6"/><path d="M44 32l3.5 6h-7z" fill="#fff" opacity=".8"/>' + _ground(56, 6, 44) +
    '<line x1="15" y1="26" x2="12" y2="55" stroke="' + P2.wood + '" stroke-width="2.4" stroke-linecap="round"/>' +
    _fig({ h: [25, 12], n: [25, 19], p: [25, 34], ae: [19, 26], ah: [14, 30], be: [29, 26], bh: [32, 31], ak: [28, 44], af: [31, 54], bk: [21, 44], bf: [18, 54] }),
  boks: () => _ground(55) +
    _fig({ h: [29, 14], n: [29, 21], p: [28, 36], ae: [37, 28], ah: [43, 22], be: [33, 30], bh: [36, 23], ak: [34, 44], af: [38, 53], bk: [23, 44], bf: [19, 53] }) +
    '<circle cx="44" cy="21" r="4.6" fill="' + P2.red + '"/><circle cx="36.5" cy="22" r="4.2" fill="' + P2.red + '" opacity=".85"/>',
  dans: () => _ground(55) +
    '<path d="M48 10v10" stroke="' + P2.gold + '" stroke-width="2" stroke-linecap="round"/><ellipse cx="46" cy="20.5" rx="2.6" ry="2" fill="' + P2.gold + '"/><path d="M48 10l4 2" stroke="' + P2.gold + '" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M12 18v7" stroke="' + P2.gold + '" stroke-width="1.8" stroke-linecap="round" opacity=".7"/><ellipse cx="10.5" cy="25.5" rx="2" ry="1.6" fill="' + P2.gold + '" opacity=".7"/>' +
    _fig({ h: [29, 12], n: [30, 19], p: [31, 33], ae: [36, 12], ah: [40, 6], be: [23, 22], bh: [17, 19], ak: [38, 39], af: [45, 37], bk: [30, 43], bf: [29, 53] }),
  esneme: () => _mat(54) +
    _fig({ h: [37, 15], n: [34, 21], p: [31, 36], ae: [37, 12], ah: [44, 9], be: [33, 13], bh: [41, 8], ak: [36, 45], af: [39, 53], bk: [26, 45], bf: [23, 53] }),
  kurek: () =>
    '<line x1="38" y1="30" x2="58" y2="50" stroke="' + P2.wood + '" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M7 40h50q-3 9-13 9H18Q9 49 7 40z" fill="' + P2.wood + '"/>' +
    _fig({ h: [22, 19], n: [25, 25], p: [30, 38], ae: [34, 33], ah: [39, 30], be: [32, 34], bh: [37, 31], ak: [38, 33], af: [45, 39], bk: [37, 35], bf: [43, 40] }) +
    '<path d="M2 52q5-3 10 0t10 0 10 0 10 0 10 0 10 0V62H2z" fill="' + P2.sky + '" opacity=".75"/>',
  diger: () => _ground(55) +
    '<path d="M50 12l1.6 4.4 4.4 1.6-4.4 1.6L50 24l-1.6-4.4-4.4-1.6 4.4-1.6z" fill="' + P2.gold + '"/><circle cx="14" cy="18" r="2" fill="' + P2.gold + '" opacity=".7"/>' +
    _fig({ h: [32, 13], n: [32, 20], p: [32, 35], ae: [39, 15], ah: [43, 8], be: [25, 15], bh: [21, 8], ak: [35, 44], af: [37, 53], bk: [29, 44], bf: [27, 53] }),
};
function ill(type, cls) {
  const f = SPORT_ART[type] || SPORT_ART.yuruyus;
  return '<svg class="ill ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="illc"><circle cx="32" cy="32" r="30.5"/></clipPath></defs>' + _bg + '<g clip-path="url(#illc)">' + f() + '</g></svg>';
}

/* ---------- Arayüz ikonları (çizgi) ---------- */
const UI = {
  flame: '<path d="M12 3c1 3 4.5 5 4.5 9.5a4.5 4.5 0 0 1-9 0c0-2.2 1-3.5 2.2-4.5 0 1.8.8 3 2 3.3 0-3-1-5.3.3-8.3z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5.5a3 3 0 0 0 2.8 4.2M16 6h2.5a3 3 0 0 1-2.8 4.2M12 13v4M9 20.5h6M10 17h4v3.5h-4z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.5 10a3.5 3.5 0 0 1 7 0zM12 10l1.6-1.6"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  down: '<path d="M3 7l6 6 4-4 8 8M21 11v6h-6"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  dumbbell: '<path d="M6.5 7.5v9M17.5 7.5v9M3.5 10v4M20.5 10v4M6.5 12h11"/>',
  share: '<path d="M12 15V3M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  save: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  open: '<path d="M12 17V5M7 10l5-5 5 5M5 21h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  ruler: '<path d="M3.5 16.5l13-13 4 4-13 13zM7.5 12.5l2 2M10.5 9.5l2 2M13.5 6.5l2 2"/>',
  cake: '<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M5 16.5c2 1.2 3.5-1 5 0s3 1.2 4.5 0 3-1 4.5 0M12 12V9"/><path d="M12 4.5c1 1.2 1 2.3 0 3-1-.7-1-1.8 0-3z" fill="currentColor"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2s-1-1.6-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1.2" fill="currentColor"/><circle cx="15" cy="8" r="1.2" fill="currentColor"/>',
  spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  leaf: '<path d="M5 19c0-8.5 5.5-14 15-14 0 9.5-5.5 15-14 15zM5 19l8-8"/>',
  bolt: '<path d="M13 2L4.5 13.5H11l-1 8.5 8.5-11.5H12z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  note: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
  zz: '<path d="M5 9h5l-5 6h5M13 5h6l-6 7h6" />',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  medal: '<circle cx="12" cy="15" r="6"/><path d="M8.5 10.2L6 3h4l2 5 2-5h4l-2.5 7.2"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M19 6.5l1.5-1.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"/>',
  muscle: '<path d="M4 17c2-6 5-9 8-10l1.5-3 3 1-1 3.5c2 .5 3.5 2.5 3.5 5 0 3-3 5.5-7 5.5H6z"/>',
};
const ui = (k, cls) => '<svg class="ui ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (UI[k] || '') + '</svg>';

/* ---------- Madalyalar ---------- */
const TIERS = {
  o: ['#F0A486', '#C15F3C', '#9C4527'],   // turuncu
  g: ['#F5CE7A', '#D9A033', '#A8741A'],   // altın
  r: ['#E9967E', '#B4432F', '#7F2C1E'],   // kızıl
  s: ['#A9CBA0', '#6E9A62', '#4E7444'],   // adaçayı
};
let _mid = 0;
function medal(tier, glyph, locked) {
  const id = 'md' + (++_mid), t = locked ? ['#E4E1D8', '#C9C5B9', '#A8A499'] : TIERS[tier];
  let g = '';
  if (glyph.t) g = '<text x="32" y="' + (glyph.s ? 42.5 : 45) + '" text-anchor="middle" font-family="system-ui,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="' + (glyph.t.length > 2 ? 12.5 : 15) + '" fill="#fff">' + glyph.t + '</text>' +
    (glyph.s ? '<text x="32" y="51" text-anchor="middle" font-family="system-ui,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="5.6" letter-spacing=".6" fill="#fff" opacity=".9">' + glyph.s + '</text>' : '');
  else if (glyph.i) g = '<g transform="translate(22 30) scale(.84)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + UI[glyph.i] + '</g>';
  return '<svg class="medal" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t[0] + '"/><stop offset="1" stop-color="' + t[1] + '"/></linearGradient></defs>' +
    '<path d="M20 2h9l5 16h-9z" fill="' + t[2] + '"/><path d="M44 2h-9l-5 16h9z" fill="' + t[1] + '"/>' +
    '<circle cx="32" cy="40" r="20" fill="url(#' + id + ')"/><circle cx="32" cy="40" r="15.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>' +
    '<path d="M18 33a16 16 0 0 1 10-11" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round" fill="none"/>' + g + '</svg>';
}

/* ---------- Vücut haritası ---------- */
function bodyMap(lv) {
  const c = g => ['var(--bm0)', '#F6E3D9', '#EDB89E', '#D97757'][lv[g] || 0];
  const base = 'var(--bm0)';
  const sil = (x, back) => {
    const X = v => x + v;
    let s = '<circle cx="' + X(40) + '" cy="15" r="10" fill="' + base + '"/><rect x="' + X(36) + '" y="23" width="8" height="8" rx="3" fill="' + base + '"/>';
    s += '<rect x="' + X(29) + '" y="76" width="22" height="13" rx="5" fill="' + base + '"/>';
    s += '<ellipse cx="' + X(22) + '" cy="38" rx="8" ry="7" fill="' + c('omuz') + '"/><ellipse cx="' + X(58) + '" cy="38" rx="8" ry="7" fill="' + c('omuz') + '"/>';
    s += '<rect x="' + X(10) + '" y="44" width="9" height="36" rx="4.5" fill="' + c('kol') + '"/><rect x="' + X(61) + '" y="44" width="9" height="36" rx="4.5" fill="' + c('kol') + '"/>';
    s += '<circle cx="' + X(14.5) + '" cy="85" r="4" fill="' + base + '"/><circle cx="' + X(65.5) + '" cy="85" r="4" fill="' + base + '"/>';
    if (!back) {
      s += '<rect x="' + X(28) + '" y="32" width="11.5" height="17" rx="5" fill="' + c('gogus') + '"/><rect x="' + X(40.5) + '" y="32" width="11.5" height="17" rx="5" fill="' + c('gogus') + '"/>';
      s += '<rect x="' + X(31) + '" y="51" width="18" height="24" rx="6" fill="' + c('karin') + '"/>';
      s += '<path d="M' + X(40) + ' 53v20M' + X(33) + ' 59h14M' + X(33) + ' 66h14" stroke="var(--card)" stroke-opacity=".6" stroke-width="1.4"/>';
    } else {
      s += '<path d="M' + X(28) + ' 34h24l-3 36H' + X(31) + 'z" fill="' + c('sirt') + '" stroke-linejoin="round"/>';
      s += '<path d="M' + X(40) + ' 34v36" stroke="var(--card)" stroke-opacity=".6" stroke-width="1.4"/>';
      s += '<rect x="' + X(31) + '" y="71" width="18" height="5" rx="2.5" fill="' + base + '"/>';
    }
    s += '<rect x="' + X(28) + '" y="88" width="11" height="48" rx="5.5" fill="' + c('bacak') + '"/><rect x="' + X(41) + '" y="88" width="11" height="48" rx="5.5" fill="' + c('bacak') + '"/>';
    s += '<text x="' + X(40) + '" y="150" text-anchor="middle" font-size="9" fill="var(--mu)" font-family="system-ui,sans-serif">' + (back ? L('Arka') : L('Ön')) + '</text>';
    return s;
  };
  return '<svg class="bodymap" viewBox="0 0 170 156">' + sil(0, false) + sil(90, true) + '</svg>';
}

/* ---------- Boş durum çizimi ---------- */
function emptyArt(kind) {
  if (kind === 'rest') return '<svg class="emptyart" viewBox="0 0 120 80"><circle cx="60" cy="42" r="34" fill="var(--bgc)"/>' +
    '<circle cx="80" cy="26" r="9" fill="' + P2.gold + '" opacity=".85"/><path d="M30 50a10 10 0 0 1 19-4 8 8 0 0 1 14 5H30z" fill="#fff" opacity=".95"/>' +
    '<path d="M40 66h40" stroke="var(--f2)" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M50 60c0-6 4-9 10-9s10 3 10 9z" fill="var(--f1)"/><rect x="46" y="59" width="28" height="5" rx="2.5" fill="var(--f2)"/></svg>';
  return '<svg class="emptyart" viewBox="0 0 120 80"><circle cx="60" cy="42" r="34" fill="var(--bgc)"/><rect x="40" y="24" width="40" height="38" rx="7" fill="#fff" opacity=".95"/>' +
    '<path d="M40 34h40" stroke="var(--f1)" stroke-width="3"/><path d="M48 20v8M72 20v8" stroke="var(--f2)" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="52" cy="45" r="2.5" fill="var(--f1)" opacity=".4"/><circle cx="60" cy="45" r="2.5" fill="var(--f1)" opacity=".4"/><circle cx="68" cy="45" r="2.5" fill="var(--f1)"/><circle cx="52" cy="54" r="2.5" fill="var(--f1)" opacity=".4"/></svg>';
}
