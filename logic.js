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

const DEFAULT_WA_TEMPLATE = 'مرحباً {الاسم}، بذكّرك بموعدك بقسم التقويم بتاريخ {الموعد}.';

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
  return { date: last.nextDate, important: !!last.important, fromSession: last.id };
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
      if (auto) res.next = { date: auto.due, important: true, auto: true, label: itemLabel(auto) };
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
  } else { // حالة نادرة أو بحث منتهي: بيطلع بالمتأخرين بس إذا الموعد "مهم"
    const nextLate = res.next ? diffDays(today, res.next.date) : -1;
    if (res.next && res.next.important && nextLate >= PROTOCOL.lateAfter) {
      res.lateReasons.push('فات موعد مهم (' + fmtShort(res.next.date) + ') ' + daysTxt(nextLate));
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
function fillTemplate(tpl, name, dateTxt) {
  return tpl.split('{الاسم}').join(name).split('{الموعد}').join(dateTxt);
}

/* ---------- بحث بالاسم (بيتجاهل الهمزات والتشكيل) ---------- */
function normalizeArabic(s) {
  return String(s || '').toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .trim();
}
