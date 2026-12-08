/* =========================================================
   logic.js — قواعد البروتوكول والتواريخ
   إذا تغيّر البروتوكول، غيّر الأرقام بهالقسم بس.
   ========================================================= */
const PROTOCOL = {
  followEvery: 28,    // موعد المتابعة كل كم يوم
  durationDays: 150,  // مدة البحث (5 أشهر)
  doneWindow: 3,      // الجلسة بتنحسب "منجز" إذا كانت ضمن ± هالعدد من الأيام عن الموعد
  lateAfter: 1       // المريض متأخر بعد كم يوم من الموعد (1 = من اليوم التالي)
};

const CATEGORIES = {
  active:   'بحث نشط',
  finished: 'بحث منتهي',
  archive:  'أرشيف',
  rare:     'حالة نادرة'
};

const DEFAULT_WA_TEMPLATE = 'مرحباً {الاسم}، بذكّرك بموعدك بقسم التقويم بتاريخ {الموعد} الساعة {الوقت}.';
/* النص الافتراضي القديم (بدون ساعة): اللي حافظو متل ما هو بيتحدّث */
const OLD_WA_TEMPLATE = 'مرحباً {الاسم}، بذكّرك بموعدك بقسم التقويم بتاريخ {الموعد}.';

/* ---------- أدوات التواريخ (كل التواريخ نصوص بصيغة YYYY-MM-DD) ---------- */
const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function pad2(n) { return String(n).padStart(2, '0'); }
function toDay(s) { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
function fromDay(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function addDays(s, n) { return fromDay(toDay(s) + n); }
function addMonths(s, n) {
  const [y, m, d] = s.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}
function diffDays(a, b) { return toDay(a) - toDay(b); } // a - b
function weekday(s) { return new Date(toDay(s) * 864e5).getUTCDay(); }
function fmtDate(s) {
  if (!s) return '—';
  const [y, m, d] = s.split('-');
  return DAY_NAMES[weekday(s)] + ' ' + (+d) + '/' + (+m) + '/' + y;
}
function fmtShort(s) { if (!s) return '—'; const [, m, d] = s.split('-'); return (+d) + '/' + (+m); }
function daysTxt(n) {
  n = Math.abs(n);
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومين';
  if (n >= 3 && n <= 10) return n + ' أيام';
  return n + ' يوم';
}
/* أسبوع السبت ← الجمعة اللي فيه اليوم */
function weekRange(today) {
  const back = (weekday(today) + 1) % 7;
  const start = addDays(today, -back);
  return [start, addDays(start, 6)];
}

/* ---------- الجلسات ---------- */
function sortSessionsDesc(list) {
  return list.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
}
/* الموعد الجاي = الموعد المسجّل بآخر جلسة */
function nextAppointment(sessions) {
  const last = sortSessionsDesc(sessions)[0];
  if (!last || !last.nextDate) return null;
  return { date: last.nextDate, fromSession: last.id };
}

/* ---------- مواعيد البروتوكول (بحث نشط بس) ---------- */
function protocolItems(p, sessions, today) {
  if (p.category !== 'active' || !p.startDate) return [];
  const t = toDay(today), s0 = toDay(p.startDate), items = [];
  const w = PROTOCOL.doneWindow, dues = followDues(p).map(toDay);
  dues.forEach((due, idx) => {
    const k = idx + 1, nextDue = dues[idx + 1] || due + PROTOCOL.followEvery;
    let match = sessions.find(x => x.done && x.date && Math.abs(toDay(x.date) - due) <= w);
    let status = 'upcoming', lateDays = 0;
    if (match) status = 'done';
    // انعمل بس متأخر (بعد النافذة وقبل الموعد اللي بعدو)
    else if ((match = sessions.find(x => x.done && x.date && toDay(x.date) > due + w && toDay(x.date) < nextDue - w))) status = 'doneLate';
    else if (t - due >= PROTOCOL.lateAfter) { status = 'late'; lateDays = t - due; }
    items.push({ type: 'visit', n: k, day: due - s0, due: fromDay(due), status, lateDays, doneDate: match ? match.date : null,
      moved: !!(p.followDates && p.followDates[k]) });
  });
  return items;
}
function itemLabel(i) { return 'متابعة ' + i.n; }

/* عدد المتابعات ثابت (5). كل متابعة إلها موعد أصلي (البداية + 28×رقمها)،
   إلا إذا انعدّل موعدها يدوياً — التعديلات محفوظة بـ p.followDates = { رقم المتابعة: تاريخ } */
function followCount() { return Math.floor(PROTOCOL.durationDays / PROTOCOL.followEvery); }
function followDues(p) {
  const out = [], fd = p.followDates || {};
  for (let k = 1; k <= followCount(); k++) out.push(fd[k] || addDays(p.startDate, k * PROTOCOL.followEvery));
  return out;
}
/* تعديل موعد متابعة. shift = اسحب المتابعات اللي بعدها بنفس الفرق */
function moveFollowUp(p, n, newDate, shift) {
  const dues = followDues(p), fd = { ...(p.followDates || {}) };
  const delta = diffDays(newDate, dues[n - 1]);
  fd[n] = newDate;
  if (shift) for (let k = n + 1; k <= dues.length; k++) fd[k] = addDays(dues[k - 1], delta);
  // إذا رجع موعد لمكانه الأصلي، منشيل التعديل
  for (const k in fd) if (fd[k] === addDays(p.startDate, k * PROTOCOL.followEvery)) delete fd[k];
  return fd;
}
/* مدة البحث الفعلية: 150 يوم، أو أطول إذا انزاحت آخر متابعة لبعد هيك */
function researchDays(p) {
  if (!p.startDate) return PROTOCOL.durationDays;
  const dues = followDues(p);
  return Math.max(PROTOCOL.durationDays, diffDays(dues[dues.length - 1], p.startDate));
}

/* أول موعد بروتوكول لسا ما انعمل وبعد تاريخ معيّن (لاقتراح الموعد الجاي أوتوماتيكياً) */
function protocolNextAfter(items, date) {
  return items.find(i => (i.status === 'upcoming' || i.status === 'late') && (!date || i.due > date)) || null;
}

function protocolEnded(p, today) {
  return p.category === 'active' && p.startDate && diffDays(today, p.startDate) >= researchDays(p);
}

/* ---------- حالة المريض: التأخير ---------- */
function patientStatus(p, sessions, today) {
  const res = { lateReasons: [], maxLate: 0, lateGroup: 0, next: null, items: [] };
  if (p.category === 'archive') return res; // الأرشيف: ما في حساب مواعيد
  res.next = nextAppointment(sessions);

  if (p.category === 'active') {
    res.items = protocolItems(p, sessions, today);
    // إذا آخر جلسة ما فيها موعد جاي، الموعد الجاي بيجي من البروتوكول أوتوماتيكياً
    if (!res.next) {
      const last = sortSessionsDesc(sessions)[0];
      const auto = protocolNextAfter(res.items.filter(i => i.status === 'upcoming'), last ? last.date : null);
      if (auto) res.next = { date: auto.due, auto: true, label: itemLabel(auto) };
    }
    const nextLate = res.next ? diffDays(today, res.next.date) : -1;
    for (const i of res.items) if (i.status === 'late') {
      res.lateReasons.push(itemLabel(i) + ' متأخرة ' + daysTxt(i.lateDays));
      res.maxLate = Math.max(res.maxLate, i.lateDays);
    }
    if (res.next && !res.next.auto && nextLate >= PROTOCOL.lateAfter) {
      res.lateReasons.push('فات الموعد (' + fmtShort(res.next.date) + ') ' + daysTxt(nextLate));
      res.maxLate = Math.max(res.maxLate, nextLate);
    }
    if (res.lateReasons.length) res.lateGroup = 1;
  } else { // حالة نادرة أو بحث منتهي: بيطلع بالمتأخرين إذا فات موعدو
    const nextLate = res.next ? diffDays(today, res.next.date) : -1;
    if (res.next && nextLate >= PROTOCOL.lateAfter) {
      res.lateReasons.push('فات الموعد (' + fmtShort(res.next.date) + ') ' + daysTxt(nextLate));
      res.maxLate = nextLate;
      res.lateGroup = 2;
    }
  }
  return res;
}

/* أقرب موعد جاي للمريض (للرسالة) */
function upcomingDate(p, sessions, today) {
  const st = patientStatus(p, sessions, today);
  const cands = [];
  if (st.next && st.next.date >= today) cands.push(st.next.date);
  for (const i of st.items) if (i.status === 'upcoming' && i.due >= today) cands.push(i.due);
  cands.sort();
  return cands[0] || null;
}

/* ---------- واتساب ---------- */
function normalizePhone(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('09') && d.length === 10) d = '963' + d.slice(1);
  else if (d.startsWith('9') && d.length === 9) d = '963' + d;
  return d;
}
function isValidSyrianPhone(phone) { return /^09\d{8}$/.test(String(phone || '').replace(/\s/g, '')); }
function waLink(phone, message) {
  const num = normalizePhone(phone);
  if (!num) return null;
  return 'https://wa.me/' + num + '?text=' + encodeURIComponent(message);
}
function fillTemplate(tpl, name, dateTxt, timeTxt) {
  if (!timeTxt) tpl = tpl.replace(/\s*(بال|ال)?ساعة\s*\{الوقت\}/, ''); // موعد بدون ساعة: منشيل "الساعة"
  else if (!tpl.includes('{الوقت}')) dateTxt += ' الساعة ' + timeTxt;  // نص معدّل ما فيه {الوقت}: الساعة بتلحق التاريخ
  return tpl.split('{الاسم}').join(name).split('{الموعد}').join(dateTxt).split('{الوقت}').join(timeTxt || '');
}

/* ---------- بحث بالاسم (بيتجاهل الهمزات والتشكيل) ---------- */
function normalizeArabic(s) {
  return String(s || '').toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .trim();
}

/* ---------- ساعة الموعد ----------
   محفوظة على المريض حسب التاريخ: p.times = { 'YYYY-MM-DD': 'HH:MM' } */
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
const MINUTES = ['00', '15', '30', '45'];
function fmtTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const part = h < 12 ? 'صباحاً' : h < 17 ? 'بعد الظهر' : 'مساءً';
  return (h % 12 || 12) + ':' + pad2(m) + ' ' + part;
}
function hourLabel(h) { return (h % 12 || 12) + (h < 12 ? ' ص' : ' م'); }
function apptTime(p, date) { return (p && p.times && p.times[date]) || ''; }
function setApptTime(times, date, time) {
  const out = { ...(times || {}) };
  if (time) out[date] = time; else delete out[date];
  return out;
}
/* لما تنسحب المتابعات، ساعاتها بتنسحب معها */
function moveTimes(times, oldDates, newDates) {
  const out = { ...(times || {}) }, moved = [];
  oldDates.forEach((d, i) => { if (d !== newDates[i] && out[d]) { moved.push([newDates[i], out[d]]); delete out[d]; } });
  moved.forEach(([d, t]) => { out[d] = t; });
  return out;
}

/* ---------- الاستبيانات ----------
   settings.surveys = [{ id, name, link, when, days: [] }] · patient.surveySent = { مفتاح: تاريخ } */
const SURVEY_RECENT = 14; // الاستبيان اللي ما انبعت بيضل بالرئيسية لهالعدد من الأيام
const DEFAULT_SURVEY_TEMPLATE = 'مرحباً {الاسم}، لا تنسى تعبّي «{الاستبيان}».\n{الرابط}';
const SURVEY_WHEN = {
  follow: 'بعد كل جلسة متابعة منجزة',
  session: 'بعد كل جلسة',
  start: 'بعد بداية العلاج',
  end: 'بعد انتهاء البحث'
};
function surveyAnchors(p, sessions, when) {
  if (when === 'start') return p.startDate ? [{ key: 'start', date: p.startDate, label: 'بداية العلاج' }] : [];
  if (when === 'end') {
    const d = p.category !== 'finished' ? '' : p.finishedAt || (p.startDate ? addDays(p.startDate, researchDays(p)) : '');
    return d ? [{ key: 'end', date: d, label: 'انتهاء البحث' }] : [];
  }
  return sortSessionsDesc(sessions.filter(s => s.date && !s.isFollowUp && (when === 'session' || s.done)))
    .map(s => ({ key: s.id, date: s.date, sessionId: s.id, label: (s.done ? 'متابعة ' : 'جلسة ') + fmtShort(s.date) }));
}
function surveySlots(p, sessions, surveys, photos, today) {
  if (p.category !== 'active' && p.category !== 'finished') return [];
  const out = [];
  for (const sv of surveys) for (const a of surveyAnchors(p, sessions, sv.when)) for (const d of sv.days) {
    const key = sv.id + '|' + a.key + '|' + d, due = addDays(a.date, d);
    const list = photos.filter(f => f.patientId === p.id && f.key === key).sort((x, y) => x.createdAt - y.createdAt);
    const sent = (p.surveySent || {})[key] || '';
    const status = list.length ? 'done' : sent ? 'sent' : due > today ? 'upcoming' : due === today ? 'today' : 'missing';
    out.push({ sv, anchor: a, d, key, due, photos: list, sent, status });
  }
  return out;
}
/* "0، 3, ٧" ← [0,3,7] */
function parseDays(txt) {
  const latin = String(txt || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  return [...new Set((latin.match(/\d+/g) || []).map(Number).filter(n => n <= 730))].sort((a, b) => a - b);
}
