'use strict';
/* ===================== Sportist ===================== */
const KEY = 'sportist.v1', TKEY = 'sportist.timer';
const A = window.Android || null;
const $ = s => document.querySelector(s);

/* ---------- Sabitler ---------- */
const TYPES = {
  kosu:      { ad: 'Koşu',          ic: '🏃', met: 9.8, km: true,  g: ['bacak', 'kardiyo'] },
  yuruyus:   { ad: 'Yürüyüş',       ic: '🚶', met: 3.8, km: true,  g: ['bacak', 'kardiyo'] },
  sinav:     { ad: 'Şınav',         ic: '💪', met: 3.8, km: false, adet: true, g: ['gogus', 'kol', 'omuz'] },
  mekik:     { ad: 'Mekik',         ic: '🧎', met: 3.8, km: false, adet: true, g: ['karin'] },
  bisiklet:  { ad: 'Bisiklet',      ic: '🚴', met: 7.5, km: true,  g: ['bacak', 'kardiyo'] },
  fitness:   { ad: 'Ağırlık',       ic: '🏋️', met: 5.0, km: false, g: [] },
  yuzme:     { ad: 'Yüzme',         ic: '🏊', met: 7.0, km: true,  g: ['sirt', 'omuz', 'kol', 'bacak', 'kardiyo'] },
  hiit:      { ad: 'HIIT',          ic: '⚡', met: 8.0, km: false, g: ['bacak', 'karin', 'kardiyo'] },
  yoga:      { ad: 'Yoga',          ic: '🧘', met: 2.5, km: false, g: ['esneklik'] },
  pilates:   { ad: 'Pilates',       ic: '🤸', met: 3.0, km: false, g: ['karin', 'esneklik'] },
  futbol:    { ad: 'Futbol',        ic: '⚽', met: 7.0, km: false, g: ['bacak', 'kardiyo'] },
  basketbol: { ad: 'Basketbol',     ic: '🏀', met: 6.5, km: false, g: ['bacak', 'kardiyo'] },
  tenis:     { ad: 'Tenis',         ic: '🎾', met: 7.3, km: false, g: ['kol', 'kardiyo'] },
  ip:        { ad: 'İp atlama',     ic: '🪢', met: 11,  km: false, g: ['bacak', 'kardiyo'] },
  dag:       { ad: 'Doğa yürüyüşü', ic: '🥾', met: 6.0, km: true,  g: ['bacak', 'kardiyo'] },
  boks:      { ad: 'Boks',          ic: '🥊', met: 7.8, km: false, g: ['kol', 'omuz', 'kardiyo'] },
  dans:      { ad: 'Dans',          ic: '💃', met: 5.0, km: false, g: ['kardiyo'] },
  esneme:    { ad: 'Esneme',        ic: '🙆', met: 2.3, km: false, g: ['esneklik'] },
  diger:     { ad: 'Diğer',         ic: '🏅', met: 5.0, km: false, g: ['kardiyo'] },
};
const GROUPS = { gogus: 'Göğüs', sirt: 'Sırt', bacak: 'Bacak', omuz: 'Omuz', kol: 'Kol', karin: 'Karın', kardiyo: 'Kardiyo', esneklik: 'Esneklik' };
const KAS = ['gogus', 'sirt', 'bacak', 'omuz', 'kol', 'karin'];
const EXS = [
  ['Bench Press', 'gogus'], ['Şınav', 'gogus'], ['Incline Dumbbell Press', 'gogus'], ['Dumbbell Fly', 'gogus'],
  ['Barfiks', 'sirt'], ['Lat Pulldown', 'sirt'], ['Barbell Row', 'sirt'], ['Deadlift', 'sirt'],
  ['Squat', 'bacak'], ['Lunge', 'bacak'], ['Leg Press', 'bacak'], ['Calf Raise', 'bacak'],
  ['Shoulder Press', 'omuz'], ['Yana Açış (Lateral Raise)', 'omuz'], ['Face Pull', 'omuz'],
  ['Biceps Curl', 'kol'], ['Triceps Pushdown', 'kol'], ['Dips', 'kol'], ['Hammer Curl', 'kol'],
  ['Mekik', 'karin'], ['Plank (sn)', 'karin'], ['Leg Raise', 'karin'],
].map(([ad, g]) => ({ ad, g }));
const GOALS = { kilo: ['flame', 'Kilo verme'], kas: ['muscle', 'Kas yapma'], dayaniklilik: ['heart', 'Dayanıklılık'], genel: ['leaf', 'Genel sağlık'] };
const NAV = [
  ['home', 'Bugün', '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
  ['cal', 'Takvim', '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
  ['add', '', '<path d="M12 5v14M5 12h14"/>'],
  ['stats', 'İstatistik', '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>'],
  ['prof', 'Profil', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'],
];
const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const GUNTAM = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const RPE = ['', 'Çok hafif', 'Hafif', 'Hafif', 'Orta', 'Orta', 'Zorlayıcı', 'Zorlayıcı', 'Zor', 'Çok zor', 'Maksimum'];
const GENEL = [
  'Antrenmandan sonraki 1–2 saat içinde protein almak kas onarımını destekler.',
  'Toparlanmanın en güçlü aracı uyku: 7–9 saat hedefle.',
  'Antrenmandan önce 5–10 dk ısınma sakatlık riskini azaltır.',
  'Kuvvette ilerlemek için ağırlığı ya da tekrarı her hafta biraz artır.',
  'Gün boyu su iç; terle kaybettiğini antrenman sonrası yerine koy.',
  'Haftada en az 150 dk orta tempo hareket genel sağlık için önerilen düzeydir.',
  'Kolay günleri gerçekten kolay geç; zor günler o zaman daha verimli olur.',
  'Ağrı ile yorgunluğu karıştırma: keskin ya da tek noktadaki ağrıda dur.',
  'Uzun oturduysan her saat 2–3 dk kalkıp yürümek bile fark yaratır.',
  'Hedefini küçük parçalara böl: önce düzen, sonra süre, sonra yoğunluk.',
];

/* ---------- Tarih yardımcıları ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const today = () => ymd(new Date());
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const diff = (a, b) => Math.round((pd(a) - pd(b)) / 864e5);
const dow = s => (pd(s).getDay() + 6) % 7;
const weekStart = s => addD(s, -dow(s));
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const fmtDay = s => { const d = pd(s); return d.getDate() + ' ' + AY[d.getMonth()] + ', ' + GUNTAM[d.getDay()]; };
const relDay = s => { const k = diff(today(), s); return k === 0 ? 'Bugün' : k === 1 ? 'Dün' : k < 7 ? k + ' gün önce' : fmtDay(s); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sum = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);
const fmtMin = m => m >= 60 ? Math.floor(m / 60) + 's' + (m % 60 ? ' ' + (m % 60) + 'dk' : '') : m + ' dk';
const num = (v, d = 1) => (+v).toLocaleString('tr-TR', { maximumFractionDigits: d });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- Veri ---------- */
function def() {
  return {
    v: 1,
    profile: { name: '', weight: 70, height: 175, age: 30, goal: 'genel', weeklyDays: 3, weeklyMin: 150, stepGoal: 8000, theme: 'auto', reminder: { on: false, h: 19, m: 0 } },
    workouts: [], weights: [], health: { days: {}, last: 0, linked: false }, hcIgnore: [],
  };
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.workouts)) { const b = def(); return Object.assign(b, d, { profile: Object.assign(b.profile, d.profile), health: Object.assign(b.health, d.health) }); }
  } catch (e) {}
  return def();
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (A && A.setLastWorkout) { try { A.setLastWorkout(lastDate() || ''); } catch (e) {} }
}
const U = { tab: 'home', calM: today().slice(0, 7), sel: today(), range: 7 };

const lastDate = () => S.workouts.reduce((m, w) => (w.date > m ? w.date : m), '') || null;
const byDate = () => { const m = {}; S.workouts.forEach(w => (m[w.date] = m[w.date] || []).push(w)); return m; };
const inRange = (a, b) => S.workouts.filter(w => w.date >= a && w.date <= b);
const sorted = () => S.workouts.slice().sort((a, b) => (a.date + a.time < b.date + b.time ? 1 : -1));
const kcalOf = (type, dur, rpe) => Math.round((TYPES[type] ? TYPES[type].met : 5) * (0.7 + 0.06 * rpe) * (+S.profile.weight || 70) * dur / 60);
function groupsOf(w) {
  const g = new Set((TYPES[w.type] || { g: [] }).g);
  (w.exercises || []).forEach(e => e.g && g.add(e.g));
  return [...g];
}
function groupLast() {
  const r = {}, t = today();
  Object.keys(GROUPS).forEach(k => (r[k] = Infinity));
  S.workouts.forEach(w => { const d = diff(t, w.date); groupsOf(w).forEach(g => { if (d >= 0 && d < r[g]) r[g] = d; }); });
  return r;
}
function lastOf(type) { let r = Infinity; S.workouts.forEach(w => { if (w.type === type) r = Math.min(r, diff(today(), w.date)); }); return r; }
function streak() { const m = byDate(); let d = today(); if (!m[d]) d = addD(d, -1); let n = 0; while (m[d]) { n++; d = addD(d, -1); } return n; }
function bestStreak() {
  const ds = [...new Set(S.workouts.map(w => w.date))].sort(); let b = 0, c = 0, p = null;
  ds.forEach(d => { c = p && diff(d, p) === 1 ? c + 1 : 1; b = Math.max(b, c); p = d; });
  return b;
}
function weekInfo(ref) {
  const t = ref || today(), ws = weekStart(t), W = inRange(ws, addD(ws, 6));
  return { ws, W, days: new Set(W.map(w => w.date)).size, min: sum(W, w => w.duration), kcal: sum(W, w => w.kcal), km: sum(W, w => w.distance), left: 7 - dow(t) };
}
function favCardio() {
  const c = {}, skip = ['futbol', 'basketbol', 'tenis', 'dans', 'boks', 'hiit', 'ip'];
  S.workouts.slice(-40).forEach(w => { const T = TYPES[w.type]; if (T && T.g.includes('kardiyo') && !skip.includes(w.type)) c[w.type] = (c[w.type] || 0) + 1; });
  const e = Object.entries(c).sort((a, b) => b[1] - a[1]);
  return e.length ? e[0][0] : (S.workouts.length > 6 ? 'kosu' : 'yuruyus');
}

/* ---------- Öneri motoru ---------- */
const FULL = ['Squat — 3×12', 'Şınav — 3×10', 'Barbell Row — 3×10', 'Shoulder Press — 3×10', 'Plank — 3×40 sn'];
const PAIRS = [['gogus', 'omuz'], ['sirt', 'kol'], ['bacak', 'karin']];
const exPlan = gs => gs.flatMap(g => EXS.filter(e => e.g === g).slice(0, g === 'karin' ? 2 : 3).map(e => e.ad + ' — ' + (g === 'karin' ? '3×15' : '4×10')));

function oneri() {
  const t = today(), P = S.profile, W = S.workouts;
  const todayW = W.filter(w => w.date === t);
  const last = lastDate(), since = last ? diff(t, last) : Infinity;
  const y = addD(t, -1), yW = W.filter(w => w.date === y), yR = yW.length ? Math.max(...yW.map(w => w.rpe)) : 0;
  const L = w => w.duration * w.rpe;
  const acute = sum(inRange(addD(t, -6), t), L), chronic = sum(inRange(addD(t, -27), t), L) / 4;
  const oldest = W.length ? W.reduce((m, w) => (w.date < m ? w.date : m), t) : t;
  const ratio = chronic > 0 && diff(t, oldest) >= 21 ? acute / chronic : null;
  const m = byDate(); let consec = 0, d = todayW.length ? t : y; while (m[d]) { consec++; d = addD(d, -1); }
  const wk = weekInfo(), remS = Math.max(0, P.weeklyDays - wk.days), remM = Math.max(0, P.weeklyMin - wk.min);
  let dur = remS ? Math.round(remM / remS / 5) * 5 : 30; dur = Math.min(75, Math.max(20, dur || 30));
  const fav = favCardio(), gl = groupLast();
  const mk = (type, duration, rpe, title, why, list) => ({ type, duration, rpe, title, why, list: list || [] });
  let plan;

  if (todayW.length) {
    const mins = sum(todayW, w => w.duration);
    plan = mk('esneme', 10, 2, 'Bugün tamam!', mins + ' dk antrenman yaptın, ' + sum(todayW, w => w.kcal) + ' kcal yaktın. İstersen 10 dk esneme ile günü kapat.');
    plan.done = true;
  } else if (!W.length) {
    plan = mk('yuruyus', 20, 4, 'İlk adım: tempolu yürüyüş', 'Başlangıçta en önemli şey düzen. Hafif ve sürdürülebilir bir seansla başla.');
  } else if (consec >= 4) {
    plan = mk('yoga', 25, 2, 'Toparlanma günü', 'Üst üste ' + consec + ' gündür antrenman yapıyorsun. Kaslar dinlenirken güçlenir; bugün hafif mobilite iyi gelir.');
  } else if (ratio && ratio > 1.5) {
    plan = mk('yuruyus', 30, 3, 'Hafif gün', 'Bu haftaki yükün son 4 haftanın ortalamasından %' + Math.round((ratio - 1) * 100) + ' fazla. Sakatlık riskini düşürmek için tempoyu azalt.');
  } else if (yR >= 8) {
    plan = mk(P.goal === 'kas' ? 'esneme' : 'yuruyus', 25, 3, 'Aktif dinlenme', 'Dün zorlu bir antrenman yaptın (' + yR + '/10). Hafif hareket toparlanmayı hızlandırır.');
  } else if (since >= 4) {
    plan = mk(fav === 'kosu' ? 'kosu' : 'yuruyus', 20, 4, 'Yeniden başlangıç', since + ' gündür ara verdin. Kısa ve hafif bir seansla ritmi geri kazan.');
  } else {
    switch (P.goal) {
      case 'kas': {
        const sc = PAIRS.map(p => ({ p, s: Math.min(...p.map(g => gl[g])) })).sort((a, b) => b.s - a.s)[0];
        plan = mk('fitness', Math.max(dur, 45), 7, sc.p.map(g => GROUPS[g]).join(' + ') + ' günü',
          sc.s === Infinity ? 'Bu bölgeler henüz hiç çalışılmamış.' : 'Bu bölgeleri en son ' + sc.s + ' gün önce çalıştın, artık hazırlar.', exPlan(sc.p));
        break;
      }
      case 'kilo': {
        const lf = lastOf('fitness'), lh = lastOf('hiit');
        if (lf >= 5) plan = mk('fitness', 40, 6, 'Tüm vücut kuvvet', 'Kas kütlesi dinlenirken bile enerji harcar. ' + (lf === Infinity ? 'Programına kuvvet ekleme zamanı.' : lf + ' gündür kuvvet çalışmadın.'), FULL);
        else if (lh >= 5 && yR < 7) plan = mk('hiit', 20, 8, '20 dk HIIT', 'Kısa sürede yüksek kalori: 40 sn yüklen, 20 sn dinlen.', ['Burpee', 'Jumping jack', 'Squat jump', 'Mountain climber', '→ 5 tur, turlar arası 1 dk']);
        else { const dd = Math.max(dur, 35); plan = mk(fav, dd, 6, TYPES[fav].ad + ' · ' + dd + ' dk', 'Orta tempo kardiyo yağ yakımı için ideal: konuşabileceğin ama şarkı söyleyemeyeceğin tempo.'); }
        break;
      }
      case 'dayaniklilik': {
        const long = inRange(addD(t, -6), t).some(w => w.duration >= 60);
        if (!long && dow(t) >= 4) plan = mk(fav, 60, 5, 'Haftalık uzun antrenman', 'Bu hafta henüz 60 dk+ seans yok. Rahat tempoda uzun süre, dayanıklılığı en çok geliştiren antrenmandır.');
        else if (yR >= 6) plan = mk(fav, 30, 4, 'Kolay tempo', 'Dünkü antrenmandan sonra düşük tempoyla hacim topla.');
        else plan = mk(fav, 40, 7, 'Tempo antrenmanı', '10 dk ısın, 20 dk zorlayıcı ama sabit tempo, 10 dk soğu.');
        break;
      }
      default: {
        const c = { kardiyo: 0, kuvvet: 0, esneklik: 0 };
        inRange(addD(t, -6), t).forEach(w => { if (w.type === 'fitness') c.kuvvet++; else if (TYPES[w.type] && TYPES[w.type].g.includes('esneklik')) c.esneklik++; else c.kardiyo++; });
        const k = Object.entries(c).sort((a, b) => a[1] - b[1])[0][0];
        if (k === 'kuvvet') plan = mk('fitness', Math.max(dur, 35), 6, 'Tüm vücut kuvvet', 'Bu hafta kuvvet antrenmanı ' + (c.kuvvet ? 'az' : 'yok') + '. Haftada 2 gün kuvvet, kas ve kemik sağlığı için önerilir.', FULL);
        else if (k === 'esneklik') plan = mk('yoga', 30, 3, 'Yoga & mobilite', 'Bu hafta esneklik çalışması eksik; duruşa ve sakatlık önlemeye iyi gelir.');
        else plan = mk(fav, dur, 6, TYPES[fav].ad + ' · ' + dur + ' dk', 'Kalp-damar sağlığı için orta tempoda kardiyo.');
      }
    }
  }

  const H = hd(t), Hy = hd(addD(t, -1));
  if (!plan.done && W.length && plan.rpe >= 5) {
    const rhr = H.dinlenik, rAvg = avgOf(7, 'dinlenik', 1);
    if (H.uyku && H.uyku < 360) plan = mk(P.goal === 'kas' ? 'esneme' : 'yuruyus', 25, 3, 'Az uyudun, hafif gün', 'Dün gece ' + fmtSleep(H.uyku) + ' uyudun. Yorgunken yoğun antrenman hem verimsiz hem riskli; bugün hafif hareket et, erken yat.');
    else if (rhr && rAvg && rhr >= rAvg + 7) plan = mk('yoga', 25, 2, 'Vücudun dinlenmek istiyor', 'Dinlenik nabzın bugün ' + rhr + ' bpm; son günlerin ortalaması ' + Math.round(rAvg) + '. Bu yorgunluk ya da hastalık habercisi olabilir; bugün toparlanmaya ayır.');
  }
  const tips = [];
  if (H.adim != null && hasHealth()) {
    const g = P.stepGoal, kal = g - H.adim;
    if (kal <= 0) tips.push(['check', 'Bugün adım hedefin tamam: <b>' + num(H.adim, 0) + ' adım</b>.']);
    else if (new Date().getHours() >= 14) tips.push(['pin', 'Bugün ' + num(H.adim, 0) + ' adım attın; hedefe <b>' + num(kal, 0) + '</b> kaldı, yaklaşık ' + Math.max(5, Math.round(kal / 100)) + ' dk yürüyüş.']);
  }
  const sAvg = avgOf(7, 'uyku');
  if (sAvg && sAvg < 400) tips.push(['moon', 'Son 7 gece ortalama <b>' + fmtSleep(sAvg) + '</b> uyudun. 7 saatin altı toparlanmayı yavaşlatır.']);
  if (wk.days >= P.weeklyDays) tips.push(['trophy', 'Haftalık hedefin tamam! (' + wk.days + '/' + P.weeklyDays + ' gün, ' + wk.min + ' dk)']);
  else tips.push(['target', 'Haftalık hedefe <b>' + remS + ' gün</b> kaldı, haftanın bitmesine ' + wk.left + ' gün var.' + (remS > wk.left ? ' Bu hafta yetişmek zor; hedefini gözden geçirebilirsin.' : '')]);
  const st = streak();
  if (st >= 2) tips.push(['flame', '<b>' + st + ' günlük</b> serin var!' + (todayW.length ? '' : ' Bugün de hareket edersen seri devam eder.')]);
  if (ratio && ratio < 0.7) tips.push(['down', 'Bu hafta yükün normalinin altında. Formunu korumak için bir seans ekleyebilirsin.']);
  const l10 = sorted().slice(0, 10);
  if (l10.length >= 6) {
    const c = {}; l10.forEach(w => (c[w.type] = (c[w.type] || 0) + 1));
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    if (top[1] >= 8) tips.push(['layers', 'Son antrenmanlarının çoğu ' + TYPES[top[0]].ad + '. Farklı bir spor eklemek vücudu dengeli geliştirir.']);
  }
  if (P.goal === 'kas' || P.goal === 'genel') {
    const neg = KAS.filter(g => gl[g] >= 8 && gl[g] !== Infinity);
    if (neg.length) tips.push(['muscle', neg.map(g => GROUPS[g]).join(', ') + ' 8+ gündür çalışılmadı.']);
  }
  if (S.weights.length >= 2) {
    const ws = S.weights.slice().sort((a, b) => (a.date < b.date ? -1 : 1)), lw = ws[ws.length - 1];
    const ref = ws.filter(x => x.date <= addD(t, -30)).pop() || ws[0], dk = lw.kg - ref.kg, dd = diff(lw.date, ref.date);
    if (dd > 0 && Math.abs(dk) >= 0.3) tips.push(['scale', 'Kilon ' + dd + ' günde <b>' + (dk > 0 ? '+' : '') + num(dk) + ' kg</b> değişti.' + (P.goal === 'kilo' && dk < 0 ? ' Harika gidiyorsun!' : '')]);
  }
  tips.push(['bulb', GENEL[(pd(t) / 864e5 | 0) % GENEL.length]]);
  return { plan, tips };
}

/* ---------- Rozetler & rekorlar ---------- */
function badges() {
  const W = S.workouts, n = W.length, km = sum(W, w => w.distance), min = sum(W, w => w.duration), kc = sum(W, w => w.kcal), bs = bestStreak();
  const types = new Set(W.map(w => w.type)).size;
  let weekGoal = false; const seen = {};
  W.forEach(w => { const ws = weekStart(w.date); (seen[ws] = seen[ws] || new Set()).add(w.date); });
  weekGoal = Object.values(seen).some(s => s.size >= S.profile.weeklyDays);
  return [
    ['ilk', 'o', { i: 'leaf' }, 'İlk Adım', 'İlk antrenmanını kaydet', n >= 1],
    ['on', 'o', { t: '10' }, 'Düzenli', '10 antrenman', n >= 10],
    ['elli', 'g', { t: '50' }, 'Kararlı', '50 antrenman', n >= 50],
    ['yuz', 'r', { t: '100' }, 'Efsane', '100 antrenman', n >= 100],
    ['s3', 'o', { t: '3', s: 'GÜN' }, 'Isınma', '3 gün üst üste', bs >= 3],
    ['s7', 'g', { t: '7', s: 'GÜN' }, 'Bir Hafta', '7 gün üst üste', bs >= 7],
    ['s30', 'r', { t: '30', s: 'GÜN' }, 'Durdurulamaz', '30 gün üst üste', bs >= 30],
    ['hedef', 's', { i: 'target' }, 'Hedefçi', 'Haftalık hedefi tamamla', weekGoal],
    ['km50', 'o', { t: '50', s: 'KM' }, 'Yolcu', 'Toplam 50 km', km >= 50],
    ['km250', 'g', { t: '250', s: 'KM' }, 'Gezgin', 'Toplam 250 km', km >= 250],
    ['10k', 'r', { t: '10K' }, '10K', 'Tek seferde 10 km koşu', W.some(w => w.type === 'kosu' && w.distance >= 10)],
    ['h10', 's', { t: '10', s: 'SAAT' }, '10 Saat', 'Toplam 10 saat', min >= 600],
    ['h50', 'g', { t: '50', s: 'SAAT' }, '50 Saat', 'Toplam 50 saat', min >= 3000],
    ['kcal', 'r', { i: 'flame' }, 'Ateş Topu', 'Toplam 10.000 kcal', kc >= 10000],
    ['cesit', 's', { i: 'layers' }, 'Çok Yönlü', '5 farklı spor', types >= 5],
    ['erken', 'g', { i: 'sun' }, 'Erkenci', '08:00 öncesi antrenman', W.some(w => w.time && w.time < '08:00')],
    ['gece', 's', { i: 'moon' }, 'Gece Kuşu', '22:00 sonrası antrenman', W.some(w => w.time && w.time >= '22:00')],
    ['sinav', 'o', { t: '1K', s: 'ŞINAV' }, 'Şınav Ustası', 'Toplam 1000 şınav', sum(W.filter(w => w.type === 'sinav'), w => w.reps) >= 1000],
    ['mekik', 'g', { t: '1K', s: 'MEKİK' }, 'Çelik Karın', 'Toplam 1000 mekik', sum(W.filter(w => w.type === 'mekik'), w => w.reps) >= 1000],
    ['adim10', 'g', { t: '10K', s: 'ADIM' }, 'Adımcı', 'Bir günde 10.000 adım', Object.values(S.health.days).some(d => d.adim >= 10000)],
    ['uzun', 'r', { i: 'clock' }, 'Uzun Soluk', 'Tek seferde 2 saat', W.some(w => w.duration >= 120)],
  ].map(([id, tier, gl, ad, ds, ok]) => ({ id, tier, gl, ad, ds, ok }));
}
function records(W) {
  W = W || S.workouts; const r = {};
  W.forEach(w => {
    if (w.distance > 0) {
      const k = 'km_' + w.type; if (!r[k] || w.distance > r[k].v) r[k] = { v: w.distance, w };
      if (w.type === 'kosu' && w.distance >= 1) { const p = w.duration / w.distance; if (!r.pace || p < r.pace.v) r.pace = { v: p, w }; }
    }
    if (w.reps > 0) { const k = 'reps_' + w.type; if (!r[k] || w.reps > r[k].v) r[k] = { v: w.reps, w }; }
    if (!r.dur || w.duration > r.dur.v) r.dur = { v: w.duration, w };
    (w.exercises || []).forEach(e => (e.sets || []).forEach(s => { const kg = +s.kg || 0; if (kg > 0) { const k = 'ex_' + e.ad.trim().toLowerCase(); if (!r[k] || kg > r[k].v) r[k] = { v: kg, ad: e.ad, w }; } }));
  });
  return r;
}
const paceStr = p => Math.floor(p) + ':' + pad(Math.round((p % 1) * 60)) + ' /km';

/* ---------- Sağlık (Health Connect) ---------- */
/* Sportist'in kendi ölçtüğü saatlik adımlar (telefon sensörü + saat uygulaması) */
let LOCAL = { tel: {}, saat: {}, telAcik: false, sensor: false, telT: 0, saatT: 0 };
function loadLocal() { try { if (A && A.yerelAdim) LOCAL = Object.assign(LOCAL, JSON.parse(A.yerelAdim() || '{}')); } catch (e) {} }
function localHourly(d) {
  const t = (LOCAL.tel || {})[d] || {}, w = (LOCAL.saat || {})[d] || {};
  const tel = [], saat = [], v = [];
  for (let h = 0; h < 24; h++) { const a = Math.round(+t[h] || 0), b = Math.round(+w[h] || 0); tel.push(a); saat.push(b); v.push(Math.max(a, b)); }
  return { tel, saat, v, telVar: tel.some(x => x), saatVar: saat.some(x => x) };
}
const localSum = d => localHourly(d).v.reduce((a, b) => a + b, 0);
const hd = d => {
  const b = (S.health && S.health.days[d]) || {};
  if (b.adim == null) { const l = localSum(d); if (l) return Object.assign({}, b, { adim: l, yerel: true }); }
  return b;
};
const hasLocal = () => Object.keys(LOCAL.tel || {}).length + Object.keys(LOCAL.saat || {}).length > 0;
const hasHealth = () => !!(S.health && Object.keys(S.health.days).length) || hasLocal();
function avgOf(n, k, skipToday) {
  const t = today(); let s = 0, c = 0;
  for (let i = skipToday ? 1 : 0; i < n + (skipToday ? 1 : 0); i++) { const v = hd(addD(t, -i))[k]; if (v) { s += v; c++; } }
  return c ? s / c : 0;
}
const fmtSleep = m => Math.floor(m / 60) + 's ' + pad(Math.round(m % 60)) + 'dk';
const agoTxt = ts => { const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'az önce' : m < 60 ? m + ' dk önce' : Math.round(m / 60) + ' saat önce'; };
function healthCard() {
  const P = S.profile, t = today();
  if (!hasHealth()) {
    if (!(A && A.saglikDurum)) return '';
    return '<div class="card hconn"><div class="hcart">' + ill('yuruyus') + '</div><div><h3 style="margin-bottom:6px">Saatini ve telefonunu bağla</h3>' +
      '<p class="sm mu" style="margin:0 0 12px;line-height:1.45">Adım, nabız, uyku ve saatte kaydettiğin antrenmanlar Health Connect üzerinden buraya gelsin. Öneriler de buna göre ayarlansın.</p>' +
      '<div class="btnrow"><button class="btn primary" data-a="hcLink">' + ui('heart') + 'Sağlık verilerini bağla</button>' + (LOCAL.sensor && !LOCAL.telAcik ? '<button class="btn ghost" data-a="telToggle">' + ui('pin') + 'Telefon adım sayacı</button>' : '') + '</div></div></div>';
  }
  const H = hd(t), st = H.adim || 0, g = P.stepGoal, pct = Math.min(1, st / g), R = 42, C = 2 * Math.PI * R;
  let bars = '', mx = g;
  const ds = []; for (let i = 6; i >= 0; i--) { const d = addD(t, -i); ds.push(d); mx = Math.max(mx, hd(d).adim || 0); }
  bars = ds.map(d => { const v = hd(d).adim || 0; return '<div class="sb" data-a="steps" data-v="' + d + '"><i class="' + (v >= g ? 'ok' : '') + (d === t ? ' tod' : '') + '" style="height:' + Math.max(4, v / mx * 100) + '%"></i><span>' + GUN[dow(d)].charAt(0) + '</span></div>'; }).join('');
  const lastSleep = H.uyku, rhr = H.dinlenik || avgOf(3, 'dinlenik'), hr = H.nabiz;
  const mini = (ic, v, l, c) => '<div class="hm ' + (c || '') + '"><span class="tic">' + ui(ic) + '</span><b>' + v + '</b><span>' + l + '</span></div>';
  return '<div class="card"><h3>Sağlık <span class="mu">' + (S.health.last ? agoTxt(S.health.last) + ' · ' : '') + (A && S.health.linked ? '<a data-a="hcLink" class="lnk">yenile</a>' : '') + '</span></h3>' +
    '<div class="steps" data-a="steps" data-v="' + t + '"><div class="ringbox sm"><svg width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="' + R + '" fill="none" stroke="var(--acs)" stroke-width="10"/>' +
    '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="' + (pct >= 1 ? '#6E9A62' : 'url(#gr2)') + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - pct) + '"/>' +
    '<defs><linearGradient id="gr2"><stop offset="0" stop-color="#E89A7A"/><stop offset="1" stop-color="#C15F3C"/></linearGradient></defs></svg>' +
    '<div class="c"><b>' + num(st, 0) + '</b><span class="sm mu">/ ' + num(g, 0) + '</span></div></div>' +
    '<div class="stepinfo"><div class="lbl2">Bugünkü adım <span class="lnk">detay ›</span></div><div class="sbars">' + bars + '</div>' +
    '<div class="sm mu">' + (H.km ? num(H.km) + ' km · ' : '') + (H.kcal ? num(H.kcal, 0) + ' aktif kcal' : '') + '</div></div></div>' +
    '<div class="hmini">' + mini('heart', rhr ? Math.round(rhr) : '–', 'dinlenik nabız') + mini('bolt', hr || '–', 'ort. nabız') + mini('moon', lastSleep ? fmtSleep(lastSleep) : '–', 'dün gece', lastSleep && lastSleep < 360 ? 'warn' : '') + '</div></div>';
}
function stepsStats(from, t, r) {
  if (!hasHealth()) return '';
  let vals = [], labels = [], hi;
  if (r === 84) {
    for (let i = 0; i < 12; i++) { const a = addD(from, i * 7); let s = 0, c = 0; for (let j = 0; j < 7; j++) { const v = hd(addD(a, j)).adim; if (v) { s += v; c++; } } vals.push(c ? s / c : 0); labels.push(i % 2 ? '' : pd(a).getDate() + '/' + (pd(a).getMonth() + 1)); }
    hi = 11;
  } else {
    for (let i = 0; i < r; i++) { const d = addD(from, i); vals.push(hd(d).adim || 0); labels.push(r === 7 ? GUN[dow(d)] : (i % 5 === 0 ? String(pd(d).getDate()) : '')); }
    hi = r - 1;
  }
  const n = r === 84 ? 84 : r, aS = avgOf(n, 'adim'), aU = avgOf(n, 'uyku'), aR = avgOf(n, 'dinlenik');
  const box = (ic, v, l) => '<div class="hm"><span class="tic">' + ui(ic) + '</span><b>' + v + '</b><span>' + l + '</span></div>';
  return '<div class="card"><h3>Adımlar <button class="chip ac" data-a="steps">' + ui('chart') + 'Detay</button></h3>' + barChart(vals.map(v => Math.round(v / 100) / 10), labels, hi).replace('<svg', '<svg data-k="1"') +
    '<div class="sm mu" style="text-align:right;margin-top:-4px">bin adım</div>' +
    '<div class="hmini" style="margin-top:12px">' + box('pin', aS ? num(aS, 0) : '–', 'ort. adım') + box('moon', aU ? fmtSleep(aU) : '–', 'ort. uyku') + box('heart', aR ? Math.round(aR) : '–', 'ort. dinlenik') + '</div></div>';
}
window.saglikIzin = n => { toast(n > 0 ? ui('heart') + 'Sağlık izinleri verildi, veriler okunuyor…' : 'İzin verilmedi; Health Connect ayarlarından açabilirsin', 3500); };
window.saglikVerisi = d => {
  if (!d) return;
  if (d.hata) {
    if (d.hata === 'izin') { S.health.linked = false; save(); toast('Sağlık izni yok. Bağla düğmesiyle izin verebilirsin', 3500); }
    else if (d.hata === 'yok') toast('Bu cihazda Health Connect yok veya güncellenmeli', 3500);
    else toast('Sağlık verisi okunamadı', 3000);
    if (!sheetOpen()) render(); return;
  }
  const days = S.health.days;
  Object.entries(d.gunler || {}).forEach(([k, v]) => { days[k] = Object.assign({}, days[k] || {}, v); });
  const lim = addD(today(), -180); Object.keys(days).forEach(k => { if (k < lim) delete days[k]; });
  let yeni = 0; const age = +S.profile.age || 30, mx = 220 - age;
  (d.egzersiz || []).forEach(e => {
    if (!e.id || e.dk < 1 || S.hcIgnore.includes(e.id) || S.workouts.some(w => w.hcId === e.id)) return;
    const tm = e.saat || '12:00', mins = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);
    const twin = S.workouts.find(w => !w.hcId && w.date === e.tarih && w.type === e.tur && Math.abs(mins(w.time || '12:00') - mins(tm)) <= 45);
    if (twin) { twin.hcId = e.id; if (e.nabiz) twin.hr = e.nabiz; return; }
    const p = e.nabiz ? e.nabiz / mx : 0, rpe = !p ? 5 : p < .6 ? 3 : p < .7 ? 5 : p < .78 ? 6 : p < .86 ? 7 : 8;
    const type = TYPES[e.tur] ? e.tur : 'diger', dur = Math.round(e.dk);
    S.workouts.push({ id: uid(), hcId: e.id, src: 'hc', date: e.tarih, time: tm, type, duration: dur,
      distance: TYPES[type].km && e.km > 0 ? e.km : 0, reps: 0, rpe, hr: e.nabiz || 0,
      kcal: e.kcal > 0 ? Math.round(e.kcal) : kcalOf(type, dur, rpe), notes: 'Saatten aktarıldı' + (e.baslik ? ' · ' + e.baslik : ''), exercises: [] });
    yeni++;
  });
  (d.kilo || []).forEach(k => { if (!S.weights.some(x => x.date === k.tarih)) S.weights.push({ date: k.tarih, kg: k.kg }); });
  if (d.kilo && d.kilo.length) { const l = d.kilo.slice().sort((a, b) => (a.tarih < b.tarih ? -1 : 1)).pop(); S.profile.weight = l.kg; }
  S.health.linked = true; S.health.last = Date.now(); save();
  if (!sheetOpen()) render();
  if (yeni) toast(ui('heart') + 'Saatten <b>' + yeni + '</b> antrenman aktarıldı', 3500);
};
window.gizlilik = () => openSheet(shTitle('Sağlık verileri') + '<p style="line-height:1.55">Sportist, Health Connect\'ten <b>adım, mesafe, aktif kalori, nabız, dinlenik nabız, uyku, antrenman ve kilo</b> verilerini yalnızca <b>okur</b>.</p><p style="line-height:1.55" class="mu">Veriler sadece bu telefonda, uygulamanın içinde saklanır; hiçbir sunucuya gönderilmez. Bunları önerilerini kişiselleştirmek ve grafiklerini çizmek için kullanır. İzinleri istediğin zaman Health Connect ayarlarından kaldırabilirsin.</p>');

/* ---------- Adım detayı ---------- */
const HOURLY = {};
function stepSheet(d) {
  U.stepSel = d = d || U.stepSel || today();
  const t = today(), P = S.profile, g = P.stepGoal, H = hd(d), st = H.adim || 0, pct = Math.round(st / g * 100);
  // gün şeridi (son 30 gün)
  let mx = g; const days = []; for (let i = 29; i >= 0; i--) { const x = addD(t, -i); days.push(x); mx = Math.max(mx, hd(x).adim || 0); }
  const strip = days.map(x => { const v = hd(x).adim || 0, dd = pd(x); return '<button class="dchip' + (x === d ? ' on' : '') + (v >= g ? ' ok' : '') + '" data-a="steps" data-v="' + x + '"><span>' + (x === t ? 'Bugün' : x === addD(t, -1) ? 'Dün' : GUN[dow(x)]) + '</span><b>' + dd.getDate() + '</b><i><em style="height:' + Math.max(6, v / mx * 100) + '%"></em></i></button>'; }).join('');
  // saatlik
  const hr0 = HOURLY[d], loc = localHourly(d), locVar = loc.telVar || loc.saatVar;
  if (A && A.saglikSaatlik && S.health.linked && (!hr0 || (d === t && Date.now() - hr0.ts > 120000))) A.saglikSaatlik(d);
  const hcIyi = hr0 && !hr0.err && !hr0.kaba && (hr0.v || []).some(x => x);
  let hr = null, hourly = '';
  if (hcIyi) hr = hr0;                                   // Health Connect gerçek saatlik veri
  else if (locVar) hr = { v: loc.v, yerel: true };       // Sportist'in kendi ölçümü
  else if (!A) hourly = '<div class="sm mu">Saatlik dağılım yalnızca telefonda görünür.</div>';
  else if (S.health.linked && !hr0) hourly = '<div class="hload">Saatlik dağılım yükleniyor…</div>';
  else if (hr0 && hr0.kaba) hourly = '<div class="hkaba">' + ui('clock') + '<div><b>Bu gün için saatlik veri yok.</b><br>' + (srcName(hr0.src) || 'Kaynak uygulama') + ' adımları tek parça halinde gönderiyor. Sportist\'in kendi sayacı açıksa saat saat dağılım kaydedilir.</div></div>' + yerelOner(true);
  else hourly = '<div class="sm mu">Bu gün için saatlik adım kaydı yok.</div>' + yerelOner(true);
  if (hr) {
    const a = hr.v, m = Math.max(...a, 1), W = 340, Hh = 120, bw = W / 24;
    let svg = '<svg class="chart" viewBox="0 0 ' + W + ' ' + (Hh + 18) + '">';
    a.forEach((v, i) => { const h = (Hh - 14) * v / m; svg += '<rect x="' + (i * bw + 1.5) + '" y="' + (v ? Hh - h : Hh - 2) + '" width="' + (bw - 3) + '" height="' + (v ? h : 2) + '" rx="3" fill="' + (v ? (v === m ? '#C15F3C' : '#EDB89E') : 'var(--bd)') + '"/>'; if (i % 6 === 0) svg += '<text x="' + (i * bw + 1) + '" y="' + (Hh + 14) + '">' + pad(i) + ':00</text>'; });
    svg += '</svg>';
    const pk = a.indexOf(m), act = a.filter(v => v >= 250).length;
    const kaynak = hr.yerel ? 'Sportist ölçümü · ' + [loc.telVar ? 'telefon' : '', loc.saatVar ? 'saat' : ''].filter(Boolean).join(' + ') + (!H.yerel && H.adim ? ' (günlük toplam Health Connect\'ten)' : '') : (hr.src ? srcName(hr.src) + ' · ' + hr.n + ' kayıt' : '');
    hourly = svg + (kaynak ? '<div class="sm mu" style="margin-top:4px">Kaynak: ' + kaynak + '</div>' : '') + '<div class="hfacts"><span>' + ui('bolt') + 'En hareketli: <b>' + pad(pk) + ':00–' + pad((pk + 1) % 24) + ':00</b> (' + num(m, 0) + ')</span><span>' + ui('clock') + '<b>' + act + ' saat</b> aktif (250+ adım)</span></div>';
  }
  const prev = hd(addD(d, -1)).adim, avg30 = avgOf(30, 'adim'), dif = prev != null ? st - prev : null;
  const cell = (ic, v, l) => '<div class="hm"><span class="tic">' + ui(ic) + '</span><b>' + v + '</b><span>' + l + '</span></div>';
  const ws = (byDate()[d] || []).slice().sort((a, b) => (a.time < b.time ? -1 : 1));
  const R = 54, C = 2 * Math.PI * R, pc = Math.min(1, st / g);
  const html = shTitle('Adımlar') +
    '<div class="dstrip" id="dstrip">' + strip + '</div>' +
    '<div class="sbig"><div class="ringbox big"><svg width="130" height="130" viewBox="0 0 130 130"><circle cx="65" cy="65" r="' + R + '" fill="none" stroke="var(--acs)" stroke-width="12"/><circle cx="65" cy="65" r="' + R + '" fill="none" stroke="' + (pc >= 1 ? '#6E9A62' : '#D97757') + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - pc) + '" transform="rotate(-90 65 65)"/></svg><div class="c">' + ill('yuruyus') + '</div></div>' +
    '<div><div class="sm mu">' + (d === t ? 'Bugün' : d === addD(t, -1) ? 'Dün' : '') + ' ' + fmtDay(d) + '</div><div class="snum">' + num(st, 0) + '<span> adım</span></div>' +
    '<div class="sbadges"><span class="gtag' + (pct >= 100 ? ' ok' : '') + '">' + ui(pct >= 100 ? 'check' : 'target') + 'hedefin %' + pct + '</span>' +
    (dif != null && d !== days[0] ? '<span class="gtag">' + ui(dif >= 0 ? 'right' : 'down') + (dif >= 0 ? '+' : '') + num(dif, 0) + ' önceki güne göre</span>' : '') + '</div>' +
    '<div class="sm mu" style="margin-top:6px">30 günlük ortalama ' + num(avg30, 0) + ' adım</div></div></div>' +
    '<div class="card flat"><h3>Saat saat</h3>' + hourly + '</div>' +
    '<div class="hmini six">' + cell('pin', H.km ? num(H.km) + ' km' : '–', 'mesafe') + cell('flame', H.kcal ? num(H.kcal, 0) : '–', 'aktif kcal') + cell('moon', H.uyku ? fmtSleep(H.uyku) : '–', 'o gece uyku') +
    cell('heart', H.dinlenik || '–', 'dinlenik nabız') + cell('bolt', H.nabiz || '–', 'ort. nabız') + cell('spark', H.nabizMax || '–', 'en yüksek nabız') + '</div>' +
    '<div class="card flat"><h3>O günkü antrenmanlar</h3>' + (ws.length ? ws.map(woRow).join('') : '<div class="sm mu">Bu gün antrenman kaydı yok.</div>') + '</div>';
  const keep = sheetOpen() && $('#dstrip') ? $('.sheet').scrollTop : null;
  $('#sheetBody').innerHTML = html; $('#sheet').classList.add('on');
  if (keep !== null) $('.sheet').scrollTop = keep; else $('.sheet').scrollTop = 0;
  const on = $('#dstrip .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
}
const srcName = p => (p || '').startsWith('com.android.healthconnect') ? 'Telefon' : ({ 'com.sec.android.app.shealth': 'Samsung Health', 'com.google.android.apps.fitness': 'Google Fit', 'com.google.android.apps.healthdata': 'Health Connect', 'android': 'Telefon' })[p] || p;
function yerelOner(kisa) {
  if (!A || !A.telefonAdim) return '';
  const tel = LOCAL.sensor ? (LOCAL.telAcik ? '' : '<button class="btn ghost" data-a="telToggle">' + ui('pin') + 'Telefon adım sayacını aç</button>') : '';
  const saat = LOCAL.saatT ? '' : '<div class="sm mu" style="margin-top:8px">Galaxy Watch / Wear OS saatine <b>Sportist saat uygulamasını</b> kurarsan saatin adımları da saat saat gelir.</div>';
  if (!tel && !saat) return '';
  return '<div style="margin-top:' + (kisa ? 12 : 0) + 'px">' + tel + saat + '</div>';
}
window.yerelYenile = f => {
  loadLocal();
  if (f == 1) toast(ui('pin') + 'Telefon adım sayacı açıldı; saat saat kayıt başladı', 3500);
  if (f == -1) toast('Adım sayacı için izin verilmedi', 3000);
  if (sheetOpen() && $('#dstrip') && U.stepSel) stepSheet(U.stepSel); else if (!sheetOpen()) render();
};
window.saatlikAdim = o => {
  if (!o || !o.tarih) return;
  HOURLY[o.tarih] = o.hata ? { err: 1, ts: Date.now() } : { v: (o.saatler || []).map(Number), kaba: !!o.kaba, src: o.kaynak || '', n: o.kayit || 0, ort: o.ortDk || 0, ts: Date.now() };
  if (sheetOpen() && $('#dstrip') && U.stepSel === o.tarih) stepSheet(o.tarih);
};

/* ---------- Tema ---------- */
function applyTheme() {
  const th = S.profile.theme;
  let dark = th === 'dark';
  if (th === 'auto') dark = A && A.isNight ? A.isNight() : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (A && A.setBars) A.setBars(dark ? '#000000' : '#FAF9F5', !dark);
}
window.temaYenile = applyTheme;
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) {}

/* ---------- Genel UI ---------- */
const icon = p => '<svg class="i" viewBox="0 0 24 24">' + p + '</svg>';
function renderNav() {
  const tab = (k, ad, p) => k === 'add'
    ? '<button class="tab fab" data-a="add" aria-label="Ekle">' + icon(p) + '</button>'
    : '<button class="tab ' + (U.tab === k ? 'on' : '') + '" data-a="tab" data-v="' + k + '">' + icon(p) + '<span>' + ad + '</span></button>';
  $('#tabbar').innerHTML = NAV.map(n => tab(...n)).join('');
  $('.side [data-a=add]').innerHTML = ui('plus') + 'Antrenman ekle'; $('.side [data-a=timer]').innerHTML = ui('timer') + 'Zamanlayıcı';
  $('#sidenav').innerHTML = NAV.filter(n => n[0] !== 'add').map(n => tab(...n)).join('');
}
function render() {
  renderNav();
  const v = { home: vHome, cal: vCal, stats: vStats, prof: vProf }[U.tab]();
  $('#view').innerHTML = v + miniTimer() + (RUN.data && RUN.data.aktif && !RUN.on ? '<button class="miniTimer run" data-a="runOpen">' + ill(RUN.tur || 'kosu', 'w') + '<span>' + num((RUN.data.mesafe || 0) / 1000, 2) + ' km</span></button>' : '');
  widgetPush();
}
let toastT;
function toast(m, ms) { const t = $('#toast'); t.innerHTML = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2600); }
function confetti() {
  const c = $('#confetti'), cols = ['#D97757', '#F0A486', '#C15F3C', '#F6E3D9', '#E8B04B', '#6A9B5E'];
  for (let i = 0; i < 70; i++) {
    const e = document.createElement('i');
    e.style.left = Math.random() * 100 + 'vw'; e.style.background = cols[i % cols.length];
    e.style.animationDuration = 1.6 + Math.random() * 1.6 + 's'; e.style.animationDelay = Math.random() * 0.4 + 's';
    c.appendChild(e); setTimeout(() => e.remove(), 3800);
  }
}
function openSheet(html) { $('#sheetBody').innerHTML = html; $('#sheet').classList.add('on'); $('.sheet').scrollTop = 0; }
function closeSheet() { $('#sheet').classList.remove('on'); F = null; if ($('#dstrip')) { U.stepSel = null; } }
const sheetOpen = () => $('#sheet').classList.contains('on');
const shTitle = t => '<div class="sh-title"><h2 class="serif">' + t + '</h2><button class="x" data-a="closeSheet">' + ui('x') + '</button></div>';
function ask(title, msg, okTxt, danger) {
  return new Promise(res => {
    ask.res = res;
    openSheet(shTitle(title) + '<p class="mu" style="margin:0 0 18px;line-height:1.5">' + msg + '</p><div class="btnrow"><button class="btn ghost flex1" data-a="askNo">Vazgeç</button><button class="btn ' + (danger ? 'danger' : 'primary') + ' flex1" data-a="askYes">' + okTxt + '</button></div>');
  });
}

/* ---------- Görünümler ---------- */
function woRow(w) {
  const T = TYPES[w.type] || { ad: w.type };
  const sub = [w.time, w.reps ? w.reps + ' tekrar' : '', w.distance ? num(w.distance) + ' km' : '', w.exercises && w.exercises.length ? w.exercises.length + ' hareket' : '', RPE[w.rpe]].filter(Boolean).join(' · ');
  return '<div class="wo" data-a="detail" data-v="' + w.id + '"><div class="ic">' + ill(w.type) + '</div><div class="t"><b>' + esc(T.ad) + '</b><span>' + esc(sub) + '</span></div><div class="r"><b>' + fmtMin(w.duration) + '</b>' + w.kcal + ' kcal</div></div>';
}
const empty = (kind, txt) => '<div class="empty">' + emptyArt(kind) + '<div>' + txt + '</div></div>';
const stat = (ic, val, lbl) => '<div class="st"><div class="ic">' + ui(ic) + '</div><div><b>' + val + '</b><span class="sm mu">' + lbl + '</span></div></div>';
function challenges() {
  const t = today(), ms = t.slice(0, 8) + '01', M = inRange(ms, t), d = new Date(), dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const P = S.profile, days = new Set(M.map(w => w.date)).size, dayT = Math.max(8, Math.round(P.weeklyDays * dim / 7));
  const list = [
    ['cal', 'Aktif gün', days, dayT, ' gün'],
    ['clock', 'Toplam süre', sum(M, w => w.duration), Math.round(P.weeklyMin * dim / 7 / 30) * 30, ' dk'],
    ['muscle', 'Şınav', sum(M.filter(w => w.type === 'sinav'), w => w.reps), 500, ''],
    ['spark', 'Mekik', sum(M.filter(w => w.type === 'mekik'), w => w.reps), 500, ''],
    ['flame', 'Yakılan', sum(M, w => w.kcal), 6000, ' kcal'],
  ];
  if (hasHealth()) { let st = 0; for (let k = ms; k <= t; k = addD(k, 1)) st += hd(k).adim || 0; list.unshift(['pin', 'Adım', st, P.stepGoal * dim, '']); }
  return '<div class="card"><h3>' + AY[d.getMonth()] + ' meydan okumaları <span class="mu">' + (dim - d.getDate()) + ' gün kaldı</span></h3>' +
    list.map(([ic, ad, v, hd, u]) => { const pc = Math.min(100, Math.round(v / hd * 100)); return '<div class="chal' + (pc >= 100 ? ' done' : '') + '"><div class="ic">' + ui(pc >= 100 ? 'check' : ic) + '</div><div class="t"><div class="row"><b>' + ad + '</b><span>' + num(v, 0) + ' / ' + num(hd, 0) + u + '</span></div><div class="bar"><i style="width:' + pc + '%"></i></div></div></div>'; }).join('') + '</div>';
}
function vHome() {
  const P = S.profile, t = today(), { plan, tips } = oneri(), wk = weekInfo(), st = streak(), m = byDate();
  const hr = new Date().getHours(), selam = hr < 6 ? 'İyi geceler' : hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar';
  const stories = GUN.map((g, i) => {
    const d = addD(wk.ws, i), ws = m[d] || [], main = ws.slice().sort((a, b) => b.duration - a.duration)[0];
    const inner = main ? ill(main.type) : d === t ? '<span class="sic">' + ui('plus') + '</span>' : d < t ? '<span class="sic mu">' + ui('zz') + '</span>' : '';
    return '<button class="story ' + (ws.length ? 'done ' : '') + (d === t ? 'today' : '') + '" data-a="goDay" data-v="' + d + '"><div class="ring"><div class="in">' + inner + '</div></div>' + g + '</button>';
  }).join('');
  const pct = Math.min(1, wk.min / Math.max(1, P.weeklyMin)), R = 50, C = 2 * Math.PI * R;
  const T = TYPES[plan.type];
  const freq = {}; S.workouts.forEach(w => (freq[w.type] = (freq[w.type] || 0) + 1));
  const quick = Object.keys(TYPES).sort((a, b) => (freq[b] || 0) - (freq[a] || 0)).slice(0, 10);
  const todayW = (m[t] || []).slice().sort((a, b) => (a.time < b.time ? 1 : -1));

  const heroCard = '<div class="card hero"><div class="heroart">' + ill(plan.type, 'w') + '</div><div class="lbl">' + ui(plan.done ? 'check' : 'spark') + (plan.done ? 'Bugün' : 'Bugünün önerisi') + '</div>' +
    '<h2 class="serif">' + esc(plan.title) + '</h2><p>' + plan.why + '</p>' +
    (plan.done ? '' : '<div class="tags"><span class="tag">' + ui('clock') + plan.duration + ' dk</span><span class="tag">' + ui('bolt') + RPE[plan.rpe] + '</span><span class="tag">' + ui('flame') + '~' + kcalOf(plan.type, plan.duration, plan.rpe) + ' kcal</span></div>') +
    (plan.list.length ? '<ul>' + plan.list.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
    '<div class="row"><button class="btn white flex1" data-a="startPlan">' + ui('play') + 'Başlat</button><button class="btn glass flex1" data-a="logPlan">' + ui('check') + 'Kaydet</button></div></div>';

  const weekCard = '<div class="card"><h3>Bu hafta <span class="mu">hedef ' + P.weeklyDays + ' gün · ' + P.weeklyMin + ' dk</span></h3><div class="week">' +
    '<div class="ringbox"><svg width="118" height="118" viewBox="0 0 118 118"><circle cx="59" cy="59" r="' + R + '" fill="none" stroke="var(--acs)" stroke-width="12"/>' +
    '<circle cx="59" cy="59" r="' + R + '" fill="none" stroke="url(#gr)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - pct) + '"/>' +
    '<defs><linearGradient id="gr"><stop offset="0" stop-color="#E89A7A"/><stop offset="1" stop-color="#C15F3C"/></linearGradient></defs></svg>' +
    '<div class="c"><b>' + Math.round(pct * 100) + '%</b><span class="sm mu">' + wk.min + ' dk</span></div></div>' +
    '<div class="stats3">' + stat('cal', wk.days + ' / ' + P.weeklyDays, 'aktif gün') + stat('flame', num(wk.kcal, 0), 'kcal') + stat('pin', num(wk.km) + ' km', 'mesafe') + '</div></div></div>';

  const quickCard = '<div class="card"><h3>Hızlı ekle <button class="chip" data-a="add">Tümü</button></h3><div class="quick">' + quick.map(k => '<button class="qb" data-a="addType" data-v="' + k + '">' + ill(k) + '<span>' + TYPES[k].ad + '</span></button>').join('') + '</div></div>';
  const tipsCard = '<div class="card"><h3>Koç notları</h3>' + tips.slice(0, 3).map(x => '<div class="tip"><span class="tic">' + ui(x[0]) + '</span><div>' + x[1] + '</div></div>').join('') + '</div>';
  const todayCard = '<div class="card"><h3>Bugün <span class="mu">' + fmtDay(t) + '</span></h3>' + (todayW.length ? todayW.map(woRow).join('') : empty('rest', 'Bugün henüz kayıt yok.')) + '</div>';

  return '<div class="top"><div><div class="mu sm">' + selam + '</div><h1 class="serif">' + esc(P.name || 'Sporcu') + '</h1></div><span class="chip ac">' + ui('flame') + st + ' gün seri</span></div>' +
    '<div class="stories">' + stories + '</div>' +
    '<div class="g2"><div>' + heroCard + programCard() + healthCard() + todayCard + challenges() + '</div><div>' + weekCard + quickCard + tipsCard + '</div></div>';
}
function vCal() {
  const [yy, mm] = U.calM.split('-').map(Number), first = new Date(yy, mm - 1, 1), days = new Date(yy, mm, 0).getDate(), off = (first.getDay() + 6) % 7, m = byDate(), t = today();
  let cells = GUN.map(g => '<div class="dn">' + g + '</div>').join('');
  for (let i = 0; i < off; i++) cells += '<div class="d out"></div>';
  let mMin = 0, mN = 0, mDays = 0;
  for (let d = 1; d <= days; d++) {
    const s = yy + '-' + pad(mm) + '-' + pad(d), ws = m[s] || [], mn = sum(ws, w => w.duration);
    if (ws.length) { mMin += mn; mN += ws.length; mDays++; }
    const lv = !ws.length ? '' : mn < 20 ? 'l1' : mn < 45 ? 'l2' : mn < 75 ? 'l3' : 'l4';
    cells += '<div class="d ' + lv + (s === t ? ' tod' : '') + (s === U.sel ? ' sel' : '') + '" data-a="selDay" data-v="' + s + '">' + d + (ws.length > 1 ? '<span class="dots">' + '•'.repeat(Math.min(3, ws.length)) + '</span>' : '') + '</div>';
  }
  const selW = (m[U.sel] || []).slice().sort((a, b) => (a.time < b.time ? 1 : -1));
  const recent = sorted().slice(0, 15);
  return '<div class="top"><h1 class="serif">Takvim</h1><span class="chip">' + ui('cal') + mDays + ' aktif gün</span></div>' +
    '<div class="g2"><div><div class="card"><div class="calhead"><button data-a="mon" data-v="-1">' + ui('left') + '</button><b class="serif" style="font-size:19px">' + AY[mm - 1] + ' ' + yy + '</b><button data-a="mon" data-v="1">' + ui('right') + '</button></div>' +
    '<div class="cal">' + cells + '</div><div class="legend">Az <i style="background:var(--bg)"></i><i style="background:#F6E3D9"></i><i style="background:#EDB89E"></i><i style="background:#E08F6D"></i><i style="background:#C15F3C"></i> Çok</div>' +
    '<div class="tiles" style="margin:14px 0 0;grid-template-columns:repeat(3,1fr)"><div class="tile"><span>Seans</span><b>' + mN + '</b></div><div class="tile"><span>Süre</span><b>' + fmtMin(mMin) + '</b></div><div class="tile"><span>Ortalama</span><b>' + (mN ? Math.round(mMin / mN) : 0) + ' dk</b></div></div></div></div>' +
    '<div><div class="card"><h3>' + fmtDay(U.sel) + ' <button class="chip ac" data-a="addOn" data-v="' + U.sel + '">' + ui('plus') + 'Ekle</button></h3>' + (selW.length ? selW.map(woRow).join('') : empty('cal', 'Bu gün kayıt yok.')) + '</div>' +
    '<div class="card"><h3>Son antrenmanlar</h3>' + (recent.length ? recent.map(w => '<div class="sm mu" style="margin-top:8px">' + relDay(w.date) + '</div>' + woRow(w)).join('') : empty('cal', 'Henüz antrenman yok.')) + '</div></div></div>';
}
function barChart(vals, labels, hi, unit) {
  const W = 340, H = 170, pb = 22, pt = 18, max = Math.max(...vals, 1), n = vals.length, bw = W / n;
  let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E08F6D"/><stop offset="1" stop-color="#C15F3C"/></linearGradient></defs>';
  vals.forEach((v, i) => {
    const h = (H - pb - pt) * v / max, x = i * bw + bw * 0.18, w = bw * 0.64, y = H - pb - h;
    s += '<rect x="' + x + '" y="' + (v ? y : H - pb - 3) + '" width="' + w + '" height="' + (v ? h : 3) + '" rx="' + Math.min(6, w / 2) + '" fill="' + (v ? (i === hi ? 'url(#bg1)' : '#EDB89E') : 'var(--bd)') + '"/>';
    if (v && n <= 12) s += '<text x="' + (x + w / 2) + '" y="' + (y - 5) + '" text-anchor="middle">' + Math.round(v) + '</text>';
    if (labels[i]) s += '<text x="' + (x + w / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + labels[i] + '</text>';
  });
  return s + '</svg>';
}
function lineChart(pts) {
  const W = 340, H = 150, p = 24, xs = pts.map(q => pd(q.date).getTime()), ys = pts.map(q => q.kg);
  const x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1, y0 = Math.min(...ys) - 0.5, y1 = Math.max(...ys) + 0.5;
  const X = x => p + (W - 2 * p) * (x1 === x0 ? 0.5 : (x - x0) / (x1 - x0)), Y = y => H - p - (H - 2 * p) * (y - y0) / (y1 - y0);
  const path = pts.map((q, i) => (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(q.kg).toFixed(1)).join(' ');
  let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '"><path d="' + path + '" fill="none" stroke="#D97757" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  pts.forEach((q, i) => { s += '<circle cx="' + X(xs[i]) + '" cy="' + Y(q.kg) + '" r="4" fill="var(--card)" stroke="#D97757" stroke-width="2.5"/>'; });
  const f = pts[0], l = pts[pts.length - 1];
  s += '<text x="' + X(xs[0]) + '" y="' + (Y(f.kg) - 9) + '" text-anchor="start">' + num(f.kg) + '</text><text x="' + X(xs[xs.length - 1]) + '" y="' + (Y(l.kg) - 9) + '" text-anchor="end">' + num(l.kg) + ' kg</text>';
  return s + '</svg>';
}
function vStats() {
  const t = today(), r = U.range;
  let vals = [], labels = [], from, hi;
  if (r === 84) {
    const ws0 = addD(weekStart(t), -77); from = ws0;
    for (let i = 0; i < 12; i++) { const a = addD(ws0, i * 7); vals.push(sum(inRange(a, addD(a, 6)), w => w.duration)); labels.push(i % 2 ? '' : pd(a).getDate() + '/' + (pd(a).getMonth() + 1)); }
    hi = 11;
  } else {
    from = addD(t, -(r - 1)); const m = byDate();
    for (let i = 0; i < r; i++) { const d = addD(from, i); vals.push(sum(m[d] || [], w => w.duration)); labels.push(r === 7 ? GUN[dow(d)] : (i % 5 === 0 ? String(pd(d).getDate()) : '')); }
    hi = r - 1;
  }
  const W = inRange(from, t), ses = W.length, min = sum(W, w => w.duration), kc = sum(W, w => w.kcal), km = sum(W, w => w.distance);
  const tc = {}; W.forEach(w => (tc[w.type] = (tc[w.type] || 0) + w.duration));
  const te = Object.entries(tc).sort((a, b) => b[1] - a[1]), tmax = te.length ? te[0][1] : 1;
  const gl = groupLast(), lvl = {}; Object.keys(gl).forEach(g => (lvl[g] = gl[g] <= 2 ? 3 : gl[g] <= 5 ? 2 : gl[g] <= 10 ? 1 : 0));
  const ago = g => gl[g] === Infinity ? 'hiç' : gl[g] === 0 ? 'bugün' : gl[g] + ' gün önce';
  const R = records(), prs = [];
  if (R.km_kosu) prs.push([ill('kosu'), 'En uzun koşu', num(R.km_kosu.v) + ' km']);
  if (R.pace) prs.push([ill('kosu'), 'En iyi koşu temposu', paceStr(R.pace.v)]);
  if (R.km_bisiklet) prs.push([ill('bisiklet'), 'En uzun bisiklet', num(R.km_bisiklet.v) + ' km']);
  if (R.km_yuzme) prs.push([ill('yuzme'), 'En uzun yüzme', num(R.km_yuzme.v) + ' km']);
  if (R.km_yuruyus) prs.push([ill('yuruyus'), 'En uzun yürüyüş', num(R.km_yuruyus.v) + ' km']);
  if (R.reps_sinav) prs.push([ill('sinav'), 'En çok şınav (tek seferde)', R.reps_sinav.v + ' tekrar']);
  if (R.reps_mekik) prs.push([ill('mekik'), 'En çok mekik (tek seferde)', R.reps_mekik.v + ' tekrar']);
  if (R.dur) prs.push(['<span class="pic">' + ui('clock') + '</span>', 'En uzun antrenman', fmtMin(R.dur.v)]);
  prs.push(['<span class="pic">' + ui('flame') + '</span>', 'En uzun seri', bestStreak() + ' gün']);
  Object.keys(R).filter(k => k.startsWith('ex_')).map(k => R[k]).sort((a, b) => b.v - a.v).slice(0, 6).forEach(x => prs.push([ill('fitness'), esc(x.ad), num(x.v) + ' kg']));
  const wts = S.weights.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-20);
  const tile = (ic, v, l) => '<div class="tile"><span class="tic">' + ui(ic) + '</span><b>' + v + '</b><span>' + l + '</span></div>';

  return '<div class="top"><h1 class="serif">İstatistik</h1><button class="chip ac" data-a="share">' + ui('share') + 'Paylaş</button></div>' +
    '<div class="seg"><button class="' + (r === 7 ? 'on' : '') + '" data-a="range" data-v="7">7 gün</button><button class="' + (r === 30 ? 'on' : '') + '" data-a="range" data-v="30">30 gün</button><button class="' + (r === 84 ? 'on' : '') + '" data-a="range" data-v="84">12 hafta</button></div>' +
    '<div class="tiles">' + tile('medal', ses, 'seans') + tile('clock', fmtMin(min), 'toplam süre') + tile('flame', num(kc, 0), 'kcal') + tile('pin', num(km), 'km') + '</div>' +
    '<div class="g2"><div><div class="card"><h3>Süre (dk) <span class="mu">' + (r === 84 ? 'haftalık' : 'günlük') + '</span></h3>' + barChart(vals, labels, hi) + '</div>' +
    '<div class="card"><h3>Spor dağılımı</h3>' + (te.length ? te.map(([k, v]) => '<div class="hb">' + ill(k) + '<div style="flex:1"><div class="sm" style="margin-bottom:5px">' + TYPES[k].ad + '</div><div class="bar"><i style="width:' + (v / tmax * 100) + '%"></i></div></div><span class="v">' + fmtMin(v) + '</span></div>').join('') : empty('cal', 'Bu dönemde kayıt yok.')) + '</div>' +
    (wts.length >= 2 ? '<div class="card"><h3>Kilo <span class="mu">son ' + wts.length + ' ölçüm</span></h3>' + lineChart(wts) + '</div>' : '') + '</div>' +
    '<div>' + stepsStats(from, t, r) + '<div class="card"><h3>Kas haritası <span class="mu">son çalışma</span></h3><div class="bmwrap">' + bodyMap(lvl) +
    '<div class="bmlist">' + KAS.map(g => '<div class="bml"><i class="lv' + lvl[g] + '"></i><b>' + GROUPS[g] + '</b><span>' + ago(g) + '</span></div>').join('') +
    '<div class="bml"><i class="lv' + lvl.kardiyo + '"></i><b>Kardiyo</b><span>' + ago('kardiyo') + '</span></div><div class="bml"><i class="lv' + lvl.esneklik + '"></i><b>Esneklik</b><span>' + ago('esneklik') + '</span></div></div></div>' +
    '<div class="legend"><i style="background:#D97757"></i>0–2 gün <i style="background:#EDB89E"></i>3–5 <i style="background:#F6E3D9"></i>6–10 <i style="background:var(--bm0)"></i>dinlenmiş</div></div>' +
    strengthCard() + '<div class="card"><h3>Kişisel rekorlar</h3>' + (S.workouts.length ? prs.map(p => '<div class="pr">' + p[0] + '<span class="t">' + p[1] + '</span><b>' + p[2] + '</b></div>').join('') : empty('cal', 'Antrenman ekledikçe rekorların burada görünecek.')) + '</div></div></div>';
}
function heatmap() {
  const t = today(), end = addD(weekStart(t), 6), start = addD(weekStart(t), -7 * 17), m = byDate();
  let cols = '';
  for (let w = 0; w < 18; w++) {
    let c = '<div class="hcol">';
    for (let d = 0; d < 7; d++) {
      const s = addD(start, w * 7 + d), mn = sum(m[s] || [], x => x.duration);
      const lv = s > t ? 'fut' : !mn ? '' : mn < 20 ? 'l1' : mn < 45 ? 'l2' : mn < 75 ? 'l3' : 'l4';
      c += '<i class="' + lv + '" title="' + s + '"></i>';
    }
    cols += c + '</div>';
  }
  return '<div class="card"><h3>Aktivite <span class="mu">son 18 hafta</span></h3><div class="heat">' + cols + '</div></div>';
}
function vProf() {
  const P = S.profile, B = badges(), got = B.filter(b => b.ok).length, tot = sum(S.workouts, w => w.duration);
  const bmi = P.height ? P.weight / Math.pow(P.height / 100, 2) : 0;
  const rem = P.reminder;
  const row = (ic, lbl, ctl) => '<div class="set"><span class="l"><span class="tic">' + ui(ic) + '</span>' + lbl + '</span>' + ctl + '</div>';
  return '<div class="top"><h1 class="serif">Profil</h1><button class="chip" data-a="share">' + ui('share') + 'Haftamı paylaş</button></div>' +
    '<div class="prof"><div class="avatar"><div>' + esc((P.name || 'S').trim().charAt(0).toLocaleUpperCase('tr')) + '</div></div><div style="flex:1"><h2 class="serif" style="font-size:22px;margin-bottom:10px">' + esc(P.name || 'Sporcu') + ' <span class="gtag">' + ui(GOALS[P.goal][0]) + GOALS[P.goal][1] + '</span></h2>' +
    '<div class="pstats"><div><b>' + S.workouts.length + '</b><span>antrenman</span></div><div><b>' + Math.round(tot / 60) + '</b><span>saat</span></div><div><b>' + got + '</b><span>rozet</span></div></div></div></div>' +
    '<div class="g2"><div><div class="card"><h3>Rozetler <span class="mu">' + got + ' / ' + B.length + '</span></h3><div class="badges">' + B.map(b => '<div class="badge ' + (b.ok ? '' : 'lock') + '" data-a="badge" data-v="' + b.id + '">' + medal(b.tier, b.gl, !b.ok) + '<span>' + b.ad + '</span></div>').join('') + '</div></div>' +
    heatmap() +
    '<div class="card"><h3>Hedefim</h3><div class="goals">' + Object.entries(GOALS).map(([k, g]) => '<button class="goal ' + (P.goal === k ? 'on' : '') + '" data-a="goal" data-v="' + k + '"><span class="gi">' + ui(g[0]) + '</span>' + g[1] + '</button>').join('') + '</div>' +
    row('cal', 'Haftalık gün', '<div class="stepper"><button data-a="wd" data-v="-1">−</button><b>' + P.weeklyDays + '</b><button data-a="wd" data-v="1">+</button></div>') +
    row('clock', 'Haftalık dakika', '<div class="stepper"><button data-a="wm" data-v="-15">−</button><b>' + P.weeklyMin + '</b><button data-a="wm" data-v="15">+</button></div>') + '</div></div>' +
    '<div><div class="card"><h3>Vücut <span class="mu">' + (bmi ? 'VKİ ' + num(bmi) : '') + '</span></h3>' +
    row('user', 'Adın', '<input data-p="name" value="' + esc(P.name) + '" placeholder="Adın">') +
    row('scale', 'Kilo (kg)', '<div style="display:flex;gap:8px"><input type="number" step="0.1" inputmode="decimal" data-p="weight" value="' + P.weight + '" style="max-width:90px"><button class="btn ghost" style="padding:8px 12px" data-a="logWeight">Kaydet</button></div>') +
    row('ruler', 'Boy (cm)', '<input type="number" inputmode="numeric" data-p="height" value="' + P.height + '">') +
    row('cake', 'Yaş', '<input type="number" inputmode="numeric" data-p="age" value="' + P.age + '">') + '</div>' +
    '<div class="card"><h3>Ayarlar</h3>' +
    row('palette', 'Tema', '<select data-p="theme"><option value="auto"' + (P.theme === 'auto' ? ' selected' : '') + '>Otomatik</option><option value="light"' + (P.theme === 'light' ? ' selected' : '') + '>Açık</option><option value="dark"' + (P.theme === 'dark' ? ' selected' : '') + '>Koyu</option></select>') +
    (A ? row('bell', 'Günlük hatırlatma', '<div style="display:flex;gap:10px;align-items:center"><input type="time" data-p="remTime" value="' + pad(rem.h) + ':' + pad(rem.m) + '" style="max-width:110px"><button class="sw ' + (rem.on ? 'on' : '') + '" data-a="remToggle"></button></div>') +
      '<div class="sm mu" style="margin:-4px 0 6px 44px">O gün antrenman kaydettiysen bildirim gelmez.</div>' : '') +
    (A && A.saglikDurum ? row('heart', 'Sağlık verileri', '<div class="btnrow" style="flex-wrap:nowrap"><button class="btn ghost" style="padding:8px 12px" data-a="hcSettings">' + ui('edit') + '</button><button class="btn ghost" data-a="hcLink">' + (S.health.linked ? 'Yenile' : 'Bağla') + '</button></div>') : '') +
    (A && A.telefonAdim && LOCAL.sensor ? row('pin', 'Telefon adım sayacı', '<button class="sw ' + (LOCAL.telAcik ? 'on' : '') + '" data-a="telToggle"></button>') : '') +
    (A && A.yerelAdim ? row('clock', 'Saat uygulaması', '<span class="sm mu">' + (LOCAL.saatT ? 'son veri ' + agoTxt(LOCAL.saatT) : 'bağlı değil') + '</span>') : '') +
    row('pin', 'Günlük adım hedefi', '<div class="stepper"><button data-a="sg" data-v="-500">−</button><b>' + num(P.stepGoal, 0) + '</b><button data-a="sg" data-v="500">+</button></div>') +
    row('spark', 'Sesli koç', '<button class="sw ' + (P.voice !== false ? 'on' : '') + '" data-a="voiceToggle"></button>') +
    row('save', 'Yedekle', '<button class="btn ghost" data-a="export">Dışa aktar</button>') +
    row('open', 'Geri yükle', '<button class="btn ghost" data-a="import">İçe aktar</button>') +
    row('trash', 'Tüm verileri sil', '<button class="btn danger" data-a="reset">Sıfırla</button>') + '</div>' +
    '<p class="sm mu" style="text-align:center">Sportist · veriler sadece bu cihazda saklanır</p></div></div>';
}

/* ---------- Ekleme formu ---------- */
let F = null;
function openAdd(pre) {
  pre = pre || {};
  if (!pre.type) {
    openSheet(shTitle('Ne yaptın?') + '<div class="types">' + Object.entries(TYPES).map(([k, T]) => '<button class="ty" data-a="pickType" data-v="' + k + '">' + ill(k) + '<span>' + T.ad + '</span></button>').join('') + '</div>');
    openAdd.date = pre.date; return;
  }
  F = Object.assign({ id: null, date: today(), time: nowHM(), duration: TYPES[pre.type].adet ? 5 : 30, reps: '', distance: '', rpe: 5, notes: '', exercises: [] }, JSON.parse(JSON.stringify(pre)));
  if (F.type === 'fitness' && !F.exercises.length && pre.list && pre.list.length) {
    F.exercises = pre.list.map(s => { const ad = s.split(' — ')[0], e = EXS.find(x => x.ad === ad); const rp = (s.match(/×(\d+)/) || [])[1] || 10; const n = +((s.match(/(\d)×/) || [])[1] || 3); return e ? { ad, g: e.g, sets: Array.from({ length: n }, () => ({ r: +rp, kg: '' })) } : null; }).filter(Boolean);
  }
  delete F.list;
  renderForm();
}
function renderForm() {
  const T = TYPES[F.type];
  const h = shTitle('<span class="tt">' + ill(F.type) + T.ad + '</span>') +
    '<div class="fld"><div class="two"><div><label class="sm mu">Tarih</label><input type="date" data-f="date" value="' + F.date + '" max="' + today() + '"></div><div><label class="sm mu">Saat</label><input type="time" data-f="time" value="' + F.time + '"></div></div></div>' +
    (T.adet ? '<div class="fld"><label>Tekrar sayısı (toplam)</label><input type="number" inputmode="numeric" min="1" data-f="reps" value="' + F.reps + '" placeholder="ör. 40"><div class="chips">' + [10, 20, 30, 50, 100].map(v => '<button class="' + (+F.reps === v ? 'on' : '') + '" data-a="reps" data-v="' + v + '">' + v + '</button>').join('') + '</div></div>' : '') +
    '<div class="fld"><label>Süre (dakika)</label><input type="number" inputmode="numeric" min="1" data-f="duration" value="' + F.duration + '"><div class="chips">' + (T.adet ? [3, 5, 10, 15, 20] : [15, 20, 30, 45, 60, 90]).map(v => '<button class="' + (+F.duration === v ? 'on' : '') + '" data-a="dur" data-v="' + v + '">' + v + '</button>').join('') + '</div></div>' +
    (T.km ? '<div class="fld"><label>Mesafe (km)</label><input type="number" inputmode="decimal" step="0.01" min="0" data-f="distance" value="' + F.distance + '" placeholder="ör. 5.2"><div class="sm mu" id="pace" style="margin-top:6px"></div></div>' : '') +
    '<div class="fld"><label>Zorluk</label><div class="rpe">' + Array.from({ length: 10 }, (_, i) => '<button class="' + (F.rpe === i + 1 ? 'on' : '') + '" data-a="rpe" data-v="' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div><div class="rpelbl" id="rpelbl">' + RPE[F.rpe] + '</div></div>' +
    (F.type === 'fitness' ? '<div class="fld"><label>Hareketler</label><div id="exs">' + exHtml() + '</div><datalist id="exlist">' + EXS.map(e => '<option value="' + esc(e.ad) + '">').join('') + '</datalist>' +
      '<div class="chips">' + KAS.map(g => '<button data-a="exGroup" data-v="' + g + '">' + ui('plus') + GROUPS[g] + '</button>').join('') + '</div></div>' : '') +
    '<div class="fld"><label>Not</label><textarea data-f="notes" placeholder="Nasıl hissettin?">' + esc(F.notes) + '</textarea></div>' +
    '<div class="kcal"><span>' + ui('flame') + 'Tahmini yakılan</span><b id="kcalv">' + kcalOf(F.type, +F.duration || 0, F.rpe) + ' kcal</b></div>' +
    '<div class="btnrow">' + (F.id ? '<button class="btn danger" data-a="delW" data-v="' + F.id + '">Sil</button>' : '<button class="btn ghost" data-a="add">' + ui('left') + 'Tür</button>') + '<button class="btn primary flex1" data-a="saveW">' + (F.id ? 'Güncelle' : ui('check') + 'Kaydet') + '</button></div>';
  $('#sheetBody').innerHTML = h; $('#sheet').classList.add('on'); updPace();
}
function exHtml() {
  if (!F.exercises.length) return '<div class="sm mu" style="margin-bottom:6px">Aşağıdan kas grubu seçerek hareket ekle ya da boş hareket ekle.</div><div class="exbtns"><button data-a="exAdd">' + ui('plus') + 'Boş hareket</button></div>';
  return F.exercises.map((e, i) => '<div class="ex"><div class="h"><input list="exlist" data-ex="' + i + '" data-k="ad" value="' + esc(e.ad) + '" placeholder="Hareket adı"><span class="g">' + (GROUPS[e.g] || '—') + '</span><button class="x" data-a="exDel" data-v="' + i + '">' + ui('x') + '</button></div>' +
    exHint(e) + '<div class="set-row sm mu"><span>Set</span><span>Tekrar</span><span>Kg</span><span></span></div>' +
    e.sets.map((s, j) => '<div class="set-row"><b>' + (j + 1) + '</b><input type="number" inputmode="numeric" data-ex="' + i + '" data-s="' + j + '" data-k="r" value="' + s.r + '"><input type="number" inputmode="decimal" step="0.5" data-ex="' + i + '" data-s="' + j + '" data-k="kg" value="' + s.kg + '" placeholder="—"><button class="del" data-a="setDel" data-v="' + i + ':' + j + '">' + ui('x') + '</button></div>').join('') +
    '<div class="exbtns"><button data-a="setAdd" data-v="' + i + '">' + ui('plus') + 'Set ekle</button></div></div>').join('') + '<div class="exbtns"><button data-a="exAdd">' + ui('plus') + 'Boş hareket</button></div>';
}
function updPace() {
  const k = $('#kcalv'); if (k) k.textContent = kcalOf(F.type, +F.duration || 0, F.rpe) + ' kcal';
  const p = $('#pace'); if (p) p.textContent = +F.distance > 0 && +F.duration > 0 ? 'Tempo: ' + paceStr(F.duration / F.distance) + ' · Hız: ' + num(F.distance / (F.duration / 60)) + ' km/s' : '';
}
const T_adet = t => !!(TYPES[t] && TYPES[t].adet);
function saveW() {
  const dur = Math.round(+F.duration);
  if (!dur || dur < 1) return toast('Süreyi gir ⏱️');
  if (F.date > today()) return toast('Gelecek tarih seçilemez');
  const beforeB = badges().filter(b => b.ok).map(b => b.id), beforeR = records(S.workouts.filter(w => w.id !== F.id));
  const w = {
    id: F.id || uid(), date: F.date, time: F.time || nowHM(), type: F.type, duration: dur,
    distance: TYPES[F.type].km && +F.distance > 0 ? Math.round(+F.distance * 100) / 100 : 0,
    reps: T_adet(F.type) && +F.reps > 0 ? Math.round(+F.reps) : 0,
    rpe: F.rpe, notes: (F.notes || '').trim(), kcal: kcalOf(F.type, dur, F.rpe),
    exercises: F.type === 'fitness' ? F.exercises.filter(e => e.ad.trim()).map(e => ({ ad: e.ad.trim(), g: e.g || (EXS.find(x => x.ad.toLowerCase() === e.ad.trim().toLowerCase()) || {}).g || '', sets: e.sets.filter(s => +s.r > 0).map(s => ({ r: +s.r, kg: +s.kg || 0 })) })) : [],
  };
  if (F.hcId) { w.hcId = F.hcId; w.src = F.src; w.hr = F.hr; }
  if (F.route) { w.route = F.route; w.splits = F.splits; w.elev = F.elev; }
  const progI = F.progIdx;
  const isEdit = !!F.id;
  if (isEdit) S.workouts = S.workouts.map(x => (x.id === w.id ? w : x)); else S.workouts.push(w);
  save(); closeSheet();
  const newB = badges().filter(b => b.ok && !beforeB.includes(b.id));
  const R = records([w]), msgs = [];
  Object.keys(R).forEach(k => { if (k.startsWith('km_') || k.startsWith('ex_') || k.startsWith('reps_') || k === 'pace') { const old = beforeR[k]; const better = k === 'pace' ? (!old || R[k].v < old.v) : (!old || R[k].v > old.v); if (better && old) msgs.push(k === 'pace' ? 'tempo ' + paceStr(R[k].v) : k.startsWith('ex_') ? R[k].ad + ' ' + num(R[k].v) + ' kg' : k.startsWith('reps_') ? R[k].v + ' ' + TYPES[k.slice(5)].ad.toLocaleLowerCase('tr') : num(R[k].v) + ' km'); } });
  U.sel = w.date;
  if (progI != null) progMark(progI, w.date);
  render();
  if (newB.length) { confetti(); toast('<span class="tmed">' + medal(newB[0].tier, newB[0].gl) + '</span>Yeni rozet: <b>' + newB.map(b => b.ad).join(', ') + '</b>', 4000); }
  else if (msgs.length) { confetti(); toast(ui('trophy') + 'Yeni rekor: ' + esc(msgs.join(', ')), 3800); }
  else toast(isEdit ? ui('check') + 'Güncellendi' : ui('check') + 'Kaydedildi · ' + w.kcal + ' kcal');
}
function detail(id) {
  const w = S.workouts.find(x => x.id === id); if (!w) return;
  const T = TYPES[w.type];
  openSheet('<div class="dethero">' + ill(w.type) + '</div>' + shTitle(T.ad + (w.src === 'hc' ? ' <span class="gtag">' + ui('heart') + 'saatten</span>' : '')) +
    '<div class="mu">' + fmtDay(w.date) + ' · ' + w.time + '</div>' +
    '<div class="det"><div><b>' + fmtMin(w.duration) + '</b><span>süre</span></div><div><b>' + w.kcal + '</b><span>kcal</span></div><div><b>' + w.rpe + '/10</b><span>zorluk</span></div>' + (w.reps ? '<div><b>' + w.reps + '</b><span>tekrar</span></div>' : '') + (w.hr ? '<div><b>' + w.hr + '</b><span>ort. nabız</span></div>' : '') +
    (w.distance ? '<div><b>' + num(w.distance) + ' km</b><span>mesafe</span></div><div><b>' + paceStr(w.duration / w.distance).replace(' /km', '') + '</b><span>dk/km</span></div><div><b>' + num(w.distance / (w.duration / 60)) + '</b><span>km/s</span></div>' : '') + '</div>' +
    (w.exercises && w.exercises.length ? '<div class="card" style="box-shadow:none">' + w.exercises.map(e => '<div class="pr"><span class="t"><b style="color:var(--tx)">' + esc(e.ad) + '</b><br><span class="sm mu">' + e.sets.map(s => s.r + (s.kg ? '×' + num(s.kg) + 'kg' : '')).join(' · ') + '</span></span><span class="chip">' + (GROUPS[e.g] || '') + '</span></div>').join('') + '</div>' : '') +
    routeDetailHtml(w) + (w.notes ? '<p class="note">' + ui('note') + esc(w.notes) + '</p>' : '') +
    '<div class="btnrow"><button class="btn danger" data-a="delW" data-v="' + w.id + '">Sil</button><button class="btn ghost flex1" data-a="dup" data-v="' + w.id + '">' + ui('copy') + 'Tekrarla</button><button class="btn primary flex1" data-a="edit" data-v="' + w.id + '">' + ui('edit') + 'Düzenle</button></div>');
}

/* ---------- Zamanlayıcı ---------- */
let TM = (() => { try { return JSON.parse(localStorage.getItem(TKEY)) || null; } catch (e) { return null; } })();
let tmInt = null, rest = null;
const tmSave = () => { try { TM ? localStorage.setItem(TKEY, JSON.stringify(TM)) : localStorage.removeItem(TKEY); } catch (e) {} };
const tmElapsed = () => TM ? TM.acc + (TM.run ? Date.now() - TM.start : 0) : 0;
const hms = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ':' : '') + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); };
function miniTimer() { return TM && !$('#timer').classList.contains('on') ? '<button class="miniTimer" data-a="timer">' + ill(TM.type, 'w') + '<span id="miniT">' + hms(tmElapsed()) + '</span></button>' : ''; }
function openTimer(type, plan) {
  if (!TM) { TM = { type: type || favCardio(), acc: 0, start: 0, run: false, plan: plan || null }; tmSave(); }
  $('#timer').classList.add('on'); drawTimer(); tick();
  if (A && A.keepScreenOn) A.keepScreenOn(true);
}
function drawTimer() {
  const T = TYPES[TM.type];
  $('#timer').innerHTML = '<button class="close" data-a="timerHide" title="Küçült">' + ui('chev') + '</button>' +
    (TM.plan && (TM.plan.aralik || TM.plan.setler) ? '<div class="tplan">' + esc(TM.plan.title || '') + '</div>' : '<div class="tsel">' + Object.entries(TYPES).map(([k, t]) => '<button class="' + (k === TM.type ? 'on' : '') + '" data-a="tmType" data-v="' + k + '">' + ill(k, 'w') + '</button>').join('') + '</div>') +
    '<div class="tart">' + ill(TM.type, 'w') + '</div><div style="font-size:20px;font-weight:700">' + T.ad + '</div>' +
    '<div class="clock" id="clock">' + hms(tmElapsed()) + '</div><div class="sub">' + (TM.plan ? 'Hedef: ' + TM.plan.duration + ' dk' : TM.run ? 'Devam ediyor' : 'Hazır olduğunda başlat') + '</div>' +
    tmExtraHtml() +
    (gpsOk() && TYPES[TM.type] && TYPES[TM.type].km && !TM.acc && !TM.run ? '<button class="gpsbtn" data-a="gpsStart">' + ui('pin') + 'GPS ile takip et (rota, tempo, sesli km)</button>' : '') +
    '<div class="restc" id="restc"></div>' +
    '<div class="ctl"><button class="round s" data-a="tmReset" title="Sıfırla">' + ui('reset') + '</button><button class="round" data-a="tmPlay">' + ui(TM.run ? 'pause' : 'play') + '</button><button class="round s" data-a="tmDone" title="Bitir">' + ui('check') + '</button></div>' +
    '<div class="sm" style="opacity:.85;margin-bottom:8px">Dinlenme sayacı</div><div class="rest">' + [30, 60, 90, 120].map(s => '<button data-a="rest" data-v="' + s + '">' + s + ' sn</button>').join('') + '</div>';
}
function tick() {
  clearInterval(tmInt);
  tmInt = setInterval(() => {
    const c = $('#clock'); if (c) c.textContent = hms(tmElapsed());
    if (window.tmExtraTick) tmExtraTick();
    const mt = $('#miniT'); if (mt) mt.textContent = hms(tmElapsed());
    const rc = $('#restc');
    if (rest) {
      const left = Math.ceil((rest - Date.now()) / 1000);
      if (left <= 0) { rest = null; if (rc) rc.textContent = 'Dinlenme bitti, devam!'; vib(600); if (window.restDone) restDone(); setTimeout(() => { const r2 = $('#restc'); if (r2 && !rest) r2.textContent = ''; }, 2500); }
      else if (rc) rc.textContent = 'Dinlenme: ' + left + ' sn';
    }
    if (TM && TM.plan && TM.run && !TM.goalHit && tmElapsed() >= TM.plan.duration * 60000) { TM.goalHit = true; tmSave(); vib(800); toast(ui('target') + 'Hedef süreye ulaştın!'); if (!TM.plan.aralik) say(L('Hedef süreye ulaştın!')); }
    if (!TM && !rest) clearInterval(tmInt);
  }, 250);
}
const vib = ms => { try { if (A && A.vibrate) A.vibrate(ms); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
function hideTimer() { $('#timer').classList.remove('on'); if (A && A.keepScreenOn) A.keepScreenOn(false); render(); if (TM) tick();
runResume(); }

/* ---------- Paylaş / yedek ---------- */
function shareWeek() {
  const wk = weekInfo(), c = {}; wk.W.forEach(w => (c[w.type] = (c[w.type] || 0) + 1));
  const txt = '🏅 Sportist haftam\n📅 ' + wk.days + ' aktif gün · ⏱ ' + fmtMin(wk.min) + ' · 🔥 ' + wk.kcal + ' kcal' + (wk.km ? ' · 📍 ' + num(wk.km) + ' km' : '') + '\n' +
    Object.entries(c).map(([k, n]) => TYPES[k].ic + ' ' + TYPES[k].ad + ' ×' + n).join('  ') + '\n🔥 Seri: ' + streak() + ' gün';
  if (A && A.shareText) A.shareText(txt);
  else if (navigator.share) navigator.share({ text: txt }).catch(() => {});
  else { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(ui('copy') + 'Panoya kopyalandı'), () => toast('Kopyalanamadı')); }
}
function exportData() {
  const name = 'sportist-yedek-' + today() + '.json', data = JSON.stringify(S, null, 1);
  if (A && A.saveFile) { const r = A.saveFile(name, data); toast(r === 'ok' ? ui('save') + 'İndirilenler klasörüne kaydedildi' : r === 'paylasildi' ? 'Paylaşım menüsü açıldı' : 'Kaydedilemedi'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast(ui('save') + 'Yedek indirildi');
}
function importData() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      try {
        const d = JSON.parse(r.result); if (!d || !Array.isArray(d.workouts)) throw 0;
        const ok = await ask('Yedeği yükle', d.workouts.length + ' antrenman içeren yedek bulundu. Mevcut veriler bu yedekle <b>değiştirilecek</b>.', 'Yükle');
        if (!ok) return;
        const b = def(); S = Object.assign(b, d, { profile: Object.assign(b.profile, d.profile) }); save(); applyTheme(); render(); toast(ui('open') + 'Yedek yüklendi');
      } catch (e) { toast('Geçersiz yedek dosyası'); }
    };
    r.readAsText(f);
  };
  document.body.appendChild(inp); inp.click(); setTimeout(() => inp.remove(), 60000);
}

/* ---------- Karşılama ---------- */
function onboarding() {
  F = null;
  openSheet('<div class="onb"><div class="onbart">' + ill('kosu') + ill('fitness') + ill('yoga') + '</div><h2 class="serif">Sportist\'e hoş geldin</h2><p class="mu" style="margin:0 0 18px">Birkaç bilgiyle önerileri sana göre ayarlayayım.</p></div>' +
    '<div class="fld"><label>Adın</label><input id="o_name" placeholder="Adın"></div>' +
    '<div class="fld"><div class="two"><div><label class="sm mu">Kilo (kg)</label><input id="o_w" type="number" inputmode="decimal" value="' + S.profile.weight + '"></div><div><label class="sm mu">Boy (cm)</label><input id="o_h" type="number" inputmode="numeric" value="' + S.profile.height + '"></div></div></div>' +
    '<div class="fld"><label>Hedefin</label><div class="goals" id="o_goal">' + Object.entries(GOALS).map(([k, g]) => '<button class="goal ' + (k === 'genel' ? 'on' : '') + '" data-a="oGoal" data-v="' + k + '"><span class="gi">' + ui(g[0]) + '</span>' + g[1] + '</button>').join('') + '</div></div>' +
    '<div class="fld"><label>Haftada kaç gün spor?</label><div class="chips" id="o_days">' + [2, 3, 4, 5, 6].map(n => '<button class="' + (n === 3 ? 'on' : '') + '" data-a="oDays" data-v="' + n + '">' + n + ' gün</button>').join('') + '</div></div>' +
    '<button class="btn primary wide" data-a="oSave" style="margin-top:6px">Başlayalım</button>');
  onboarding.g = 'genel'; onboarding.d = 3;
}

/* ---------- Olaylar ---------- */
const ACT = {
  tab: v => { U.tab = v; render(); window.scrollTo(0, 0); },
  add: () => openAdd({ date: F ? F.date : undefined }),
  addType: v => openAdd({ type: v }),
  addOn: v => openAdd({ date: v }),
  pickType: v => openAdd({ type: v, date: openAdd.date || today() }),
  closeSheet: () => { if ($('#o_name')) return; if (ask.res) { ask.res(false); ask.res = null; } closeSheet(); },
  askYes: () => { const r = ask.res; ask.res = null; closeSheet(); r && r(true); },
  askNo: () => { const r = ask.res; ask.res = null; closeSheet(); r && r(false); },
  dur: v => { F.duration = +v; renderForm(); },
  reps: v => { F.reps = +v; renderForm(); },
  rpe: v => { F.rpe = +v; document.querySelectorAll('.rpe button').forEach((b, i) => b.classList.toggle('on', i + 1 === F.rpe)); $('#rpelbl').textContent = RPE[F.rpe]; updPace(); },
  exGroup: v => { const used = F.exercises.map(e => e.ad); const e = EXS.find(x => x.g === v && !used.includes(x.ad)) || EXS.find(x => x.g === v); F.exercises.push({ ad: e.ad, g: v, sets: [{ r: 10, kg: '' }, { r: 10, kg: '' }, { r: 10, kg: '' }] }); $('#exs').innerHTML = exHtml(); },
  exAdd: () => { F.exercises.push({ ad: '', g: '', sets: [{ r: 10, kg: '' }] }); $('#exs').innerHTML = exHtml(); },
  exDel: v => { F.exercises.splice(+v, 1); $('#exs').innerHTML = exHtml(); },
  setAdd: v => { const e = F.exercises[+v], l = e.sets[e.sets.length - 1] || { r: 10, kg: '' }; e.sets.push({ r: l.r, kg: l.kg }); $('#exs').innerHTML = exHtml(); },
  setDel: v => { const [i, j] = v.split(':').map(Number); F.exercises[i].sets.splice(j, 1); if (!F.exercises[i].sets.length) F.exercises.splice(i, 1); $('#exs').innerHTML = exHtml(); },
  saveW,
  detail,
  edit: v => { const w = S.workouts.find(x => x.id === v); if (w) openAdd(Object.assign({}, w, { distance: w.distance || '' })); },
  dup: v => { const w = S.workouts.find(x => x.id === v); if (w) openAdd(Object.assign({}, w, { id: null, hcId: null, src: null, hr: null, date: today(), time: nowHM(), distance: w.distance || '' })); },
  delW: async v => { const ok = await ask('Antrenmanı sil', 'Bu kayıt kalıcı olarak silinecek.', 'Sil', true); if (!ok) return; const dw = S.workouts.find(w => w.id === v); if (dw && dw.hcId) S.hcIgnore.push(dw.hcId); S.workouts = S.workouts.filter(w => w.id !== v); save(); render(); toast('Silindi'); },
  goDay: v => { U.tab = 'cal'; U.sel = v; U.calM = v.slice(0, 7); render(); },
  selDay: v => { U.sel = v; render(); },
  mon: v => { const [y, m] = U.calM.split('-').map(Number); const d = new Date(y, m - 1 + +v, 1); U.calM = d.getFullYear() + '-' + pad(d.getMonth() + 1); render(); },
  range: v => { U.range = +v; render(); },
  startPlan: () => { const p = oneri().plan; if (TM && TM.type !== p.type) { TM = null; } openTimer(p.type, p.done ? null : p); },
  logPlan: () => { const p = oneri().plan; openAdd({ type: p.type, duration: p.duration, rpe: p.rpe, list: p.list }); },
  timer: () => openTimer(),
  timerHide: hideTimer,
  tmType: v => { TM.type = v; tmSave(); drawTimer(); },
  tmPlay: () => { if (TM.run) { TM.acc += Date.now() - TM.start; TM.run = false; } else { TM.start = Date.now(); TM.run = true; } tmSave(); drawTimer(); tick(); vib(40); },
  tmReset: async () => { const ok = await ask('Zamanlayıcıyı sıfırla', 'Geçen süre silinecek.', 'Sıfırla', true); if (ok) { TM.acc = 0; TM.start = Date.now(); TM.goalHit = false; tmSave(); drawTimer(); } },
  tmDone: () => {
    const mins = Math.max(1, Math.round(tmElapsed() / 60000)), p = TM.plan, type = TM.type;
    TM = null; tmSave(); rest = null; hideTimer();
    openAdd({ type, duration: mins, rpe: p && p.type === type ? p.rpe : 5, list: p && p.type === type ? p.list : [], progIdx: p ? p.progIdx : null, reps: p && p.setler ? p.setler.filter(x => x !== 'max').reduce((a, b) => a + b, 0) : '' });
  },
  rest: v => { rest = Date.now() + +v * 1000; tick(); vib(30); },
  badge: v => { const b = badges().find(x => x.id === v); toast('<span class="tmed">' + medal(b.tier, b.gl, !b.ok) + '</span><b>' + b.ad + '</b> · ' + b.ds + (b.ok ? ' · kazanıldı' : ' · kilitli')); },
  goal: v => { S.profile.goal = v; save(); render(); toast(ui(GOALS[v][0]) + 'Öneriler "' + GOALS[v][1] + '" hedefine göre'); },
  wd: v => { S.profile.weeklyDays = Math.min(7, Math.max(1, S.profile.weeklyDays + +v)); save(); render(); },
  wm: v => { S.profile.weeklyMin = Math.min(1200, Math.max(30, S.profile.weeklyMin + +v)); save(); render(); },
  logWeight: () => { const kg = +S.profile.weight; if (!kg) return; S.weights = S.weights.filter(x => x.date !== today()); S.weights.push({ date: today(), kg }); save(); toast(ui('scale') + num(kg) + ' kg kaydedildi'); },
  remToggle: () => { const r = S.profile.reminder; r.on = !r.on; save(); A.setReminder(r.on, r.h, r.m); render(); toast(r.on ? ui('bell') + 'Her gün ' + pad(r.h) + ':' + pad(r.m) + ' hatırlatılacak' : 'Hatırlatma kapatıldı'); },
  export: exportData,
  import: importData,
  reset: async () => { const ok = await ask('Her şeyi sil', 'Tüm antrenmanlar, kilo kayıtları ve ayarlar silinecek. Önce yedek almanı öneririm.', 'Hepsini sil', true); if (!ok) return; S = def(); save(); applyTheme(); render(); onboarding(); },
  share: () => shareSheet('hafta'),
  oGoal: v => { onboarding.g = v; document.querySelectorAll('#o_goal .goal').forEach(b => b.classList.toggle('on', b.dataset.v === v)); },
  oDays: v => { onboarding.d = +v; document.querySelectorAll('#o_days button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); },
  oSave: () => {
    const P = S.profile; P.name = ($('#o_name').value || '').trim() || 'Sporcu';
    P.weight = +$('#o_w').value || 70; P.height = +$('#o_h').value || 175; P.goal = onboarding.g; P.weeklyDays = onboarding.d;
    P.weeklyMin = Math.max(150, onboarding.d * 40);
    S.weights = [{ date: today(), kg: P.weight }];
    save(); closeSheet(); render(); toast(ui('spark') + 'Hazırsın ' + esc(P.name) + '!');
  },
  noop: () => {},
  steps: v => stepSheet(v || today()),
  hcLink: () => { if (!A || !A.saglikDurum) return; const st = A.saglikDurum(); if (st === 'yok') { toast(ui('heart') + 'Bu cihazda Health Connect bulunamadı'); return; } if (S.health.linked) { toast(ui('reset') + 'Sağlık verileri yenileniyor…'); A.saglikOku(35); } else A.saglikBagla(); },
  hcSettings: () => { if (A && A.saglikAyarlar) A.saglikAyarlar(); },
  voiceToggle: () => { S.profile.voice = S.profile.voice === false; save(); render(); if (S.profile.voice) say(L('Sesli koç açık')); },
  telToggle: () => { if (A && A.telefonAdim) A.telefonAdim(!LOCAL.telAcik); },
  sg: v => { S.profile.stepGoal = Math.min(30000, Math.max(2000, S.profile.stepGoal + +v)); save(); render(); },
};
Object.assign(ACT, window.EXTRA_ACT || {});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const f = ACT[el.dataset.a]; if (f) { if (el.tagName !== 'INPUT') e.preventDefault(); f(el.dataset.v, el); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.f && F) { F[el.dataset.f] = el.value; if (el.dataset.f === 'duration') document.querySelectorAll('.chips button[data-a=dur]').forEach(b => b.classList.toggle('on', +b.dataset.v === +el.value)); updPace(); }
  else if (el.dataset.ex !== undefined && F) {
    const e2 = F.exercises[+el.dataset.ex];
    if (el.dataset.s !== undefined) e2.sets[+el.dataset.s][el.dataset.k] = el.value;
    else { e2.ad = el.value; const m = EXS.find(x => x.ad.toLowerCase() === el.value.trim().toLowerCase()); if (m) { e2.g = m.g; const g = el.parentNode.querySelector('.g'); if (g) g.textContent = GROUPS[m.g]; } }
  }
});
document.addEventListener('change', e => {
  const el = e.target, k = el.dataset.p; if (!k) return;
  const P = S.profile;
  if (k === 'name') P.name = el.value.trim();
  else if (k === 'theme') { P.theme = el.value; applyTheme(); }
  else if (k === 'remTime') { const [h, m] = el.value.split(':').map(Number); P.reminder.h = h || 0; P.reminder.m = m || 0; if (A && P.reminder.on) A.setReminder(true, P.reminder.h, P.reminder.m); }
  else if (['weight', 'height', 'age'].includes(k)) { const v = +el.value; if (v > 0) P[k] = v; }
  save(); if (k !== 'remTime') render();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (sheetOpen()) ACT.closeSheet(); else if ($('#timer').classList.contains('on')) hideTimer(); } });

window.appBack = () => {
  if ($('#timer').classList.contains('on')) { hideTimer(); return true; }
  if (sheetOpen()) { if (!S.profile.name) return false; ACT.closeSheet(); return true; }
  if (U.tab !== 'home') { ACT.tab('home'); return true; }
  return false;
};
let lastDay = today();
window.uygulamaDondu = () => { loadLocal(); if (A && A.saglikOku && S.health.linked && Date.now() - S.health.last > 180000) A.saglikOku(14); if (today() !== lastDay) { lastDay = today(); U.sel = today(); U.calM = today().slice(0, 7); } if (!sheetOpen()) render(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) window.uygulamaDondu(); });

/* ---------- Başlat ---------- */
applyTheme();
loadLocal();
render();
if (TM) tick();
if (!S.profile.name) onboarding();
if (A && A.saglikOku && S.health.linked) { try { A.saglikOku(35); } catch (e) {} }
if (A && S.profile.reminder.on) { try { A.setReminder(true, S.profile.reminder.h, S.profile.reminder.m); } catch (e) {} }
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
