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
const GOALS = { kilo: ['🔥', 'Kilo verme'], kas: ['💪', 'Kas yapma'], dayaniklilik: ['🫀', 'Dayanıklılık'], genel: ['🌿', 'Genel sağlık'] };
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
const RPE = ['', 'Çok hafif 😌', 'Hafif 😌', 'Hafif 🙂', 'Orta 🙂', 'Orta 🙂', 'Zorlayıcı 😤', 'Zorlayıcı 😤', 'Zor 🥵', 'Çok zor 🥵', 'Maksimum 🤯'];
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
const fmtMin = m => m >= 60 ? Math.floor(m / 60) + 's ' + (m % 60 ? (m % 60) + 'dk' : '') : m + ' dk';
const num = (v, d = 1) => (+v).toLocaleString('tr-TR', { maximumFractionDigits: d });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- Veri ---------- */
function def() {
  return {
    v: 1,
    profile: { name: '', weight: 70, height: 175, age: 30, goal: 'genel', weeklyDays: 3, weeklyMin: 150, theme: 'auto', reminder: { on: false, h: 19, m: 0 } },
    workouts: [], weights: [],
  };
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.workouts)) { const b = def(); return Object.assign(b, d, { profile: Object.assign(b.profile, d.profile) }); }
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
    plan = mk('esneme', 10, 2, 'Bugün tamam! 🎉', mins + ' dk antrenman yaptın, ' + sum(todayW, w => w.kcal) + ' kcal yaktın. İstersen 10 dk esneme ile günü kapat.');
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

  const tips = [];
  if (wk.days >= P.weeklyDays) tips.push(['🏆', 'Haftalık hedefin tamam! (' + wk.days + '/' + P.weeklyDays + ' gün, ' + wk.min + ' dk)']);
  else tips.push(['🎯', 'Haftalık hedefe <b>' + remS + ' gün</b> kaldı, haftanın bitmesine ' + wk.left + ' gün var.' + (remS > wk.left ? ' Bu hafta yetişmek zor; hedefini gözden geçirebilirsin.' : '')]);
  const st = streak();
  if (st >= 2) tips.push(['🔥', '<b>' + st + ' günlük</b> serin var!' + (todayW.length ? '' : ' Bugün de hareket edersen seri devam eder.')]);
  if (ratio && ratio < 0.7) tips.push(['📉', 'Bu hafta yükün normalinin altında. Formunu korumak için bir seans ekleyebilirsin.']);
  const l10 = sorted().slice(0, 10);
  if (l10.length >= 6) {
    const c = {}; l10.forEach(w => (c[w.type] = (c[w.type] || 0) + 1));
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    if (top[1] >= 8) tips.push(['🎨', 'Son antrenmanlarının çoğu ' + TYPES[top[0]].ad + '. Farklı bir spor eklemek vücudu dengeli geliştirir.']);
  }
  if (P.goal === 'kas' || P.goal === 'genel') {
    const neg = KAS.filter(g => gl[g] >= 8 && gl[g] !== Infinity);
    if (neg.length) tips.push(['💪', neg.map(g => GROUPS[g]).join(', ') + ' 8+ gündür çalışılmadı.']);
  }
  if (S.weights.length >= 2) {
    const ws = S.weights.slice().sort((a, b) => (a.date < b.date ? -1 : 1)), lw = ws[ws.length - 1];
    const ref = ws.filter(x => x.date <= addD(t, -30)).pop() || ws[0], dk = lw.kg - ref.kg, dd = diff(lw.date, ref.date);
    if (dd > 0 && Math.abs(dk) >= 0.3) tips.push(['⚖️', 'Kilon ' + dd + ' günde <b>' + (dk > 0 ? '+' : '') + num(dk) + ' kg</b> değişti.' + (P.goal === 'kilo' && dk < 0 ? ' Harika gidiyorsun!' : '')]);
  }
  tips.push(['💡', GENEL[(pd(t) / 864e5 | 0) % GENEL.length]]);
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
    ['ilk', '🌱', 'İlk Adım', 'İlk antrenmanını kaydet', n >= 1],
    ['on', '🔟', 'Düzenli', '10 antrenman', n >= 10],
    ['elli', '🏅', 'Kararlı', '50 antrenman', n >= 50],
    ['yuz', '💯', 'Efsane', '100 antrenman', n >= 100],
    ['s3', '🔥', 'Isınma', '3 gün üst üste', bs >= 3],
    ['s7', '⚡', 'Bir Hafta', '7 gün üst üste', bs >= 7],
    ['s30', '👑', 'Durdurulamaz', '30 gün üst üste', bs >= 30],
    ['hedef', '🎯', 'Hedefçi', 'Haftalık hedefi tamamla', weekGoal],
    ['km50', '🛣️', 'Yolcu', 'Toplam 50 km', km >= 50],
    ['km250', '🌍', 'Gezgin', 'Toplam 250 km', km >= 250],
    ['10k', '🏃', '10K', 'Tek seferde 10 km koşu', W.some(w => w.type === 'kosu' && w.distance >= 10)],
    ['h10', '⏱️', '10 Saat', 'Toplam 10 saat', min >= 600],
    ['h50', '⌛', '50 Saat', 'Toplam 50 saat', min >= 3000],
    ['kcal', '☄️', 'Ateş Topu', 'Toplam 10.000 kcal', kc >= 10000],
    ['cesit', '🎨', 'Çok Yönlü', '5 farklı spor', types >= 5],
    ['erken', '🐦', 'Erkenci', '08:00 öncesi antrenman', W.some(w => w.time && w.time < '08:00')],
    ['gece', '🦉', 'Gece Kuşu', '22:00 sonrası antrenman', W.some(w => w.time && w.time >= '22:00')],
    ['sinav', '💪', 'Şınav Ustası', 'Toplam 1000 şınav', sum(W.filter(w => w.type === 'sinav'), w => w.reps) >= 1000],
    ['mekik', '🧎', 'Çelik Karın', 'Toplam 1000 mekik', sum(W.filter(w => w.type === 'mekik'), w => w.reps) >= 1000],
    ['uzun', '🧗', 'Uzun Soluk', 'Tek seferde 2 saat', W.some(w => w.duration >= 120)],
  ].map(([id, ic, ad, ds, ok]) => ({ id, ic, ad, ds, ok }));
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

/* ---------- Tema ---------- */
function applyTheme() {
  const th = S.profile.theme;
  let dark = th === 'dark';
  if (th === 'auto') dark = A && A.isNight ? A.isNight() : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (A && A.setBars) A.setBars(dark ? '#1F1E1D' : '#FAF9F5', !dark);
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
  $('#sidenav').innerHTML = NAV.filter(n => n[0] !== 'add').map(n => tab(...n)).join('');
}
function render() {
  renderNav();
  const v = { home: vHome, cal: vCal, stats: vStats, prof: vProf }[U.tab]();
  $('#view').innerHTML = v + miniTimer();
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
function closeSheet() { $('#sheet').classList.remove('on'); F = null; }
const sheetOpen = () => $('#sheet').classList.contains('on');
const shTitle = t => '<div class="sh-title"><h2 class="serif">' + t + '</h2><button class="x" data-a="closeSheet">✕</button></div>';
function ask(title, msg, okTxt, danger) {
  return new Promise(res => {
    ask.res = res;
    openSheet(shTitle(title) + '<p class="mu" style="margin:0 0 18px;line-height:1.5">' + msg + '</p><div class="btnrow"><button class="btn ghost flex1" data-a="askNo">Vazgeç</button><button class="btn ' + (danger ? 'danger' : 'primary') + ' flex1" data-a="askYes">' + okTxt + '</button></div>');
  });
}

/* ---------- Görünümler ---------- */
function woRow(w) {
  const T = TYPES[w.type] || { ic: '🏅', ad: w.type };
  const sub = [w.time, w.reps ? w.reps + ' tekrar' : '', w.distance ? num(w.distance) + ' km' : '', w.exercises && w.exercises.length ? w.exercises.length + ' hareket' : '', RPE[w.rpe].split(' ')[0] + ' ' + (RPE[w.rpe].split(' ')[1] || '')].filter(Boolean).join(' · ');
  return '<div class="wo" data-a="detail" data-v="' + w.id + '"><div class="ic">' + T.ic + '</div><div class="t"><b>' + esc(T.ad) + '</b><span>' + esc(sub) + '</span></div><div class="r"><b>' + fmtMin(w.duration) + '</b>' + w.kcal + ' kcal</div></div>';
}
function vHome() {
  const P = S.profile, t = today(), { plan, tips } = oneri(), wk = weekInfo(), st = streak(), m = byDate();
  const hr = new Date().getHours(), selam = hr < 6 ? 'İyi geceler' : hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar';
  const stories = GUN.map((g, i) => {
    const d = addD(wk.ws, i), ws = m[d] || [], main = ws.slice().sort((a, b) => b.duration - a.duration)[0];
    return '<button class="story ' + (ws.length ? 'done ' : '') + (d === t ? 'today' : '') + '" data-a="goDay" data-v="' + d + '"><div class="ring"><div class="in">' + (main ? TYPES[main.type].ic : (d > t ? '' : d === t ? '➕' : '💤')) + '</div></div>' + g + '</button>';
  }).join('');
  const pct = Math.min(1, wk.min / Math.max(1, P.weeklyMin)), R = 50, C = 2 * Math.PI * R;
  const T = TYPES[plan.type];
  const freq = {}; S.workouts.forEach(w => (freq[w.type] = (freq[w.type] || 0) + 1));
  const quick = Object.keys(TYPES).sort((a, b) => (freq[b] || 0) - (freq[a] || 0)).slice(0, 8);
  const todayW = (m[t] || []).slice().sort((a, b) => (a.time < b.time ? 1 : -1));

  const heroCard = '<div class="card hero"><div class="lbl">' + (plan.done ? '✓ Bugün' : '✨ Bugünün önerisi') + '</div>' +
    '<h2 class="serif"><span class="em">' + T.ic + '</span>' + esc(plan.title) + '</h2><p>' + plan.why + '</p>' +
    (plan.done ? '' : '<div class="tags"><span class="tag">⏱ ' + plan.duration + ' dk</span><span class="tag">' + T.ic + ' ' + T.ad + '</span><span class="tag">💢 ' + RPE[plan.rpe].replace(/ \S+$/, '') + '</span><span class="tag">🔥 ~' + kcalOf(plan.type, plan.duration, plan.rpe) + ' kcal</span></div>') +
    (plan.list.length ? '<ul>' + plan.list.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
    '<div class="row"><button class="btn white flex1" data-a="startPlan">▶ Başlat</button><button class="btn glass flex1" data-a="logPlan">✓ Yaptım, kaydet</button></div></div>';

  const weekCard = '<div class="card"><h3>Bu hafta <span class="mu">hedef ' + P.weeklyDays + ' gün · ' + P.weeklyMin + ' dk</span></h3><div class="week">' +
    '<div class="ringbox"><svg width="118" height="118" viewBox="0 0 118 118"><circle cx="59" cy="59" r="' + R + '" fill="none" stroke="var(--acs)" stroke-width="12"/>' +
    '<circle cx="59" cy="59" r="' + R + '" fill="none" stroke="url(#gr)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - pct) + '"/>' +
    '<defs><linearGradient id="gr"><stop offset="0" stop-color="#E89A7A"/><stop offset="1" stop-color="#C15F3C"/></linearGradient></defs></svg>' +
    '<div class="c"><b>' + Math.round(pct * 100) + '%</b><span class="sm mu">' + wk.min + ' dk</span></div></div>' +
    '<div class="stats3"><div class="st"><div class="ic">📅</div><div><b>' + wk.days + ' / ' + P.weeklyDays + '</b><span class="sm mu">aktif gün</span></div></div>' +
    '<div class="st"><div class="ic">🔥</div><div><b>' + num(wk.kcal, 0) + '</b><span class="sm mu">kcal</span></div></div>' +
    '<div class="st"><div class="ic">📍</div><div><b>' + num(wk.km) + ' km</b><span class="sm mu">mesafe</span></div></div></div></div></div>';

  const quickCard = '<div class="card"><h3>Hızlı ekle</h3><div class="quick">' + quick.map(k => '<button class="qb" data-a="addType" data-v="' + k + '"><span class="em">' + TYPES[k].ic + '</span>' + TYPES[k].ad + '</button>').join('') + '</div></div>';
  const tipsCard = '<div class="card"><h3>Koç notları</h3>' + tips.map(x => '<div class="tip"><span class="em">' + x[0] + '</span><div>' + x[1] + '</div></div>').join('') + '</div>';
  const todayCard = '<div class="card"><h3>Bugün <span class="mu">' + fmtDay(t) + '</span></h3>' + (todayW.length ? todayW.map(woRow).join('') : '<div class="empty"><span class="em">🌤️</span>Bugün henüz kayıt yok.</div>') + '</div>';

  return '<div class="top"><div><div class="mu sm">' + selam + '</div><h1 class="serif">' + esc(P.name || 'Sporcu') + ' 👋</h1></div><span class="chip ac">🔥 ' + st + ' gün</span></div>' +
    '<div class="stories">' + stories + '</div>' +
    '<div class="g2"><div>' + heroCard + todayCard + '</div><div>' + weekCard + quickCard + tipsCard + '</div></div>';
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
    const top = ws.slice().sort((a, b) => b.duration - a.duration)[0];
    cells += '<div class="d ' + lv + (s === t ? ' tod' : '') + (s === U.sel ? ' sel' : '') + '" data-a="selDay" data-v="' + s + '">' + d + (top ? '<span class="e">' + TYPES[top.type].ic + '</span>' : '') + '</div>';
  }
  const selW = (m[U.sel] || []).slice().sort((a, b) => (a.time < b.time ? 1 : -1));
  const recent = sorted().slice(0, 15);
  return '<div class="top"><h1 class="serif">Takvim</h1><span class="chip">' + mDays + ' aktif gün</span></div>' +
    '<div class="g2"><div><div class="card"><div class="calhead"><button data-a="mon" data-v="-1">‹</button><b class="serif" style="font-size:19px">' + AY[mm - 1] + ' ' + yy + '</b><button data-a="mon" data-v="1">›</button></div>' +
    '<div class="cal">' + cells + '</div><div class="legend">Az <i style="background:var(--bg)"></i><i style="background:#F6E3D9"></i><i style="background:#EDB89E"></i><i style="background:#E08F6D"></i><i style="background:#C15F3C"></i> Çok</div>' +
    '<div class="tiles" style="margin:14px 0 0;grid-template-columns:repeat(3,1fr)"><div class="tile"><span>Seans</span><b>' + mN + '</b></div><div class="tile"><span>Süre</span><b>' + fmtMin(mMin) + '</b></div><div class="tile"><span>Ortalama</span><b>' + (mN ? Math.round(mMin / mN) : 0) + ' dk</b></div></div></div></div>' +
    '<div><div class="card"><h3>' + fmtDay(U.sel) + ' <button class="chip ac" data-a="addOn" data-v="' + U.sel + '">＋ Ekle</button></h3>' + (selW.length ? selW.map(woRow).join('') : '<div class="empty"><span class="em">📭</span>Bu gün kayıt yok.</div>') + '</div>' +
    '<div class="card"><h3>Son antrenmanlar</h3>' + (recent.length ? recent.map(w => '<div class="sm mu" style="margin-top:8px">' + relDay(w.date) + '</div>' + woRow(w)).join('') : '<div class="empty">Henüz antrenman yok.</div>') + '</div></div></div>';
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
  const gl = groupLast();
  const R = records(), prs = [];
  if (R.km_kosu) prs.push(['🏃', 'En uzun koşu', num(R.km_kosu.v) + ' km']);
  if (R.pace) prs.push(['⚡', 'En iyi koşu temposu', paceStr(R.pace.v)]);
  if (R.km_bisiklet) prs.push(['🚴', 'En uzun bisiklet', num(R.km_bisiklet.v) + ' km']);
  if (R.km_yuzme) prs.push(['🏊', 'En uzun yüzme', num(R.km_yuzme.v) + ' km']);
  if (R.km_yuruyus) prs.push(['🚶', 'En uzun yürüyüş', num(R.km_yuruyus.v) + ' km']);
  if (R.reps_sinav) prs.push(['💪', 'En çok şınav (tek seferde)', R.reps_sinav.v + ' tekrar']);
  if (R.reps_mekik) prs.push(['🧎', 'En çok mekik (tek seferde)', R.reps_mekik.v + ' tekrar']);
  if (R.dur) prs.push(['⏱️', 'En uzun antrenman', fmtMin(R.dur.v)]);
  prs.push(['🔥', 'En uzun seri', bestStreak() + ' gün']);
  Object.keys(R).filter(k => k.startsWith('ex_')).map(k => R[k]).sort((a, b) => b.v - a.v).slice(0, 6).forEach(x => prs.push(['🏋️', esc(x.ad), num(x.v) + ' kg']));
  const wts = S.weights.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-20);

  return '<div class="top"><h1 class="serif">İstatistik</h1><button class="chip ac" data-a="share">↗ Paylaş</button></div>' +
    '<div class="seg"><button class="' + (r === 7 ? 'on' : '') + '" data-a="range" data-v="7">7 gün</button><button class="' + (r === 30 ? 'on' : '') + '" data-a="range" data-v="30">30 gün</button><button class="' + (r === 84 ? 'on' : '') + '" data-a="range" data-v="84">12 hafta</button></div>' +
    '<div class="tiles"><div class="tile"><span class="em">🏅</span><b>' + ses + '</b><span>seans</span></div><div class="tile"><span class="em">⏱️</span><b>' + fmtMin(min) + '</b><span>toplam süre</span></div>' +
    '<div class="tile"><span class="em">🔥</span><b>' + num(kc, 0) + '</b><span>kcal</span></div><div class="tile"><span class="em">📍</span><b>' + num(km) + '</b><span>km</span></div></div>' +
    '<div class="g2"><div><div class="card"><h3>Süre (dk) <span class="mu">' + (r === 84 ? 'haftalık' : 'günlük') + '</span></h3>' + barChart(vals, labels, hi) + '</div>' +
    '<div class="card"><h3>Spor dağılımı</h3>' + (te.length ? te.map(([k, v]) => '<div class="hb"><span class="em">' + TYPES[k].ic + '</span><div style="flex:1"><div class="sm" style="margin-bottom:4px">' + TYPES[k].ad + '</div><div class="bar"><i style="width:' + (v / tmax * 100) + '%"></i></div></div><span class="v">' + fmtMin(v) + '</span></div>').join('') : '<div class="empty">Bu dönemde kayıt yok.</div>') + '</div>' +
    (wts.length >= 2 ? '<div class="card"><h3>Kilo <span class="mu">son ' + wts.length + ' ölçüm</span></h3>' + lineChart(wts) + '</div>' : '') + '</div>' +
    '<div><div class="card"><h3>Kas grupları <span class="mu">son çalışma</span></h3><div class="muscles">' + KAS.concat(['kardiyo', 'esneklik']).map(g => { const d = gl[g]; const c = d <= 3 ? 'f' : d <= 7 ? 'm' : 'o'; return '<div class="mus ' + c + '"><b>' + GROUPS[g] + '</b>' + (d === Infinity ? 'hiç' : d === 0 ? 'bugün' : d + ' gün önce') + '</div>'; }).join('') + '</div></div>' +
    '<div class="card"><h3>Kişisel rekorlar 🏆</h3>' + (S.workouts.length ? prs.map(p => '<div class="pr"><span class="em">' + p[0] + '</span><span class="t">' + p[1] + '</span><b>' + p[2] + '</b></div>').join('') : '<div class="empty">Antrenman ekledikçe rekorların burada görünecek.</div>') + '</div></div></div>';
}
function vProf() {
  const P = S.profile, B = badges(), got = B.filter(b => b.ok).length, tot = sum(S.workouts, w => w.duration);
  const bmi = P.height ? P.weight / Math.pow(P.height / 100, 2) : 0;
  const rem = P.reminder;
  return '<div class="top"><h1 class="serif">Profil</h1><button class="chip" data-a="share">↗ Haftamı paylaş</button></div>' +
    '<div class="prof"><div class="avatar"><div>' + esc((P.name || 'S').trim().charAt(0).toLocaleUpperCase('tr')) + '</div></div><div style="flex:1"><h2 class="serif" style="font-size:22px;margin-bottom:10px">' + esc(P.name || 'Sporcu') + ' <span class="sm mu">' + GOALS[P.goal][0] + ' ' + GOALS[P.goal][1] + '</span></h2>' +
    '<div class="pstats"><div><b>' + S.workouts.length + '</b><span>antrenman</span></div><div><b>' + Math.round(tot / 60) + '</b><span>saat</span></div><div><b>' + got + '</b><span>rozet</span></div></div></div></div>' +
    '<div class="g2"><div><div class="card"><h3>Rozetler <span class="mu">' + got + ' / ' + B.length + '</span></h3><div class="badges">' + B.map(b => '<div class="badge ' + (b.ok ? '' : 'lock') + '" data-a="badge" data-v="' + b.id + '"><div class="b">' + b.ic + '</div>' + b.ad + '</div>').join('') + '</div></div>' +
    '<div class="card"><h3>Hedefim</h3><div class="goals">' + Object.entries(GOALS).map(([k, g]) => '<button class="goal ' + (P.goal === k ? 'on' : '') + '" data-a="goal" data-v="' + k + '"><span class="em">' + g[0] + '</span>' + g[1] + '</button>').join('') + '</div>' +
    '<div class="set" style="margin-top:12px"><span class="l"><span class="em">📅</span>Haftalık gün</span><div class="stepper"><button data-a="wd" data-v="-1">−</button><b>' + P.weeklyDays + '</b><button data-a="wd" data-v="1">+</button></div></div>' +
    '<div class="set"><span class="l"><span class="em">⏱️</span>Haftalık dakika</span><div class="stepper"><button data-a="wm" data-v="-15">−</button><b>' + P.weeklyMin + '</b><button data-a="wm" data-v="15">+</button></div></div></div></div>' +
    '<div><div class="card"><h3>Vücut <span class="mu">' + (bmi ? 'VKİ ' + num(bmi) : '') + '</span></h3>' +
    '<div class="set"><span class="l"><span class="em">🙂</span>Adın</span><input data-p="name" value="' + esc(P.name) + '" placeholder="Adın"></div>' +
    '<div class="set"><span class="l"><span class="em">⚖️</span>Kilo (kg)</span><div style="display:flex;gap:8px"><input type="number" step="0.1" inputmode="decimal" data-p="weight" value="' + P.weight + '" style="max-width:90px"><button class="btn ghost" style="padding:8px 12px" data-a="logWeight">Kaydet</button></div></div>' +
    '<div class="set"><span class="l"><span class="em">📏</span>Boy (cm)</span><input type="number" inputmode="numeric" data-p="height" value="' + P.height + '"></div>' +
    '<div class="set"><span class="l"><span class="em">🎂</span>Yaş</span><input type="number" inputmode="numeric" data-p="age" value="' + P.age + '"></div></div>' +
    '<div class="card"><h3>Ayarlar</h3>' +
    '<div class="set"><span class="l"><span class="em">🎨</span>Tema</span><select data-p="theme"><option value="auto"' + (P.theme === 'auto' ? ' selected' : '') + '>Otomatik</option><option value="light"' + (P.theme === 'light' ? ' selected' : '') + '>Açık</option><option value="dark"' + (P.theme === 'dark' ? ' selected' : '') + '>Koyu</option></select></div>' +
    (A ? '<div class="set"><span class="l"><span class="em">🔔</span>Günlük hatırlatma</span><div style="display:flex;gap:10px;align-items:center"><input type="time" data-a="noop" data-p="remTime" value="' + pad(rem.h) + ':' + pad(rem.m) + '" style="max-width:110px"><button class="sw ' + (rem.on ? 'on' : '') + '" data-a="remToggle"></button></div></div>' +
      '<div class="sm mu" style="margin:-4px 0 6px 38px">O gün antrenman kaydettiysen bildirim gelmez.</div>' : '') +
    '<div class="set"><span class="l"><span class="em">💾</span>Yedekle</span><button class="btn ghost" data-a="export">Dışa aktar</button></div>' +
    '<div class="set"><span class="l"><span class="em">📂</span>Geri yükle</span><button class="btn ghost" data-a="import">İçe aktar</button></div>' +
    '<div class="set"><span class="l"><span class="em">🗑️</span>Tüm verileri sil</span><button class="btn danger" data-a="reset">Sıfırla</button></div></div>' +
    '<p class="sm mu" style="text-align:center">Sportist · veriler sadece bu cihazda saklanır</p></div></div>';
}

/* ---------- Ekleme formu ---------- */
let F = null;
function openAdd(pre) {
  pre = pre || {};
  if (!pre.type) {
    openSheet(shTitle('Ne yaptın?') + '<div class="types">' + Object.entries(TYPES).map(([k, T]) => '<button class="ty" data-a="pickType" data-v="' + k + '"><span class="em">' + T.ic + '</span>' + T.ad + '</button>').join('') + '</div>');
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
  const h = shTitle('<span style="font-size:28px">' + T.ic + '</span> ' + T.ad) +
    '<div class="fld"><div class="two"><div><label class="sm mu">Tarih</label><input type="date" data-f="date" value="' + F.date + '" max="' + today() + '"></div><div><label class="sm mu">Saat</label><input type="time" data-f="time" value="' + F.time + '"></div></div></div>' +
    (T.adet ? '<div class="fld"><label>Tekrar sayısı (toplam)</label><input type="number" inputmode="numeric" min="1" data-f="reps" value="' + F.reps + '" placeholder="ör. 40"><div class="chips">' + [10, 20, 30, 50, 100].map(v => '<button class="' + (+F.reps === v ? 'on' : '') + '" data-a="reps" data-v="' + v + '">' + v + '</button>').join('') + '</div></div>' : '') +
    '<div class="fld"><label>Süre (dakika)</label><input type="number" inputmode="numeric" min="1" data-f="duration" value="' + F.duration + '"><div class="chips">' + (T.adet ? [3, 5, 10, 15, 20] : [15, 20, 30, 45, 60, 90]).map(v => '<button class="' + (+F.duration === v ? 'on' : '') + '" data-a="dur" data-v="' + v + '">' + v + '</button>').join('') + '</div></div>' +
    (T.km ? '<div class="fld"><label>Mesafe (km)</label><input type="number" inputmode="decimal" step="0.01" min="0" data-f="distance" value="' + F.distance + '" placeholder="ör. 5.2"><div class="sm mu" id="pace" style="margin-top:6px"></div></div>' : '') +
    '<div class="fld"><label>Zorluk</label><div class="rpe">' + Array.from({ length: 10 }, (_, i) => '<button class="' + (F.rpe === i + 1 ? 'on' : '') + '" data-a="rpe" data-v="' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div><div class="rpelbl" id="rpelbl">' + RPE[F.rpe] + '</div></div>' +
    (F.type === 'fitness' ? '<div class="fld"><label>Hareketler</label><div id="exs">' + exHtml() + '</div><datalist id="exlist">' + EXS.map(e => '<option value="' + esc(e.ad) + '">').join('') + '</datalist>' +
      '<div class="chips">' + KAS.map(g => '<button data-a="exGroup" data-v="' + g + '">＋ ' + GROUPS[g] + '</button>').join('') + '</div></div>' : '') +
    '<div class="fld"><label>Not</label><textarea data-f="notes" placeholder="Nasıl hissettin?">' + esc(F.notes) + '</textarea></div>' +
    '<div class="kcal"><span>🔥 Tahmini yakılan</span><b id="kcalv">' + kcalOf(F.type, +F.duration || 0, F.rpe) + ' kcal</b></div>' +
    '<div class="btnrow">' + (F.id ? '<button class="btn danger" data-a="delW" data-v="' + F.id + '">Sil</button>' : '<button class="btn ghost" data-a="add">← Tür</button>') + '<button class="btn primary flex1" data-a="saveW">' + (F.id ? 'Güncelle' : 'Kaydet ✓') + '</button></div>';
  $('#sheetBody').innerHTML = h; $('#sheet').classList.add('on'); updPace();
}
function exHtml() {
  if (!F.exercises.length) return '<div class="sm mu" style="margin-bottom:6px">Aşağıdan kas grubu seçerek hareket ekle ya da boş hareket ekle.</div><div class="exbtns"><button data-a="exAdd">＋ Boş hareket</button></div>';
  return F.exercises.map((e, i) => '<div class="ex"><div class="h"><input list="exlist" data-ex="' + i + '" data-k="ad" value="' + esc(e.ad) + '" placeholder="Hareket adı"><span class="g">' + (GROUPS[e.g] || '—') + '</span><button class="x" data-a="exDel" data-v="' + i + '">✕</button></div>' +
    '<div class="set-row sm mu"><span>Set</span><span>Tekrar</span><span>Kg</span><span></span></div>' +
    e.sets.map((s, j) => '<div class="set-row"><b>' + (j + 1) + '</b><input type="number" inputmode="numeric" data-ex="' + i + '" data-s="' + j + '" data-k="r" value="' + s.r + '"><input type="number" inputmode="decimal" step="0.5" data-ex="' + i + '" data-s="' + j + '" data-k="kg" value="' + s.kg + '" placeholder="—"><button class="del" data-a="setDel" data-v="' + i + ':' + j + '">✕</button></div>').join('') +
    '<div class="exbtns"><button data-a="setAdd" data-v="' + i + '">＋ Set ekle</button></div></div>').join('') + '<div class="exbtns"><button data-a="exAdd">＋ Boş hareket</button></div>';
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
  const isEdit = !!F.id;
  if (isEdit) S.workouts = S.workouts.map(x => (x.id === w.id ? w : x)); else S.workouts.push(w);
  save(); closeSheet();
  const newB = badges().filter(b => b.ok && !beforeB.includes(b.id));
  const R = records([w]), msgs = [];
  Object.keys(R).forEach(k => { if (k.startsWith('km_') || k.startsWith('ex_') || k.startsWith('reps_') || k === 'pace') { const old = beforeR[k]; const better = k === 'pace' ? (!old || R[k].v < old.v) : (!old || R[k].v > old.v); if (better && old) msgs.push(k === 'pace' ? 'tempo ' + paceStr(R[k].v) : k.startsWith('ex_') ? R[k].ad + ' ' + num(R[k].v) + ' kg' : k.startsWith('reps_') ? R[k].v + ' ' + TYPES[k.slice(5)].ad.toLocaleLowerCase('tr') : num(R[k].v) + ' km'); } });
  U.sel = w.date;
  render();
  if (newB.length) { confetti(); toast('🏅 Yeni rozet: ' + newB.map(b => b.ic + ' ' + b.ad).join(', '), 3800); }
  else if (msgs.length) { confetti(); toast('🏆 Yeni rekor: ' + esc(msgs.join(', ')), 3800); }
  else toast(isEdit ? 'Güncellendi ✓' : 'Kaydedildi! ' + TYPES[w.type].ic + ' ' + w.kcal + ' kcal');
}
function detail(id) {
  const w = S.workouts.find(x => x.id === id); if (!w) return;
  const T = TYPES[w.type];
  openSheet(shTitle('<span style="font-size:28px">' + T.ic + '</span> ' + T.ad) +
    '<div class="mu">' + fmtDay(w.date) + ' · ' + w.time + '</div>' +
    '<div class="det"><div><b>' + fmtMin(w.duration) + '</b><span>süre</span></div><div><b>' + w.kcal + '</b><span>kcal</span></div><div><b>' + w.rpe + '/10</b><span>zorluk</span></div>' + (w.reps ? '<div><b>' + w.reps + '</b><span>tekrar</span></div>' : '') +
    (w.distance ? '<div><b>' + num(w.distance) + ' km</b><span>mesafe</span></div><div><b>' + paceStr(w.duration / w.distance).replace(' /km', '') + '</b><span>dk/km</span></div><div><b>' + num(w.distance / (w.duration / 60)) + '</b><span>km/s</span></div>' : '') + '</div>' +
    (w.exercises && w.exercises.length ? '<div class="card" style="box-shadow:none">' + w.exercises.map(e => '<div class="pr"><span class="t"><b style="color:var(--tx)">' + esc(e.ad) + '</b><br><span class="sm mu">' + e.sets.map(s => s.r + (s.kg ? '×' + num(s.kg) + 'kg' : '')).join(' · ') + '</span></span><span class="chip">' + (GROUPS[e.g] || '') + '</span></div>').join('') + '</div>' : '') +
    (w.notes ? '<p style="line-height:1.5">📝 ' + esc(w.notes) + '</p>' : '') +
    '<div class="btnrow"><button class="btn danger" data-a="delW" data-v="' + w.id + '">Sil</button><button class="btn ghost flex1" data-a="dup" data-v="' + w.id + '">Tekrarla</button><button class="btn primary flex1" data-a="edit" data-v="' + w.id + '">Düzenle</button></div>');
}

/* ---------- Zamanlayıcı ---------- */
let TM = (() => { try { return JSON.parse(localStorage.getItem(TKEY)) || null; } catch (e) { return null; } })();
let tmInt = null, rest = null;
const tmSave = () => { try { TM ? localStorage.setItem(TKEY, JSON.stringify(TM)) : localStorage.removeItem(TKEY); } catch (e) {} };
const tmElapsed = () => TM ? TM.acc + (TM.run ? Date.now() - TM.start : 0) : 0;
const hms = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ':' : '') + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); };
function miniTimer() { return TM && !$('#timer').classList.contains('on') ? '<button class="miniTimer" data-a="timer">⏱ ' + TYPES[TM.type].ic + ' <span id="miniT">' + hms(tmElapsed()) + '</span></button>' : ''; }
function openTimer(type, plan) {
  if (!TM) { TM = { type: type || favCardio(), acc: 0, start: 0, run: false, plan: plan || null }; tmSave(); }
  $('#timer').classList.add('on'); drawTimer(); tick();
  if (A && A.keepScreenOn) A.keepScreenOn(true);
}
function drawTimer() {
  const T = TYPES[TM.type];
  $('#timer').innerHTML = '<button class="close" data-a="timerHide" title="Küçült">⌄</button>' +
    '<div class="tsel">' + Object.entries(TYPES).map(([k, t]) => '<button class="' + (k === TM.type ? 'on' : '') + '" data-a="tmType" data-v="' + k + '">' + t.ic + '</button>').join('') + '</div>' +
    '<div class="em">' + T.ic + '</div><div style="font-size:20px;font-weight:700">' + T.ad + '</div>' +
    '<div class="clock" id="clock">' + hms(tmElapsed()) + '</div><div class="sub">' + (TM.plan ? 'Hedef: ' + TM.plan.duration + ' dk' : TM.run ? 'Devam ediyor' : 'Hazır olduğunda başlat') + '</div>' +
    '<div class="restc" id="restc"></div>' +
    '<div class="ctl"><button class="round s" data-a="tmReset" title="Sıfırla">↺</button><button class="round" data-a="tmPlay">' + (TM.run ? '❚❚' : '▶') + '</button><button class="round s" data-a="tmDone" title="Bitir">✓</button></div>' +
    '<div class="sm" style="opacity:.85;margin-bottom:8px">Dinlenme sayacı</div><div class="rest">' + [30, 60, 90, 120].map(s => '<button data-a="rest" data-v="' + s + '">' + s + ' sn</button>').join('') + '</div>';
}
function tick() {
  clearInterval(tmInt);
  tmInt = setInterval(() => {
    const c = $('#clock'); if (c) c.textContent = hms(tmElapsed());
    const mt = $('#miniT'); if (mt) mt.textContent = hms(tmElapsed());
    const rc = $('#restc');
    if (rest) {
      const left = Math.ceil((rest - Date.now()) / 1000);
      if (left <= 0) { rest = null; if (rc) rc.textContent = 'Dinlenme bitti! 💪'; vib(600); setTimeout(() => { const r2 = $('#restc'); if (r2 && !rest) r2.textContent = ''; }, 2500); }
      else if (rc) rc.textContent = '⏳ Dinlenme: ' + left + ' sn';
    }
    if (TM && TM.plan && TM.run && !TM.goalHit && tmElapsed() >= TM.plan.duration * 60000) { TM.goalHit = true; tmSave(); vib(800); toast('🎯 Hedef süreye ulaştın!'); }
    if (!TM && !rest) clearInterval(tmInt);
  }, 250);
}
const vib = ms => { try { if (A && A.vibrate) A.vibrate(ms); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
function hideTimer() { $('#timer').classList.remove('on'); if (A && A.keepScreenOn) A.keepScreenOn(false); render(); if (TM) tick(); }

/* ---------- Paylaş / yedek ---------- */
function shareWeek() {
  const wk = weekInfo(), c = {}; wk.W.forEach(w => (c[w.type] = (c[w.type] || 0) + 1));
  const txt = '🏅 Sportist haftam\n📅 ' + wk.days + ' aktif gün · ⏱ ' + fmtMin(wk.min) + ' · 🔥 ' + wk.kcal + ' kcal' + (wk.km ? ' · 📍 ' + num(wk.km) + ' km' : '') + '\n' +
    Object.entries(c).map(([k, n]) => TYPES[k].ic + ' ' + TYPES[k].ad + ' ×' + n).join('  ') + '\n🔥 Seri: ' + streak() + ' gün';
  if (A && A.shareText) A.shareText(txt);
  else if (navigator.share) navigator.share({ text: txt }).catch(() => {});
  else { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Panoya kopyalandı 📋'), () => toast('Kopyalanamadı')); }
}
function exportData() {
  const name = 'sportist-yedek-' + today() + '.json', data = JSON.stringify(S, null, 1);
  if (A && A.saveFile) { const r = A.saveFile(name, data); toast(r === 'ok' ? '💾 İndirilenler klasörüne kaydedildi' : r === 'paylasildi' ? 'Paylaşım menüsü açıldı' : 'Kaydedilemedi'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast('💾 Yedek indirildi');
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
        const b = def(); S = Object.assign(b, d, { profile: Object.assign(b.profile, d.profile) }); save(); applyTheme(); render(); toast('📂 Yedek yüklendi');
      } catch (e) { toast('Geçersiz yedek dosyası'); }
    };
    r.readAsText(f);
  };
  document.body.appendChild(inp); inp.click(); setTimeout(() => inp.remove(), 60000);
}

/* ---------- Karşılama ---------- */
function onboarding() {
  F = null;
  openSheet('<div class="onb"><div class="em">🏅</div><h2 class="serif">Sportist\'e hoş geldin</h2><p class="mu" style="margin:0 0 18px">Birkaç bilgiyle önerileri sana göre ayarlayayım.</p></div>' +
    '<div class="fld"><label>Adın</label><input id="o_name" placeholder="Adın"></div>' +
    '<div class="fld"><div class="two"><div><label class="sm mu">Kilo (kg)</label><input id="o_w" type="number" inputmode="decimal" value="' + S.profile.weight + '"></div><div><label class="sm mu">Boy (cm)</label><input id="o_h" type="number" inputmode="numeric" value="' + S.profile.height + '"></div></div></div>' +
    '<div class="fld"><label>Hedefin</label><div class="goals" id="o_goal">' + Object.entries(GOALS).map(([k, g]) => '<button class="goal ' + (k === 'genel' ? 'on' : '') + '" data-a="oGoal" data-v="' + k + '"><span class="em">' + g[0] + '</span>' + g[1] + '</button>').join('') + '</div></div>' +
    '<div class="fld"><label>Haftada kaç gün spor?</label><div class="chips" id="o_days">' + [2, 3, 4, 5, 6].map(n => '<button class="' + (n === 3 ? 'on' : '') + '" data-a="oDays" data-v="' + n + '">' + n + ' gün</button>').join('') + '</div></div>' +
    '<button class="btn primary wide" data-a="oSave" style="margin-top:6px">Başlayalım 🚀</button>');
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
  dup: v => { const w = S.workouts.find(x => x.id === v); if (w) openAdd(Object.assign({}, w, { id: null, date: today(), time: nowHM(), distance: w.distance || '' })); },
  delW: async v => { const ok = await ask('Antrenmanı sil', 'Bu kayıt kalıcı olarak silinecek.', 'Sil', true); if (!ok) return; S.workouts = S.workouts.filter(w => w.id !== v); save(); render(); toast('Silindi'); },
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
    openAdd({ type, duration: mins, rpe: p && p.type === type ? p.rpe : 5, list: p && p.type === type ? p.list : [] });
  },
  rest: v => { rest = Date.now() + +v * 1000; tick(); vib(30); },
  badge: v => { const b = badges().find(x => x.id === v); toast(b.ic + ' <b>' + b.ad + '</b> — ' + b.ds + (b.ok ? ' ✓' : ' 🔒')); },
  goal: v => { S.profile.goal = v; save(); render(); toast(GOALS[v][0] + ' Öneriler "' + GOALS[v][1] + '" hedefine göre ayarlandı'); },
  wd: v => { S.profile.weeklyDays = Math.min(7, Math.max(1, S.profile.weeklyDays + +v)); save(); render(); },
  wm: v => { S.profile.weeklyMin = Math.min(1200, Math.max(30, S.profile.weeklyMin + +v)); save(); render(); },
  logWeight: () => { const kg = +S.profile.weight; if (!kg) return; S.weights = S.weights.filter(x => x.date !== today()); S.weights.push({ date: today(), kg }); save(); toast('⚖️ ' + num(kg) + ' kg kaydedildi'); },
  remToggle: () => { const r = S.profile.reminder; r.on = !r.on; save(); A.setReminder(r.on, r.h, r.m); render(); toast(r.on ? '🔔 Her gün ' + pad(r.h) + ':' + pad(r.m) + ' hatırlatılacak' : 'Hatırlatma kapatıldı'); },
  export: exportData,
  import: importData,
  reset: async () => { const ok = await ask('Her şeyi sil', 'Tüm antrenmanlar, kilo kayıtları ve ayarlar silinecek. Önce yedek almanı öneririm.', 'Hepsini sil', true); if (!ok) return; S = def(); save(); applyTheme(); render(); onboarding(); },
  share: shareWeek,
  oGoal: v => { onboarding.g = v; document.querySelectorAll('#o_goal .goal').forEach(b => b.classList.toggle('on', b.dataset.v === v)); },
  oDays: v => { onboarding.d = +v; document.querySelectorAll('#o_days button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); },
  oSave: () => {
    const P = S.profile; P.name = ($('#o_name').value || '').trim() || 'Sporcu';
    P.weight = +$('#o_w').value || 70; P.height = +$('#o_h').value || 175; P.goal = onboarding.g; P.weeklyDays = onboarding.d;
    P.weeklyMin = Math.max(150, onboarding.d * 40);
    S.weights = [{ date: today(), kg: P.weight }];
    save(); closeSheet(); render(); toast('Hazırsın ' + esc(P.name) + '! 💪');
  },
  noop: () => {},
};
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
window.uygulamaDondu = () => { if (today() !== lastDay) { lastDay = today(); U.sel = today(); U.calM = today().slice(0, 7); } if (!sheetOpen()) render(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) window.uygulamaDondu(); });

/* ---------- Başlat ---------- */
applyTheme();
render();
if (TM) tick();
if (!S.profile.name) onboarding();
if (A && S.profile.reminder.on) { try { A.setReminder(true, S.profile.reminder.h, S.profile.reminder.m); } catch (e) {} }
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
