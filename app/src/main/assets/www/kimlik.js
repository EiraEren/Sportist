'use strict';
/* ============ Sportist kimliği: Spor DNA, Türkiye yolculuğu, yaşayan karakter, hayalet koşucu, haftalık film, günün kartı ============ */
const K = window.EXTRA_ACT;
const hsh = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = seed => { let x = seed || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; };
function haptic(ms) { try { if (window.Android && Android.vibrate) Android.vibrate(ms || 10); } catch (e) {} }

/* ================= 1. SPOR DNA ================= */
const KAT = t => ['fitness', 'sinav', 'mekik', 'boks'].includes(t) ? 'guc' : ['yoga', 'pilates', 'esneme'].includes(t) ? 'esnek' : 'kardiyo';
const DNA_RENK = {
  kardiyo: ['#F0A486', '#E8835E', '#D97757', '#C15F3C', '#A94E2F'],
  guc: ['#B4532F', '#9C4527', '#7F2C1E', '#6B2A1C', '#C9643F'],
  esnek: ['#A9CBA0', '#8DB07E', '#8CC0D6', '#B8D7E3', '#E8B04B'],
};
function dnaSvg(W, opt) {
  opt = opt || {};
  const list = (W || []).slice().sort((a, b) => (a.date + a.time < b.date + b.time ? -1 : 1));
  const S0 = 400, c = S0 / 2, n = list.length;
  const sp = 168 / Math.sqrt(n + 1);
  const dark = opt.dark;
  let g = '';
  list.forEach((w, i) => {
    const r = rnd(hsh(w.id || String(i)) || 7), k = KAT(w.type), pal = DNA_RENK[k];
    const col = pal[Math.min(4, Math.max(0, Math.round((w.rpe || 5) / 2.5 - 0.5 + r() * 0.8)))];
    const ang = i * 2.39996323 + r() * 0.15, rad = 170 * Math.sqrt((i + 0.6) / (n + 0.6));
    const x = c + Math.cos(ang) * rad, y = c + Math.sin(ang) * rad, deg = ang * 180 / Math.PI;
    const sz = Math.max(5, Math.min(40, sp * 0.62 * Math.sqrt((w.duration || 20) / 30) * (0.85 + (w.kcal || 100) / 1200)));
    const op = (0.55 + r() * 0.35).toFixed(2);
    if (k === 'kardiyo') {
      const L2 = sz * 2.4, bend = (r() - 0.5) * sz * 2.2;
      g += '<path d="M' + (-L2 / 2).toFixed(1) + ' 0 Q 0 ' + bend.toFixed(1) + ' ' + (L2 / 2).toFixed(1) + ' 0" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (deg + 90).toFixed(0) + ')" fill="none" stroke="' + col + '" stroke-width="' + Math.max(2.5, sz / 3).toFixed(1) + '" stroke-linecap="round" opacity="' + op + '"/>';
    } else if (k === 'guc') {
      const w2 = sz * 1.1, h2 = sz * 0.75;
      g += '<rect x="' + (-w2 / 2).toFixed(1) + '" y="' + (-h2 / 2).toFixed(1) + '" width="' + w2.toFixed(1) + '" height="' + h2.toFixed(1) + '" rx="' + (h2 / 3).toFixed(1) + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + deg.toFixed(0) + ')" fill="' + col + '" opacity="' + op + '"/>';
    } else {
      g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (sz * 0.62).toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="' + Math.max(2, sz / 5).toFixed(1) + '" opacity="' + op + '"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (sz * 0.18).toFixed(1) + '" fill="' + col + '" opacity="' + op + '"/>';
    }
  });
  const bg = dark ? '#0D0D0C' : '#FBF7F1';
  const core = '<circle cx="' + c + '" cy="' + c + '" r="6" fill="' + (dark ? '#F0A486' : '#C15F3C') + '"/><circle cx="' + c + '" cy="' + c + '" r="12" fill="none" stroke="' + (dark ? '#F0A486' : '#C15F3C') + '" stroke-opacity=".35"/>';
  const bos = !n ? '<text x="200" y="215" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="' + (dark ? '#A6A49B' : '#77756D') + '">' + L('İlk antrenmanınla eserin başlar') + '</text>' : '';
  return '<svg class="dna" viewBox="0 0 ' + S0 + ' ' + S0 + '" xmlns="http://www.w3.org/2000/svg">' + (opt.bg !== false ? '<rect width="400" height="400" rx="' + (opt.rx || 0) + '" fill="' + bg + '"/>' : '') +
    '<g style="mix-blend-mode:' + (dark ? 'screen' : 'multiply') + '">' + g + '</g>' + core + bos + '</svg>';
}
function dnaFiltre(p) {
  const t = today();
  if (p === 'ay') return S.workouts.filter(w => w.date >= t.slice(0, 8) + '01');
  if (p === 'yil') return S.workouts.filter(w => w.date >= t.slice(0, 4) + '-01-01');
  return S.workouts;
}
function dnaCard() {
  const n = S.workouts.length;
  return '<div class="card dnacard" data-a="dnaOpen"><div class="dnawrap">' + dnaSvg(S.workouts, { dark: document.documentElement.dataset.theme === 'dark', rx: 18 }) + '</div>' +
    '<div class="dnainfo"><h3>' + L('Spor DNA\'n') + '</h3><p class="sm mu">' + (n ? L('{n} antrenmandan oluşan, sana özel bir eser. Her antrenman yeni bir iz bırakır.', { n }) : L('Her antrenman bu esere yeni bir iz ekleyecek.')) + '</p>' +
    '<div class="dnaleg"><span><i class="k"></i>' + L('Kardiyo') + '</span><span><i class="g"></i>' + L('Güç') + '</span><span><i class="e"></i>' + L('Esneklik') + '</span></div></div></div>';
}
K.dnaOpen = p => {
  p = p || 'tum';
  const dark = document.documentElement.dataset.theme === 'dark';
  openSheet(shTitle(L('Spor DNA\'n')) + '<div class="seg"><button class="' + (p === 'ay' ? 'on' : '') + '" data-a="dnaOpen" data-v="ay">' + L('Bu ay') + '</button><button class="' + (p === 'yil' ? 'on' : '') + '" data-a="dnaOpen" data-v="yil">' + L('Bu yıl') + '</button><button class="' + (p === 'tum' ? 'on' : '') + '" data-a="dnaOpen" data-v="tum">' + L('Tümü') + '</button></div>' +
    '<div class="dnabig">' + dnaSvg(dnaFiltre(p), { dark, rx: 22 }) + '</div>' +
    '<p class="sm mu" style="line-height:1.5;margin:10px 2px">' + L('Kıvrımlar kardiyo, bloklar güç, halkalar esneklik antrenmanların. Boyut süreyi, renk tonu zorluğu gösterir. Aynı eser iki kişide asla oluşmaz.') + '</p>' +
    '<button class="btn primary wide" data-a="dnaShare" data-v="' + p + '">' + ui('share') + L('Poster olarak paylaş') + '</button>');
};
K.dnaShare = async p => {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.fillStyle = '#0D0D0C'; c.fillRect(0, 0, W, H);
  const im = await svgImg(dnaSvg(dnaFiltre(p), { dark: true }));
  if (im) c.drawImage(im, 60, 60, 960, 960);
  const lbl = p === 'ay' ? AY[new Date().getMonth()] + ' ' + new Date().getFullYear() : p === 'yil' ? String(new Date().getFullYear()) : L('Tüm zamanlar');
  c.fillStyle = '#F3F1EA'; c.font = '600 64px ' + SERIF; c.fillText(L('Spor DNA\'m'), 80, 1130);
  c.fillStyle = '#A6A49B'; c.font = '500 36px ' + SANS; c.fillText(lbl + ' · ' + dnaFiltre(p).length + ' ' + L('antrenman'), 80, 1190);
  c.fillStyle = '#6B6963'; c.font = '500 30px ' + SANS; c.fillText('Sportist', 80, 1270);
  CARD = cv.toDataURL('image/png');
  openSheet(shTitle(L('Spor DNA\'m')) + '<img class="cardprev" src="' + CARD + '" alt=""><div class="btnrow" style="margin-top:12px"><button class="btn ghost flex1" data-a="cardSave">' + ui('save') + L('Kaydet') + '</button><button class="btn primary flex1" data-a="cardShare">' + ui('share') + L('Paylaş') + '</button></div>');
};

/* ================= 2. TÜRKİYE YOLCULUĞU ================= */
const YOLLAR = [
  { id: 'ist', ad: 'İstanbul Turu', bas: 'Sultanahmet', duraklar: [['Galata Kulesi', 6, 'kule'], ['Ortaköy', 13, 'kopru'], ['Rumeli Hisarı', 20, 'hisar'], ['Sarıyer', 30, 'koy'], ['Kilyos', 42, 'plaj']] },
  { id: 'kap', ad: 'Kapadokya Yolu', bas: 'İstanbul', duraklar: [['İzmit Körfezi', 100, 'koy'], ['Bolu Dağı', 260, 'orman'], ['Ankara Kalesi', 450, 'kale'], ['Tuz Gölü', 580, 'gol'], ['Aksaray', 650, 'dag'], ['Göreme', 730, 'balon']] },
  { id: 'lik', ad: 'Likya Yolu', bas: 'Ölüdeniz', duraklar: [['Kabak Koyu', 25, 'orman'], ['Patara', 120, 'antik'], ['Kaş', 190, 'koy'], ['Kekova', 260, 'antik'], ['Olimpos', 400, 'dag'], ['Antalya', 540, 'sehir']] },
  { id: 'dog', ad: 'Doğu Ekspresi', bas: 'Ankara Garı', duraklar: [['Kayseri ve Erciyes', 380, 'dag'], ['Sivas', 600, 'cami'], ['Erzincan', 900, 'tren'], ['Erzurum', 1100, 'dag'], ['Kars', 1310, 'kale']] },
];
const DURAKLAR = (() => { const o = []; let off = 0; YOLLAR.forEach((y, yi) => { o.push({ id: y.id + '0', ad: y.bas, km: off, tip: yi === 0 ? 'cami' : yi === 1 ? 'kopru' : yi === 2 ? 'koy' : 'tren', yol: yi, bas: 1 }); y.duraklar.forEach(([ad, km, tip], i) => o.push({ id: y.id + (i + 1), ad, km: off + km, tip, yol: yi })); off += y.duraklar[y.duraklar.length - 1][1]; }); return o; })();
function yolKm() {
  const m = byDate(), gun = new Set(Object.keys(m).concat(Object.keys((S.health && S.health.days) || {})));
  let t = 0; gun.forEach(d => { const w = sum(m[d] || [], x => x.distance); const a = (hd(d).adim || 0) * 0.00078; t += Math.max(w, a); });
  return Math.round(t * 10) / 10;
}
function yolDurum() {
  const km = yolKm(), son = DURAKLAR.filter(d => d.km <= km), sonraki = DURAKLAR.find(d => d.km > km);
  const yi = sonraki ? sonraki.yol : YOLLAR.length - 1, yol = YOLLAR[yi], ilk = DURAKLAR.find(d => d.yol === yi && d.bas), bitis = DURAKLAR.filter(d => d.yol === yi).pop();
  return { km, ulasilan: son, sonraki, yol, yi, ilk, bitis, pc: Math.min(1, (km - ilk.km) / Math.max(1, bitis.km - ilk.km)) };
}
function sahne(tip, v, w, h) {
  w = w || 160; h = h || 100;
  const gok = [['#FBE3C8', '#F4B183'], ['#F7B58E', '#B95A6A'], ['#2B2D4F', '#5A4E7C']][v % 3], gece = v % 3 === 2;
  const id = 'g' + tip + v;
  let s = '<svg class="sahne" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + gok[0] + '"/><stop offset="1" stop-color="' + gok[1] + '"/></linearGradient></defs><rect width="160" height="100" fill="url(#' + id + ')"/>';
  s += gece ? '<circle cx="128" cy="20" r="7" fill="#FFF4D6"/><circle cx="131" cy="18" r="6" fill="' + gok[0] + '"/>' + '<circle cx="30" cy="14" r=".9" fill="#fff"/><circle cx="60" cy="24" r=".7" fill="#fff"/><circle cx="95" cy="12" r=".8" fill="#fff"/>' : '<circle cx="' + (v % 3 ? 118 : 126) + '" cy="' + (v % 3 ? 46 : 22) + '" r="' + (v % 3 ? 13 : 9) + '" fill="#FFF1D6" opacity=".9"/>';
  const k1 = gece ? '#1D1E36' : '#8A4B33', k2 = gece ? '#2A2B48' : '#B4532F', su = gece ? '#3B3F6B' : '#7FB3C9', yer = gece ? '#22233D' : '#C98A5A';
  const deniz = '<path d="M0 72 Q20 69 40 72 T80 72 T120 72 T160 72 V100 H0z" fill="' + su + '"/><path d="M10 80h20M60 86h26M110 79h22" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>';
  const tepe = (c, y) => '<path d="M0 ' + y + ' Q40 ' + (y - 12) + ' 80 ' + y + ' T160 ' + (y - 4) + ' V100 H0z" fill="' + c + '"/>';
  switch (tip) {
    case 'cami': s += deniz + '<g fill="' + k1 + '"><path d="M48 72 V58 Q48 44 70 40 Q92 44 92 58 V72z"/><rect x="42" y="64" width="56" height="8"/><path d="M30 72 V36 l2-6 2 6 V72z"/><path d="M106 72 V36 l2-6 2 6 V72z"/><circle cx="70" cy="38" r="1.5"/></g>'; break;
    case 'kule': s += tepe(k2, 80) + '<g fill="' + k1 + '"><rect x="66" y="34" width="22" height="46"/><path d="M63 34 L77 14 L91 34z"/><rect x="71" y="44" width="4" height="6" fill="' + gok[0] + '"/><rect x="79" y="44" width="4" height="6" fill="' + gok[0] + '"/><rect x="40" y="62" width="18" height="18"/><rect x="100" y="58" width="22" height="22"/><rect x="124" y="66" width="14" height="14"/></g>'; break;
    case 'kopru': s += deniz + '<g stroke="' + k1 + '" fill="none" stroke-width="2"><path d="M0 62 H160"/><path d="M40 62 V28 M120 62 V28" stroke-width="3.5"/><path d="M0 46 Q40 22 40 28 Q80 62 120 28 Q120 22 160 46" stroke-width="1.4"/></g><g stroke="' + k1 + '" stroke-width=".7">' + [50, 60, 70, 80, 90, 100, 110].map(x => '<path d="M' + x + ' 62 V' + (36 + Math.abs(80 - x) * 0.5) + '"/>').join('') + '</g>'; break;
    case 'hisar': s += deniz + '<g fill="' + k1 + '"><path d="M30 72 V44 h6 v-4 h4 v4 h6 v-4 h4 v4 h6 V72z"/><path d="M70 72 V52 h40 V72z"/><path d="M106 72 V38 h5 v-4 h4 v4 h5 v-4 h4 v4 h5 V72z"/><rect x="56" y="58" width="14" height="14"/></g>'; break;
    case 'koy': s += '<path d="M0 50 Q30 38 50 56 L50 100 H0z" fill="' + k2 + '"/><path d="M160 46 Q120 40 112 60 L112 100 H160z" fill="' + k1 + '"/>' + deniz + '<path d="M70 78 l10 0 l-2 4 h-6z M75 78 V64 l6 10z" fill="#fff" opacity=".9"/>'; break;
    case 'plaj': s += deniz + '<path d="M0 84 Q80 76 160 86 V100 H0z" fill="#F2D4A6"/><path d="M40 84 V60" stroke="' + k1 + '" stroke-width="1.6"/><path d="M22 64 Q40 52 58 64z" fill="' + k2 + '"/><path d="M118 72 l12 0 l-2 4 h-8z M124 72 V60 l6 9z" fill="#fff" opacity=".9"/>'; break;
    case 'orman': s += tepe(k2, 74) + '<g fill="' + k1 + '">' + [20, 38, 54, 74, 96, 118, 138].map((x, i) => '<path d="M' + x + ' ' + (80 - i % 2 * 4) + ' l10 0 l-5 -' + (24 + i % 3 * 6) + 'z"/>').join('') + '</g>'; break;
    case 'kale': s += tepe(k2, 78) + '<g fill="' + k1 + '"><path d="M44 78 V50 h6 v-5 h5 v5 h6 v-5 h5 v5 h6 v-5 h5 v5 h6 V78z"/><path d="M90 78 V40 h5 v-5 h4 v5 h5 v-5 h4 v5 h5 V78z"/><path d="M76 66 h14 v12 h-14z"/></g>'; break;
    case 'gol': s += '<path d="M0 66 H160 V100 H0z" fill="#F4F1EA"/><path d="M0 66 Q80 70 160 66" stroke="#E2D9CC" fill="none"/><path d="M10 80 Q60 74 90 84 T150 80" stroke="#E7C9B3" fill="none" stroke-width="2"/><path d="M0 66 Q30 58 60 66" fill="' + k2 + '" opacity=".6"/>'; break;
    case 'dag': s += '<path d="M0 82 L40 40 L62 62 L94 22 L132 70 L160 54 V100 H0z" fill="' + k1 + '"/><path d="M94 22 L84 36 L92 34 L98 40 L104 32z" fill="#fff" opacity=".9"/>' + tepe(k2, 88); break;
    case 'balon': s += '<g fill="' + k1 + '"><path d="M0 100 V80 Q8 60 16 80 Q22 66 30 80 Q38 58 46 80 Q54 70 62 80 Q70 62 78 80 Q88 72 96 80 Q104 60 112 80 Q122 68 130 80 Q140 62 148 80 Q154 72 160 80 V100z"/></g>' +
      [[36, 30, '#E8835E', 8], [80, 20, '#E8B04B', 10], [120, 36, '#D2553D', 7], [104, 54, '#8DB07E', 5]].map(([x, y, cl, r]) => '<path d="M' + (x - r) + ' ' + y + ' a' + r + ' ' + r + ' 0 1 1 ' + 2 * r + ' 0 q0 ' + r * 0.6 + ' -' + r * 0.55 + ' ' + r * 1.25 + ' h-' + r * 0.9 + ' q-' + r * 0.55 + ' -' + r * 0.65 + ' -' + r * 0.55 + ' -' + r * 1.25 + 'z" fill="' + cl + '"/><rect x="' + (x - 2) + '" y="' + (y + r * 1.4) + '" width="4" height="3" fill="' + k1 + '"/>').join(''); break;
    case 'antik': s += tepe(k2, 80) + '<g fill="' + k1 + '"><path d="M36 44 h72 l-4 -8 h-64z"/>' + [42, 56, 70, 84, 98].map(x => '<rect x="' + x + '" y="44" width="6" height="34"/>').join('') + '<rect x="34" y="78" width="76" height="4"/></g>'; break;
    case 'sehir': s += deniz + '<g fill="' + k1 + '">' + [[18, 44, 14], [34, 30, 12], [48, 50, 16], [66, 36, 10], [78, 26, 14], [94, 46, 12], [108, 38, 18], [128, 52, 12], [142, 42, 14]].map(([x, y, ww]) => '<rect x="' + x + '" y="' + y + '" width="' + ww + '" height="' + (72 - y) + '"/>').join('') + '</g>'; break;
    case 'tren': s += tepe(k2, 76) + '<path d="M0 84 H160" stroke="' + k1 + '" stroke-width="2"/><g fill="' + k1 + '"><rect x="30" y="62" width="34" height="18" rx="3"/><rect x="66" y="62" width="30" height="18" rx="3"/><rect x="98" y="62" width="30" height="18" rx="3"/><rect x="18" y="56" width="16" height="24" rx="3"/></g><g fill="' + gok[0] + '">' + [36, 46, 72, 82, 104, 114].map(x => '<rect x="' + x + '" y="66" width="7" height="5" rx="1"/>').join('') + '</g>'; break;
  }
  return s + '</svg>';
}
function yolCard() {
  const y = yolDurum(), D = DURAKLAR.filter(d => d.yol === y.yi), span = Math.max(1, y.bitis.km - y.ilk.km);
  const pts = D.map(d => ((d.km - y.ilk.km) / span) * 100);
  const kalan = y.sonraki ? Math.max(0, y.sonraki.km - y.km) : 0;
  const ben = Math.min(100, Math.max(0, y.pc * 100));
  return '<div class="card yol" data-a="yolOpen"><div class="yolhead"><div><div class="sm mu">' + L('Türkiye yolculuğu') + '</div><b>' + L(y.yol.ad) + '</b></div><span class="chip ac">' + ui('pin') + num(y.km, 1) + ' km</span></div>' +
    '<div class="yolpath"><svg viewBox="0 0 300 70" preserveAspectRatio="none"><path d="M6 40 C 60 10, 100 64, 150 36 S 240 14, 294 40" fill="none" stroke="var(--bd)" stroke-width="6" stroke-linecap="round"/><path d="M6 40 C 60 10, 100 64, 150 36 S 240 14, 294 40" fill="none" stroke="#D97757" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="' + ben + ' 100"/></svg>' +
    pts.map((p, i) => '<i class="dot' + (D[i].km <= y.km ? ' ok' : '') + '" style="left:' + (2 + p * 0.96) + '%;top:' + yolY(p) + '%"></i>').join('') +
    '<span class="me" style="left:' + (2 + ben * 0.96) + '%;top:' + yolY(ben) + '%">' + ill('yuruyus') + '</span></div>' +
    '<div class="yolalt"><span>' + esc(y.ilk.ad) + '</span><b>' + (y.sonraki ? L('Sıradaki: {y} · {k} km', { y: y.sonraki.ad, k: num(kalan, 1) }) : L('Tüm yolculuklar tamam!')) + '</b><span>' + esc(y.bitis.ad) + '</span></div></div>';
}
function yolY(p) { const t = p / 100; const y = t < .5 ? 40 + (-30 * Math.sin(t * 2 * Math.PI)) * 0.55 : 36 + (-22 * Math.sin((t - .5) * 2 * Math.PI)) * 0.6; return Math.max(8, Math.min(86, y / 70 * 100)); }
K.yolOpen = () => {
  const y = yolDurum(), seen = (S.journey && S.journey.seen) || {};
  openSheet(shTitle(L('Türkiye yolculuğu')) + '<p class="sm mu" style="margin:-6px 0 12px;line-height:1.5">' + L('Yürüdüğün ve koştuğun her kilometre seni gerçek rotalarda ilerletir. Her durakta bir kartpostal açılır.') + '</p>' +
    '<div class="hmini" style="margin:0 0 14px"><div class="hm"><span class="tic">' + ui('pin') + '</span><b>' + num(y.km, 1) + ' km</b><span>' + L('toplam yol') + '</span></div><div class="hm"><span class="tic">' + ui('note') + '</span><b>' + y.ulasilan.length + '/' + DURAKLAR.length + '</b><span>' + L('kartpostal') + '</span></div><div class="hm"><span class="tic">' + ui('target') + '</span><b>' + (y.sonraki ? num(y.sonraki.km - y.km, 1) : 0) + '</b><span>' + L('sonraki durağa km') + '</span></div></div>' +
    YOLLAR.map((yy, yi) => '<div class="yolgrp"><h4>' + L(yy.ad) + '</h4><div class="kpgrid">' + DURAKLAR.filter(d => d.yol === yi).map((d, i) => { const ok = d.km <= y.km; return '<button class="kp' + (ok ? '' : ' kilit') + '" data-a="kpShow" data-v="' + d.id + '">' + sahne(d.tip, i + yi) + '<span>' + esc(d.ad) + '</span><em>' + (ok ? (seen[d.id] ? fmtDay(seen[d.id]).split(',')[0] : '✓') : num(d.km - y.km, 0) + ' km') + '</em></button>'; }).join('') + '</div></div>').join(''));
};
K.kpShow = id => {
  const d = DURAKLAR.find(x => x.id === id); if (!d) return;
  const y = yolDurum(), ok = d.km <= y.km, i = DURAKLAR.filter(x => x.yol === d.yol).indexOf(d);
  if (!ok) { toast(ui('pin') + L('{y} için {k} km daha', { y: d.ad, k: num(d.km - y.km, 1) })); return; }
  kutla('<div class="kpbig">' + sahne(d.tip, i + d.yol) + '<div class="kpyazi"><b>' + esc(d.ad) + '</b><span>' + L(YOLLAR[d.yol].ad) + ' · ' + num(d.km, 0) + ' km</span></div></div>', L('Kartpostal'), true);
};
function yolKontrol() {
  S.journey = S.journey || { seen: {} };
  const y = yolDurum(), yeni = y.ulasilan.filter(d => !S.journey.seen[d.id] && !d.bas && d.km > 0);
  y.ulasilan.forEach(d => { if (!S.journey.seen[d.id]) S.journey.seen[d.id] = today(); });
  if (!yeni.length) { save(); return; }
  save();
  const d = yeni[yeni.length - 1], i = DURAKLAR.filter(x => x.yol === d.yol).indexOf(d);
  setTimeout(() => {
    kutla('<div class="kpbig flip">' + sahne(d.tip, i + d.yol) + '<div class="kpyazi"><b>' + esc(d.ad) + '</b><span>' + L(YOLLAR[d.yol].ad) + '</span></div></div>' +
      (yeni.length > 1 ? '<p class="sm" style="opacity:.85;margin-top:12px">' + L('+{n} kartpostal daha koleksiyonuna eklendi', { n: yeni.length - 1 }) + '</p>' : ''), L('Yeni durak!'), true);
    say(L('Yeni durak: {y}', { y: d.ad }));
  }, 600);
}

/* ================= 3. YAŞAYAN KARAKTER ================= */
const SEVIYE = [[0, 'Çaylak'], [150, 'Hevesli'], [500, 'Kararlı'], [1200, 'Formda'], [2500, 'Atlet'], [4500, 'Usta'], [8000, 'Efsane']];
function karDurum() {
  const t = today(), W = S.workouts, P = S.profile;
  const kart = Object.values(S.cards || {}).filter(c => c.done).length;
  const xp = Math.round(sum(W, w => w.duration) + kart * 15 + badges().filter(b => b.ok).length * 40);
  let lv = 0; SEVIYE.forEach((s, i) => { if (xp >= s[0]) lv = i; });
  const cur = SEVIYE[lv][0], nxt = SEVIYE[lv + 1] ? SEVIYE[lv + 1][0] : cur;
  const W28 = inRange(addD(t, -27), t), gunler = new Set(W28.map(w => w.date)).size;
  const form = Math.round(Math.min(100, Math.min(1, sum(W28, w => w.duration) / (4 * P.weeklyMin)) * 70 + Math.min(1, gunler / (4 * P.weeklyDays)) * 30));
  const son = lastDate(), since = son ? diff(t, son) : 99, m = byDate();
  let ard = 0, d = m[t] ? t : addD(t, -1); while (m[d]) { ard++; d = addD(d, -1); }
  const H = hd(t), yR = Math.max(0, ...(m[addD(t, -1)] || []).map(w => w.rpe));
  let enerji = 82 - Math.max(0, ard - 2) * 12 - (H.uyku && H.uyku < 360 ? 22 : 0) - (yR >= 8 ? 20 : 0) + (since === 1 || since === 2 ? 8 : 0);
  enerji = Math.max(8, Math.min(100, enerji));
  const guc = W28.length ? W28.filter(w => KAT(w.type) === 'guc').length / W28.length : 0;
  let mod = 'normal';
  if (since >= 4 && W.length) mod = 'uykulu'; else if (enerji < 40) mod = 'yorgun'; else if (m[t]) mod = 'enerjik'; else if (guc > 0.4) mod = 'guclu';
  const metin = {
    uykulu: L('{n} gündür hareket etmedim, biraz uyuştum. Kısa bir yürüyüşe ne dersin?', { n: since }),
    yorgun: L('Biraz yorgunum. Bugün hafif bir şey yapıp dinlenelim.'),
    enerjik: L('Bugün harikaydık! Enerjim tavan.'),
    guclu: L('Kaslarım her gün biraz daha güçleniyor.'),
    normal: W.length ? L('Hazırım! Bugün ne yapıyoruz?') : L('Merhaba! Birlikte başlayalım mı?'),
  }[mod];
  return { xp, lv, ad: L(SEVIYE[lv][1]), cur, nxt, pc: nxt > cur ? (xp - cur) / (nxt - cur) : 1, form, enerji, mod, metin, guc, gl: groupLast() };
}
const POZ = {
  normal: { h: [50, 22], n: [50, 33], p: [50, 66], ae: [63, 47], ah: [56, 63], be: [37, 47], bh: [44, 63], ak: [55, 94], af: [57, 121], bk: [45, 94], bf: [43, 121] },
  enerjik: { h: [50, 20], n: [50, 31], p: [50, 63], ae: [63, 21], ah: [72, 7], be: [37, 21], bh: [28, 7], ak: [58, 89], af: [62, 114], bk: [42, 89], bf: [38, 114] },
  guclu: { h: [50, 22], n: [50, 33], p: [50, 66], ae: [69, 36], ah: [66, 21], be: [31, 36], bh: [34, 21], ak: [56, 94], af: [59, 121], bk: [44, 94], bf: [41, 121] },
  yorgun: { h: [55, 31], n: [52, 39], p: [50, 69], ae: [56, 55], ah: [57, 72], be: [46, 55], bh: [45, 72], ak: [54, 96], af: [55, 121], bk: [46, 96], bf: [45, 121] },
  uykulu: { h: [57, 34], n: [53, 41], p: [50, 70], ae: [56, 57], ah: [58, 74], be: [46, 57], bh: [44, 74], ak: [54, 97], af: [55, 121], bk: [46, 97], bf: [45, 121] },
};
function karSvg(k, opt) {
  opt = opt || {};
  const j = POZ[k.mod], F1 = 'var(--f1)', F2 = 'var(--f2)', lv = k.lv;
  const tw = 10 + k.guc * 4, lw = 7 + k.guc * 1.5;
  const ln = (a, w, c) => '<polyline points="' + a.map(p => p.join(',')).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const glow = (pt, r) => '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + r + '" fill="#FFB08A" opacity=".45" filter="url(#kb)"/>';
  let s = '<svg class="kar" viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg"><defs><filter id="kb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter><radialGradient id="aura"><stop offset="0" stop-color="#F5CE7A" stop-opacity=".55"/><stop offset="1" stop-color="#F5CE7A" stop-opacity="0"/></radialGradient></defs>';
  s += '<ellipse cx="50" cy="123" rx="24" ry="4" fill="var(--f2)" opacity=".16"/>';
  if (lv >= 6) s += '<circle cx="50" cy="66" r="52" fill="url(#aura)"/>';
  const g = k.gl;
  if (g.kol <= 2) { s += glow(j.ae, 7) + glow(j.be, 7); }
  if (g.bacak <= 2) { s += glow(j.ak, 8) + glow(j.bk, 8); }
  if (g.gogus <= 2 || g.sirt <= 2 || g.karin <= 2) s += glow([(j.n[0] + j.p[0]) / 2, (j.n[1] + j.p[1]) / 2], 11);
  s += ln([j.n, j.be, j.bh], lw, F2) + ln([j.p, j.bk, j.bf], lw + 1, F2) + ln([j.n, j.p], tw, F1) + ln([j.p, j.ak, j.af], lw + 1, F1) + ln([j.n, j.ae, j.ah], lw, F1);
  if (lv >= 2) s += '<ellipse cx="' + j.af[0] + '" cy="' + (j.af[1] + 1) + '" rx="5.5" ry="3" fill="#E8B04B"/><ellipse cx="' + j.bf[0] + '" cy="' + (j.bf[1] + 1) + '" rx="5.5" ry="3" fill="#C98A5A"/>';
  if (lv >= 3) s += '<circle cx="' + j.ah[0] + '" cy="' + j.ah[1] + '" r="3.6" fill="#8CC0D6"/><circle cx="' + j.bh[0] + '" cy="' + j.bh[1] + '" r="3.6" fill="#8CC0D6"/>';
  s += '<circle cx="' + j.h[0] + '" cy="' + j.h[1] + '" r="10" fill="' + F1 + '"/>';
  const [hx, hy] = j.h;
  if (k.mod === 'yorgun' || k.mod === 'uykulu') s += '<path d="M' + (hx - 5) + ' ' + (hy) + ' h3 M' + (hx + 2) + ' ' + hy + ' h3" stroke="var(--eye,#fff)" stroke-width="1.6" stroke-linecap="round"/><path d="M' + (hx - 2) + ' ' + (hy + 5) + ' q2 -1.5 4 0" stroke="var(--eye,#fff)" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  else s += '<circle cx="' + (hx - 3.5) + '" cy="' + (hy - 1) + '" r="1.4" fill="var(--eye,#fff)"/><circle cx="' + (hx + 3.5) + '" cy="' + (hy - 1) + '" r="1.4" fill="var(--eye,#fff)"/><path d="M' + (hx - 3.5) + ' ' + (hy + 3.5) + ' q3.5 ' + (k.mod === 'enerjik' ? 4 : 2.5) + ' 7 0" stroke="var(--eye,#fff)" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  if (lv >= 1) s += '<path d="M' + (hx - 9.5) + ' ' + (hy - 4) + ' Q' + hx + ' ' + (hy - 8) + ' ' + (hx + 9.5) + ' ' + (hy - 4) + '" stroke="#D2553D" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M' + (hx + 9) + ' ' + (hy - 4) + ' l5 3 M' + (hx + 9) + ' ' + (hy - 4) + ' l6 -1" stroke="#D2553D" stroke-width="2" stroke-linecap="round"/>';
  if (lv >= 4) { const cx = (j.n[0] * 0.6 + j.p[0] * 0.4), cy = (j.n[1] * 0.6 + j.p[1] * 0.4) + 2; s += '<path d="M' + (cx - 3) + ' ' + (cy - 8) + ' l3 5 l3 -5" stroke="#C15F3C" stroke-width="1.6" fill="none"/><circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#F5CE7A" stroke="#D9A033" stroke-width="1"/>'; }
  if (k.mod === 'uykulu') s += '<text x="' + (hx + 10) + '" y="' + (hy - 10) + '" font-size="9" font-weight="800" fill="var(--f2)" font-family="system-ui,sans-serif">z</text><text x="' + (hx + 16) + '" y="' + (hy - 17) + '" font-size="12" font-weight="800" fill="var(--f2)" font-family="system-ui,sans-serif" opacity=".7">Z</text>';
  if (k.mod === 'enerjik') s += '<path d="M14 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z M84 44 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#E8B04B"/>';
  return s + '</svg>';
}
function karCard() {
  const k = karDurum(), bar = (v, c) => '<div class="kbar"><i style="width:' + Math.round(v) + '%;background:' + c + '"></i></div>';
  return '<div class="card karcard" data-a="karOpen"><div class="karart ' + k.mod + '">' + karSvg(k) + '</div><div class="karinfo">' +
    '<div class="karlv"><span class="lvb">' + L('Sv.') + ' ' + (k.lv + 1) + '</span><b>' + k.ad + '</b></div>' +
    '<div class="kbubble">' + esc(k.metin) + '</div>' +
    '<div class="kstats"><span>' + L('Form') + '</span>' + bar(k.form, 'linear-gradient(90deg,#E89A7A,#C15F3C)') + '<span>' + L('Enerji') + '</span>' + bar(k.enerji, 'linear-gradient(90deg,#A9CBA0,#6E9A62)') + '<span>XP</span>' + bar(k.pc * 100, 'linear-gradient(90deg,#F5CE7A,#D9A033)') + '</div></div></div>';
}
K.karOpen = () => {
  const k = karDurum();
  const esy = [[1, L('Kafa bandı')], [2, L('Spor ayakkabı')], [3, L('Bileklik')], [4, L('Madalya')], [6, L('Altın aura')]];
  openSheet('<div class="karbig ' + k.mod + '">' + karSvg(k) + '</div>' + shTitle(L('Sv.') + ' ' + (k.lv + 1) + ' · ' + k.ad) +
    '<div class="kbubble big">' + esc(k.metin) + '</div>' +
    '<div class="hmini" style="margin:12px 0"><div class="hm"><span class="tic">' + ui('chart') + '</span><b>' + k.form + '</b><span>' + L('form') + '</span></div><div class="hm"><span class="tic">' + ui('bolt') + '</span><b>' + Math.round(k.enerji) + '</b><span>' + L('enerji') + '</span></div><div class="hm"><span class="tic">' + ui('spark') + '</span><b>' + num(k.xp, 0) + '</b><span>XP</span></div></div>' +
    '<div class="sm mu" style="margin-bottom:6px">' + (k.nxt > k.cur ? L('Sonraki seviyeye {n} XP', { n: num(k.nxt - k.xp, 0) }) : L('En yüksek seviyedesin!')) + '</div><div class="kbar big"><i style="width:' + Math.round(k.pc * 100) + '%"></i></div>' +
    '<div class="card flat" style="margin-top:14px"><h3>' + L('Seviyeler ve ekipman') + '</h3>' + SEVIYE.map((s, i) => { const e = esy.find(x => x[0] === i); return '<div class="lvrow' + (i <= k.lv ? ' ok' : '') + '"><span class="n">' + (i + 1) + '</span><b>' + L(s[1]) + '</b><span class="mu sm">' + num(s[0], 0) + ' XP' + (e ? ' · ' + e[1] : '') + '</span></div>'; }).join('') + '</div>' +
    '<p class="sm mu" style="line-height:1.5">' + L('XP; antrenman dakikası, tamamlanan günün kartları ve kazanılan rozetlerden gelir. Karakterin ruh hali son günlerine göre değişir; çalıştığın kas grupları üzerinde parlar.') + '</p>');
};
let _lvLast = null;
function lvKontrol() {
  const k = karDurum();
  if (S.lvSeen == null) { S.lvSeen = k.lv; save(); return; }
  if (k.lv > S.lvSeen) { S.lvSeen = k.lv; save(); setTimeout(() => { kutla('<div class="karbig enerjik">' + karSvg(Object.assign({}, k, { mod: 'enerjik' })) + '</div><b style="font-size:24px">' + L('Sv.') + ' ' + (k.lv + 1) + ' · ' + k.ad + '</b>', L('Seviye atladın!'), true); say(L('Seviye atladın! Artık {s} seviyesindesin.', { s: k.ad })); }, 900); }
}

/* ================= 4. HAYALET KOŞUCU ================= */
const GHOST = { w: null, cum: null, sonKm: 0 };
function ghostKur(tur) {
  GHOST.w = null; GHOST.cum = null; GHOST.sonKm = 0;
  const w = sorted().find(x => x.type === tur && x.route && x.route.length > 5);
  if (!w) return;
  const r = w.route, t0 = r[0][2], cum = [[0, 0]]; let d = 0;
  for (let i = 1; i < r.length; i++) { if (r[i][4] === r[i - 1][4]) d += hav(r[i - 1], r[i]); cum.push([r[i][2] - t0, d]); }
  const tot = cum[cum.length - 1][0], olc = tot > 0 ? (w.duration * 60000) / tot : 1;
  GHOST.w = w; GHOST.cum = cum.map(([t, dd]) => [t * olc, dd * ((w.distance * 1000) / Math.max(1, d))]);
}
function ghostMesafe(ms) {
  const c = GHOST.cum; if (!c) return null;
  if (ms >= c[c.length - 1][0]) return c[c.length - 1][1];
  let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m][0] <= ms) lo = m; else hi = m; }
  const a = c[lo], b = c[hi], f = (ms - a[0]) / Math.max(1, b[0] - a[0]); return a[1] + (b[1] - a[1]) * f;
}
window.ghostHtml = d => {
  if (!GHOST.cum || !d) return '';
  const ben = d.mesafe || 0, o = ghostMesafe(d.sure || 0), fark = Math.round(ben - o), mx = Math.max(ben, o, GHOST.cum[GHOST.cum.length - 1][1], 100);
  const km = Math.floor(ben / 1000);
  if (km > GHOST.sonKm) { GHOST.sonKm = km; say(fark >= 0 ? L('Geçmişteki senden {m} metre öndesin', { m: Math.abs(fark) }) : L('Geçmişteki sen {m} metre önde', { m: Math.abs(fark) })); }
  return '<div class="ghost"><div class="glbl">' + ui('reset') + L('Geçmişteki sen') + ' · ' + fmtDay(GHOST.w.date).split(',')[0] + '<b class="' + (fark >= 0 ? 'on' : 'ark') + '">' + (fark >= 0 ? L('{m} m öndesin', { m: Math.abs(fark) }) : L('{m} m geridesin', { m: Math.abs(fark) })) + '</b></div>' +
    '<div class="gbar"><i class="gyou" style="left:' + (ben / mx * 100) + '%"></i><i class="gold" style="left:' + (o / mx * 100) + '%"></i></div></div>';
};
window.ghostStart = tur => ghostKur(tur);

/* ================= 5. HAFTALIK FİLM ================= */
function filmVeri(ws) {
  const we = addD(ws, 6), W = inRange(ws, we), Wp = inRange(addD(ws, -7), addD(ws, -1));
  const min = sum(W, w => w.duration), minP = sum(Wp, w => w.duration);
  const c = {}; W.forEach(w => (c[w.type] = (c[w.type] || 0) + w.duration));
  const fav = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  const uzun = W.slice().sort((a, b) => b.duration - a.duration)[0];
  let enAdim = null; for (let i = 0; i < 7; i++) { const d = addD(ws, i), a = hd(d).adim || 0; if (!enAdim || a > enAdim.a) enAdim = { d, a }; }
  const yolHaftaKm = (() => { let t = 0; const m = byDate(); for (let i = 0; i < 7; i++) { const d = addD(ws, i); t += Math.max(sum(m[d] || [], x => x.distance), (hd(d).adim || 0) * 0.00078); } return t; })();
  return { ws, we, W, min, minP, kcal: sum(W, w => w.kcal), gun: new Set(W.map(w => w.date)).size, fav, uzun, enAdim, yolKm: yolHaftaKm };
}
K.filmOpen = v => {
  const ws = v || addD(weekStart(today()), dow(today()) >= 5 ? 0 : -7), f = filmVeri(ws), k = karDurum();
  const fark = f.minP ? Math.round((f.min - f.minP) / f.minP * 100) : null;
  const tarih = fmtDay(f.ws).split(',')[0] + ' – ' + fmtDay(f.we).split(',')[0];
  const sl = [
    '<div class="fs s1"><div class="fsart">' + karSvg(Object.assign({}, k, { mod: 'enerjik' })) + '</div><span class="fk">' + tarih + '</span><h1>' + L('Haftan hazır!') + '</h1><p>' + L('Birlikte bir bakalım mı?') + '</p></div>',
    '<div class="fs s2"><span class="fk">' + L('Bu hafta') + '</span><div class="sayac" data-n="' + f.min + '">0</div><p>' + L('dakika hareket ettin') + '</p>' + (fark != null ? '<div class="fpill">' + (fark >= 0 ? '▲ ' : '▼ ') + Math.abs(fark) + '% ' + L('geçen haftaya göre') + '</div>' : '') + '<p class="mini">' + L('{g} aktif gün · {k} kcal', { g: f.gun, k: num(f.kcal, 0) }) + '</p></div>',
    f.fav ? '<div class="fs s3"><span class="fk">' + L('Haftanın sporu') + '</span><div class="fsart big">' + ill(f.fav[0], 'w') + '</div><h1>' + TYPES[f.fav[0]].ad + '</h1><p>' + L('{m} dakika', { m: f.fav[1] }) + '</p></div>' : '<div class="fs s3"><span class="fk">' + L('Haftanın sporu') + '</span><h1>' + L('Dinlenme haftası') + '</h1><p>' + L('Bazen en iyi antrenman dinlenmektir.') + '</p></div>',
    '<div class="fs s4"><span class="fk">' + L('Haftanın anı') + '</span>' + (f.uzun ? '<div class="fsart">' + ill(f.uzun.type, 'w') + '</div><h1>' + fmtMin(f.uzun.duration) + '</h1><p>' + L('en uzun antrenmanın: {t}, {g}', { t: TYPES[f.uzun.type].ad, g: fmtDay(f.uzun.date).split(',')[1] || '' }) + '</p>' : '') + (f.enAdim && f.enAdim.a ? '<p class="mini">' + L('En çok adım: {a} · {g}', { a: num(f.enAdim.a, 0), g: fmtDay(f.enAdim.d).split(',')[1] || '' }) + '</p>' : '') + '</div>',
    '<div class="fs s5"><span class="fk">' + L('Spor DNA\'n büyüdü') + '</span><div class="fsdna">' + dnaSvg(S.workouts.filter(w => w.date <= f.we), { dark: true, rx: 24 }) + '</div><p>' + L('Bu hafta {n} yeni iz', { n: f.W.length }) + '</p></div>',
    '<div class="fs s6"><span class="fk">' + L('Türkiye yolculuğu') + '</span><div class="fssahne">' + sahne(yolDurum().sonraki ? yolDurum().sonraki.tip : 'balon', 1) + '</div><h1>+' + num(f.yolKm, 1) + ' km</h1><p>' + (yolDurum().sonraki ? L('Sıradaki durak {y}: {k} km', { y: yolDurum().sonraki.ad, k: num(yolDurum().sonraki.km - yolDurum().km, 0) }) : L('Tüm yolculuklar tamam!')) + '</p></div>',
    '<div class="fs s7"><span class="fk">Sportist</span><h1>' + L('Harika bir haftaydı') + '</h1><p>' + L('Haftanı paylaş, arkadaşlarını da kat.') + '</p><button class="btn white" data-a="filmShare">' + ui('share') + L('Paylaş') + '</button></div>',
  ];
  story(sl);
  S.filmSeen = ws; save();
};
K.filmShare = () => { storyClose(); shareSheet('hafta'); };
let ST = null;
function story(slides) {
  const el = $('#story'); ST = { i: 0, n: slides.length, t: null };
  el.innerHTML = '<div class="stbars">' + slides.map(() => '<i><em></em></i>').join('') + '</div><button class="stx" data-a="storyClose">' + ui('x') + '</button><div class="stbody">' + slides.map((s, i) => '<div class="stslide" data-i="' + i + '">' + s + '</div>').join('') + '</div><div class="stnav"><button data-a="storyPrev"></button><button data-a="storyNext"></button></div>';
  el.classList.add('on'); storyGo(0);
}
function storyGo(i) {
  if (!ST) return;
  if (i < 0) i = 0;
  if (i >= ST.n) { storyClose(); return; }
  ST.i = i; clearTimeout(ST.t);
  document.querySelectorAll('#story .stslide').forEach((s, k) => s.classList.toggle('on', k === i));
  document.querySelectorAll('#story .stbars i').forEach((b, k) => { b.className = k < i ? 'done' : k === i ? 'run' : ''; });
  const sc = document.querySelector('#story .stslide.on .sayac');
  if (sc) { const n = +sc.dataset.n, t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); sc.textContent = num(Math.round(n * e), 0); if (p < 1 && sc.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  haptic(8);
  if (i < ST.n - 1) ST.t = setTimeout(() => storyGo(ST.i + 1), 5200);
}
function storyClose() { if (ST) clearTimeout(ST.t); ST = null; $('#story').classList.remove('on'); }
K.storyNext = () => storyGo(ST.i + 1);
K.storyPrev = () => storyGo(ST.i - 1);
K.storyClose = storyClose;
function filmBanner() {
  const t = today(), d = dow(t);
  const ws = d >= 5 ? weekStart(t) : (d <= 1 ? addD(weekStart(t), -7) : null);
  if (!ws || S.filmSeen === ws || !inRange(ws, addD(ws, 6)).length) return '';
  return '<button class="filmban" data-a="filmOpen" data-v="' + ws + '"><span class="fbart">' + ui('play') + '</span><div><b>' + L('Haftan hazır') + '</b><span>' + L('Haftalık filmini izle') + '</span></div>' + ui('right') + '</button>';
}

/* ================= 7. GÜNÜN KARTI ================= */
const KARTLAR = [
  ['asansor', 'Bugün asansör yok, hep merdiven!', 'hareket', 1, 'dag'],
  ['squat20', 'Telefona bakarken 20 squat yap', 'mini', 1, 'fitness'],
  ['su8', 'Bugün 8 bardak su iç', 'saglik', 1, null, 'drop'],
  ['yuruyus10', 'Yemekten sonra 10 dakika yürü', 'hareket', 1, 'yuruyus'],
  ['plank1', '1 dakika plank, tek seferde', 'mini', 2, 'pilates'],
  ['sinav15', 'Reklam arasında 15 şınav', 'mini', 1, 'sinav'],
  ['esneme5', 'Uyumadan önce 5 dakika esne', 'saglik', 1, 'esneme'],
  ['uyku', 'Bu gece 23:00\'ten önce yat', 'saglik', 1, null, 'moon'],
  ['durak', 'Bir durak önce in, kalanını yürü', 'hareket', 2, 'yuruyus'],
  ['ip100', '100 kez ip atla (ip yoksa hayali ip!)', 'mini', 2, 'ip'],
  ['dans', 'En sevdiğin şarkıda 3 dakika dans et', 'eglence', 1, 'dans'],
  ['gunes', 'Güneş ışığında 15 dakika dışarıda kal', 'saglik', 1, null, 'sun'],
  ['adim10k', 'Bugün 10.000 adıma ulaş', 'hareket', 3, 'kosu'],
  ['lunge20', '20 lunge, bacak başına 10', 'mini', 1, 'fitness'],
  ['nefes', '2 dakika derin nefes: 4 saniye al, 6 saniye ver', 'saglik', 1, 'yoga'],
  ['ekran', 'Akşam 1 saat ekransız geçir', 'saglik', 2, null, 'moon'],
  ['bisiklet', 'Kısa bir yolu bisikletle ya da yürüyerek git', 'hareket', 2, 'bisiklet'],
  ['denge', 'Diş fırçalarken tek ayak üstünde dur', 'eglence', 1, 'yoga'],
  ['merdiven5', '5 kat merdiveni koşarak çık', 'mini', 2, 'kosu'],
  ['mekik30', '30 mekik, istediğin kadar molayla', 'mini', 1, 'mekik'],
  ['sebze', 'Bugün her öğünde bir sebze ye', 'saglik', 1, null, 'leaf'],
  ['arkadas', 'Bir arkadaşını yürüyüşe çağır', 'eglence', 2, 'yuruyus'],
  ['hiit7', '7 dakikalık HIIT: 30 sn çalış, 10 sn dinlen', 'mini', 3, 'hiit'],
  ['postur', 'Her saat başı dik otur ve omuzlarını geri çek', 'saglik', 1, null, 'user'],
  ['dag', 'Hafta sonu için doğada bir rota planla', 'eglence', 3, 'dag'],
];
const NADIR = { 1: ['Sıradan', '#8DB07E'], 2: ['Nadir', '#8CC0D6'], 3: ['Efsane', '#E8B04B'] };
function gununKarti(d) {
  const r = rnd(hsh('kart' + d)), havuz = [];
  KARTLAR.forEach((k, i) => { const w = k[3] === 1 ? 6 : k[3] === 2 ? 3 : 1; for (let j = 0; j < w; j++) havuz.push(i); });
  return KARTLAR[havuz[Math.floor(r() * havuz.length)]];
}
function kartYuz(k, buyuk) {
  const n = NADIR[k[3]];
  return '<div class="kyuz r' + k[3] + (buyuk ? ' big' : '') + '"><span class="knadir" style="background:' + n[1] + '">' + L(n[0]) + '</span><div class="kart-art">' + (k[4] ? ill(k[4]) : '<span class="kic">' + ui(k[5]) + '</span>') + '</div><b>' + L(k[1]) + '</b></div>';
}
function kartCard() {
  S.cards = S.cards || {};
  const t = today(), c = S.cards[t];
  if (!c) return '<div class="card kartc"><h3>' + L('Günün kartı') + ' <button class="chip" data-a="kartKol">' + L('Koleksiyon') + '</button></h3><button class="karta" data-a="kartCek"><div class="karka">' + ui('spark') + '<span>' + L('Kart çek') + '</span></div></button></div>';
  const k = KARTLAR.find(x => x[0] === c.id) || KARTLAR[0];
  return '<div class="card kartc"><h3>' + L('Günün kartı') + ' <button class="chip" data-a="kartKol">' + L('Koleksiyon') + '</button></h3><div class="kartrow">' + kartYuz(k) +
    '<div class="kartbtn">' + (c.done ? '<span class="gtag ok">' + ui('check') + L('Tamamlandı · +15 XP') + '</span>' : '<button class="btn primary" data-a="kartYap">' + ui('check') + L('Yaptım') + '</button><span class="sm mu">' + L('+15 XP') + '</span>') + '</div></div></div>';
}
K.kartCek = () => {
  S.cards = S.cards || {};
  const t = today(); if (S.cards[t]) return;
  const k = gununKarti(t); S.cards[t] = { id: k[0], done: false }; save();
  haptic(25);
  kutla('<div class="kflip">' + kartYuz(k, true) + '</div>', L('Günün kartı'), k[3] >= 2);
  render();
};
K.kartYap = () => {
  const c = S.cards && S.cards[today()]; if (!c || c.done) return;
  c.done = true; save(); haptic(30); confetti(); toast(ui('spark') + L('Kart tamamlandı · +15 XP')); render(); lvKontrol();
};
K.kartKol = () => {
  const say2 = {}; Object.values(S.cards || {}).forEach(c => { if (c.done) say2[c.id] = (say2[c.id] || 0) + 1; });
  const top = Object.keys(say2).length;
  openSheet(shTitle(L('Kart koleksiyonu')) + '<p class="sm mu" style="margin:-6px 0 12px">' + L('{a}/{b} farklı kart toplandı', { a: top, b: KARTLAR.length }) + '</p><div class="kolgrid">' +
    KARTLAR.map(k => '<div class="kol' + (say2[k[0]] ? '' : ' kilit') + '">' + kartYuz(k) + (say2[k[0]] ? '<em>×' + say2[k[0]] + '</em>' : '') + '</div>').join('') + '</div>');
};

/* ================= Kutlama ekranı ================= */
const KUYRUK = [];
function kutla(html, baslik, konfeti) {
  const el = $('#kutla');
  if (el.classList.contains('on')) { KUYRUK.push([html, baslik, konfeti]); return; }
  el.innerHTML = '<div class="kutbg" data-a="kutlaKapat"></div><div class="kutbox"><div class="kutbas">' + esc(baslik || '') + '</div>' + html + '<button class="btn white" data-a="kutlaKapat">' + L('Harika!') + '</button></div>';
  el.classList.add('on'); haptic(40);
  if (konfeti) confetti();
}
K.kutlaKapat = () => { $('#kutla').classList.remove('on'); const n = KUYRUK.shift(); if (n) setTimeout(() => kutla(n[0], n[1], n[2]), 350); };

/* ================= Cila: dokunuş titreşimi ================= */
document.addEventListener('click', e => { const b = e.target.closest('.btn.primary,.btn.white,.tab,.qb,.ty,.round,.chip,.goal,.story,.sw'); if (b) haptic(8); }, true);

/* ================= Kancalar ================= */
window.kimlikSonrasi = () => { try { yolKontrol(); lvKontrol(); } catch (e) {} };
