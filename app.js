/* =========================================================
   app.js — واجهة التطبيق (الشاشات والأزرار)
   ========================================================= */
const S = {
  legacy: [], // مرضى قسم «الحالات النادرة» الملغى، لحتى تتأكد من الحذف
  patients: [], sessions: [], photos: [], // photos = معلومات صور الاستبيانات بدون الصور نفسها
  settings: { waTemplate: DEFAULT_WA_TEMPLATE, surveys: [], surveyTemplate: DEFAULT_SURVEY_TEMPLATE, lastBackup: null, firstUse: null },
  researchFilter: 'active', groupFilter: '',
  stack: ['home'], undo: null
};

/* ---------- أيقونات ---------- */
const I = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  research: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
  archive: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  wa: '<svg viewBox="0 0 24 24" class="fill"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.3A11.8 11.8 0 0 0 1.8 17.7L.1 24l6.4-1.7A11.8 11.8 0 0 0 23.8 12a11.7 11.7 0 0 0-3.4-8.5z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>'
};

/* ---------- أدوات ---------- */
const $ = sel => document.querySelector(sel);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function nl2br(s) { return esc(s).replace(/\n/g, '<br>'); }
function sessionsOf(pid) { return S.sessions.filter(s => s.patientId === pid); }
function getPatient(id) { return S.patients.find(p => p.id === id); }
function statusOf(p) { return patientStatus(p, sessionsOf(p.id), todayStr()); }
function isResearch(p) { return p.category === 'active' || p.category === 'finished'; }
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2500);
}
/* نوافذ التأكيد والتنبيه جوّا البرنامج: متصفحات كتير (ومعاينة الكمبيوتر) بتمنع confirm/alert */
function ask(msg, okText) { return dialogMsg(msg, okText || 'تأكيد', true); }
function tell(msg) { return dialogMsg(msg, 'تمام', false); }
function dialogMsg(msg, okText, withCancel) {
  return new Promise(resolve => {
    const dlg = document.createElement('dialog'); dlg.className = 'sheet';
    dlg.innerHTML = '<div class="form"><p class="ask-msg">' + nl2br(msg) + '</p>' +
      '<div class="btn-row"><button type="button" class="btn primary" data-v="1">' + esc(okText) + '</button>' +
      (withCancel ? '<button type="button" class="btn" data-v="0">إلغاء</button>' : '') + '</div></div>';
    let out = false;
    const done = v => { if (out) return; out = true; dlg.close(); dlg.remove(); resolve(v); };
    dlg.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) done(b.dataset.v === '1'); });
    dlg.addEventListener('cancel', () => done(false));
    document.body.appendChild(dlg); dlg.showModal();
  });
}

/* ---------- التنقّل وزر الرجوع ----------
   سجل المتصفح فيه مدخلين بس (أساس + "حارس")، والطريق الحقيقي محفوظ بـ S.stack.
   زر الرجوع بيرجع خطوة وحدة، وبالرئيسية كبسة تانية بتطلّع من البرنامج. */
const TABS = ['home', 'research', 'archive', 'payments', 'settings'];
const SETTINGS_MENU = [
  { group: 'الرسائل والاستبيانات', items: [
    { key: 'wa', icon: '💬', title: 'رسالة تذكير الموعد', match: ['رسالة واتساب'] },
    { key: 'surveys', icon: '📋', title: 'الاستبيانات ورسالتها', match: ['الاستبيانات', 'رسالة الاستبيان'] }] },
  { group: 'الشكل', items: [{ key: 'undo', icon: '↩️', title: 'زر التراجع', match: ['زر التراجع'] }] },
  { group: 'البيانات', items: [
    { key: 'backup', icon: '💾', title: 'النسخ الاحتياطي', match: ['النسخ الاحتياطي'] },
    { key: 'demo', icon: '🧪', title: 'البيانات التجريبية', match: ['البيانات التجريبية'] },
    { key: 'about', icon: 'ℹ️', title: 'عن التطبيق', match: ['عن التطبيق'] }] }
];
function showRoute(route) {
  if (history.state && history.state.guard) history.replaceState({ guard: 1 }, '', '#/' + route);
  else history.pushState({ guard: 1 }, '', '#/' + route); // رجّع الحارس إذا كان ناقص
  render(); window.scrollTo(0, 0);
}
function go(route) {
  if (TABS.includes(route)) S.stack = route === 'home' ? ['home'] : ['home', route]; // التبويبات بتبلّش من جديد
  else if (S.stack[S.stack.length - 1] !== route) S.stack.push(route);
  showRoute(route);
}
function replaceRoute(route) { S.stack[S.stack.length - 1] = route; showRoute(route); }
function goBack() {
  if (S.stack.length > 1) S.stack.pop();
  showRoute(S.stack[S.stack.length - 1]);
}
function onSystemBack() {
  if (S.stack.length > 1) {
    S.stack.pop();
    history.pushState({ guard: 1 }, '', '#/' + S.stack[S.stack.length - 1]);
    render(); window.scrollTo(0, 0);
    return;
  }
  // بالرئيسية: كبسة تانية خلال ثانيتين بتطلّع من البرنامج
  if (location.hash !== '#/home') history.replaceState(null, '', '#/home');
  render();
  toast('اكبس رجوع مرة تانية للخروج');
  clearTimeout(onSystemBack._t);
  onSystemBack._t = setTimeout(() => { if (!(history.state && history.state.guard)) history.pushState({ guard: 1 }, '', '#/home'); }, 2000);
}
function startNav() {
  const first = location.hash.replace(/^#\/?/, '') || 'home';
  S.stack = first === 'home' ? ['home'] : ['home', first];
  if (!(history.state && history.state.guard)) history.replaceState(null, '', '#/home');
  window.addEventListener('popstate', onSystemBack);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]');
    if (a) { e.preventDefault(); go(a.getAttribute('href').slice(2)); }
  });
  showRoute(first);
}

async function load() {
  const all = await DB.getAll('patients');
  S.patients = all.filter(p => p.category !== 'rare');
  S.legacy = all.filter(p => p.category === 'rare');
  S.sessions = await DB.getAll('sessions');
  S.settings.waTemplate = await DB.getSetting('waTemplate', DEFAULT_WA_TEMPLATE);
  S.settings.lastBackup = await DB.getSetting('lastBackup', null);
  S.settings.firstUse = await DB.getSetting('firstUse', null);
  S.photos = await DB.getAll('photos');
  S.settings.surveys = await DB.getSetting('surveys', []);
  S.settings.surveyTemplate = await DB.getSetting('surveyTemplate', DEFAULT_SURVEY_TEMPLATE);
  if (S.settings.waTemplate === OLD_WA_TEMPLATE) S.settings.waTemplate = DEFAULT_WA_TEMPLATE;
}

/* ---------- واتساب ---------- */
function waMessage(p) {
  const d = upcomingDate(p, sessionsOf(p.id), todayStr());
  return fillTemplate(S.settings.waTemplate, p.name, d ? fmtDate(d) : '(حدد الموعد)', d ? fmtTime(apptTime(p, d)) : '');
}
function waButton(p, big) {
  const link = p.phone ? waLink(p.phone, waMessage(p)) : null;
  if (!link) return big ? '' : '<span class="wa-btn disabled" title="ما في رقم">' + I.wa + '</span>';
  return '<a class="wa-btn' + (big ? ' big' : '') + '" href="' + esc(link) + '" target="_blank" rel="noopener" onclick="event.stopPropagation()" aria-label="واتساب">' +
    I.wa + (big ? '<span>واتساب</span>' : '') + '</a>';
}

/* ---------- عناصر مشتركة ---------- */
function patientRow(p, reasons) {
  const st = statusOf(p), t = todayStr(), sub = [];
  if (isResearch(p) && p.group) sub.push('<b class="grp grp-' + esc(p.group) + '">' + esc(p.group) + '</b>');
  if (p.category === 'active' && p.startDate) sub.push('يوم ' + Math.max(0, diffDays(t, p.startDate)) + ' من ' + researchDays(p));
  if (p.category === 'finished') sub.push('بحث منتهي');
  if (st.next && !st.lateGroup && st.next.date >= t) sub.push('الجاي: ' + fmtShort(st.next.date) + (apptTime(p, st.next.date) ? ' 🕑 ' + fmtTime(apptTime(p, st.next.date)) : ''));
  const late = st.lateGroup ? '<span class="badge late">متأخر ' + daysTxt(st.maxLate) + '</span>' : '';
  const reasonsHtml = reasons && st.lateReasons.length ? '<div class="reasons">' + st.lateReasons.map(esc).join(' • ') + '</div>' : '';
  return '<div class="row" onclick="go(\'patient/' + p.id + '\')">' +
    '<div class="row-main"><div class="row-title">' + esc(p.name) + ' ' + late + '</div>' +
    '<div class="row-sub">' + (sub.join(' · ') || CATEGORIES[p.category]) + '</div>' + reasonsHtml + '</div>' +
    waButton(p) + '</div>';
}
function emptyBox(txt) { return '<div class="empty">' + txt + '</div>'; }
function fab(cat) { return '<button class="fab" onclick="go(\'new/' + cat + '\')">' + I.plus + '<span>مريض جديد</span></button>'; }
function backupBanner() {
  const real = S.patients.filter(p => !p.demo).length;
  if (!real) return '';
  const ref = S.settings.lastBackup || S.settings.firstUse;
  const days = ref ? diffDays(todayStr(), ref.slice(0, 10)) : 999;
  if (days <= 7) return '';
  const txt = S.settings.lastBackup ? 'آخر نسخة احتياطية من ' + daysTxt(days) : 'لسا ما عملت أي نسخة احتياطية';
  return '<div class="banner warn">' + I.alert + '<div><b>' + txt + '.</b> البيانات موجودة بس على هالموبايل، إذا ضاع بتضيع.</div>' +
    '<button class="btn small" onclick="App.exportBackup()">صدّر الآن</button></div>';
}

/* ---------- الشاشة الرئيسية ---------- */
function viewHome() {
  const t = todayStr(), [ws, we] = weekRange(t);
  // مواعيد هالأسبوع
  const entries = {};
  for (const p of S.patients) {
    if (p.category === 'archive') continue;
    const st = statusOf(p);
    const add = (date, label) => {
      if (date < ws || date > we) return;
      const k = date + '|' + p.id;
      (entries[k] = entries[k] || { date, p, labels: [] }).labels.push(label);
    };
    if (st.next && !st.next.auto) add(st.next.date, 'موعد');
    for (const i of st.items) if (i.status === 'upcoming' || i.status === 'late') add(i.due, itemLabel(i));
  }
  const list = Object.values(entries).sort((a, b) => a.date.localeCompare(b.date) ||
    (apptTime(a.p, a.date) || '99').localeCompare(apptTime(b.p, b.date) || '99') || a.p.name.localeCompare(b.p.name, 'ar'));
  let week = '', lastDate = '';
  for (const e of list) {
    if (e.date !== lastDate) {
      lastDate = e.date;
      const rel = e.date === t ? ' <span class="badge today">اليوم</span>' : e.date < t ? ' <span class="badge muted">فات</span>' : '';
      week += '<div class="day-head">' + fmtDate(e.date) + rel + '</div>';
    }
    const time = apptTime(e.p, e.date);
    week += '<div class="row" onclick="App.openAppt(\'' + e.p.id + '\',\'' + e.date + '\')"><div class="row-main"><div class="row-title">' + esc(e.p.name) + '</div>' +
      '<div class="row-sub">' + (time ? '<b class="appt-time">🕑 ' + fmtTime(time) + '</b> ' : '') + e.labels.map(l => '<span class="tag">' + esc(l) + '</span>').join(' ') + '</div></div>' + waButton(e.p) + '</div>';
  }
  // المتأخرين
  const late = S.patients.map(p => ({ p, st: statusOf(p) })).filter(x => x.st.lateGroup)
    .sort((a, b) => a.st.lateGroup - b.st.lateGroup || b.st.maxLate - a.st.maxLate);
  let lateHtml = '', g = 0;
  for (const x of late) {
    if (x.st.lateGroup !== g) { g = x.st.lateGroup; lateHtml += '<div class="day-head">' + (g === 1 ? 'مرضى البحث النشطين' : 'بحث منتهي — موعد فات') + '</div>'; }
    lateHtml += patientRow(x.p, true);
  }
  return backupBanner() +
    '<div class="search-box">' + I.search + '<input id="q" type="search" placeholder="ابحث باسم المريض…" oninput="App.search(this.value)" autocomplete="off"></div>' +
    '<div id="qres"></div>' +
    '<h2>المتأخرين <span class="count">' + late.length + '</span></h2>' +
    (lateHtml ? '<div class="card list">' + lateHtml + '</div>' : emptyBox('ما في حدا متأخر 👌')) +
    viewSurveysDue(t) +
    '<h2>مواعيد هالأسبوع <small>(' + fmtShort(ws) + ' – ' + fmtShort(we) + ')</small></h2>' +
    (week ? '<p class="hint">👆 اكبس على الموعد لتغيّر تاريخو أو ساعتو.</p><div class="card list">' + week + '</div>' : emptyBox('ما في مواعيد هالأسبوع'));
}

/* ---------- القوائم ---------- */
function sortForList(arr) {
  return arr.map(p => ({ p, st: statusOf(p) }))
    .sort((a, b) => (b.st.lateGroup ? 1 : 0) - (a.st.lateGroup ? 1 : 0) || b.st.maxLate - a.st.maxLate || a.p.name.localeCompare(b.p.name, 'ar'))
    .map(x => x.p);
}
function viewResearch() {
  const f = S.researchFilter, g = S.groupFilter;
  let arr = S.patients.filter(p => isResearch(p) && (f === 'all' || p.category === f) && (!g || p.group === g));
  const chip = (val, label, cur, fn) => '<button class="chip' + (cur === val ? ' on' : '') + '" onclick="App.' + fn + '(\'' + val + '\')">' + label + '</button>';
  const nA = S.patients.filter(p => p.category === 'active').length, nF = S.patients.filter(p => p.category === 'finished').length;
  return '<div class="chips">' + chip('active', 'نشط (' + nA + ')', f, 'setFilter') + chip('finished', 'منتهي (' + nF + ')', f, 'setFilter') + chip('all', 'الكل', f, 'setFilter') + '</div>' +
    '<div class="chips">' + chip('', 'كل المجموعات', g, 'setGroup') + chip('A', 'A', g, 'setGroup') + chip('B', 'B', g, 'setGroup') +'</div>' +
    (arr.length ? '<div class="card list">' + sortForList(arr).map(p => patientRow(p, false)).join('') + '</div>' : emptyBox('ما في مرضى هون')) +
    fab('active');
}
function viewCategory(cat) {
  const arr = S.patients.filter(p => p.category === cat);
  return (arr.length ? '<div class="card list">' + sortForList(arr).map(p => patientRow(p, false)).join('') + '</div>' : emptyBox('ما في مرضى هون')) + fab(cat);
}

/* ---------- صفحة المريض ---------- */
function viewPatient(id) {
  const p = getPatient(id);
  if (!p) return emptyBox('المريض مو موجود');
  const t = todayStr(), ss = sortSessionsDesc(sessionsOf(id)), st = statusOf(p);
  let h = '<div class="card p-head">' +
    '<div class="p-name">' + esc(p.name) + '</div>' +
    '<div class="p-tags"><span class="badge cat-' + p.category + '">' + CATEGORIES[p.category] + '</span>' +
    (isResearch(p) && p.group ? ' <span class="badge grp grp-' + esc(p.group) + '">مجموعة ' + esc(p.group) + '</span>' : '') +
    (p.demo ? ' <span class="badge muted">تجريبي</span>' : '') + '</div>' +
    '<dl>' +
    '<dt>الهاتف</dt><dd>' + (p.phone ? '<a href="tel:' + esc(p.phone) + '" dir="ltr">' + esc(p.phone) + '</a>' : '—') + '</dd>' +
    '<dt>بداية العلاج</dt><dd>' + fmtDate(p.startDate) + (p.startDate ? ' <small>(قبل ' + daysTxt(Math.max(0, diffDays(t, p.startDate))) + ')</small>' : '') + '</dd>' +
    (p.notes ? '<dt>ملاحظات</dt><dd>' + nl2br(p.notes) + '</dd>' : '') +
    '</dl><div class="btn-row">' + waButton(p, true) +
    (p.phone ? '<a class="btn" href="tel:' + esc(p.phone) + '">' + I.phone + 'اتصال</a>' : '') +
    '<button class="btn" onclick="go(\'edit/' + p.id + '\')">' + I.edit + 'تعديل</button></div></div>';

  if (st.lateReasons.length) h += '<div class="banner danger">' + I.alert + '<div><b>متأخر:</b> ' + st.lateReasons.map(esc).join(' • ') + '</div></div>';

  if (p.category === 'active') {
    if (protocolEnded(p, t)) h += '<div class="banner ok"><div><b>خلصت مدة البحث (' + researchDays(p) + ' يوم).</b> بدك تحوّل المريض لـ "بحث منتهي"؟</div>' +
      '<button class="btn small" onclick="App.finishResearch(\'' + p.id + '\')">تحويل</button></div>';
    h += viewProtocol(p, st.items, t);
  }

  if (p.category !== 'archive') {
    h += '<div class="card next-box"><span>الموعد الجاي:</span> <b>' + (st.next ? fmtDate(st.next.date) : 'مو محدد') + '</b>' +
      (st.next && st.next.auto ? ' <small>(حسب البروتوكول — ' + esc(st.next.label) + ')</small>'
        : '') +
      (st.next ? (apptTime(p, st.next.date) ? '<div><b>🕑 ' + fmtTime(apptTime(p, st.next.date)) + '</b></div>' : '') +
        '<button class="btn small time-btn" onclick="App.openAppt(\'' + p.id + '\',\'' + st.next.date + '\')">🕑 تعديل التاريخ أو الساعة</button>' : '') + '</div>';
  }

  h += payButton(p);
  h += viewPatientSurveys(p, t);

  h += '<h2>سجل الجلسات <span class="count">' + ss.length + '</span></h2>' +
    '<button class="btn primary block" onclick="go(\'session/' + p.id + '\')">' + I.plus + 'تسجيل جلسة جديدة</button>';
  h += ss.length ? ss.map(s => sessionCard(p, s)).join('') : emptyBox('ما في جلسات مسجّلة');
  h += '<button class="btn danger-outline block mt" onclick="App.deletePatient(\'' + p.id + '\')">' + I.trash + 'حذف المريض</button>';
  // نافذة التسجيل السريع لمواعيد البروتوكول
  if (p.category === 'active') h += '<dialog id="qd" class="sheet"><form class="form" onsubmit="App.saveQuick(event,\'' + p.id + '\')">' +
    '<h3 id="qd-title"></h3><label>انعمل بتاريخ<input type="date" name="date" required></label>' +
    '<button class="btn primary block" type="submit">تم الإنجاز ✓</button></form>' +
    '<form class="form move-form" onsubmit="App.saveMove(event,\'' + p.id + '\')">' +
    '<div class="lbl">أو عدّل موعدها (إذا تأخر المريض)</div>' +
    '<label>الموعد الجديد<input type="date" name="newDate" required></label>' +
    '<label class="check"><input type="checkbox" name="shift" checked><span>اسحب المتابعات اللي بعدها بنفس الفرق</span></label>' +
    '<button class="btn block" type="submit">حفظ الموعد الجديد</button></form>' +
    '<button class="btn block mt" type="button" onclick="this.closest(\'dialog\').close()">إلغاء</button></dialog>';
  return h;
}

function viewProtocol(p, items, t) {
  if (!p.startDate) return '<div class="banner warn">حط تاريخ بداية العلاج لينحسبوا مواعيد البروتوكول.</div>';
  const total = researchDays(p), day = Math.max(0, diffDays(t, p.startDate)), pct = Math.min(100, Math.round(day / total * 100));
  const nextUp = items.find(i => i.status === 'upcoming');
  const rows = items.map(i => {
    const chip = i.status === 'done' ? '<span class="badge ok">منجز ✓ ' + fmtShort(i.doneDate) + '</span>'
      : i.status === 'doneLate' ? '<span class="badge warn">منجز متأخراً ' + fmtShort(i.doneDate) + '</span>'
      : i.status === 'late' ? '<span class="badge late">متأخر ' + daysTxt(i.lateDays) + '</span>'
      : '<span class="badge up">قادم' + (diffDays(i.due, t) === 0 ? ' — اليوم' : ' بعد ' + daysTxt(diffDays(i.due, t))) + '</span>';
    const tap = i.status === 'late' || i.status === 'upcoming';
    return '<tr class="' + (i === nextUp ? 'hl' : '') + (tap ? ' tap' : '') + '"' +
      (tap ? ' onclick="App.quickDone(\'' + p.id + '\',\'' + i.type + '\',\'' + i.due + '\',' + i.n + ')"' : '') + '><td><span class="dot ' + i.type + '"></span>' + itemLabel(i) +
      ' <small>يوم ' + i.day + '</small></td><td>' + fmtShort(i.due) + (i.moved ? ' <small class="moved">معدّل</small>' : '') + '</td><td>' + chip + '</td></tr>';
  }).join('');
  const anyMoved = items.some(i => i.moved);
  return '<div class="card"><div class="prog-head"><b>البروتوكول</b><span>يوم ' + day + ' من ' + total + '</span></div>' +
    '<div class="prog"><div style="width:' + pct + '%"></div></div>' +
    '<table class="proto"><tbody>' + rows + '</tbody></table>' +
    (items.some(i => i.status === 'late' || i.status === 'upcoming') ? '<p class="hint">👆 اكبس على أي متابعة لتسجّل إنها انعملت أو لتعدّل موعدها.</p>' : '') +
    (anyMoved ? '<button class="btn small" onclick="App.resetMoves(\'' + p.id + '\')">رجّع المواعيد الأصلية</button>' : '') + '</div>';
}

function sessionCard(p, s) {
  const chips = [];
  if (s.isFollowUp) chips.push('<span class="badge muted">نهاية البحث</span>');
  if (s.done) chips.push('<span class="badge ok">تم إنجاز المتابعة</span>');
  const field = (label, v) => v ? '<div class="s-field"><span>' + label + '</span>' + nl2br(v) + '</div>' : '';
  return '<div class="card session">' +
    '<div class="s-head"><b>' + fmtDate(s.date) + '</b><div class="s-actions">' +
    '<button class="icon-btn" onclick="go(\'session/' + p.id + '/' + s.id + '\')" aria-label="تعديل">' + I.edit + '</button>' +
    '<button class="icon-btn" onclick="App.deleteSession(\'' + s.id + '\')" aria-label="حذف">' + I.trash + '</button></div></div>' +
    (chips.length ? '<div class="s-chips">' + chips.join(' ') + '</div>' : '') +
    field('ملاحظات', s.notes) + paidLine(s) +
    (s.nextDate ? '<div class="s-field"><span>الموعد الجاي</span>' + fmtDate(s.nextDate) + (apptTime(p, s.nextDate) ? ' — 🕑 ' + fmtTime(apptTime(p, s.nextDate)) : '') + '</div>' : '') +
    '</div>';
}

/* ---------- نموذج المريض ---------- */
function viewPatientForm(id, cat) {
  const p = id ? getPatient(id) : { name: '', phone: '', category: cat || 'active', group: '', startDate: todayStr(), notes: '' };
  if (!p) return emptyBox('المريض مو موجود');
  const catBtns = Object.entries(CATEGORIES).map(([k, v]) =>
    '<label class="seg-opt"><input type="radio" name="category" value="' + k + '"' + (p.category === k ? ' checked' : '') + ' onchange="App.toggleGroup()"><span>' + v + '</span></label>').join('');
  const grpBtns = ['A', 'B'].map(g =>
    '<label class="seg-opt"><input type="radio" name="group" value="' + g + '"' + (p.group === g ? ' checked' : '') + '><span>' + g + '</span></label>').join('');
  return '<form class="card form" onsubmit="App.savePatient(event,' + (id ? '\'' + id + '\'' : 'null') + ')">' +
    '<label>الاسم *<input name="name" required value="' + esc(p.name) + '"></label>' +
    '<label>رقم الهاتف<input name="phone" type="tel" inputmode="tel" dir="ltr" placeholder="09xxxxxxxx" value="' + esc(p.phone) + '"></label>' +
    '<div class="lbl">التصنيف</div><div class="seg seg-3">' + catBtns + '</div>' +
    '<div id="grp-wrap"><div class="lbl">المجموعة</div><div class="seg seg-3">' + grpBtns + '</div></div>' +
    '<label>تاريخ بداية العلاج<input name="startDate" type="date" value="' + esc(p.startDate) + '"' + (id ? '' : ' onchange="App.drawOld(this.form)"') + '></label>' +
    (id ? '' : costFields()) +
    (id ? '' : '<div id="old-box" hidden></div>') +
    '<label>ملاحظات عامة<textarea name="notes" rows="3">' + esc(p.notes) + '</textarea></label>' +
    '<button class="btn primary block" type="submit">حفظ</button></form>';
}

/* ---------- نموذج الجلسة ---------- */
function viewSessionForm(pid, sid) {
  const p = getPatient(pid);
  if (!p) return emptyBox('المريض مو موجود');
  const s = sid ? S.sessions.find(x => x.id === sid) : { date: todayStr(), notes: '', done: false, nextDate: '' };
  if (!s) return emptyBox('الجلسة مو موجودة');
  const isActive = p.category === 'active', hasNext = p.category !== 'archive';
  let h = '<form class="card form" data-pid="' + pid + '" data-sid="' + (sid || '') + '" onsubmit="App.saveSession(event,\'' + pid + '\',' + (sid ? '\'' + sid + '\'' : 'null') + ')">' +
    '<div class="form-for">' + esc(p.name) + ' — ' + CATEGORIES[p.category] + '</div>' +
    '<label>تاريخ الجلسة<input name="date" type="date" required value="' + esc(s.date) + '" onchange="App.sessionHint(\'' + pid + '\');App.nextLabel()"></label>' +
    '<label>ملاحظات<textarea name="notes" rows="2">' + esc(s.notes) + '</textarea></label>';
  if (isActive) {
    h += '<div id="proto-hint"></div><div class="checks">' +
      '<label class="check"><input type="checkbox" name="done"' + (s.done ? ' checked' : '') + ' onchange="App.nextLabel()"><span>تم إنجاز المتابعة</span></label></div>';
  }
  h += paidFields(s);
  if (hasNext) {
    h += '<div class="lbl">الموعد الجاي</div><div class="quick">' +
      (isActive ? '<button type="button" class="chip" data-q="0" onclick="App.quickNext(0)">حسب البروتوكول</button>' : '') +
      '<button type="button" class="chip" data-q="14" onclick="App.quickNext(14)">أسبوعين</button>' +
      '<button type="button" class="chip" data-q="21" onclick="App.quickNext(21)">3 أسابيع</button>' +
      '<button type="button" class="chip" data-q="m" onclick="App.quickNext(\'m\')">شهر</button>' +
      (isActive ? '' : '<button type="button" class="chip" data-q="0" onclick="App.quickNext(0)">بدون</button>') + '</div>' +
      '<input name="nextDate" type="date" value="' + esc(s.nextDate) + '" oninput="App.nextLabel()">' + timePicker('') + '<div id="next-label" class="hint"></div>';
  }
  h += '<button class="btn primary block" type="submit">حفظ الجلسة</button></form>';
  return h;
}

/* ---------- الوضع الليلي ---------- */
function applyTheme(dark) {
  if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
  try { localStorage.setItem('friends-theme', dark ? 'dark' : 'light'); } catch (e) { /* ما انحفظ */ }
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#24163f' : '#6d28d9';
}

/* ---------- موعد بعد انتهاء البحث ---------- */
function followUpDialog(pid) {
  const p = getPatient(pid);
  if (!p || p.category !== 'finished') return;
  const old = $('#fud'); if (old) old.remove();
  const d = document.createElement('dialog');
  d.id = 'fud'; d.className = 'sheet';
  d.innerHTML = '<form class="form" onsubmit="App.saveFollowUp(event,\'' + pid + '\')"><h3>خلص البحث ✓</h3>' +
    '<p class="hint">أيمت الموعد القادم لـ «' + esc(p.name) + '»؟</p>' +
    '<div class="quick">' + [[30, 'شهر'], [90, '3 أشهر'], [180, '6 أشهر'], [365, 'سنة']].map(([n, l]) => '<button type="button" class="chip" onclick="App.fuPick(' + n + ')">' + l + '</button>').join('') + '</div>' +
    '<label>التاريخ<input name="fuDate" type="date" min="' + addDays(todayStr(), 1) + '" required></label>' + timePicker('') +
    '<button class="btn primary block" type="submit">حفظ الموعد</button>' +
    '<button type="button" class="btn block" onclick="this.closest(\'dialog\').close()">بدون موعد</button></form>';
  d.addEventListener('close', () => d.remove());
  document.body.appendChild(d);
  App.timeUI(d.querySelector('.time-box'));
  d.showModal();
}
function offerFollowUp(pid) { setTimeout(() => followUpDialog(pid), 400); }

/* ---------- مريض بلّش من قبل ---------- */
/* المتابعة بتنحسب منجزة إذا تاريخها من (الموعد - 3) لقبل (الموعد اللي بعدو - 3) */
function followRange(dues, i) {
  const next = dues[i + 1] || addDays(dues[i], PROTOCOL.followEvery);
  return [addDays(dues[i], -PROTOCOL.doneWindow), addDays(next, -PROTOCOL.doneWindow - 1)];
}
function pastRow() {
  return '<div class="past-row ps-row"><div class="sv-head"><b>جلسة سابقة</b><button type="button" class="icon-btn" onclick="this.closest(\'.ps-row\').remove()" aria-label="حذف">' + I.trash + '</button></div>' +
    '<label>التاريخ<input type="date" class="ps-date" max="' + todayStr() + '"></label>' +
    '<label>ملاحظات<input type="text" class="ps-notes"></label>' +
    '<div class="pay-two"><label>مدفوع ليرة<input class="ps-syp" inputmode="decimal" dir="ltr"></label><label>مدفوع دولار<input class="ps-usd" inputmode="decimal" dir="ltr"></label></div>' +
    '<label class="check"><input type="checkbox" class="ps-done"><span>تم إنجاز المتابعة</span></label></div>';
}
/* بيقرا القسم: بيرجّع الجلسات اللي لازم تنحفظ، أو رسالة خطأ */
function readOld(form, p) {
  const box = form.querySelector('#old-box'), out = [], t = todayStr();
  if (!box || box.hidden) return { sessions: out };
  const add = (date, notes, done, syp, usd) => {
    const pay = s => { if (syp) s.paidSYP = (s.paidSYP || 0) + syp; if (usd) s.paidUSD = (s.paidUSD || 0) + usd; };
    const same = out.find(s => s.date === date);
    if (same) { same.done = same.done || done; same.notes = [same.notes, notes].filter(Boolean).join('، '); pay(same); return; }
    out.push({ id: DB.newId(), patientId: p.id, createdAt: Date.now() + out.length, date, notes, done, nextDate: '' });
    pay(out[out.length - 1]);
  };
  const dues = followDues(p);
  for (const row of box.querySelectorAll('.pg-row')) {
    if (!row.querySelector('input[type=checkbox]').checked) continue;
    const i = +row.dataset.i, date = row.querySelector('input[type=date]').value, [min, max] = followRange(dues, i);
    if (!date || date < min || date > max || date > t || date < p.startDate)
      return { error: 'تاريخ متابعة ' + (i + 1) + ' لازم يكون بين ' + fmtShort(min) + ' و ' + fmtShort(max > t ? t : max) };
    add(date, '', true);
  }
  for (const row of box.querySelectorAll('.ps-row')) {
    const date = row.querySelector('.ps-date').value, notes = row.querySelector('.ps-notes').value.trim(), done = row.querySelector('.ps-done').checked;
    const syp = parseMoney(row.querySelector('.ps-syp').value), usd = parseMoney(row.querySelector('.ps-usd').value);
    if (syp === null || usd === null) return { error: 'المبلغ المدفوع لازم يكون رقم' };
    if (!date && !notes && !done && !syp && !usd) continue;
    if (!date || date < p.startDate || date > t) return { error: 'تاريخ الجلسة السابقة لازم يكون بين ' + fmtShort(p.startDate) + ' واليوم' };
    add(date, notes, done, syp, usd);
  }
  return { sessions: out };
}

/* ---------- ساعة الموعد وأيام الأسبوع ---------- */
function timePicker(time) {
  const [hh, mm] = (time || '').split(':');
  return '<div class="time-box"><div class="lbl">الساعة</div><div class="pill-row">' +
    HOURS.map(h => '<button type="button" class="pill-btn" data-h="' + pad2(h) + '" onclick="App.pickHour(this,\'' + pad2(h) + '\')">' + hourLabel(h) + '</button>').join('') + '</div>' +
    '<div class="lbl">الدقائق</div><div class="pill-row">' +
    MINUTES.map(m => '<button type="button" class="pill-btn" dir="ltr" data-m="' + m + '" onclick="App.pickMin(this,\'' + m + '\')">:' + m + '</button>').join('') +
    '<button type="button" class="pill-btn ghost" onclick="App.pickHour(this,\'\')">بدون وقت</button></div>' +
    '<input type="hidden" name="nextTime" value="' + esc(time || '') + '" data-h="' + esc(hh || '') + '" data-m="' + esc(mm || '') + '"></div>';
}
/* تاريخ الموعد الجاي بنموذج الجلسة: اليدوي، وإلا اللي بيحسبو البروتوكول */
function targetDate(form) {
  const manual = form.elements.nextDate ? form.elements.nextDate.value : '';
  if (manual) return manual;
  const p = getPatient(form.dataset.pid);
  if (!p || p.category !== 'active') return '';
  const date = form.elements.date.value || todayStr();
  const others = sessionsOf(p.id).filter(s => s.id !== form.dataset.sid).concat([{ date, done: form.elements.done.checked }]);
  const auto = protocolNextAfter(protocolItems(p, others, date), date);
  return auto ? auto.due : '';
}
/* إذا "الموعد الجاي" بآخر جلسة كان واحد من المتابعات اللي انسحبت، منحدّثه */
async function syncNextDate(oldP, newP) {
  const last = sortSessionsDesc(sessionsOf(oldP.id))[0];
  if (!last || !last.nextDate) return;
  const i = followDues(oldP).indexOf(last.nextDate);
  if (i < 0) return;
  const d = followDues(newP)[i];
  if (d !== last.nextDate && d > last.date) await DB.put('sessions', { ...last, nextDate: d });
}

/* ---------- الاستبيانات ---------- */
function photosOf(pid) { return S.photos.filter(f => f.patientId === pid); }
function slotsOf(p, t) { return surveySlots(p, sessionsOf(p.id), S.settings.surveys, S.photos, t); }
function surveyText(p, sv) {
  return S.settings.surveyTemplate.split('{الاسم}').join(p.name).split('{الاستبيان}').join(sv.name).split('{الرابط}').join(sv.link || '').trim();
}
function surveyButton(p, slot) {
  const link = p.phone ? waLink(p.phone, surveyText(p, slot.sv)) : null;
  if (!link) return '<span class="wa-btn disabled" title="ما في رقم">' + I.wa + '</span>';
  return '<a class="wa-btn" href="' + esc(link) + '" target="_blank" rel="noopener" aria-label="ابعت الاستبيان" onclick="event.stopPropagation();App.surveySent(\'' + p.id + '\',\'' + slot.key + '\')">' + I.wa + '</a>';
}
function surveyBadge(sl, t) {
  if (sl.status === 'done') return '<span class="badge ok">انرفعت الصورة ✓</span>';
  if (sl.status === 'sent') return '<span class="badge up">انبعت ' + fmtShort(sl.sent) + '</span>';
  if (sl.status === 'today') return '<span class="badge today">اليوم</span>';
  if (sl.status === 'missing') return '<span class="badge late">ما انبعت</span>';
  return '<span class="badge muted">بعد ' + daysTxt(diffDays(sl.due, t)) + '</span>';
}
function viewSurveysDue(t) {
  if (!S.settings.surveys.length) return '';
  const list = [];
  for (const p of S.patients) for (const sl of slotsOf(p, t))
    if ((sl.status === 'today' || sl.status === 'missing') && diffDays(t, sl.due) <= SURVEY_RECENT) list.push({ p, sl });
  if (!list.length) return '';
  list.sort((a, b) => b.sl.due.localeCompare(a.sl.due) || a.p.name.localeCompare(b.p.name, 'ar'));
  return '<h2>استبيانات لازم تنبعت <span class="count">' + list.length + '</span></h2><div class="card list">' +
    list.map(x => '<div class="row" onclick="go(\'patient/' + x.p.id + '\')"><div class="row-main"><div class="row-title">' + esc(x.p.name) + '</div>' +
      '<div class="row-sub">' + esc(x.sl.sv.name) + ' · ' + fmtShort(x.sl.due) + ' ' + surveyBadge(x.sl, t) + '</div></div>' + surveyButton(x.p, x.sl) + '</div>').join('') + '</div>';
}
function thumbs(list) {
  return list.map(f => '<button type="button" class="sv-thumb" onclick="App.openPhoto(\'' + f.id + '\')" aria-label="عرض الصورة"><img data-photo="' + f.id + '" alt=""></button>').join('');
}
function viewPatientSurveys(p, t) {
  const slots = slotsOf(p, t), keys = new Set(slots.map(s => s.key));
  const other = photosOf(p.id).filter(f => !keys.has(f.key));
  const research = isResearch(p);
  if (!other.length && !(research && S.settings.surveys.length)) return '';
  let h = '<h2>الاستبيانات</h2>';
  if (!slots.length && !other.length) return h + emptyBox('لسا ما في موعد استبيان لهالمريض');
  slots.sort((a, b) => a.sv.name.localeCompare(b.sv.name, 'ar') || b.anchor.date.localeCompare(a.anchor.date) || a.d - b.d);
  let group = '';
  for (const sl of slots) {
    const g = sl.sv.id + '|' + sl.anchor.key;
    if (g !== group) {
      if (group) h += '</div>';
      group = g;
      h += '<div class="card form"><h3>' + esc(sl.sv.name) + ' <small>' + esc(sl.anchor.label) + '</small></h3>';
    }
    h += '<div class="sv-slot"><div class="sv-head"><div><b>' + (sl.d ? 'بعد ' + daysTxt(sl.d) : 'بنفس اليوم') + '</b> <small>' + fmtShort(sl.due) + '</small></div>' + surveyBadge(sl, t) + '</div>' +
      '<div class="sv-thumbs">' + thumbs(sl.photos) +
      '<label class="sv-add">' + I.plus + '<span>رفع صورة</span><input type="file" accept="image/*" multiple hidden onchange="App.addPhotos(this,\'' + p.id + '\',\'' + (sl.anchor.sessionId || '') + '\',\'' + sl.key + '\')"></label>' +
      surveyButton(p, sl) +
      (sl.status === 'done' ? '' : '<button type="button" class="btn small" onclick="App.toggleSurvey(\'' + p.id + '\',\'' + sl.key + '\')">' + (sl.sent ? 'لغي «انبعت»' : 'علّم إنو انبعت') + '</button>') +
      '</div></div>';
  }
  if (group) h += '</div>';
  if (other.length) h += '<div class="card form"><h3>صور استبيانات تانية</h3><div class="sv-thumbs">' + thumbs(other) + '</div></div>';
  return h;
}
function fillThumbs() {
  document.querySelectorAll('img[data-photo]').forEach(async img => {
    const data = await DB.getPhotoData(img.dataset.photo);
    if (data) img.src = data;
  });
}
function surveySettings() {
  const list = S.settings.surveys;
  return '<div class="card form"><h3>الاستبيانات</h3>' +
    '<p class="hint">سمّي الاستبيان وحدد أيمت ينبعت. صور الاستبيانات بترفعها من صفحة المريض.</p>' +
    list.map(sv => '<div class="sv-row"><div class="row-main"><b>' + esc(sv.name) + '</b><div class="row-sub">' + esc(SURVEY_WHEN[sv.when] || '') + ' · يوم ' + sv.days.join('، ') + '</div></div>' +
      '<button type="button" class="icon-btn" onclick="App.editSurvey(\'' + sv.id + '\')" aria-label="تعديل">' + I.edit + '</button>' +
      '<button type="button" class="icon-btn" onclick="App.deleteSurvey(\'' + sv.id + '\')" aria-label="حذف">' + I.trash + '</button></div>').join('') +
    '<button class="btn primary block" onclick="App.editSurvey(\'\')">' + I.plus + 'إضافة استبيان</button></div>' +
    (list.length ? '<div class="card form"><h3>رسالة الاستبيان</h3><p class="hint">استعمل {الاسم} و{الاستبيان} و{الرابط}.</p>' +
      '<textarea id="sv-tpl" rows="4">' + esc(S.settings.surveyTemplate) + '</textarea>' +
      '<div class="btn-row"><button class="btn primary" onclick="App.saveSurveyTemplate()">حفظ</button>' +
      '<button class="btn" onclick="App.resetSurveyTemplate()">النص الافتراضي</button></div></div>' : '');
}

/* تصغير الصورة قبل الحفظ (أطول ضلع 1400) حتى ما تكبر النسخة الاحتياطية */
async function compressImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.7);
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- ملف النسخة الاحتياطية ----------
   مع الصور: سطر أول فيه كل البيانات وبعدين كل صورة بسطر (JSON صالح)،
   حتى ما نحمّل كل الصور بالذاكرة. النسخ القديمة بتنقرا متل ما كانت.
   بيرجّع البيانات مع photoCount (null = نسخة بدون صور)، وبيسلّم الصور لـ onPhotos على دفعات. */
async function readBackup(file, onPhotos) {
  const whole = async () => {
    const data = JSON.parse(await file.text());
    const list = Array.isArray(data.photos) ? data.photos : null;
    delete data.photos;
    data.photoCount = list ? list.length : null;
    if (list && onPhotos) await onPhotos(list);
    return data;
  };
  const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
  let chunks = [], head = null, batch = [], count = 0, ended = false;
  const flush = async () => { if (batch.length && onPhotos) await onPhotos(batch); batch = []; };
  const line = async text => {
    text = text.trim();
    if (head === null) {
      if (!text.endsWith('"photos":[')) return false;
      head = JSON.parse(text + ']}');
    } else if (text === ']}') ended = true;
    else if (text) {
      const photo = JSON.parse(text.replace(/^,|,$/g, ''));
      if (!photo.id || !photo.data) throw new Error('bad photo');
      count++; batch.push(photo);
      if (batch.length >= 10) await flush();
    }
    return true;
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    let from = 0, nl;
    while ((nl = value.indexOf('\n', from)) >= 0) {
      chunks.push(value.slice(from, nl));
      const ok = await line(chunks.join(''));
      chunks = []; from = nl + 1;
      if (!ok) { reader.cancel(); return whole(); }
    }
    chunks.push(value.slice(from));
  }
  if (head === null) return whole();
  await line(chunks.join(''));
  if (!ended) throw new Error('truncated');
  await flush();
  delete head.photos;
  head.photoCount = count;
  return head;
}

/* ---------- التراجع عن آخر تعديل (خطوة وحدة، صالحة ليوم) ---------- */
const UNDO_LABELS = {
  savePatient: 'حفظ المريض', deletePatient: 'حذف المريض', finishResearch: 'إنهاء البحث', saveSession: 'حفظ الجلسة', deleteSession: 'حذف الجلسة',
  saveQuick: 'تسجيل متابعة', saveFollowUp: 'موعد بعد الانتهاء', saveCost: 'حفظ الكلفة', saveMove: 'تعديل موعد', resetMoves: 'ترجيع المواعيد', applyAppt: 'تغيير الموعد',
  saveSurvey: 'حفظ الاستبيان', deleteSurvey: 'حذف الاستبيان', surveySent: 'تعليم استبيان', toggleSurvey: 'تعليم استبيان',
  addPhotos: 'رفع صورة', removePhoto: 'حذف صورة', deleteDemo: 'حذف البيانات التجريبية', addDemo: 'إضافة البيانات التجريبية'
};
function snapshotState() { return JSON.stringify({ patients: S.patients.concat(S.legacy), sessions: S.sessions, photos: S.photos, surveys: S.settings.surveys }); }
/* مسح ملفات الصور اللي ما عاد في داعي إلها */
async function cleanPhotos() {
  const keep = new Set(S.undo ? JSON.parse(S.undo.data).photos.map(f => f.id) : []);
  try { await DB.gcPhotoData(keep); } catch (e) { /* مو مشكلة، بتنمسح بعدين */ }
}
function installUndo() {
  for (const name of Object.keys(UNDO_LABELS)) {
    const fn = App[name];
    App[name] = async function (...a) {
      const before = snapshotState();
      const r = await fn.apply(App, a);
      if (snapshotState() !== before) {
        S.undo = { label: UNDO_LABELS[name], data: before, at: Date.now() };
        try { await DB.setSetting('undo', S.undo); await cleanPhotos(); } catch (e) { /* ما انحفظت اللقطة */ }
        $('#undo').hidden = false;
        showUndoPill();
      }
      return r;
    };
  }
}
/* المفتاح مميّز: على github.io التطبيقات بتشترك بنفس localStorage */
function undoPillOn() { try { return localStorage.getItem('friends-undoPill') !== 'off'; } catch (e) { return true; } }
function showUndoPill() {
  const el = $('#undo-pill'); if (!S.undo || !undoPillOn()) return;
  el.textContent = '↩ تراجع عن: ' + S.undo.label;
  el.hidden = false;
  clearTimeout(showUndoPill._t); showUndoPill._t = setTimeout(() => { el.hidden = true; }, 2000);
}

/* ---------- الإعدادات ---------- */
function viewSettings() {
  const lb = S.settings.lastBackup;
  const demoCount = S.patients.filter(p => p.demo).length;
  return '<div class="card form"><h3>رسالة واتساب</h3>' +
    '<p class="hint">استعمل {الاسم} و{الموعد} و{الوقت} وبينحطوا أوتوماتيكياً. إذا الموعد بدون ساعة، كلمة "الساعة {الوقت}" بتنشال لحالها.</p>' +
    '<textarea id="wa-tpl" rows="4">' + esc(S.settings.waTemplate) + '</textarea>' +
    '<div class="btn-row"><button class="btn primary" onclick="App.saveTemplate()">حفظ</button>' +
    '<button class="btn" onclick="App.resetTemplate()">النص الافتراضي</button></div>' +
    '<p class="hint">مثال: ' + esc(fillTemplate(S.settings.waTemplate, 'أحمد', fmtDate(addDays(todayStr(), 7)), fmtTime('10:30'))) + '</p></div>' +

    surveySettings() +

    '<div class="card form"><h3>زر التراجع</h3>' +
    '<label class="check"><input type="checkbox"' + (undoPillOn() ? ' checked' : '') + ' onchange="App.setUndoPill(this.checked)"><span>أظهر زر «تراجع» لثانيتين بعد كل تعديل</span></label>' +
    '<p class="hint">زر التراجع اللي بأعلى الصفحة بيضل موجود بالحالتين.</p></div>' +

    '<div class="card form"><h3>النسخ الاحتياطي</h3>' +
    '<p>آخر نسخة: <b>' + (lb ? fmtDate(lb.slice(0, 10)) : 'ولا مرة') + '</b></p>' +
    '<p class="hint">النسخة بتشمل صور الاستبيانات (' + S.photos.length + ' صورة، حوالي ' +
    Math.round(S.photos.reduce((n, f) => n + (f.size || 0), 0) / 1048576 * 10) / 10 + ' ميغا).</p>' +
    '<p class="hint">بينزل ملف بمجلد التنزيلات (Downloads). ابعتو لحالك على واتساب أو حطّو على Google Drive ليكون بأمان.</p>' +
    '<button class="btn primary block" onclick="App.exportBackup()">تصدير نسخة احتياطية</button>' +
    '<label class="btn block">استيراد نسخة احتياطية<input type="file" accept=".json,application/json" hidden onchange="App.importBackup(this)"></label></div>' +

    '<div class="card form"><h3>البيانات التجريبية</h3>' +
    '<p class="hint">' + (demoCount ? 'في ' + demoCount + ' مرضى تجريبيين.' : 'ما في بيانات تجريبية.') + '</p>' +
    (demoCount ? '<button class="btn danger-outline block" onclick="App.deleteDemo()">حذف البيانات التجريبية</button>'
      : '<button class="btn block" onclick="App.addDemo()">إضافة بيانات تجريبية</button>') + '</div>' +

    '<div class="card form"><h3>عن التطبيق</h3><p class="hint">كل البيانات محفوظة على هالجهاز بس، وما بتنبعت لأي مكان. ' +
    'عدد المرضى: ' + S.patients.length + ' — عدد الجلسات: ' + S.sessions.length + '</p></div>';
}

/* ---------- قسم «الحالات النادرة» انشال: مرضاه بينحذفوا بعد تأكيد على الموبايل ---------- */
function offerLegacy() {
  if (!S.legacy.length || $('#legacy')) return;
  if (S.legacy.every(p => p.demo)) return void App.purgeLegacy(); // بس أمثلة تجريبية: بتنشال بدون سؤال
  const d = document.createElement('dialog');
  d.id = 'legacy'; d.className = 'sheet';
  d.innerHTML = '<div class="form"><h3>انشال قسم الحالات النادرة</h3>' +
    '<p>فيه <b>' + S.legacy.length + '</b> مريض، ورح ينحذفوا <b>نهائياً</b> مع جلساتهم وصورهم:</p>' +
    '<p class="legacy-names">' + S.legacy.map(p => '• ' + esc(p.name)).join('<br>') + '</p>' +
    '<p class="hint">نزّلي نسخة احتياطية أول: هي الطريقة الوحيدة لترجّعيهن.</p>' +
    '<button type="button" class="btn primary block" data-a="backup">نزّلي نسخة احتياطية</button>' +
    '<button type="button" class="btn danger-outline block" data-a="delete">احذفيهن نهائياً</button>' +
    '<button type="button" class="btn block" data-a="later">مو هلأ</button></div>';
  d.addEventListener('click', async ev => {
    const a = ev.target.closest('button[data-a]'); if (!a) return;
    if (a.dataset.a === 'backup') return App.exportBackup();
    if (a.dataset.a === 'delete') {
      if (!await ask('حذف ' + S.legacy.length + ' مريض نهائياً؟ ما بينفع معها زر التراجع.', 'حذف نهائياً')) return;
      await App.purgeLegacy(); toast('انحذفوا');
    }
    d.close();
  });
  d.addEventListener('close', () => d.remove());
  document.body.appendChild(d);
  d.showModal();
}

/* ---------- التنقّل ---------- */
const TITLES = { home: 'متابعة التقويم', research: 'مرضى البحث', archive: 'الأرشيف', payments: 'المدفوعات', settings: 'الإعدادات' };

function render() {
  const parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
  const [view, a, b] = parts;
  let html, title = TITLES[view] || '', tab = view, sub = false;
  switch (view) {
    case 'research': html = viewResearch(); break;
    case 'archive': html = viewCategory(view); break;
    case 'settings': html = settingsView(viewSettings(), SETTINGS_MENU, a); if (a) title = settingsTitle(SETTINGS_MENU, a); sub = true; break;
    case 'payments': html = viewPayments(); break;
    case 'pay': { const p = getPatient(a); html = viewPay(a); title = p ? 'مدفوعات ' + p.name : ''; tab = 'payments'; sub = true; break; }
    case 'patient': { const p = getPatient(a); html = viewPatient(a); title = p ? p.name : ''; tab = p ? tabOf(p) : ''; sub = true; break; }
    case 'edit': { const p = getPatient(a); html = viewPatientForm(a); title = 'تعديل المريض'; tab = p ? tabOf(p) : ''; sub = true; break; }
    case 'new': html = viewPatientForm(null, a); title = 'مريض جديد'; tab = tabOf({ category: a }); sub = true; break;
    case 'session': { const p = getPatient(a); html = viewSessionForm(a, b); title = b ? 'تعديل جلسة' : 'جلسة جديدة'; tab = p ? tabOf(p) : ''; sub = true; break; }
    default: html = viewHome(); tab = 'home';
  }
  $('#title').textContent = title;
  $('#back').hidden = !sub;
  $('#main').innerHTML = html;
  $('#undo').hidden = !S.undo;
  fillThumbs();
  document.querySelectorAll('.tabbar a').forEach(el => el.classList.toggle('on', el.dataset.tab === tab));
  if (view === 'new' || view === 'edit') App.toggleGroup();
  if (view === 'session') { App.sessionHint(a); App.nextLabel(); }
}
function tabOf(p) { return isResearch(p) ? 'research' : p.category; }

/* ---------- الأفعال (الأزرار) ---------- */
const App = {
  search(q) {
    const box = $('#qres'), n = normalizeArabic(q);
    if (!n) { box.innerHTML = ''; return; }
    const res = S.patients.filter(p => normalizeArabic(p.name).includes(n));
    box.innerHTML = '<div class="card list">' + (res.length ? res.map(p => patientRow(p, false).replace('row-sub">', 'row-sub"><span class="tag">' + CATEGORIES[p.category] + '</span> ')).join('') : '<div class="empty">ما في نتائج</div>') + '</div>';
  },
  setFilter(v) { S.researchFilter = v; render(); },
  setGroup(v) { S.groupFilter = v; render(); },

  toggleGroup() {
    const c = document.querySelector('input[name=category]:checked');
    const w = $('#grp-wrap'); if (w) w.hidden = !(c && (c.value === 'active' || c.value === 'finished'));
    const box = $('#old-box'); if (box) App.drawOld(box.closest('form'));
  },
  drawOld(form) {
    const box = form.querySelector('#old-box'); if (!box) return;
    const start = form.elements.startDate.value, t = todayStr(), cat = form.elements.category.value;
    const show = !!start && diffDays(t, start) >= 2 && (cat === 'active' || cat === 'finished');
    const sig = show ? start : '';
    box.hidden = !show;
    if (box.dataset.sig === sig) return; // ما منمسح اللي انكتب إلا إذا تغيّر تاريخ البداية
    box.dataset.sig = sig;
    if (!show) { box.innerHTML = ''; return; }
    const dues = followDues({ startDate: start });
    const rows = dues.map((due, i) => followRange(dues, i)[0] > t ? '' :
      '<div class="past-row pg-row" data-i="' + i + '"><label class="check"><input type="checkbox"><span>متابعة ' + (i + 1) + ' انعملت</span></label>' +
      '<input type="date" value="' + (due > t ? t : due) + '" max="' + t + '" aria-label="تاريخ متابعة ' + (i + 1) + '"></div>').join('');
    box.innerHTML = '<div class="lbl">مريض بلّش من قبل؟</div><p class="hint">اختياري: علّم المتابعات اللي انعملت، وضيف جلساته السابقة.</p>' + rows +
      '<div class="ps-list"></div><button type="button" class="btn block" onclick="App.addPast(this)">' + I.plus + 'إضافة جلسة سابقة</button>';
  },
  addPast(btn) { btn.previousElementSibling.insertAdjacentHTML('beforeend', pastRow()); },
  async savePatient(e, id) {
    e.preventDefault();
    const f = new FormData(e.target);
    const p = id ? { ...getPatient(id) } : { id: DB.newId(), createdAt: Date.now() };
    p.name = (f.get('name') || '').trim();
    p.phone = (f.get('phone') || '').replace(/\s/g, '');
    p.category = f.get('category') || 'active';
    p.group = isResearch(p) ? (f.get('group') || '') : (p.group || '');
    const newStart = f.get('startDate') || '';
    if (p.followDates && newStart !== p.startDate) delete p.followDates; // تغيّرت البداية: المواعيد بترجع تنحسب من جديد
    p.startDate = newStart;
    p.notes = (f.get('notes') || '').trim();
    if (!p.name) return toast('اكتب اسم المريض');
    if (p.phone && !isValidSyrianPhone(p.phone) && !await ask('رقم الهاتف مو بصيغة 09xxxxxxxx (10 أرقام). بدك تحفظ هيك؟')) return;
    if (p.category === 'active' && !p.startDate) return toast('مريض البحث النشط بدو تاريخ بداية');
    const becameDone = p.category === 'finished' && (!id || getPatient(id).category !== 'finished');
    if (becameDone) {
      const end = p.startDate ? addDays(p.startDate, PROTOCOL.durationDays) : '';
      p.finishedAt = !id && end && end < todayStr() ? end : todayStr();
    }
    if (!id && !readMoney(k => f.get(k), 'cost', p)) return;
    let past = [];
    if (!id && isResearch(p)) {
      const r = readOld(e.target, p);
      if (r.error) return tell(r.error);
      past = r.sessions;
    }
    await DB.put('patients', p);
    for (const s of past) await DB.put('sessions', s);
    await load();
    toast('انحفظ ✓');
    if (id) goBack(); else replaceRoute('patient/' + p.id);
    if (becameDone) offerFollowUp(p.id);
  },
  async deletePatient(id) {
    const p = getPatient(id);
    const n = photosOf(id).length;
    if (!await ask('متأكد بدك تحذف "' + p.name + '" مع كل جلساته' + (n ? ' وصور استبياناته (' + n + ')' : '') + '؟' + paidNote(sessionsOf(id)), 'حذف')) return;
    await DB.removePatient(id, sessionsOf(id).map(s => s.id), photosOf(id).map(f => f.id)); await load();
    toast('انحذف'); S.stack = ['home', tabOf(p)]; showRoute(tabOf(p));
  },
  async finishResearch(id) {
    const p = getPatient(id);
    if (!await ask('تحويل "' + p.name + '" لـ "بحث منتهي"؟ رح توقف حسابات المواعيد إلو.')) return;
    await DB.put('patients', { ...p, category: 'finished', finishedAt: todayStr() }); await load();
    toast('صار بحث منتهي'); render();
    offerFollowUp(id);
  },

  sessionHint(pid) {
    const box = $('#proto-hint'), inp = document.querySelector('input[name=date]');
    if (!box || !inp || !inp.value) return;
    const p = getPatient(pid);
    const items = protocolItems(p, [], inp.value).filter(i => Math.abs(diffDays(i.due, inp.value)) <= PROTOCOL.doneWindow);
    box.innerHTML = items.length ? '<div class="banner info"><div>حسب البروتوكول هالجلسة قريبة من: <b>' +
      items.map(i => itemLabel(i) + ' (' + fmtShort(i.due) + ')').join(' و ') + '</b>. علّم المربع إذا انعملت.</div></div>' : '';
  },
  quickNext(n) {
    const d = document.querySelector('input[name=date]').value || todayStr(), inp = document.querySelector('input[name=nextDate]');
    inp.value = n === 0 ? '' : n === 'm' ? addMonths(d, 1) : addDays(d, n);
    App.nextLabel();
  },
  nextLabel() {
    const inp = document.querySelector('input[name=nextDate]'), lab = $('#next-label');
    if (!inp || !lab) return;
    const form = inp.form, p = getPatient(form.dataset.pid);
    const target = targetDate(form), box = form.querySelector('.time-box'), ti = box.querySelector('input[name=nextTime]');
    box.hidden = !target;
    // الساعة المحفوظة لهالتاريخ، إلا إذا انختارت ساعة هلأ
    if (!ti.dataset.touched) { const [h, m] = (target ? apptTime(p, target) : '').split(':'); ti.dataset.h = h || ''; ti.dataset.m = m || ''; }
    App.timeUI(box);
    const timeTxt = target && ti.value ? ' — 🕑 ' + fmtTime(ti.value) : '';
    // لوّن الزر اللي بيطابق التاريخ المختار
    const sDate = form.elements.date.value || todayStr();
    form.querySelectorAll('.quick .chip').forEach(c => {
      const q = c.dataset.q;
      const target = q === '0' ? '' : q === 'm' ? addMonths(sDate, 1) : addDays(sDate, +q);
      c.classList.toggle('on', target === inp.value);
    });
    if (inp.value) { lab.textContent = fmtDate(inp.value) + timeTxt; return; }
    if (p && p.category === 'active') {
      const date = form.elements.date.value || todayStr();
      // منحسب كأنو هالجلسة انحفظت بالمربعات المعلّمة هلأ
      const others = sessionsOf(p.id).filter(s => s.id !== form.dataset.sid)
        .concat([{ date, done: form.elements.done.checked }]);
      const auto = protocolNextAfter(protocolItems(p, others, date), date);
      lab.textContent = auto ? 'حسب البروتوكول: ' + fmtDate(auto.due) + timeTxt + ' (' + itemLabel(auto) + ')' : 'خلصت مواعيد البروتوكول';
    } else lab.textContent = 'ما في موعد محدد';
  },

  /* التسجيل السريع: كبسة على موعد بروتوكول متأخر */
  quickDone(pid, type, due, n) {
    const d = $('#qd'), f = d.querySelector('form'), t = todayStr();
    f.elements.date.value = due > t ? t : due;
    const mf = d.querySelector('.move-form');
    mf.dataset.n = n; mf.elements.newDate.value = due < t ? t : due; mf.elements.shift.checked = true;
    $('#qd-title').textContent = 'متابعة ' + n + ' — موعدها ' + fmtDate(due);
    d.showModal();
  },
  /* تعديل موعد متابعة يدوياً، مع خيار سحب اللي بعدها */
  async saveMove(e, pid) {
    e.preventDefault();
    const f = e.target, n = +f.dataset.n, newDate = f.elements.newDate.value, shift = f.elements.shift.checked;
    if (!newDate) return toast('اختار التاريخ');
    const p = getPatient(pid), dues = followDues(p), oldDate = dues[n - 1];
    if (newDate === oldDate) return tell('نفس الموعد');
    const prev = n > 1 ? dues[n - 2] : p.startDate;
    if (newDate <= prev) return tell('لازم يكون بعد ' + (n > 1 ? 'متابعة ' + (n - 1) + ' (' + fmtShort(prev) + ')' : 'بداية العلاج'));
    if (!shift && n < dues.length && newDate >= dues[n]) return tell('لازم يكون قبل متابعة ' + (n + 1) + ' (' + fmtShort(dues[n]) + ')، أو علّم "اسحب المتابعات"');
    const np = { ...p, followDates: moveFollowUp(p, n, newDate, shift) };
    np.times = moveTimes(p.times, dues, followDues(np));
    await DB.put('patients', np);
    await syncNextDate(p, np);
    await load(); $('#qd').close();
    toast(shift && n < dues.length ? 'انعدّل الموعد وانسحبت المتابعات اللي بعده ✓' : 'انعدّل الموعد ✓'); render();
  },
  async resetMoves(pid) {
    if (!await ask('ترجيع كل مواعيد المتابعة لمواعيدها الأصلية (كل 28 يوم من البداية)؟')) return;
    const p = getPatient(pid), np = { ...p }; delete np.followDates;
    np.times = moveTimes(p.times, followDues(p), followDues(np));
    await DB.put('patients', np);
    await syncNextDate(p, np);
    await load(); toast('رجعت المواعيد الأصلية'); render();
  },
  async saveQuick(e, pid) {
    e.preventDefault();
    const f = e.target, date = f.elements.date.value;
    if (!date) return tell('اختار التاريخ');
    const p = getPatient(pid);
    const same = sessionsOf(pid).find(s => s.date === date);
    let s;
    if (same) s = { ...same, done: true }; // في جلسة بنفس اليوم: منعلّمها منجزة
    else s = { id: DB.newId(), patientId: pid, createdAt: Date.now(), date, done: true, nextDate: '', important: false, notes: 'تسجيل سريع' };
    if (p.demo) s.demo = true;
    await DB.put('sessions', s); await load();
    $('#qd').close(); toast('انسجّل ✓'); render();
  },
  async saveSession(e, pid, sid) {
    e.preventDefault();
    const f = new FormData(e.target), old = sid ? S.sessions.find(x => x.id === sid) : null;
    const s = old ? { ...old } : { id: DB.newId(), patientId: pid, createdAt: Date.now() };
    const p = getPatient(pid);
    s.date = f.get('date') || todayStr();
    s.notes = (f.get('notes') || '').trim();
    if (p.category === 'active') s.done = f.has('done');
    if (!readMoney(k => f.get(k), 'paid', s)) return;
    if (p.category !== 'archive') s.nextDate = f.get('nextDate') || '';
    if (s.nextDate && s.nextDate <= s.date) return toast('الموعد الجاي لازم يكون بعد تاريخ الجلسة');
    if (p.demo) s.demo = true;
    const target = p.category !== 'archive' ? targetDate(e.target) : '', time = f.get('nextTime') || '';
    await DB.put('sessions', s);
    if (target && time !== apptTime(p, target)) await DB.put('patients', { ...p, times: setApptTime(p.times, target, time) });
    await load();
    toast('انحفظت الجلسة ✓'); goBack();
  },
  async deleteSession(sid) {
    const ph = S.photos.filter(f => f.sessionId === sid);
    if (!await ask('حذف هالجلسة؟' + paidNote(S.sessions.filter(x => x.id === sid)) + (ph.length ? '\nانتباه: رح تنحذف كمان صور الاستبيانات المرفوعة عليها (' + ph.length + ').' : ''), 'حذف')) return;
    await DB.removeSession(sid, ph.map(f => f.id)); await load(); toast('انحذفت'); render();
  },

  async saveTemplate() {
    const v = $('#wa-tpl').value.trim();
    if (!v) return toast('النص فاضي');
    await DB.setSetting('waTemplate', v); S.settings.waTemplate = v; toast('انحفظ ✓'); render();
  },
  async resetTemplate() {
    await DB.setSetting('waTemplate', DEFAULT_WA_TEMPLATE); S.settings.waTemplate = DEFAULT_WA_TEMPLATE; toast('رجع النص الافتراضي'); render();
  },

  async exportBackup() {
    const data = { app: 'ortho-followup', version: 2, exportedAt: new Date().toISOString(),
      patients: S.patients.concat(S.legacy), sessions: S.sessions,
      settings: { waTemplate: S.settings.waTemplate, surveyTemplate: S.settings.surveyTemplate, surveys: S.settings.surveys } };
    if (S.photos.length) toast('عم جهّز النسخة…');
    const parts = [JSON.stringify(data).slice(0, -1) + ',"photos":[\n'];
    let first = true;
    for (const f of S.photos) {
      const img = await DB.getPhotoData(f.id);
      if (!img) continue;
      // كل صورة Blob لحالها حتى ما تتجمّع كلها بنص واحد
      parts.push(new Blob([(first ? '' : ',') + JSON.stringify({ ...f, data: img }) + '\n']));
      first = false;
    }
    parts.push(']}');
    const blob = new Blob(parts, { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'ortho-backup-' + todayStr() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    const now = new Date().toISOString();
    await DB.setSetting('lastBackup', now); S.settings.lastBackup = now;
    toast('نزلت النسخة الاحتياطية ✓'); render();
  },
  async importBackup(input) {
    const file = input.files[0]; if (!file) return;
    const had = new Set(S.photos.map(f => f.id)), added = [];
    try {
      // القراءة الأولى: فحص الملف كامل، بدون ما نغيّر شي
      const data = await readBackup(file);
      if (!Array.isArray(data.patients) || !Array.isArray(data.sessions)) throw new Error('bad');
      const hasPhotos = data.photoCount !== null;
      // نسخة قديمة بدون صور: منخلّي الصور اللي مريضها موجود بالنسخة
      let dropIds = hasPhotos ? [] : S.photos.filter(f => !data.patients.some(p => p.id === f.patientId)).map(f => f.id);
      let note = '';
      if (hasPhotos) note = ' و' + data.photoCount + ' صورة استبيان';
      else if (S.photos.length) note = '\n(نسخة قديمة بدون صور' + (dropIds.length ? '، و' + dropIds.length + ' من صورك الحالية رح تنحذف' : '') + ')';
      if (!await ask('الملف فيه ' + data.patients.length + ' مريض و' + data.sessions.length + ' جلسة' + note + '.\nرح ينحذف كل شي موجود حالياً وينستبدل بمحتوى الملف. متأكد؟', 'استيراد')) return;
      if (hasPhotos) {
        toast('عم استورد…');
        const inFile = new Set();
        await readBackup(file, async batch => {
          batch.forEach(f => { inFile.add(f.id); if (!had.has(f.id)) added.push(f.id); });
          await DB.putPhotos(batch);
        });
        dropIds = [...had].filter(id => !inFile.has(id));
      }
      await DB.replaceAll(data.patients, data.sessions, dropIds);
      added.length = 0;
      const st = data.settings || {};
      for (const k of ['waTemplate', 'surveyTemplate']) if (st[k]) await DB.setSetting(k, st[k]);
      if (Array.isArray(st.surveys)) await DB.setSetting('surveys', st.surveys);
      await DB.setSetting('lastBackup', new Date().toISOString());
      S.undo = null; await DB.setSetting('undo', null); // لقطة قديمة ما بتنفع بعد الاستيراد
      await load(); await cleanPhotos(); toast('رجعت البيانات ✓'); render(); offerLegacy();
    } catch (err) {
      if (added.length) await DB.removePhotos(added).catch(() => {});
      await tell(err && err.name === 'QuotaExceededError' ? 'ما في مساحة كافية بالموبايل. بياناتك الحالية ما تغيّرت.' : 'هالملف مو نسخة احتياطية صالحة من التطبيق.');
    } finally { input.value = ''; }
  },

  async deleteDemo() {
    if (!await ask('حذف كل المرضى التجريبيين مع جلساتهم؟', 'حذف')) return;
    for (const p of S.patients.filter(x => x.demo)) await DB.removePatient(p.id, sessionsOf(p.id).map(s => s.id), photosOf(p.id).map(f => f.id));
    await load(); toast('انحذفت البيانات التجريبية'); render();
  },
  async addDemo() { await seedDemo(); await load(); toast('انضافت البيانات التجريبية'); render(); },

  async undoLast() {
    const u = S.undo; if (!u) return;
    $('#undo-pill').hidden = true;
    if (!await ask('تراجع عن: ' + u.label + '؟', 'تراجع')) return;
    const d = JSON.parse(u.data);
    await DB.restore(d.patients, d.sessions, d.photos);
    await DB.setSetting('surveys', d.surveys);
    S.undo = null; await DB.setSetting('undo', null);
    await load(); await cleanPhotos();
    toast('رجع متل ما كان ✓');
    const [view, id] = location.hash.replace(/^#\/?/, '').split('/');
    if (['patient', 'edit', 'session', 'pay'].includes(view) && !getPatient(id)) go('home'); else render();
    offerLegacy();
  },
  async purgeLegacy() {
    for (const p of S.legacy) await DB.removePatient(p.id, sessionsOf(p.id).map(s => s.id), photosOf(p.id).map(f => f.id));
    S.undo = null; await DB.setSetting('undo', null);
    await load(); await cleanPhotos(); render();
  },
  setUndoPill(on) {
    try { localStorage.setItem('friends-undoPill', on ? 'on' : 'off'); } catch (e) { /* ما انحفظ الخيار */ }
    if (!on) $('#undo-pill').hidden = true;
  },

  /* ---- ساعة الموعد وأيام الأسبوع ---- */
  timeUI(box) {
    const ti = box.querySelector('input[name=nextTime]');
    ti.value = ti.dataset.h ? ti.dataset.h + ':' + (ti.dataset.m || '00') : '';
    box.querySelectorAll('.pill-btn[data-h]').forEach(b => b.classList.toggle('on', b.dataset.h === ti.dataset.h));
    box.querySelectorAll('.pill-btn[data-m]').forEach(b => { b.classList.toggle('on', !!ti.dataset.h && b.dataset.m === ti.dataset.m); b.disabled = !ti.dataset.h; });
  },
  pickHour(btn, h) {
    const box = btn.closest('.time-box'), ti = box.querySelector('input[name=nextTime]');
    ti.dataset.h = h; ti.dataset.touched = '1'; if (!h) ti.dataset.m = ''; else if (!ti.dataset.m) ti.dataset.m = '00';
    App.timeUI(box); App.nextLabel();
  },
  pickMin(btn, m) {
    const box = btn.closest('.time-box'), ti = box.querySelector('input[name=nextTime]');
    ti.dataset.m = m; ti.dataset.touched = '1';
    App.timeUI(box); App.nextLabel();
  },
  drawWeek(form) {
    const wk = form.querySelector('.wk'), sel = form.elements[wk.dataset.input].value, t = todayStr();
    if (wk.dataset.sel !== sel) { wk.dataset.sel = sel; wk.dataset.ws = ''; }
    const ws = wk.dataset.ws || weekRange(sel || t)[0];
    wk.dataset.ws = ws;
    let days = '';
    for (let i = 0; i < 7; i++) {
      const d = addDays(ws, i), [, m, dd] = d.split('-');
      days += '<button type="button" class="wk-day' + (d === sel ? ' on' : '') + (weekday(d) === 5 ? ' fri' : '') + '"' + (d <= wk.dataset.after ? ' disabled' : '') +
        ' data-d="' + d + '" onclick="App.pickDay(this)"><span>' + DAY_NAMES[weekday(d)] + '</span><b>' + (+dd) + '/' + (+m) + '</b></button>';
    }
    const n = Math.round(diffDays(ws, weekRange(t)[0]) / 7);
    const arrow = (step, label, path) => '<button type="button" class="icon-btn" onclick="App.shiftWeek(this,' + step + ')" aria-label="' + label + '"><svg viewBox="0 0 24 24"><path d="' + path + '"/></svg></button>';
    wk.innerHTML = '<div class="wk-head">' + arrow(-7, 'الأسبوع السابق', 'M9 18l6-6-6-6') +
      '<span>' + (n < 0 ? 'أسبوع سابق' : n === 0 ? 'هالأسبوع' : n === 1 ? 'الأسبوع الجاي' : 'بعد ' + n + ' أسابيع') + ' <small>(' + fmtShort(ws) + ' – ' + fmtShort(addDays(ws, 6)) + ')</small></span>' +
      arrow(7, 'الأسبوع التالي', 'M15 18l-6-6 6-6') + '</div><div class="wk-days">' + days + '</div>';
  },
  shiftWeek(btn, step) {
    const wk = btn.closest('.wk');
    wk.dataset.ws = addDays(wk.dataset.ws, step);
    App.drawWeek(btn.closest('form'));
  },
  pickDay(btn) {
    const form = btn.closest('form');
    form.elements[btn.closest('.wk').dataset.input].value = btn.dataset.d;
    App.drawWeek(form);
  },

  /* ---- تغيير تاريخ/ساعة موعد (من مواعيد هالأسبوع أو صفحة المريض) ---- */
  openAppt(pid, date) {
    const p = getPatient(pid), t = todayStr(), st = statusOf(p), last = sortSessionsDesc(sessionsOf(pid))[0];
    const item = st.items.find(i => i.due === date && (i.status === 'late' || i.status === 'upcoming'));
    const old = $('#apd'); if (old) old.remove();
    const d = document.createElement('dialog');
    d.id = 'apd'; d.className = 'sheet';
    d.innerHTML = '<h3>موعد ' + esc(p.name) + '</h3><p class="hint">' + fmtDate(date) + (item ? ' — ' + itemLabel(item) : '') + '</p>' +
      '<form class="form" onsubmit="App.saveAppt(event,\'' + pid + '\',\'' + date + '\')">' +
      '<div class="wk" data-input="apptDate"></div>' +
      '<label class="small-lbl">أو اختار أي تاريخ<input type="date" name="apptDate" required value="' + date + '" oninput="App.drawWeek(this.form)"></label>' +
      timePicker(apptTime(p, date)) +
      '<button class="btn primary block" type="submit">حفظ</button></form>' +
      '<div class="shift-step" hidden></div>' +
      '<div class="btn-row">' + (location.hash.indexOf('#/patient/') === 0 ? '' : '<button type="button" class="btn" onclick="go(\'patient/' + pid + '\')">صفحة المريض</button>') +
      '<button type="button" class="btn" onclick="this.closest(\'dialog\').close()">إلغاء</button></div>';
    d.addEventListener('close', () => d.remove());
    $('#main').appendChild(d);
    App.timeUI(d.querySelector('.time-box'));
    const yesterday = addDays(t, -1);
    d.querySelector('.wk').dataset.after = last && last.date > yesterday ? last.date : yesterday;
    App.drawWeek(d.querySelector('form'));
    d.showModal();
  },
  async saveAppt(e, pid, date) {
    e.preventDefault();
    const form = e.target, newDate = form.elements.apptDate.value, time = form.elements.nextTime.value;
    if (!newDate) return tell('اختار التاريخ');
    if (newDate === date) {
      if (date < todayStr()) return tell('هالموعد فات، اختار تاريخ جديد');
      return App.applyAppt(pid, date, date, time, null);
    }
    const p = getPatient(pid), st = statusOf(p), last = sortSessionsDesc(sessionsOf(pid))[0];
    if (newDate < todayStr()) return tell('اختار تاريخ من اليوم ولقدّام');
    if (last && newDate <= last.date) return tell('الموعد لازم يكون بعد آخر جلسة (' + fmtShort(last.date) + ')');
    const item = st.items.find(i => i.due === date && (i.status === 'late' || i.status === 'upcoming'));
    if (!item) return App.applyAppt(pid, date, newDate, time, null);
    const n = item.n, dues = followDues(p), prev = n > 1 ? dues[n - 2] : p.startDate;
    if (newDate <= prev) return tell('لازم يكون بعد ' + (n > 1 ? 'متابعة ' + (n - 1) + ' (' + fmtShort(prev) + ')' : 'بداية العلاج'));
    if (n === dues.length) return App.applyAppt(pid, date, newDate, time, moveFollowUp(p, n, newDate, false));
    // قبل ما ينحفظ شي: منسأل شو يصير بالمواعيد اللي بعدو
    const diff = diffDays(newDate, date), canKeep = newDate < dues[n], box = form.closest('dialog').querySelector('.shift-step');
    box.innerHTML = '<div class="ask"><div class="lbl">التاريخ صار ' + fmtDate(newDate) + ' (' + (diff > 0 ? 'تأخّر ' : 'تقدّم ') + daysTxt(diff) + ').<br>بدك تسحب المواعيد الجاية بعدو؟</div></div>' +
      '<button type="button" class="btn primary block" data-shift="1">إي، اسحبها بنفس الفرق<small>الموعد اللي بعدو: ' + fmtDate(addDays(dues[n], diff)) + '</small></button>' +
      (canKeep ? '<button type="button" class="btn block" data-shift="0">لا، خلّيها على البروتوكول<small>الموعد اللي بعدو: ' + fmtDate(dues[n]) + '</small></button>'
        : '<p class="hint">ما فيك تخلّي الباقي متل ما هو: التاريخ الجديد بعد متابعة ' + (n + 1) + ' (' + fmtShort(dues[n]) + ').</p>') +
      '<button type="button" class="btn block" data-back>رجوع لتعديل التاريخ</button>';
    box.querySelectorAll('[data-shift]').forEach(b => b.onclick = () => App.applyAppt(pid, date, newDate, time, moveFollowUp(p, n, newDate, b.dataset.shift === '1')));
    box.querySelector('[data-back]').onclick = () => { box.hidden = true; form.hidden = false; };
    form.hidden = true; box.hidden = false;
  },
  async applyAppt(pid, date, newDate, time, followDates) {
    const p = getPatient(pid), np = { ...p }, last = sortSessionsDesc(sessionsOf(pid))[0];
    if (followDates) np.followDates = followDates;
    let times = followDates ? moveTimes(p.times, followDues(p), followDues(np)) : { ...(p.times || {}) };
    // ساعة الموعد القديم بتنشال بس إذا ما صار تاريخو لمتابعة تانية انسحبت لعليه
    if (newDate !== date && !(followDates && followDues(np).includes(date))) delete times[date];
    np.times = setApptTime(times, newDate, time);
    if (JSON.stringify(np) !== JSON.stringify(p)) await DB.put('patients', np);
    if (last && last.nextDate === date && newDate !== date) await DB.put('sessions', { ...last, nextDate: newDate });
    else if (followDates) await syncNextDate(p, np);
    await load(); const dlg = $('#apd'); if (dlg) dlg.close();
    toast(newDate !== date ? 'انعدّل الموعد ✓' : 'انحفظ ✓'); render();
  },

  toggleTheme() { applyTheme(document.documentElement.dataset.theme !== 'dark'); },
  fuPick(n) { const i = document.querySelector('#fud input[name=fuDate]'); if (i) i.value = addDays(todayStr(), n); },
  async saveFollowUp(e, pid) {
    e.preventDefault();
    const f = e.target.elements, p = getPatient(pid), nextDate = f.fuDate.value, time = f.nextTime.value;
    if (!p) return;
    const last = sortSessionsDesc(sessionsOf(pid))[0];
    let date = p.finishedAt || todayStr();
    if (last && last.date > date) date = last.date;
    if (!nextDate || nextDate <= todayStr() || nextDate <= date) return tell('اختار تاريخ بعد اليوم');
    const s = { id: DB.newId(), patientId: pid, createdAt: Date.now(), date, notes: 'نهاية البحث', done: false, nextDate, isFollowUp: true };
    if (p.demo) s.demo = true;
    await DB.put('sessions', s);
    if (time) await DB.put('patients', { ...p, times: setApptTime(p.times, nextDate, time) });
    await load(); $('#fud').close(); toast('انحفظ الموعد ✓'); render();
  },

  /* ---- الاستبيانات ---- */
  editSurvey(id) {
    const sv = S.settings.surveys.find(x => x.id === id) || { name: '', link: '', when: 'follow', days: [] };
    const old = $('#svd'); if (old) old.remove();
    const d = document.createElement('dialog');
    d.id = 'svd'; d.className = 'sheet';
    d.innerHTML = '<form class="form" onsubmit="App.saveSurvey(event,\'' + id + '\')"><h3>' + (id ? 'تعديل استبيان' : 'استبيان جديد') + '</h3>' +
      '<label>اسم الاستبيان<input name="svName" required value="' + esc(sv.name) + '" placeholder="مثلاً: استبيان الألم"></label>' +
      '<label>الرابط <small>(اختياري)</small><input type="text" name="svLink" dir="ltr" value="' + esc(sv.link) + '" placeholder="https://…"></label>' +
      '<label>أيمت ينبعت<select name="svWhen">' + Object.entries(SURVEY_WHEN).map(([k, v]) => '<option value="' + k + '"' + (sv.when === k ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></label>' +
      '<label>بعد كم يوم<input type="text" name="svDays" inputmode="decimal" value="' + sv.days.join('، ') + '" placeholder="مثلاً: 0، 1، 3، 7"></label>' +
      '<p class="hint">فيك تكتب أكتر من يوم وبينهن فاصلة. 0 يعني بنفس اليوم.</p>' +
      '<button class="btn primary block" type="submit">حفظ</button><button type="button" class="btn block" onclick="this.closest(\'dialog\').close()">إلغاء</button></form>';
    d.addEventListener('close', () => d.remove());
    $('#main').appendChild(d);
    d.showModal();
  },
  async saveSurvey(e, id) {
    e.preventDefault();
    const f = e.target.elements, name = f.svName.value.trim(), days = parseDays(f.svDays.value);
    if (!name) return tell('اكتب اسم الاستبيان');
    if (!days.length) return tell('اكتب بعد كم يوم ينبعت (مثلاً: 0، 3، 7)');
    const sv = { id: id || DB.newId().replace(/[^a-z0-9]/gi, ''), name, link: f.svLink.value.trim(), when: f.svWhen.value, days };
    const list = id ? S.settings.surveys.map(x => x.id === id ? sv : x) : [...S.settings.surveys, sv];
    await DB.setSetting('surveys', list); await load();
    $('#svd').close(); toast('انحفظ ✓'); render();
  },
  async deleteSurvey(id) {
    const sv = S.settings.surveys.find(x => x.id === id), photos = S.photos.filter(f => String(f.key || '').startsWith(id + '|'));
    if (!await ask('حذف استبيان «' + sv.name + '»؟' + (photos.length ? '\nانتباه: رح تنحذف كمان صوره (' + photos.length + ').' : ''), 'حذف')) return;
    for (const f of photos) await DB.removePhoto(f.id);
    await DB.setSetting('surveys', S.settings.surveys.filter(x => x.id !== id));
    await load(); toast('انحذف'); render();
  },
  async markSurvey(pid, key, date) {
    const p = getPatient(pid), sent = { ...(p.surveySent || {}) };
    if (date) sent[key] = date; else delete sent[key];
    await DB.put('patients', { ...p, surveySent: sent });
    await load(); render();
  },
  async surveySent(pid, key) {
    await new Promise(r => setTimeout(r, 300)); // خلّي رابط الواتساب يفتح أول
    await App.markSurvey(pid, key, todayStr());
  },
  async toggleSurvey(pid, key) {
    await App.markSurvey(pid, key, (getPatient(pid).surveySent || {})[key] ? '' : todayStr());
  },
  async addPhotos(input, pid, sid, key) {
    const files = [...input.files];
    input.value = '';
    if (!files.length) return;
    toast('عم احفظ…');
    let ok = 0;
    for (const file of files) {
      try {
        const data = await compressImage(file);
        await DB.addPhoto({ id: DB.newId(), patientId: pid, sessionId: sid, key, createdAt: Date.now(), size: data.length }, data);
        ok++;
      } catch (err) {
        await tell('ما قدرت احفظ الصورة "' + file.name + '". تأكد إنها صورة وإنو في مساحة بالموبايل.');
      }
    }
    await load(); render();
    if (ok) toast('انرفعت ' + (ok === 1 ? 'الصورة' : ok + ' صور') + ' ✓');
  },
  async openPhoto(id) {
    const data = await DB.getPhotoData(id), f = S.photos.find(x => x.id === id);
    if (!data || !f) return toast('الصورة مو موجودة');
    const p = getPatient(f.patientId);
    const d = document.createElement('dialog');
    d.id = 'pv'; d.className = 'sheet';
    d.innerHTML = '<img class="sv-view" alt="صورة الاستبيان"><div class="btn-row"><a class="btn">تنزيل</a>' +
      '<button type="button" class="btn danger-outline">حذف</button><button type="button" class="btn" onclick="this.closest(\'dialog\').close()">إغلاق</button></div>';
    d.querySelector('img').src = data;
    const a = d.querySelector('a');
    a.href = data; a.download = 'استبيان-' + (p ? p.name : '') + '-' + todayStr() + '.jpg';
    d.querySelector('.danger-outline').onclick = async () => {
      if (!await ask('حذف هالصورة؟', 'حذف')) return;
      d.close(); await App.removePhoto(id);
    };
    d.addEventListener('close', () => d.remove());
    $('#main').appendChild(d);
    d.showModal();
  },
  async removePhoto(id) { await DB.removePhoto(id); await load(); toast('انحذفت'); render(); },
  async saveSurveyTemplate() {
    const v = $('#sv-tpl').value.trim();
    if (!v) return toast('النص فاضي');
    await DB.setSetting('surveyTemplate', v); S.settings.surveyTemplate = v; toast('انحفظ ✓');
  },
  async resetSurveyTemplate() {
    await DB.setSetting('surveyTemplate', DEFAULT_SURVEY_TEMPLATE); S.settings.surveyTemplate = DEFAULT_SURVEY_TEMPLATE; toast('رجع النص الافتراضي'); render();
  }
};

Object.assign(App, PAY_ACTIONS);

/* ---------- بيانات تجريبية (3 مرضى وهميين) ---------- */
async function seedDemo() {
  const t = todayStr();
  const P = o => ({ id: DB.newId(), createdAt: Date.now(), demo: true, group: '', notes: '', ...o });
  const Ss = (pid, o) => ({ id: DB.newId(), patientId: pid, createdAt: Date.now(), demo: true, notes: '', done: false, nextDate: '', important: false, ...o });
  const st = addDays(t, -60);
  const a = P({ name: 'سامر الخطيب (تجريبي)', phone: '0911111111', category: 'active', group: 'A', startDate: st, notes: 'مريض تجريبي — بحث نشط' });
  const b = P({ name: 'ليلى حداد (تجريبي)', phone: '0922222222', category: 'archive', startDate: addDays(t, -400), notes: 'مريضة تجريبية — أرشيف' });
  const c = P({ name: 'كريم نصر (تجريبي)', phone: '0933333333', category: 'finished', startDate: addDays(t, -190), finishedAt: addDays(t, -40), notes: 'مريض تجريبي — بحث منتهي' });
  const sessions = [
    Ss(a.id, { date: st, notes: 'بداية البحث', nextDate: addDays(st, 28), important: true }),
    Ss(a.id, { date: addDays(st, 29), done: true, nextDate: addDays(st, 56), important: true }),
    Ss(b.id, { date: addDays(t, -400), notes: 'بداية العلاج — جلسة تجريبية' }),
    Ss(b.id, { date: addDays(t, -60), notes: 'فك الأجهزة' }),
    Ss(c.id, { date: addDays(t, -35), notes: 'متابعة + تعديل الجهاز', nextDate: addDays(t, -5), important: true })
  ];
  for (const p of [a, b, c]) await DB.put('patients', p);
  for (const s of sessions) await DB.put('sessions', s);
}

/* ---------- التشغيل ---------- */
async function start() {
  try {
    await load();
    S.undo = await DB.getSetting('undo', null);
    if (S.undo && Date.now() - S.undo.at > 864e5) S.undo = null; // أقدم من يوم: ما بيرجع
    await cleanPhotos();
    if (!S.settings.firstUse) { const now = new Date().toISOString(); await DB.setSetting('firstUse', now); S.settings.firstUse = now; }
    if (!(await DB.getSetting('demoSeeded', false)) && S.patients.length + S.legacy.length === 0) { await seedDemo(); await DB.setSetting('demoSeeded', true); await load(); }
  } catch (err) {
    $('#main').innerHTML = '<div class="banner danger">صار خطأ بفتح قاعدة البيانات: ' + esc(err.message) + '</div>';
    return;
  }
  installUndo();
  startNav();
  $('#back').onclick = () => goBack();
  $('#undo').onclick = () => App.undoLast();
  $('#theme').onclick = () => App.toggleTheme();
  applyTheme(document.documentElement.dataset.theme === 'dark');
  $('#undo-pill').onclick = () => App.undoLast();
  offerLegacy();
  // اطلب من المتصفح ما يمسح البيانات
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  // إعادة الرسم عند فتح التطبيق بيوم جديد
  let lastDay = todayStr();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && todayStr() !== lastDay) { lastDay = todayStr(); render(); } });
}

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
start();
