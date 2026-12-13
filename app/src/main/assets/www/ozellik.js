'use strict';
/* ============ Sportist: programlar, aralıklı zamanlayıcı, GPS koşu, güç gelişimi, paylaşım kartı, widget ============ */
window.EXTRA_ACT = {};
const X = window.EXTRA_ACT;

/* ---------- Sesli koç ---------- */
function say(t) {
  if (!t || (S.profile && S.profile.voice === false)) return;
  try {
    if (window.Android && Android.speak) Android.speak(t);
    else if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(t); u.lang = LANG === 'en' ? 'en-US' : 'tr-TR'; speechSynthesis.speak(u); }
  } catch (e) {}
}

/* ---------- Hazır programlar ---------- */
function _sinav100() {
  const out = [];
  for (let w = 1; w <= 6; w++) for (let d = 1; d <= 3; d++) {
    if (w === 6 && d === 3) { out.push({ baslik: L('Hafta {w} · Gün {d}', { w, d }), tur: 'sinav', dk: 10, rpe: 9, setler: ['max'], dinlenme: 0, not: L('Test günü: tek seferde olabildiğince çok şınav. Hedef 100!') }); continue; }
    const a = Math.round(5 + (w - 1) * 5 + (d - 1) * 1.7);
    out.push({ baslik: L('Hafta {w} · Gün {d}', { w, d }), tur: 'sinav', dk: 12 + w, rpe: 6 + Math.min(3, Math.floor(w / 2)), setler: [a, a + 2, a - 1, a - 1, 'max'], dinlenme: 60 + w * 5 });
  }
  return out;
}
function _kosu5k() {
  const W = [
    [[[1, 1.5], 6]], [[[1.5, 2], 6]], [[[1.5, 1.5], 1], [[3, 3], 1], [[1.5, 1.5], 1], [[3, 3], 1]],
    [[[3, 1.5], 1], [[5, 2.5], 1], [[3, 1.5], 1], [[5, 0], 1]],
  ];
  const sabit = { 5: [[[5, 3], 3]], 6: [[[10, 3], 2]], 7: [[[25, 0], 1]], 8: [[[28, 0], 1]] };
  const out = [];
  for (let w = 1; w <= 8; w++) for (let d = 1; d <= 3; d++) {
    let plan = W[w - 1] || sabit[w];
    if (w === 5 && d === 2) plan = [[[8, 5], 1], [[8, 0], 1]];
    if (w === 5 && d === 3) plan = [[[20, 0], 1]];
    if (w === 6 && d === 1) plan = [[[5, 3], 1], [[8, 3], 1], [[5, 0], 1]];
    if (w === 6 && d === 3) plan = [[[25, 0], 1]];
    if (w === 8 && d === 3) plan = [[[30, 0], 1]];
    const ar = [{ ad: L('Isınma yürüyüşü'), sn: 300 }];
    plan.forEach(([[k, y], n]) => { for (let i = 0; i < n; i++) { ar.push({ ad: L('Koş'), sn: k * 60, kos: 1 }); if (y) ar.push({ ad: L('Yürü'), sn: y * 60 }); } });
    ar.push({ ad: L('Soğuma yürüyüşü'), sn: 300 });
    const top = ar.reduce((s, x) => s + x.sn, 0), kos = ar.filter(x => x.kos).reduce((s, x) => s + x.sn, 0);
    out.push({ baslik: L('Hafta {w} · Gün {d}', { w, d }), tur: 'kosu', dk: Math.round(top / 60), rpe: 5 + Math.min(2, Math.floor(w / 3)), aralik: ar, not: L('{k} dk koşu, toplam {t} dk', { k: Math.round(kos / 60), t: Math.round(top / 60) }) });
  }
  return out;
}
function _karin30() {
  const out = [];
  for (let i = 1; i <= 30; i++) {
    if (i % 4 === 0) { out.push({ baslik: L('Gün {d}', { d: i }), tur: 'esneme', dk: 10, rpe: 2, dinlen: 1, not: L('Dinlenme günü: 10 dk esneme') }); continue; }
    const r = 20 + i * 4, p = 20 + i * 3;
    out.push({ baslik: L('Gün {d}', { d: i }), tur: 'mekik', dk: 8 + Math.round(i / 4), rpe: 5 + Math.min(3, Math.floor(i / 10)), setler: [Math.round(r / 3), Math.round(r / 3), r - 2 * Math.round(r / 3)], dinlenme: 45, ek: L('Plank {p} sn × 2', { p }) });
  }
  return out;
}
function _guc() {
  const out = [];
  for (let w = 1; w <= 8; w++) for (let d = 1; d <= 3; d++) {
    const A2 = ((w - 1) * 3 + d) % 2 === 1;
    const liste = A2 ? ['Squat — 3×8', 'Bench Press — 3×8', 'Barbell Row — 3×8', L('Plank — 3×40 sn')] : ['Deadlift — 3×5', 'Shoulder Press — 3×8', L('Barfiks') + ' — 3×' + L('maks'), 'Lunge — 3×10'];
    out.push({ baslik: L('Hafta {w} · Gün {d}', { w, d }) + ' · ' + (A2 ? 'A' : 'B'), tur: 'fitness', dk: 45, rpe: 7, liste, not: L('Her hafta ağırlığı 2,5 kg artırmayı dene') });
  }
  return out;
}
const PROGS = {
  sinav100: { ad: () => L('100 Şınav'), alt: () => L('6 hafta · haftada 3 gün'), tur: 'sinav', ac: () => L('Her seans 5 set şınav, son set yapabildiğin kadar. Program sonunda tek seferde 100 şınav.'), yap: _sinav100 },
  kosu5k: { ad: () => L('Sıfırdan 5 km'), alt: () => L('8 hafta · haftada 3 gün'), tur: 'kosu', ac: () => L('Yürüyüş ve koşu aralıklarıyla başlayıp 8 haftada 30 dakika kesintisiz koşmaya ulaş. Sesli koç aralıkları söyler.'), yap: _kosu5k },
  karin30: { ad: () => L('30 Günde Karın'), alt: () => L('30 gün · her gün'), tur: 'mekik', ac: () => L('Her gün artan mekik ve plank. Her 4 günde bir dinlenme.'), yap: _karin30 },
  guc: { ad: () => L('Başlangıç Güç Programı'), alt: () => L('8 hafta · haftada 3 gün'), tur: 'fitness', ac: () => L('A ve B antrenmanlarını sırayla yap. Temel hareketlerle tüm vücut kuvveti.'), yap: _guc },
};
function progAktif() { const p = S.program; return p && PROGS[p.id] ? p : null; }
function progSeanslar(id) { return PROGS[id].yap(); }
function progSiradaki() {
  const p = progAktif(); if (!p) return null;
  const ss = progSeanslar(p.id), done = p.done || {};
  const i = ss.findIndex((_, k) => !done[k]);
  return i < 0 ? { bitti: true, toplam: ss.length } : { i, s: ss[i], toplam: ss.length, yapilan: Object.keys(done).length };
}
function seansListe(s) {
  if (s.setler) return [L('{n} set', { n: s.setler.length }) + ': ' + s.setler.map(x => x === 'max' ? L('maks') : x).join(' · ') + (s.dinlenme ? ' — ' + L('{s} sn dinlenme', { s: s.dinlenme }) : '')].concat(s.ek ? [s.ek] : []);
  if (s.aralik) { const grp = []; s.aralik.forEach(a => { const t = a.ad + ' ' + (a.sn >= 60 ? (a.sn / 60) + ' ' + L('dk') : a.sn + ' ' + L('sn')); if (grp.length && grp[grp.length - 1].t === t) grp[grp.length - 1].n++; else grp.push({ t, n: 1 }); }); return grp.map(g => (g.n > 1 ? g.n + '× ' : '') + g.t); }
  return s.liste || [];
}
function programCard() {
  const nx = progSiradaki();
  if (!nx) {
    return '<div class="card"><h3>' + L('Hazır programlar') + ' <button class="chip" data-a="progList">' + L('Tümü') + '</button></h3><div class="progrow">' +
      Object.entries(PROGS).map(([k, p]) => '<button class="progtile" data-a="progShow" data-v="' + k + '">' + ill(p.tur) + '<b>' + p.ad() + '</b><span>' + p.alt() + '</span></button>').join('') + '</div></div>';
  }
  const P = PROGS[S.program.id];
  if (nx.bitti) return '<div class="card prog"><h3>' + P.ad() + ' <span class="gtag ok">' + ui('check') + L('tamamlandı') + '</span></h3><p class="sm mu">' + L('Programı bitirdin, tebrikler!') + '</p><div class="btnrow"><button class="btn ghost" data-a="progList">' + L('Yeni program') + '</button><button class="btn ghost" data-a="progStop">' + L('Kapat') + '</button></div></div>';
  const s = nx.s, pc = Math.round(nx.yapilan / nx.toplam * 100);
  const bugunYapti = Object.values(S.program.done || {}).includes(today());
  return '<div class="card prog"><div class="progtop">' + ill(s.tur) + '<div style="flex:1;min-width:0"><div class="sm mu">' + P.ad() + ' · ' + (nx.i + 1) + '/' + nx.toplam + '</div><b class="pt">' + esc(s.baslik) + '</b>' +
    '<div class="bar"><i style="width:' + pc + '%"></i></div></div></div>' +
    '<ul class="plist">' + seansListe(s).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + (s.not ? '<div class="sm mu" style="margin:-4px 0 10px">' + esc(s.not) + '</div>' : '') +
    (bugunYapti && !s.dinlen ? '<div class="sm mu" style="margin-bottom:10px">' + ui('moon') + ' ' + L('Bugün bir seans yaptın; bir sonrakini yarın yapman daha iyi.') + '</div>' : '') +
    '<div class="btnrow"><button class="btn primary flex1" data-a="progStart">' + ui('play') + L('Başlat') + '</button><button class="btn ghost flex1" data-a="progLog">' + ui('check') + L('Tamamladım') + '</button><button class="btn ghost" data-a="progShow" data-v="' + S.program.id + '">' + ui('note') + '</button></div></div>';
}
function progDetail(id) {
  const P = PROGS[id], ss = progSeanslar(id), act = progAktif() && S.program.id === id, done = act ? (S.program.done || {}) : {};
  openSheet('<div class="dethero">' + ill(P.tur) + '</div>' + shTitle(P.ad()) + '<p class="mu" style="margin:-6px 0 12px;line-height:1.5">' + P.ac() + '</p>' +
    '<div class="sm mu" style="margin-bottom:8px">' + P.alt() + ' · ' + ss.length + ' ' + L('seans') + '</div>' +
    '<div class="seanslist">' + ss.map((s, i) => '<div class="sl' + (done[i] ? ' ok' : '') + '"><span class="n">' + (done[i] ? ui('check') : i + 1) + '</span><div><b>' + esc(s.baslik) + '</b><span>' + esc(seansListe(s).join(' · ')) + '</span></div></div>').join('') + '</div>' +
    '<div class="btnrow" style="margin-top:14px">' + (act ? '<button class="btn danger" data-a="progStop">' + L('Programı bırak') + '</button>' : '<button class="btn primary wide" data-a="progBegin" data-v="' + id + '">' + ui('play') + L('Programa başla') + '</button>') + '</div>');
}
X.progList = () => openSheet(shTitle(L('Hazır programlar')) + '<div class="proglist">' + Object.entries(PROGS).map(([k, p]) => '<button class="pl" data-a="progShow" data-v="' + k + '">' + ill(p.tur) + '<div><b>' + p.ad() + '</b><span>' + p.alt() + '</span><p>' + p.ac() + '</p></div></button>').join('') + '</div>');
X.progShow = v => progDetail(v);
X.progBegin = async v => {
  if (progAktif() && S.program.id !== v) { const ok = await ask(L('Program değiştir'), L('Mevcut programdaki ilerlemen silinecek.'), L('Değiştir'), true); if (!ok) return; }
  S.program = { id: v, bas: today(), done: {} }; save(); closeSheet(); render(); toast(ui('spark') + L('Program başladı: {p}', { p: PROGS[v].ad() }));
};
X.progStop = async () => { const ok = await ask(L('Programı bırak'), L('Programdaki ilerlemen silinecek.'), L('Bırak'), true); if (!ok) return; S.program = null; save(); render(); };
X.progStart = () => {
  const nx = progSiradaki(); if (!nx || nx.bitti) return;
  const s = nx.s;
  if (TM && TM.type !== s.tur) TM = null;
  if (TM) TM = null;
  openTimer(s.tur, { type: s.tur, duration: s.dk, rpe: s.rpe, list: s.liste || [], aralik: s.aralik || null, setler: s.setler || null, dinlenme: s.dinlenme || 60, progIdx: nx.i, title: s.baslik });
};
X.progLog = () => {
  const nx = progSiradaki(); if (!nx || nx.bitti) return;
  const s = nx.s, reps = s.setler ? s.setler.filter(x => x !== 'max').reduce((a, b) => a + b, 0) : '';
  openAdd({ type: s.tur, duration: s.dk, rpe: s.rpe, list: s.liste || [], reps, progIdx: nx.i });
};
function progMark(i, d) { if (!progAktif() || i == null) return; S.program.done = S.program.done || {}; S.program.done[i] = d || today(); save(); }

/* ---------- Zamanlayıcı ekleri: aralık + set modu ---------- */
function tmPhase() {
  const ar = TM && TM.plan && TM.plan.aralik; if (!ar) return null;
  const e = tmElapsed() / 1000; let c = 0;
  for (let i = 0; i < ar.length; i++) { if (e < c + ar[i].sn) return { i, p: ar[i], kalan: c + ar[i].sn - e, sonraki: ar[i + 1] }; c += ar[i].sn; }
  return { i: ar.length, bitti: true };
}
function tmExtraHtml() {
  if (!TM || !TM.plan) return '';
  if (TM.plan.aralik) return '<div class="phase" id="phase"></div>';
  if (TM.plan.setler) return '<div class="setbox" id="setbox">' + setBoxHtml() + '</div>';
  return '';
}
function setBoxHtml() {
  const st = TM.plan.setler, i = TM.setIdx || 0;
  if (i >= st.length) return '<b>' + L('Tüm setler bitti!') + '</b><span>' + L('Bitirmek için ✓ düğmesine bas') + '</span>';
  const r = st[i] === 'max' ? L('olabildiğince çok') : st[i] + ' ' + L('tekrar');
  return '<span class="sn">' + L('Set {a}/{b}', { a: i + 1, b: st.length }) + '</span><b>' + r + '</b><button class="btn white" data-a="setDone">' + ui('check') + L('Seti bitirdim') + '</button>';
}
X.setDone = () => {
  TM.setIdx = (TM.setIdx || 0) + 1; tmSave();
  const st = TM.plan.setler;
  if (TM.setIdx >= st.length) { say(L('Tüm setler bitti. Harika iş!')); vib(400); }
  else { const sn = TM.plan.dinlenme || 60; rest = Date.now() + sn * 1000; tick(); say(L('Dinlen, {s} saniye', { s: sn })); }
  const b = $('#setbox'); if (b) b.innerHTML = setBoxHtml();
};
window.restDone = () => {
  if (TM && TM.plan && TM.plan.setler) { const st = TM.plan.setler, i = TM.setIdx || 0; if (i < st.length) say(L('Set {a}', { a: i + 1 }) + ', ' + (st[i] === 'max' ? L('olabildiğince çok') : st[i] + ' ' + L('tekrar'))); }
  else say(L('Dinlenme bitti, devam!'));
};
window.tmExtraTick = () => {
  const ph = tmPhase(), el = $('#phase');
  if (!ph) return;
  if (el) {
    if (ph.bitti) el.innerHTML = '<b>' + L('Aralıklar bitti') + '</b><span>' + L('Bitirmek için ✓ düğmesine bas') + '</span>';
    else { const k = Math.ceil(ph.kalan); el.innerHTML = '<span class="sn">' + (ph.i + 1) + '/' + TM.plan.aralik.length + '</span><b class="' + (ph.p.kos ? 'kos' : '') + '">' + esc(ph.p.ad) + '</b><span class="pk">' + pad(Math.floor(k / 60)) + ':' + pad(k % 60) + '</span>' + (ph.sonraki ? '<span>' + L('Sonra') + ': ' + esc(ph.sonraki.ad) + '</span>' : ''); }
  }
  if (TM.run && TM.phaseIdx !== ph.i) {
    const ilk = TM.phaseIdx == null; TM.phaseIdx = ph.i; tmSave();
    if (ph.bitti) { say(L('Antrenman bitti. Tebrikler!')); vib(600); }
    else { const m = Math.round(ph.p.sn / 60); say(ph.p.ad + ', ' + (ph.p.sn >= 60 ? m + ' ' + L('dakika') : ph.p.sn + ' ' + L('saniye'))); if (!ilk) vib(500); }
  }
};

/* ---------- GPS koşu ---------- */
const RUN = { on: false, pts: [], km: [], int: null, data: null };
const gpsOk = () => !!(window.Android && Android.kosuBaslat);
X.gpsStart = () => {
  if (!gpsOk()) return;
  const tur = TM ? TM.type : 'kosu';
  if (TM) { TM = null; tmSave(); $('#timer').classList.remove('on'); }
  RUN.pts = []; RUN.km = []; RUN.tur = TYPES[tur] && TYPES[tur].km ? tur : 'kosu';
  openRun(); $('#kosu').innerHTML = '<div class="kload">' + ui('pin') + L('GPS sinyali bekleniyor…') + '</div>';
  if (window.ghostStart) ghostStart(RUN.tur);
  Android.kosuBaslat(RUN.tur);
};
window.kosuCevap = c => {
  if (c === 'ok') { runPoll(); return; }
  closeRun();
  toast(c === 'gps' ? L('Konum (GPS) kapalı, açıp tekrar dene') : L('Konum izni verilmedi'), 3500);
};
function openRun() { $('#kosu').classList.add('on'); RUN.on = true; if (window.Android && Android.keepScreenOn) Android.keepScreenOn(true); }
function closeRun() { $('#kosu').classList.remove('on'); RUN.on = false; clearInterval(RUN.int); if (window.Android && Android.keepScreenOn) Android.keepScreenOn(false); }
function runPoll() {
  clearInterval(RUN.int);
  const f = () => {
    let d; try { d = JSON.parse(Android.kosuDurum(RUN.pts.length)); } catch (e) { return; }
    if (!d.aktif && !d.baslangic) return;
    RUN.pts = RUN.pts.concat(d.noktalar || []); RUN.data = d; RUN.km = d.km || [];
    if (RUN.on) drawRun();
  };
  f(); RUN.int = setInterval(f, 1000);
}
const paceTxt = (ms, km) => { if (!km || km < 0.01) return '–:–'; const s = ms / 1000 / km; return Math.floor(s / 60) + ':' + pad(Math.round(s % 60)); };
function curPace() {
  const p = RUN.pts; if (p.length < 3) return '–:–';
  const last = p[p.length - 1]; let dist = 0, j = p.length - 1;
  while (j > 0 && dist < 250 && p[j - 1][4] === last[4]) { dist += hav(p[j - 1], p[j]); j--; }
  return dist > 30 ? paceTxt(last[2] - p[j][2], dist / 1000) : '–:–';
}
function hav(a, b) { const R = 6371000, t = Math.PI / 180, dl = (b[0] - a[0]) * t, dn = (b[1] - a[1]) * t, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
function routeSvg(pts, W, H, light) {
  W = W || 340; H = H || 220;
  if (!pts || pts.length < 2) return '<svg class="route" viewBox="0 0 ' + W + ' ' + H + '"><text x="' + W / 2 + '" y="' + H / 2 + '" text-anchor="middle" fill="currentColor" opacity=".5" font-size="13">' + L('Rota bekleniyor') + '</text></svg>';
  const lat0 = pts[0][0] * Math.PI / 180, xs = pts.map(p => p[1] * Math.cos(lat0)), ys = pts.map(p => -p[0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pd2 = 18;
  const sc = Math.min((W - 2 * pd2) / Math.max(x1 - x0, 1e-6), (H - 2 * pd2) / Math.max(y1 - y0, 1e-6));
  const ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2;
  const P = i => [(ox + (xs[i] - x0) * sc).toFixed(1), (oy + (ys[i] - y0) * sc).toFixed(1)];
  let d = '', seg = null;
  pts.forEach((p, i) => { const [x, y] = P(i); d += (p[4] !== seg ? 'M' : 'L') + x + ' ' + y + ' '; seg = p[4]; });
  const s = P(0), e = P(pts.length - 1);
  return '<svg class="route" viewBox="0 0 ' + W + ' ' + H + '"><path d="' + d + '" fill="none" stroke="' + (light ? '#fff' : '#D97757') + '" stroke-opacity=".25" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' + d + '" fill="none" stroke="' + (light ? '#fff' : '#D97757') + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="6.5" fill="#6E9A62" stroke="#fff" stroke-width="2.5"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r="7" fill="#C15F3C" stroke="#fff" stroke-width="2.5"/></svg>';
}
function drawRun() {
  const d = RUN.data || {}, km = (d.mesafe || 0) / 1000, sure = d.sure || 0, s = Math.floor(sure / 1000);
  $('#kosu').innerHTML = '<button class="close" data-a="runHide">' + ui('chev') + '</button>' +
    '<div class="khead">' + ill(RUN.tur || 'kosu', 'w') + '<span>' + (d.duraklat ? L('Duraklatıldı') : TYPES[RUN.tur || 'kosu'].ad) + '</span></div>' +
    '<div class="kbig">' + num(km, 2) + '<span>km</span></div>' +
    '<div class="kgrid"><div><b>' + (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) + '</b><span>' + L('süre') + '</span></div><div><b>' + curPace() + '</b><span>' + L('anlık tempo') + '</span></div><div><b>' + paceTxt(sure, km) + '</b><span>' + L('ort. tempo') + '</span></div></div>' +
    (window.ghostHtml ? ghostHtml(d) : '') +
    '<div class="kroute">' + routeSvg(RUN.pts, 340, 200, true) + '</div>' +
    '<div class="ctl"><button class="round s" data-a="runPause">' + ui(d.duraklat ? 'play' : 'pause') + '</button><button class="round" data-a="runStop">' + ui('check') + '</button></div>' +
    '<div class="sm" style="opacity:.8">' + L('Ekran kapansa da kayıt sürer') + '</div>';
}
X.runHide = () => { closeRun(); render(); };
X.runOpen = () => { openRun(); runPoll(); };
X.runPause = () => { Android.kosuDuraklat(); setTimeout(() => runPoll(), 300); };
X.runStop = async () => {
  const ok = await ask(L('Koşuyu bitir'), L('Kayıt durdurulacak ve özet açılacak.'), L('Bitir')); if (!ok) return;
  let d; try { d = JSON.parse(Android.kosuBitir()); } catch (e) { d = RUN.data || {}; }
  clearInterval(RUN.int); closeRun();
  const pts = (d.noktalar && d.noktalar.length >= RUN.pts.length) ? d.noktalar : RUN.pts;
  runSummary(Object.assign({}, d, { noktalar: pts }));
};
function splitsOf(km, sure, mesafe) {
  const out = []; let prev = 0;
  (km || []).forEach((t, i) => { out.push({ km: i + 1, ms: t - prev }); prev = t; });
  const kalan = mesafe / 1000 - (km || []).length;
  if (kalan > 0.05) out.push({ km: +(km.length + kalan).toFixed(2), ms: (sure - prev) / kalan, kismi: 1 });
  return out;
}
function elevGain(pts) { let g = 0, last = null; (pts || []).forEach(p => { const a = p[3]; if (last != null) { const df = a - last; if (df > 1.5) { g += df; last = a; } else if (df < -1.5) last = a; } else last = a; }); return Math.round(g); }
function simplify(pts, max) { if (pts.length <= max) return pts.map(p => [+p[0].toFixed(5), +p[1].toFixed(5), p[2], p[3], p[4]]); const st = pts.length / max, o = []; for (let i = 0; i < pts.length; i += st) { const p = pts[Math.floor(i)]; o.push([+p[0].toFixed(5), +p[1].toFixed(5), p[2], p[3], p[4]]); } const l = pts[pts.length - 1]; o.push([+l[0].toFixed(5), +l[1].toFixed(5), l[2], l[3], l[4]]); return o; }
function splitsHtml(sp) {
  if (!sp || !sp.length) return '';
  const best = Math.min(...sp.map(x => x.ms));
  return '<div class="splits">' + sp.map(x => '<div class="spl"><span>' + (x.kismi ? num(x.km, 2) : x.km) + ' km</span><i><em style="width:' + Math.round(best / x.ms * 100) + '%"></em></i><b>' + paceTxt(x.ms, 1) + '</b></div>').join('') + '</div>';
}
let RUNSUM = null;
function runSummary(d) {
  const km = (d.mesafe || 0) / 1000, sure = d.sure || 0, sp = splitsOf(d.km, sure, d.mesafe || 0), el = elevGain(d.noktalar);
  RUNSUM = { tur: d.tur || RUN.tur || 'kosu', km, dk: Math.max(1, Math.round(sure / 60000)), route: simplify(d.noktalar || [], 400), splits: sp.map(x => [x.km, Math.round(x.ms)]), elev: el, bas: d.baslangic };
  openSheet(shTitle(L('Koşu özeti')) + '<div class="kroute dark">' + routeSvg(d.noktalar, 340, 210) + '</div>' +
    '<div class="det"><div><b>' + num(km, 2) + '</b><span>km</span></div><div><b>' + fmtMin(RUNSUM.dk) + '</b><span>' + L('süre') + '</span></div><div><b>' + paceTxt(sure, km) + '</b><span>' + L('ort. tempo') + '</span></div>' + (el ? '<div><b>' + el + ' m</b><span>' + L('tırmanış') + '</span></div>' : '') + '</div>' +
    (sp.length ? '<div class="card flat"><h3>' + L('Kilometre tempoları') + '</h3>' + splitsHtml(sp) + '</div>' : '') +
    '<div class="btnrow"><button class="btn danger" data-a="runDiscard">' + ui('trash') + '</button><button class="btn primary flex1" data-a="runSave">' + ui('check') + L('Antrenman olarak kaydet') + '</button></div>');
}
X.runDiscard = async () => { const ok = await ask(L('Koşuyu sil'), L('Bu koşu kaydedilmeyecek.'), L('Sil'), true); if (ok) { RUNSUM = null; closeSheet(); } };
X.runSave = () => {
  if (!RUNSUM) return;
  const r = RUNSUM, bd = r.bas ? new Date(r.bas) : new Date();
  openAdd({ type: r.tur, duration: r.dk, distance: Math.round(r.km * 100) / 100 || '', rpe: 6, date: ymd(bd), time: pad(bd.getHours()) + ':' + pad(bd.getMinutes()), route: r.route, splits: r.splits, elev: r.elev });
  RUNSUM = null;
};
function routeDetailHtml(w) {
  if (!w.route || w.route.length < 2) return '';
  const sp = (w.splits || []).map(([km, ms], i, a) => ({ km, ms, kismi: i === a.length - 1 && km % 1 !== 0 }));
  return '<div class="kroute dark">' + routeSvg(w.route, 340, 200) + '</div>' + (w.elev ? '<div class="sm mu" style="margin:-4px 0 8px">' + L('Tırmanış') + ': ' + w.elev + ' m</div>' : '') + (sp.length ? '<div class="card flat"><h3>' + L('Kilometre tempoları') + '</h3>' + splitsHtml(sp) + '</div>' : '');
}
function runResume() {
  if (!gpsOk()) return;
  try { const d = JSON.parse(Android.kosuDurum(0)); if (d.aktif) { RUN.tur = d.tur || 'kosu'; RUN.pts = []; RUN.data = d; openRun(); runPoll(); } } catch (e) {}
}

/* ---------- Güç gelişimi ---------- */
const e1rm = (kg, r) => kg * (1 + Math.min(r, 12) / 30);
function exHist(name, skipId) {
  const n = (name || '').trim().toLocaleLowerCase('tr'); if (!n) return [];
  const out = [];
  S.workouts.forEach(w => { if (w.id === skipId) return; (w.exercises || []).forEach(e => { if (e.ad.trim().toLocaleLowerCase('tr') === n) { const sets = (e.sets || []).filter(s => s.r > 0); if (!sets.length) return; const kg = Math.max(...sets.map(s => +s.kg || 0)); out.push({ date: w.date, sets, kg, best: Math.max(...sets.map(s => e1rm(+s.kg || 0, s.r))), g: e.g }); } }); });
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}
function exHint(e) {
  const h = exHist(e.ad, F && F.id); if (!h.length) return '';
  const l = h[h.length - 1];
  const sets = l.sets.length + '×' + Math.round(l.sets.reduce((a, s) => a + s.r, 0) / l.sets.length) + (l.kg ? ' · ' + num(l.kg) + ' kg' : '');
  let oner = '';
  if (l.kg > 0) {
    const hepsi = l.sets.every(s => s.r >= 8), art = ['bacak', 'sirt'].includes(l.g || e.g) ? 5 : 2.5;
    oner = hepsi ? L('bugün {kg} kg dene', { kg: num(l.kg + art) }) : L('aynı ağırlıkla tekrarı artır');
  } else oner = L('tekrarı 1–2 artır');
  return '<div class="exhint">' + ui('down') + '<span>' + L('Son') + ' (' + relDay(l.date) + '): <b>' + sets + '</b> → ' + oner + '</span></div>';
}
function strengthCard() {
  const c = {}; S.workouts.forEach(w => (w.exercises || []).forEach(e => { if ((e.sets || []).some(s => +s.kg > 0)) { const k = e.ad.trim(); c[k] = (c[k] || 0) + 1; } }));
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
  if (!top.length) return '';
  if (!U.exSel || !top.includes(U.exSel)) U.exSel = top[0];
  const h = exHist(U.exSel), pts = h.map(x => ({ date: x.date, kg: Math.round(x.best * 10) / 10 }));
  const f = h[0], l = h[h.length - 1], pr = Math.max(...h.map(x => x.kg)), df = l.best - f.best;
  return '<div class="card"><h3>' + L('Güç gelişimi') + ' <span class="mu">' + L('tahmini 1 tekrar maks.') + '</span></h3><div class="chips exsel">' + top.map(n => '<button class="' + (n === U.exSel ? 'on' : '') + '" data-a="exSel" data-v="' + esc(n) + '">' + esc(n) + '</button>').join('') + '</div>' +
    (pts.length >= 2 ? lineChart(pts) : '<div class="sm mu" style="padding:16px 0">' + L('Grafik için en az 2 seans gerekli.') + '</div>') +
    '<div class="hmini"><div class="hm"><span class="tic">' + ui('trophy') + '</span><b>' + num(pr) + ' kg</b><span>' + L('en ağır') + '</span></div><div class="hm"><span class="tic">' + ui('chart') + '</span><b>' + num(l.best) + '</b><span>' + L('son 1TM') + '</span></div><div class="hm"><span class="tic">' + ui(df >= 0 ? 'spark' : 'down') + '</span><b>' + (df >= 0 ? '+' : '') + num(df) + '</b><span>' + L('ilk seansa göre') + '</span></div></div></div>';
}
X.exSel = v => { U.exSel = v; render(); };

/* ---------- Paylaşım kartı ---------- */
function svgImg(str, dark) {
  const m = { 'var(--f1)': '#D97757', 'var(--f2)': '#B4532F', 'var(--bgc)': dark ? '#3A2219' : '#FBE9DF', 'var(--card)': '#111', 'var(--bm0)': '#2A2927', 'var(--mu)': '#A6A49B' };
  let s = str; Object.entries(m).forEach(([k, v]) => { s = s.split(k).join(v); });
  if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  s = s.replace(/class="[^"]*"/, '');
  return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const SERIF = 'Georgia, "Times New Roman", serif', SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
async function makeCard(kind) {
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1A1311'); g.addColorStop(.55, '#0B0A09'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(W * .85, 140, 20, W * .85, 140, 700); glow.addColorStop(0, 'rgba(217,119,87,.45)'); glow.addColorStop(1, 'rgba(217,119,87,0)'); c.fillStyle = glow; c.fillRect(0, 0, W, H);
  const logo = await svgImg(document.querySelector('.logo img') ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><rect width="108" height="108" rx="26" fill="#D97757"/><path d="M24 56h17l6-15 9 29 8-24 5 10h15" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '', true);
  if (logo) c.drawImage(logo, 90, 110, 84, 84);
  c.fillStyle = '#F3F1EA'; c.font = '600 54px ' + SERIF; c.fillText('Sportist', 196, 170);
  c.textAlign = 'left';
  if (kind === 'son') {
    const w = sorted()[0]; if (!w) return null;
    const T = TYPES[w.type];
    c.fillStyle = '#A6A49B'; c.font = '500 40px ' + SANS; c.fillText(fmtDay(w.date), 90, 330);
    c.fillStyle = '#fff'; c.font = '600 104px ' + SERIF; c.fillText(T.ad, 90, 450);
    const im = await svgImg(ill(w.type), true); if (im) c.drawImage(im, W - 430, 230, 340, 340);
    let y = 640;
    if (w.route && w.route.length > 1) {
      rr(c, 90, y, W - 180, 640, 48); c.fillStyle = 'rgba(255,255,255,.04)'; c.fill();
      const rs = await svgImg(routeSvg(w.route, 360, 256)); if (rs) c.drawImage(rs, 90, y, W - 180, 640);
      y += 700;
    }
    const items = [[fmtMin(w.duration), L('süre')], [w.kcal + '', 'kcal']];
    if (w.distance) items.unshift([num(w.distance, 2) + ' km', L('mesafe')]);
    if (w.distance && w.type === 'kosu') items.push([paceTxt(w.duration * 60000, w.distance), L('ort. tempo')]);
    if (w.reps) items.unshift([w.reps + '', L('tekrar')]);
    if (w.hr) items.push([w.hr + '', L('ort. nabız')]);
    tiles(c, items.slice(0, 4), y);
  } else {
    const wk = weekInfo(), P = S.profile, m = byDate();
    c.fillStyle = '#A6A49B'; c.font = '500 40px ' + SANS; c.fillText(fmtDay(wk.ws).split(',')[0] + ' – ' + fmtDay(addD(wk.ws, 6)).split(',')[0], 90, 330);
    c.fillStyle = '#fff'; c.font = '600 112px ' + SERIF; c.fillText(L('Haftam'), 90, 460);
    const cx = W / 2, cy = 800, R = 230, pct = Math.min(1, wk.min / Math.max(1, P.weeklyMin));
    c.lineCap = 'round'; c.lineWidth = 56; c.strokeStyle = '#3A2219'; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
    const gr = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); gr.addColorStop(0, '#F0A486'); gr.addColorStop(1, '#C15F3C');
    c.strokeStyle = gr; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.002, pct)); c.stroke();
    c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 130px ' + SANS; c.fillText(String(wk.min), cx, cy + 30);
    c.fillStyle = '#A6A49B'; c.font = '500 40px ' + SANS; c.fillText(L('dakika') + ' · %' + Math.round(pct * 100), cx, cy + 95);
    c.textAlign = 'left';
    const sy = 1110, sz = 116, gap = (W - 180 - sz * 7) / 6;
    for (let i = 0; i < 7; i++) {
      const d = addD(wk.ws, i), ws = m[d] || [], main = ws.slice().sort((a, b) => b.duration - a.duration)[0], x = 90 + i * (sz + gap);
      c.lineWidth = 7; c.strokeStyle = main ? '#D97757' : '#2A2927'; c.beginPath(); c.arc(x + sz / 2, sy + sz / 2, sz / 2 - 4, 0, Math.PI * 2); c.stroke();
      if (main) { const im = await svgImg(ill(main.type), true); if (im) c.drawImage(im, x + 10, sy + 10, sz - 20, sz - 20); }
      c.fillStyle = main ? '#F0A486' : '#6B6963'; c.font = '600 30px ' + SANS; c.textAlign = 'center'; c.fillText(GUN[i], x + sz / 2, sy + sz + 48); c.textAlign = 'left';
    }
    const avgSt = avgOf(7, 'adim');
    tiles(c, [[wk.days + '/' + P.weeklyDays, L('aktif gün')], [num(wk.kcal, 0), 'kcal'], [wk.km ? num(wk.km) + ' km' : streak() + ' ' + L('gün'), wk.km ? L('mesafe') : L('seri')], [avgSt ? num(avgSt, 0) : streak() + ' ' + L('gün'), avgSt ? L('ort. adım') : L('seri')]], 1340);
  }
  c.fillStyle = '#6B6963'; c.font = '500 32px ' + SANS; c.textAlign = 'center'; c.fillText('Sportist · ' + L('spor günlüğüm'), W / 2, H - 80);
  return cv.toDataURL('image/png');
}
function tiles(c, items, y) {
  const W = 1080, cols = 2, tw = (W - 180 - 30) / cols, th = 200;
  items.forEach(([v, l], i) => {
    const x = 90 + (i % cols) * (tw + 30), yy = y + Math.floor(i / cols) * (th + 30);
    rr(c, x, yy, tw, th, 40); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill();
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '800 76px ' + SANS; c.fillText(v, x + 44, yy + 108);
    c.fillStyle = '#A6A49B'; c.font = '500 34px ' + SANS; c.fillText(l, x + 46, yy + 160);
  });
}
let CARD = null;
async function shareSheet(kind) {
  kind = kind || 'hafta';
  openSheet(shTitle(L('Paylaşım kartı')) + '<div class="hload">' + L('Hazırlanıyor…') + '</div>');
  CARD = await makeCard(kind);
  if (!CARD) { kind = 'hafta'; CARD = await makeCard('hafta'); }
  const son = sorted().length > 0;
  openSheet(shTitle(L('Paylaşım kartı')) + (son ? '<div class="seg"><button class="' + (kind === 'hafta' ? 'on' : '') + '" data-a="cardKind" data-v="hafta">' + L('Haftam') + '</button><button class="' + (kind === 'son' ? 'on' : '') + '" data-a="cardKind" data-v="son">' + L('Son antrenman') + '</button></div>' : '') +
    '<img class="cardprev" src="' + CARD + '" alt="">' +
    '<div class="btnrow" style="margin-top:12px"><button class="btn ghost flex1" data-a="cardSave">' + ui('save') + L('Kaydet') + '</button><button class="btn primary flex1" data-a="cardShare">' + ui('share') + L('Paylaş') + '</button></div>');
}
X.cardKind = v => shareSheet(v);
async function cardOut(share) {
  if (!CARD) return;
  const b64 = CARD.split(',')[1];
  if (window.Android && Android.shareImage) {
    const r = Android.shareImage(b64, share);
    if (r === 'ok') { if (!share) toast(ui('save') + L('Galeriye kaydedildi (Resimler/Sportist)')); }
    else toast(L('Bu Android sürümünde desteklenmiyor'));
    return;
  }
  const blob = await (await fetch(CARD)).blob(), file = new File([blob], 'sportist.png', { type: 'image/png' });
  if (share && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = CARD; a.download = 'sportist-' + today() + '.png'; document.body.appendChild(a); a.click(); a.remove();
}
X.cardSave = () => cardOut(false);
X.cardShare = () => cardOut(true);

/* ---------- Widget ---------- */
let _wLast = '';
function widgetPush() {
  if (!(window.Android && Android.widgetGuncelle)) return;
  try {
    const t = today(), tw = S.workouts.filter(w => w.date === t), o = oneri();
    const j = JSON.stringify({ tarih: t, adim: (hd(t).adim || 0), hedef: S.profile.stepGoal, seri: streak(), dk: tw.reduce((a, w) => a + w.duration, 0), kcal: tw.reduce((a, w) => a + w.kcal, 0), oneri: (o.plan.done ? '' : L('Öneri') + ': ') + o.plan.title });
    if (j !== _wLast) { _wLast = j; Android.widgetGuncelle(j); }
  } catch (e) {}
}
