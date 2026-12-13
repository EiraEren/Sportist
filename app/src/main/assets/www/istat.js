'use strict';
/* ============ Sportist: ana ekran veri paneli + yeni istatistik ekranı ============ */
const IS = window.EXTRA_ACT;

/* ---------- ortak yardımcılar ---------- */
const delta = (a, b) => (b > 0 ? Math.round((a - b) / b * 100) : (a > 0 ? 100 : 0));
const okHtml = d => d === 0 ? '<em class="dl eq">=</em>' : '<em class="dl ' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲' : '▼') + ' ' + L('%{n}', { n: Math.abs(d) }) + '</em>';
const gunTop = (a, b) => { let s = 0; for (let d = a; d <= b; d = addD(d, 1)) s++; return s; };
function bugunKcal(t) { const tw = S.workouts.filter(w => w.date === t); return Math.max(hd(t).kcal || 0, sum(tw, w => w.kcal)); }
function bugunKm(t) { const tw = S.workouts.filter(w => w.date === t); return Math.max(hd(t).km || 0, sum(tw, w => w.distance), (hd(t).adim || 0) * 0.00078); }
function gunlukDkHedef() { const P = S.profile; return Math.max(20, Math.round(P.weeklyMin / Math.max(3, P.weeklyDays) / 5) * 5); }
function enIyiHafta() { const m = {}; S.workouts.forEach(w => { const k = weekStart(w.date); m[k] = (m[k] || 0) + w.duration; }); let b = 0, k0 = null; Object.entries(m).forEach(([k, v]) => { if (v > b) { b = v; k0 = k; } }); return { dk: b, ws: k0 }; }

/* ---------- 1. Üç halkalı "Bugün" paneli ---------- */
function bugunPanel() {
  const t = today(), P = S.profile, H = hd(t), tw = S.workouts.filter(w => w.date === t);
  const adim = H.adim || 0, dk = sum(tw, w => w.duration), kc = bugunKcal(t);
  const hA = P.stepGoal, hD = gunlukDkHedef(), hK = 400;
  const ring = (r, v, h, c, bg) => { const C = 2 * Math.PI * r, p = Math.min(1, v / Math.max(1, h)); return '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + bg + '" stroke-width="11"/><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - p)).toFixed(1) + '" transform="rotate(-90 60 60)" class="rg"/>'; };
  const satir = (c, ic, v, h, l) => '<div class="bsat"><i style="background:' + c + '"></i><div><b>' + v + '<span> / ' + h + '</span></b><span>' + l + '</span></div></div>';
  const wk = weekInfo(), wpc = Math.round(Math.min(1, wk.min / Math.max(1, P.weeklyMin)) * 100);
  const km = bugunKm(t), uy = H.uyku, rhr = H.dinlenik || avgOf(3, 'dinlenik');
  const mini = (ic, v, l, a) => '<div class="bm"' + (a ? ' data-a="' + a + '"' : '') + '><span class="tic">' + ui(ic) + '</span><b>' + v + '</b><span>' + l + '</span></div>';
  const tamam = [adim >= hA, dk >= hD, kc >= hK].filter(Boolean).length;
  const baglan = !hasHealth() && window.Android && Android.saglikDurum ? '<button class="blink" data-a="hcLink">' + ui('heart') + L('Adım, uyku ve nabız için sağlık verilerini bağla') + '</button>' : '';
  return '<div class="card bpanel"><div class="bust"><div class="brings" data-a="steps">' +
    '<svg viewBox="0 0 120 120">' + ring(52, adim, hA, '#D97757', 'rgba(217,119,87,.16)') + ring(38, dk, hD, '#6E9A62', 'rgba(110,154,98,.16)') + ring(24, kc, hK, '#E8B04B', 'rgba(232,176,75,.18)') + '</svg>' +
    (tamam === 3 ? '<span class="bstar">' + ui('trophy') + '</span>' : '') + '</div>' +
    '<div class="bsatirlar"><div class="bbas">' + (tamam === 3 ? L('Üç halka da tamam!') : L('Bugün')) + '</div>' +
    satir('#D97757', 'pin', num(adim, 0), num(hA, 0), L('adım')) + satir('#6E9A62', 'clock', dk, hD, L('hareket dk')) + satir('#E8B04B', 'flame', num(kc, 0), hK, L('kcal')) + '</div></div>' +
    '<div class="bmini">' + mini('moon', uy ? fmtSleep(uy) : '–', L('uyku')) + mini('heart', rhr ? Math.round(rhr) : '–', L('dinlenik nabız')) + mini('pin', km ? num(km, 1) + ' km' : '–', L('mesafe')) + mini('target', '%' + wpc, L('haftalık hedef')) + '</div>' + baglan + '</div>';
}

/* ---------- 2. "Rakamlarla sen" motivasyon karoları ---------- */
const MESAFE_KIYAS = [[5, 'Kadıköy–Moda sahili'], [21, 'yarı maraton'], [42, 'bir maraton'], [95, 'Boğaz\'ın iki ucu arası, iki kez'], [155, 'İstanbul–Bursa arası'], [450, 'İstanbul–Ankara arası'], [730, 'İstanbul–Kapadokya arası'], [1000, 'İstanbul–Trabzon arası'], [1600, 'Türkiye\'nin doğusundan batısına']];
function mesafeKiyas(km) { let o = null; MESAFE_KIYAS.forEach(m => { if (km >= m[0] * 0.8) o = m; }); return o ? L('≈ {y}', { y: L(o[1]) }) : L('İlk 5 km\'ye {k} km kaldı', { k: num(Math.max(0, 5 - km), 1) }); }
function rozetIlerleme() {
  const W = S.workouts, n = W.length, km = sum(W, w => w.distance), min = sum(W, w => w.duration), kc = sum(W, w => w.kcal), bs = bestStreak();
  const sin = sum(W.filter(w => w.type === 'sinav'), w => w.reps), mek = sum(W.filter(w => w.type === 'mekik'), w => w.reps);
  const p = { on: n / 10, elli: n / 50, yuz: n / 100, s3: bs / 3, s7: bs / 7, s30: bs / 30, km50: km / 50, km250: km / 250, h10: min / 600, h50: min / 3000, kcal: kc / 10000, sinav: sin / 1000, mekik: mek / 1000, cesit: new Set(W.map(w => w.type)).size / 5 };
  const B = badges().filter(b => !b.ok && p[b.id] != null).map(b => Object.assign(b, { p: Math.min(0.99, p[b.id]) })).sort((a, b) => b.p - a.p);
  return B[0] || null;
}
function rakamlar() {
  const t = today(), P = S.profile, W = S.workouts;
  const wk = weekInfo(), ws = wk.ws, wp = inRange(addD(ws, -7), addD(ws, -1)), wpMin = sum(wp, w => w.duration);
  const ay0 = t.slice(0, 8) + '01', ayW = inRange(ay0, t), gecAy0 = (() => { const d = pd(ay0); d.setMonth(d.getMonth() - 1); return ymd(d); })(), gunSay = diff(t, ay0);
  const gecAyW = inRange(gecAy0, addD(gecAy0, gunSay)), ayMin = sum(ayW, w => w.duration);
  const topKm = yolKm(), topKc = sum(W, w => w.kcal), st = streak(), bs = bestStreak(), eh = enIyiHafta();
  const d30 = new Set(inRange(addD(t, -29), t).map(w => w.date)).size;
  let topAdim = 0; Object.keys((S.health && S.health.days) || {}).forEach(d => { topAdim += hd(d).adim || 0; });
  const m = byDate(); let enGun = null; for (let i = 0; i < 7; i++) { const d = addD(ws, i); if (d > t) break; const v = sum(m[d] || [], w => w.duration); if (v && (!enGun || v > enGun.v)) enGun = { d, v }; }
  const rz = rozetIlerleme();
  const k = (ic, renk, b, ust, alt, ek, a) => '<div class="rk ' + renk + '"' + (a ? ' data-a="' + a + '"' : '') + '><div class="rkust"><span class="rkic">' + ui(ic) + '</span><span class="rkb">' + ust + '</span></div><b>' + b + '</b><span class="rkalt">' + alt + '</span>' + (ek || '') + '</div>';
  const kartlar = [
    k('chart', 'o', fmtMin(wk.min), L('Bu hafta'), wpMin ? L('geçen hafta {m}', { m: fmtMin(wpMin) }) : L('haftalık hedef {m} dk', { m: P.weeklyMin }), wpMin || wk.min ? okHtml(delta(wk.min, wpMin)) : ''),
    k('cal', 'y', fmtMin(ayMin), L('{a} ayı', { a: AY[pd(t).getMonth()] }), L('{n} antrenman · {g} aktif gün', { n: ayW.length, g: new Set(ayW.map(w => w.date)).size }), gecAyW.length || ayMin ? okHtml(delta(ayMin, sum(gecAyW, w => w.duration))) : ''),
    k('flame', 'k', st + ' ' + L('gün'), L('Seri'), st && st >= bs ? L('Rekor serindesin!') : bs ? L('Rekor serine {n} gün kaldı', { n: bs - st + 1 }) : L('Bugün başla, seri başlasın')),
    k('trophy', 'a', eh.dk ? fmtMin(eh.dk) : '–', L('En iyi haftan'), eh.dk && wk.min >= eh.dk ? L('Bu hafta rekor!') : eh.dk ? L('Rekora {m} kaldı', { m: fmtMin(eh.dk - wk.min) }) : L('İlk haftanı tamamla')),
    k('pin', 'm', num(topKm, 1) + ' km', L('Toplam yol'), mesafeKiyas(topKm), '', 'yolOpen'),
    k('flame', 'k', num(topKc, 0), L('Yakılan kcal'), L('≈ {n} simit', { n: num(Math.round(topKc / 280), 0) })),
    k('target', 'y', '%' + Math.round(d30 / 30 * 100), L('Son 30 gün'), L('{n} gün hareketliydin', { n: d30 })),
    topAdim ? k('pin', 'o', num(topAdim, 0), L('Toplam adım'), L('≈ {k} km yürüyüş', { k: num(topAdim * 0.00078, 0) })) : k('spark', 'o', W.length, L('Toplam antrenman'), L('{h} saat spor', { h: num(sum(W, w => w.duration) / 60, 1) })),
    enGun ? k('sun', 'a', fmtMin(enGun.v), L('Haftanın en iyi günü'), fmtDay(enGun.d).split(',')[1] || '') : null,
    rz ? '<div class="rk g" data-a="badge" data-v="' + rz.id + '"><div class="rkust"><span class="rkmed">' + medal(rz.tier, rz.gl) + '</span><span class="rkb">' + L('Sıradaki rozet') + '</span></div><b>' + rz.ad + '</b><span class="rkalt">' + rz.ds + '</span><div class="rkbar"><i style="width:' + Math.round(rz.p * 100) + '%"></i></div></div>' : null,
  ].filter(Boolean);
  return '<div class="card rakam"><h3>' + L('Rakamlarla sen') + ' <span class="mu">' + L('motivasyon') + '</span></h3><div class="rkgrid">' + kartlar.join('') + '</div></div>';
}

/* ---------- 3. Başlıktaki karakter avatarı ---------- */
function basAvatar() {
  const k = karDurum();
  return '<button class="bav ' + k.mod + '" data-a="karOpen">' + karSvg(k) + '<span class="bavlv">' + (k.lv + 1) + '</span></button>';
}

/* ---------- 4. Yeni istatistik ekranı ---------- */
function donem(r) {
  const t = today();
  if (r === 365) { const d = pd(t); d.setDate(1); d.setMonth(d.getMonth() - 11); return { from: ymd(d), to: t }; }
  return { from: addD(t, -(r - 1)), to: t };
}
function kovalar(r, from) {
  const t = today(), o = [];
  if (r === 365) { for (let i = 0; i < 12; i++) { const d = pd(from); d.setMonth(d.getMonth() + i); const a = ymd(d); const e = new Date(d.getFullYear(), d.getMonth() + 1, 0); const b = ymd(e) > t ? t : ymd(e); o.push({ a, b, lbl: AY[d.getMonth()].slice(0, 3) }); } }
  else if (r === 84) { const ws0 = addD(weekStart(t), -77); for (let i = 0; i < 12; i++) { const a = addD(ws0, i * 7); o.push({ a, b: addD(a, 6) > t ? t : addD(a, 6), lbl: i % 2 ? '' : pd(a).getDate() + '/' + (pd(a).getMonth() + 1) }); } }
  else { for (let i = 0; i < r; i++) { const d = addD(from, i); o.push({ a: d, b: d, lbl: r === 7 ? GUN[dow(d)] : (i % 5 === 0 ? String(pd(d).getDate()) : '') }); } }
  return o;
}
function kovaOrt(kv, f) { let s = 0, c = 0; for (let d = kv.a; d <= kv.b; d = addD(d, 1)) { const v = f(d); if (v) { s += v; c++; } } return c ? s / c : 0; }
function cizgi(vals, labels, renk, birim) {
  const W2 = 340, H2 = 150, p = 22, pts = vals.map((v, i) => [i, v]).filter(x => x[1]);
  if (pts.length < 2) return '<div class="sm mu" style="padding:18px 0;text-align:center">' + L('Grafik için yeterli veri yok.') + '</div>';
  const ys = pts.map(x => x[1]), y0 = Math.min(...ys) * 0.96, y1 = Math.max(...ys) * 1.04, n = vals.length;
  const X = i => p + (W2 - 2 * p) * (n > 1 ? i / (n - 1) : .5), Y = v => H2 - p - (H2 - 2 * p) * (v - y0) / Math.max(1e-6, y1 - y0);
  const d = pts.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join(' ');
  const alan = d + ' L' + X(pts[pts.length - 1][0]).toFixed(1) + ' ' + (H2 - p) + ' L' + X(pts[0][0]).toFixed(1) + ' ' + (H2 - p) + 'Z';
  let s = '<svg class="chart" viewBox="0 0 ' + W2 + ' ' + H2 + '"><path d="' + alan + '" fill="' + renk + '" opacity=".12"/><path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  const l = pts[pts.length - 1], f = pts[0];
  s += '<circle cx="' + X(l[0]) + '" cy="' + Y(l[1]) + '" r="4" fill="var(--card)" stroke="' + renk + '" stroke-width="2.5"/>';
  s += '<text x="' + X(f[0]) + '" y="' + (Y(f[1]) - 8) + '">' + num(f[1], 1) + '</text><text x="' + X(l[0]) + '" y="' + (Y(l[1]) - 9) + '" text-anchor="end">' + num(l[1], 1) + (birim ? ' ' + birim : '') + '</text>';
  labels.forEach((lb, i) => { if (lb) s += '<text x="' + X(i) + '" y="' + (H2 - 5) + '" text-anchor="middle">' + lb + '</text>'; });
  return s + '</svg>';
}
function oneCikanlar(W, Wp, from, to) {
  const o = [], min = sum(W, w => w.duration), minP = sum(Wp, w => w.duration);
  if (min || minP) { const d = delta(min, minP); o.push(['chart', d >= 0 ? L('Önceki döneme göre <b>%{d} daha fazla</b> hareket ettin.', { d: Math.abs(d) }) : L('Önceki döneme göre <b>%{d} daha az</b> hareket ettin. Yeni hafta, yeni fırsat!', { d: Math.abs(d) })]); }
  const gd = [0, 0, 0, 0, 0, 0, 0]; W.forEach(w => (gd[dow(w.date)] += w.duration));
  const mx = Math.max(...gd); if (mx) o.push(['cal', L('En aktif günün <b>{g}</b>.', { g: GUNTAM[(gd.indexOf(mx) + 1) % 7] })]);
  const sa = [0, 0, 0, 0]; W.forEach(w => { const h = +(w.time || '12').slice(0, 2); sa[h >= 5 && h < 11 ? 0 : h < 16 ? 1 : h < 21 ? 2 : 3]++; });
  const sm = Math.max(...sa); if (sm) o.push([['sun', 'sun', 'moon', 'moon'][sa.indexOf(sm)], L('Çoğunlukla <b>{z}</b> antrenman yapıyorsun.', { z: [L('sabah'), L('öğlen'), L('akşam'), L('gece')][sa.indexOf(sm)] })]);
  const m = byDate(); let bg = null; Object.keys(m).forEach(d => { if (d >= from && d <= to) { const v = sum(m[d], w => w.duration); if (!bg || v > bg.v) bg = { d, v }; } });
  if (bg) o.push(['trophy', L('Dönemin en iyi günü <b>{d}</b>: {m}.', { d: fmtDay(bg.d).split(',')[0], m: fmtMin(bg.v) })]);
  const as = avgOf(30, 'adim'); if (as) o.push(['pin', L('Son 30 günde günde ortalama <b>{a} adım</b> attın.', { a: num(as, 0) })]);
  return o;
}
function vStatsYeni() {
  const t = today(), r = U.range || 7, sec = U.statSec || 'genel', { from, to } = donem(r);
  const len = gunTop(from, to), pFrom = addD(from, -len), pTo = addD(from, -1);
  const W = inRange(from, to), Wp = inRange(pFrom, pTo), kv = kovalar(r, from), m = byDate();
  const tile = (ic, v, l, d) => '<div class="tile"><div class="tiu"><span class="tic">' + ui(ic) + '</span>' + (d != null ? okHtml(d) : '') + '</div><b>' + v + '</b><span>' + l + '</span></div>';
  const seg = '<div class="seg">' + [[7, L('7 gün')], [30, L('30 gün')], [84, L('12 hafta')], [365, L('1 yıl')]].map(([v, l]) => '<button class="' + (r === v ? 'on' : '') + '" data-a="range" data-v="' + v + '">' + l + '</button>').join('') + '</div>';
  const secs = '<div class="secs">' + [['genel', 'chart', L('Genel')], ['saglik', 'heart', L('Sağlık')], ['guc', 'muscle', L('Güç')], ['rekor', 'trophy', L('Rekorlar')]].map(([k, ic, l]) => '<button class="' + (sec === k ? 'on' : '') + '" data-a="statSec" data-v="' + k + '">' + ui(ic) + l + '</button>').join('') + '</div>';
  let body = '';
  if (sec === 'genel') {
    const min = sum(W, w => w.duration), kc = sum(W, w => w.kcal), km = sum(W, w => w.distance);
    const dkv = kv.map(k => { let s = 0; for (let d = k.a; d <= k.b; d = addD(d, 1)) s += sum(m[d] || [], w => w.duration); return s; });
    const tc = {}; W.forEach(w => (tc[w.type] = (tc[w.type] || 0) + w.duration)); const te = Object.entries(tc).sort((a, b) => b[1] - a[1]), tmax = te.length ? te[0][1] : 1;
    const gd = [0, 0, 0, 0, 0, 0, 0], gs = [0, 0, 0, 0, 0, 0, 0]; for (let d = from; d <= to; d = addD(d, 1)) { gs[dow(d)]++; gd[dow(d)] += sum(m[d] || [], w => w.duration); }
    const gOrt = gd.map((v, i) => gs[i] ? Math.round(v / gs[i]) : 0);
    const sa = [0, 0, 0, 0]; W.forEach(w => { const h = +(w.time || '12').slice(0, 2); sa[h >= 5 && h < 11 ? 0 : h < 16 ? 1 : h < 21 ? 2 : 3] += w.duration; }); const saMx = Math.max(1, ...sa);
    const yo = [0, 0, 0, 0]; W.forEach(w => { yo[w.rpe <= 4 ? 0 : w.rpe <= 6 ? 1 : w.rpe <= 8 ? 2 : 3] += w.duration; }); const yoT = Math.max(1, yo.reduce((a, b) => a + b, 0));
    const ws0 = weekStart(t); let tut = 0; const dots = []; for (let i = 11; i >= 0; i--) { const a = addD(ws0, -7 * i), g = new Set(inRange(a, addD(a, 6)).map(w => w.date)).size, ok = g >= S.profile.weeklyDays; if (ok) tut++; dots.push('<i class="' + (ok ? 'ok' : g ? 'yarim' : '') + (i === 0 ? ' su' : '') + '" title="' + a + '"></i>'); }
    const oc = oneCikanlar(W, Wp, from, to);
    body = '<div class="tiles">' + tile('medal', W.length, L('seans'), delta(W.length, Wp.length)) + tile('clock', fmtMin(min), L('toplam süre'), delta(min, sum(Wp, w => w.duration))) + tile('flame', num(kc, 0), 'kcal', delta(kc, sum(Wp, w => w.kcal))) + tile('pin', num(km, 1), 'km', delta(km, sum(Wp, w => w.distance))) + '</div>' +
      '<div class="g2"><div>' + (oc.length ? '<div class="card"><h3>' + L('Öne çıkanlar') + '</h3>' + oc.map(x => '<div class="tip"><span class="tic">' + ui(x[0]) + '</span><div>' + x[1] + '</div></div>').join('') + '</div>' : '') +
      '<div class="card"><h3>' + L('Süre (dk)') + ' <span class="mu">' + (r === 365 ? L('aylık') : r === 84 ? L('haftalık') : L('günlük')) + '</span></h3>' + barChart(dkv, kv.map(k => k.lbl), dkv.length - 1) + '</div>' +
      '<div class="card"><h3>' + L('Haftanın günleri') + ' <span class="mu">' + L('ortalama dk') + '</span></h3>' + barChart(gOrt, GUN, gOrt.indexOf(Math.max(...gOrt))) + '</div>' +
      '<div class="card"><h3>' + L('Hedef tutarlılığı') + ' <span class="mu">' + L('son 12 hafta') + '</span></h3><div class="tutar">' + dots.join('') + '</div><div class="sm mu" style="margin-top:8px">' + L('12 haftanın <b>{n}</b> tanesinde haftalık hedefini tutturdun.', { n: tut }) + '</div></div></div>' +
      '<div><div class="card"><h3>' + L('Spor dağılımı') + '</h3>' + (te.length ? te.map(([k, v]) => '<div class="hb">' + ill(k) + '<div style="flex:1"><div class="sm" style="margin-bottom:5px">' + TYPES[k].ad + ' <span class="mu">' + L('%{n}', { n: Math.round(v / Math.max(1, min) * 100) }) + '</span></div><div class="bar"><i style="width:' + (v / tmax * 100) + '%"></i></div></div><span class="v">' + fmtMin(v) + '</span></div>').join('') : empty('cal', L('Bu dönemde kayıt yok.'))) + '</div>' +
      '<div class="card"><h3>' + L('Günün saatleri') + '</h3>' + [['sun', L('Sabah'), '05–11'], ['sun', L('Öğlen'), '11–16'], ['moon', L('Akşam'), '16–21'], ['moon', L('Gece'), '21–05']].map((x, i) => '<div class="hb"><span class="tic">' + ui(x[0]) + '</span><div style="flex:1"><div class="sm" style="margin-bottom:5px">' + x[1] + ' <span class="mu">' + x[2] + '</span></div><div class="bar"><i style="width:' + (sa[i] / saMx * 100) + '%"></i></div></div><span class="v">' + fmtMin(sa[i]) + '</span></div>').join('') + '</div>' +
      '<div class="card"><h3>' + L('Yoğunluk dağılımı') + '</h3><div class="yogun">' + [['#A9CBA0', L('Hafif')], ['#F0A486', L('Orta')], ['#D97757', L('Zor')], ['#9C4527', L('Maksimum')]].map((x, i) => '<i style="width:' + (yo[i] / yoT * 100) + '%;background:' + x[0] + '"></i>').join('') + '</div><div class="yleg">' + [['#A9CBA0', L('Hafif')], ['#F0A486', L('Orta')], ['#D97757', L('Zor')], ['#9C4527', L('Maksimum')]].map((x, i) => '<span><i style="background:' + x[0] + '"></i>' + x[1] + ' ' + L('%{n}', { n: Math.round(yo[i] / yoT * 100) }) + '</span>').join('') + '</div><div class="sm mu" style="margin-top:8px;line-height:1.45">' + L('Uzmanlar antrenmanların yaklaşık %80\'inin hafif-orta, %20\'sinin zor olmasını önerir.') + '</div></div></div></div>';
  } else if (sec === 'saglik') {
    const adim = kv.map(k => kovaOrt(k, d => hd(d).adim)), uyku = kv.map(k => kovaOrt(k, d => hd(d).uyku) / 60), rhr = kv.map(k => kovaOrt(k, d => hd(d).dinlenik)), akc = kv.map(k => kovaOrt(k, d => hd(d).kcal));
    const lbl = kv.map(k => k.lbl), ort = a => { const x = a.filter(Boolean); return x.length ? x.reduce((p, q) => p + q, 0) / x.length : 0; };
    const aS = ort(adim), aU = ort(uyku), aR = ort(rhr), aK = ort(akc);
    const pAdim = (() => { let s = 0, c = 0; for (let d = pFrom; d <= pTo; d = addD(d, 1)) { const v = hd(d).adim; if (v) { s += v; c++; } } return c ? s / c : 0; })();
    const wts = S.weights.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).filter(x => x.date >= from);
    if (!hasHealth() && !wts.length) body = '<div class="card">' + empty('rest', L('Sağlık verisi yok. Ana ekrandan sağlık verilerini bağlayabilir ya da telefon adım sayacını açabilirsin.')) + '</div>';
    else body = '<div class="tiles">' + tile('pin', aS ? num(aS, 0) : '–', L('ort. adım'), aS && pAdim ? delta(aS, pAdim) : null) + tile('moon', aU ? fmtSleep(aU * 60) : '–', L('ort. uyku')) + tile('heart', aR ? Math.round(aR) : '–', L('ort. dinlenik')) + tile('flame', aK ? num(aK, 0) : '–', L('ort. aktif kcal')) + '</div>' +
      '<div class="g2"><div><div class="card"><h3>' + L('Adımlar') + ' <button class="chip ac" data-a="steps">' + ui('chart') + L('Detay') + '</button></h3>' + barChart(adim.map(v => Math.round(v / 100) / 10), lbl, adim.length - 1) + '<div class="sm mu" style="text-align:right;margin-top:-4px">' + L('bin adım') + '</div></div>' +
      '<div class="card"><h3>' + L('Uyku') + ' <span class="mu">' + L('saat') + '</span></h3>' + barChart(uyku.map(v => Math.round(v * 10) / 10), lbl, uyku.length - 1) + (aU ? '<div class="sm mu">' + (aU >= 7 ? L('Ortalaman ideal aralıkta, böyle devam!') : L('Ortalaman 7 saatin altında; erken yatmayı dene.')) + '</div>' : '') + '</div></div>' +
      '<div><div class="card"><h3>' + L('Dinlenik nabız') + ' <span class="mu">bpm</span></h3>' + cizgi(rhr.map(v => Math.round(v)), lbl, '#C15F3C', 'bpm') + '<div class="sm mu" style="line-height:1.45">' + L('Zamanla düşen dinlenik nabız, kondisyonunun arttığını gösterir.') + '</div></div>' +
      '<div class="card"><h3>' + L('Aktif kalori') + '</h3>' + barChart(akc.map(v => Math.round(v)), lbl, akc.length - 1) + '</div>' +
      (wts.length >= 2 ? '<div class="card"><h3>' + L('Kilo') + ' <span class="mu">' + num(wts[wts.length - 1].kg - wts[0].kg) + ' kg</span></h3>' + lineChart(wts.slice(-20)) + '</div>' : '') + '</div></div>';
  } else if (sec === 'guc') {
    const gl = groupLast(), lvl = {}; Object.keys(gl).forEach(g => (lvl[g] = gl[g] <= 2 ? 3 : gl[g] <= 5 ? 2 : gl[g] <= 10 ? 1 : 0));
    const ago = g => gl[g] === Infinity ? L('hiç') : gl[g] === 0 ? L('bugün') : gl[g] + ' ' + L('gün önce');
    const sin = sum(W.filter(w => w.type === 'sinav'), w => w.reps), mek = sum(W.filter(w => w.type === 'mekik'), w => w.reps);
    const fit = W.filter(w => w.type === 'fitness'), hacim = sum(fit, w => sum(w.exercises || [], e => sum(e.sets || [], s => (s.r || 0) * (s.kg || 0))));
    const kasSay = {}; W.forEach(w => groupsOf(w).forEach(g => (kasSay[g] = (kasSay[g] || 0) + 1)));
    const kmx = Math.max(1, ...KAS.map(g => kasSay[g] || 0));
    body = '<div class="tiles">' + tile('dumbbell', fit.length, L('ağırlık seansı'), delta(fit.length, Wp.filter(w => w.type === 'fitness').length)) + tile('chart', num(hacim / 1000, 1) + ' t', L('kaldırılan toplam')) + tile('muscle', num(sin, 0), L('şınav')) + tile('spark', num(mek, 0), L('mekik')) + '</div>' +
      '<div class="g2"><div><div class="card"><h3>' + L('Kas haritası') + ' <span class="mu">' + L('son çalışma') + '</span></h3><div class="bmwrap">' + bodyMap(lvl) +
      '<div class="bmlist">' + KAS.map(g => '<div class="bml"><i class="lv' + lvl[g] + '"></i><b>' + GROUPS[g] + '</b><span>' + ago(g) + '</span></div>').join('') + '</div></div></div>' +
      '<div class="card"><h3>' + L('Kas gruplarına dağılım') + ' <span class="mu">' + L('seans') + '</span></h3>' + KAS.map(g => '<div class="hb"><b class="sm" style="width:62px">' + GROUPS[g] + '</b><div class="bar" style="flex:1"><i style="width:' + ((kasSay[g] || 0) / kmx * 100) + '%"></i></div><span class="v">' + (kasSay[g] || 0) + '</span></div>').join('') + '</div></div>' +
      '<div>' + (strengthCard() || '<div class="card">' + empty('cal', L('Ağırlık antrenmanı ekledikçe güç gelişimin burada görünecek.')) + '</div>') + '</div></div>';
  } else {
    const R = records(), prs = [];
    const add = (ic, a, v, d) => prs.push('<div class="pr">' + ic + '<span class="t">' + a + (d ? '<br><span class="sm mu">' + d + '</span>' : '') + '</span><b>' + v + '</b></div>');
    if (R.km_kosu) add(ill('kosu'), L('En uzun koşu'), num(R.km_kosu.v) + ' km', fmtDay(R.km_kosu.w.date));
    if (R.pace) add(ill('kosu'), L('En iyi koşu temposu'), paceStr(R.pace.v), fmtDay(R.pace.w.date));
    if (R.km_bisiklet) add(ill('bisiklet'), L('En uzun bisiklet'), num(R.km_bisiklet.v) + ' km', fmtDay(R.km_bisiklet.w.date));
    if (R.km_yuruyus) add(ill('yuruyus'), L('En uzun yürüyüş'), num(R.km_yuruyus.v) + ' km', fmtDay(R.km_yuruyus.w.date));
    if (R.km_yuzme) add(ill('yuzme'), L('En uzun yüzme'), num(R.km_yuzme.v) + ' km', fmtDay(R.km_yuzme.w.date));
    if (R.reps_sinav) add(ill('sinav'), L('En çok şınav (tek seferde)'), R.reps_sinav.v, fmtDay(R.reps_sinav.w.date));
    if (R.reps_mekik) add(ill('mekik'), L('En çok mekik (tek seferde)'), R.reps_mekik.v, fmtDay(R.reps_mekik.w.date));
    if (R.dur) add('<span class="pic">' + ui('clock') + '</span>', L('En uzun antrenman'), fmtMin(R.dur.v), fmtDay(R.dur.w.date));
    add('<span class="pic">' + ui('flame') + '</span>', L('En uzun seri'), bestStreak() + ' ' + L('gün'));
    const eh = enIyiHafta(); if (eh.dk) add('<span class="pic">' + ui('cal') + '</span>', L('En iyi hafta'), fmtMin(eh.dk), fmtDay(eh.ws).split(',')[0]);
    let ea = null; Object.keys((S.health && S.health.days) || {}).forEach(d => { const a = hd(d).adim || 0; if (!ea || a > ea.a) ea = { d, a }; });
    if (ea && ea.a) add('<span class="pic">' + ui('pin') + '</span>', L('En çok adım (bir günde)'), num(ea.a, 0), fmtDay(ea.d));
    Object.keys(R).filter(k => k.startsWith('ex_')).map(k => R[k]).sort((a, b) => b.v - a.v).slice(0, 8).forEach(x => add(ill('fitness'), esc(x.ad), num(x.v) + ' kg', fmtDay(x.w.date)));
    const B = badges(), got = B.filter(b => b.ok).length;
    body = '<div class="g2"><div><div class="card"><h3>' + L('Kişisel rekorlar') + '</h3>' + (S.workouts.length ? prs.join('') : empty('cal', L('Antrenman ekledikçe rekorların burada görünecek.'))) + '</div></div>' +
      '<div><div class="card"><h3>' + L('Rozetler') + ' <span class="mu">' + got + ' / ' + B.length + '</span></h3><div class="badges">' + B.map(b => '<div class="badge ' + (b.ok ? '' : 'lock') + '" data-a="badge" data-v="' + b.id + '">' + medal(b.tier, b.gl, !b.ok) + '<span>' + b.ad + '</span></div>').join('') + '</div></div></div></div>';
  }
  return '<div class="top"><h1 class="serif">' + L('İstatistik') + '</h1><div class="btnrow" style="flex-wrap:nowrap"><button class="chip ac" data-a="filmOpen">' + ui('play') + L('Haftalık film') + '</button><button class="chip ac" data-a="share">' + ui('share') + L('Paylaş') + '</button></div></div>' + seg + secs + body;
}
IS.statSec = v => { U.statSec = v; render(); };
window.vStatsYeni = vStatsYeni;
