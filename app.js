/* =========================================================
   app.js — واجهة التطبيق (الشاشات والأزرار)
   ========================================================= */
const S = {
  patients: [], sessions: [],
  settings: { waTemplate: DEFAULT_WA_TEMPLATE, lastBackup: null, firstUse: null },
  researchFilter: 'active', groupFilter: '',
  navCount: 0
};

/* ---------- أيقونات ---------- */
const I = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  research: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
  archive: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/></svg>',
  rare: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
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
function go(hash) { location.hash = '#/' + hash; }
function goBackOr(hash) { if (S.navCount > 0) history.back(); else location.replace('#/' + hash); }

async function load() {
  S.patients = await DB.getAll('patients');
  S.sessions = await DB.getAll('sessions');
  S.settings.waTemplate = await DB.getSetting('waTemplate', DEFAULT_WA_TEMPLATE);
  S.settings.lastBackup = await DB.getSetting('lastBackup', null);
  S.settings.firstUse = await DB.getSetting('firstUse', null);
}

/* ---------- واتساب ---------- */
function waMessage(p) {
  const d = upcomingDate(p, sessionsOf(p.id), todayStr());
  return fillTemplate(S.settings.waTemplate, p.name, d ? fmtDate(d) : '(حدد الموعد)');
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
  if (st.next && !st.lateGroup && st.next.date >= t) sub.push('الجاي: ' + fmtShort(st.next.date) + (st.next.important ? ' ❗' : ''));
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
    if (st.next && !st.next.auto) add(st.next.date, 'موعد' + (st.next.important ? ' مهم' : ''));
    for (const i of st.items) if (i.status === 'upcoming' || i.status === 'late') add(i.due, itemLabel(i));
  }
  const list = Object.values(entries).sort((a, b) => a.date.localeCompare(b.date) || a.p.name.localeCompare(b.p.name, 'ar'));
  let week = '', lastDate = '';
  for (const e of list) {
    if (e.date !== lastDate) {
      lastDate = e.date;
      const rel = e.date === t ? ' <span class="badge today">اليوم</span>' : e.date < t ? ' <span class="badge muted">فات</span>' : '';
      week += '<div class="day-head">' + fmtDate(e.date) + rel + '</div>';
    }
    week += '<div class="row" onclick="go(\'patient/' + e.p.id + '\')"><div class="row-main"><div class="row-title">' + esc(e.p.name) + '</div>' +
      '<div class="row-sub">' + e.labels.map(l => '<span class="tag">' + esc(l) + '</span>').join(' ') + '</div></div>' + waButton(e.p) + '</div>';
  }
  // المتأخرين
  const late = S.patients.map(p => ({ p, st: statusOf(p) })).filter(x => x.st.lateGroup)
    .sort((a, b) => a.st.lateGroup - b.st.lateGroup || b.st.maxLate - a.st.maxLate);
  let lateHtml = '', g = 0;
  for (const x of late) {
    if (x.st.lateGroup !== g) { g = x.st.lateGroup; lateHtml += '<div class="day-head">' + (g === 1 ? 'مرضى البحث النشطين' : 'مواعيد مهمة') + '</div>'; }
    lateHtml += patientRow(x.p, true);
  }
  return backupBanner() +
    '<div class="search-box">' + I.search + '<input id="q" type="search" placeholder="ابحث باسم المريض…" oninput="App.search(this.value)" autocomplete="off"></div>' +
    '<div id="qres"></div>' +
    '<h2>المتأخرين <span class="count">' + late.length + '</span></h2>' +
    (lateHtml ? '<div class="card list">' + lateHtml + '</div>' : emptyBox('ما في حدا متأخر 👌')) +
    '<h2>مواعيد هالأسبوع <small>(' + fmtShort(ws) + ' – ' + fmtShort(we) + ')</small></h2>' +
    (week ? '<div class="card list">' + week + '</div>' : emptyBox('ما في مواعيد هالأسبوع'));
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
  return (arr.length ? '<div class="card list">' + sortForList(arr).map(p => patientRow(p, cat === 'rare')).join('') + '</div>' : emptyBox('ما في مرضى هون')) + fab(cat);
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
        : st.next && st.next.important ? ' <span class="badge late">مهم</span>' : '') + '</div>';
  }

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
  if (s.done) chips.push('<span class="badge ok">تم إنجاز المتابعة</span>');
  const field = (label, v) => v ? '<div class="s-field"><span>' + label + '</span>' + nl2br(v) + '</div>' : '';
  return '<div class="card session">' +
    '<div class="s-head"><b>' + fmtDate(s.date) + '</b><div class="s-actions">' +
    '<button class="icon-btn" onclick="go(\'session/' + p.id + '/' + s.id + '\')" aria-label="تعديل">' + I.edit + '</button>' +
    '<button class="icon-btn" onclick="App.deleteSession(\'' + s.id + '\')" aria-label="حذف">' + I.trash + '</button></div></div>' +
    (chips.length ? '<div class="s-chips">' + chips.join(' ') + '</div>' : '') +
    field('ملاحظات', s.notes) +
    (s.nextDate ? '<div class="s-field"><span>الموعد الجاي</span>' + fmtDate(s.nextDate) + (s.important ? ' — <b class="txt-late">مهم الالتزام</b>' : '') + '</div>' : '') +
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
    '<div class="lbl">التصنيف</div><div class="seg seg-2">' + catBtns + '</div>' +
    '<div id="grp-wrap"><div class="lbl">المجموعة</div><div class="seg seg-3">' + grpBtns + '</div></div>' +
    '<label>تاريخ بداية العلاج<input name="startDate" type="date" value="' + esc(p.startDate) + '"></label>' +
    '<label>ملاحظات عامة<textarea name="notes" rows="3">' + esc(p.notes) + '</textarea></label>' +
    '<button class="btn primary block" type="submit">حفظ</button></form>';
}

/* ---------- نموذج الجلسة ---------- */
function viewSessionForm(pid, sid) {
  const p = getPatient(pid);
  if (!p) return emptyBox('المريض مو موجود');
  const s = sid ? S.sessions.find(x => x.id === sid) : { date: todayStr(), notes: '', done: false, nextDate: '', important: false };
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
  if (hasNext) {
    h += '<div class="lbl">الموعد الجاي</div><div class="quick">' +
      (isActive ? '<button type="button" class="chip" data-q="0" onclick="App.quickNext(0)">حسب البروتوكول</button>' : '') +
      '<button type="button" class="chip" data-q="14" onclick="App.quickNext(14)">أسبوعين</button>' +
      '<button type="button" class="chip" data-q="21" onclick="App.quickNext(21)">3 أسابيع</button>' +
      '<button type="button" class="chip" data-q="m" onclick="App.quickNext(\'m\')">شهر</button>' +
      (isActive ? '' : '<button type="button" class="chip" data-q="0" onclick="App.quickNext(0)">بدون</button>') + '</div>' +
      '<input name="nextDate" type="date" value="' + esc(s.nextDate) + '" oninput="App.nextLabel()"><div id="next-label" class="hint"></div>' +
      '<div class="lbl">مهم الالتزام بالموعد؟</div><div class="seg seg-2">' +
      '<label class="seg-opt"><input type="radio" name="important" value="1"' + (s.important ? ' checked' : '') + '><span>نعم</span></label>' +
      '<label class="seg-opt"><input type="radio" name="important" value="0"' + (!s.important ? ' checked' : '') + '><span>لا</span></label></div>';
  }
  h += '<button class="btn primary block" type="submit">حفظ الجلسة</button></form>';
  return h;
}

/* ---------- الإعدادات ---------- */
function viewSettings() {
  const lb = S.settings.lastBackup;
  const demoCount = S.patients.filter(p => p.demo).length;
  return '<div class="card form"><h3>رسالة واتساب</h3>' +
    '<p class="hint">استعمل {الاسم} و{الموعد} وبينحطوا أوتوماتيكياً.</p>' +
    '<textarea id="wa-tpl" rows="4">' + esc(S.settings.waTemplate) + '</textarea>' +
    '<div class="btn-row"><button class="btn primary" onclick="App.saveTemplate()">حفظ</button>' +
    '<button class="btn" onclick="App.resetTemplate()">النص الافتراضي</button></div>' +
    '<p class="hint">مثال: ' + esc(fillTemplate(S.settings.waTemplate, 'أحمد', fmtDate(addDays(todayStr(), 7)))) + '</p></div>' +

    '<div class="card form"><h3>النسخ الاحتياطي</h3>' +
    '<p>آخر نسخة: <b>' + (lb ? fmtDate(lb.slice(0, 10)) : 'ولا مرة') + '</b></p>' +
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

/* ---------- التنقّل ---------- */
const TITLES = { home: 'متابعة التقويم', research: 'مرضى البحث', archive: 'الأرشيف', rare: 'الحالات النادرة', settings: 'الإعدادات' };

function render() {
  const parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
  const [view, a, b] = parts;
  let html, title = TITLES[view] || '', tab = view, sub = false;
  switch (view) {
    case 'research': html = viewResearch(); break;
    case 'archive': case 'rare': html = viewCategory(view); break;
    case 'settings': html = viewSettings(); sub = true; break;
    case 'patient': { const p = getPatient(a); html = viewPatient(a); title = p ? p.name : ''; tab = p ? tabOf(p) : ''; sub = true; break; }
    case 'edit': { const p = getPatient(a); html = viewPatientForm(a); title = 'تعديل المريض'; tab = p ? tabOf(p) : ''; sub = true; break; }
    case 'new': html = viewPatientForm(null, a); title = 'مريض جديد'; tab = tabOf({ category: a }); sub = true; break;
    case 'session': { const p = getPatient(a); html = viewSessionForm(a, b); title = b ? 'تعديل جلسة' : 'جلسة جديدة'; tab = p ? tabOf(p) : ''; sub = true; break; }
    default: html = viewHome(); tab = 'home';
  }
  $('#title').textContent = title;
  $('#back').hidden = !sub;
  $('#main').innerHTML = html;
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
  },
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
    if (p.phone && !isValidSyrianPhone(p.phone) && !confirm('رقم الهاتف مو بصيغة 09xxxxxxxx (10 أرقام). بدك تحفظ هيك؟')) return;
    if (p.category === 'active' && !p.startDate) return toast('مريض البحث النشط بدو تاريخ بداية');
    await DB.put('patients', p); await load();
    toast('انحفظ ✓');
    if (id) goBackOr('patient/' + id); else location.replace('#/patient/' + p.id);
  },
  async deletePatient(id) {
    const p = getPatient(id);
    if (!confirm('متأكد بدك تحذف "' + p.name + '" مع كل جلساته؟ ما في رجعة.')) return;
    await DB.removePatient(id, sessionsOf(id).map(s => s.id)); await load();
    toast('انحذف'); location.replace('#/' + tabOf(p));
  },
  async finishResearch(id) {
    const p = getPatient(id);
    if (!confirm('تحويل "' + p.name + '" لـ "بحث منتهي"؟ رح توقف حسابات المواعيد إلو.')) return;
    await DB.put('patients', { ...p, category: 'finished', finishedAt: todayStr() }); await load();
    toast('صار بحث منتهي'); render();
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
    // لوّن الزر اللي بيطابق التاريخ المختار
    const sDate = form.elements.date.value || todayStr();
    form.querySelectorAll('.quick .chip').forEach(c => {
      const q = c.dataset.q;
      const target = q === '0' ? '' : q === 'm' ? addMonths(sDate, 1) : addDays(sDate, +q);
      c.classList.toggle('on', target === inp.value);
    });
    if (inp.value) { lab.textContent = fmtDate(inp.value); return; }
    if (p && p.category === 'active') {
      const date = form.elements.date.value || todayStr();
      // منحسب كأنو هالجلسة انحفظت بالمربعات المعلّمة هلأ
      const others = sessionsOf(p.id).filter(s => s.id !== form.dataset.sid)
        .concat([{ date, done: form.elements.done.checked }]);
      const auto = protocolNextAfter(protocolItems(p, others, date), date);
      lab.textContent = auto ? 'حسب البروتوكول: ' + fmtDate(auto.due) + ' (' + itemLabel(auto) + ')' : 'خلصت مواعيد البروتوكول';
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
    if (newDate === oldDate) return toast('نفس الموعد');
    const prev = n > 1 ? dues[n - 2] : p.startDate;
    if (newDate <= prev) return toast('لازم يكون بعد ' + (n > 1 ? 'متابعة ' + (n - 1) + ' (' + fmtShort(prev) + ')' : 'بداية العلاج'));
    if (!shift && n < dues.length && newDate >= dues[n]) return toast('لازم يكون قبل متابعة ' + (n + 1) + ' (' + fmtShort(dues[n]) + ')، أو علّم "اسحب المتابعات"');
    await DB.put('patients', { ...p, followDates: moveFollowUp(p, n, newDate, shift) });
    // إذا آخر جلسة كان موعدها الجاي هو الموعد القديم، منحدّثه كمان
    const last = sortSessionsDesc(sessionsOf(pid))[0];
    if (last && last.nextDate === oldDate) await DB.put('sessions', { ...last, nextDate: newDate });
    await load(); $('#qd').close();
    toast(shift && n < dues.length ? 'انعدّل الموعد وانسحبت المتابعات اللي بعده ✓' : 'انعدّل الموعد ✓'); render();
  },
  async resetMoves(pid) {
    if (!confirm('ترجيع كل مواعيد المتابعة لمواعيدها الأصلية (كل 28 يوم من البداية)؟')) return;
    const p = getPatient(pid), dues = followDues(p);
    const nd = { ...p }; delete nd.followDates;
    await DB.put('patients', nd);
    const last = sortSessionsDesc(sessionsOf(pid))[0], k = last ? dues.indexOf(last.nextDate) : -1;
    if (k >= 0) await DB.put('sessions', { ...last, nextDate: addDays(p.startDate, (k + 1) * PROTOCOL.followEvery) });
    await load(); toast('رجعت المواعيد الأصلية'); render();
  },
  async saveQuick(e, pid) {
    e.preventDefault();
    const f = e.target, date = f.elements.date.value;
    if (!date) return toast('اختار التاريخ');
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
    if (p.category !== 'archive') { s.nextDate = f.get('nextDate') || ''; s.important = f.get('important') === '1'; }
    if (s.nextDate && s.nextDate <= s.date) return toast('الموعد الجاي لازم يكون بعد تاريخ الجلسة');
    if (p.demo) s.demo = true;
    await DB.put('sessions', s); await load();
    toast('انحفظت الجلسة ✓'); goBackOr('patient/' + pid);
  },
  async deleteSession(sid) {
    if (!confirm('حذف هالجلسة؟')) return;
    await DB.remove('sessions', sid); await load(); toast('انحذفت'); render();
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
    const data = { app: 'ortho-followup', version: 1, exportedAt: new Date().toISOString(),
      patients: S.patients, sessions: S.sessions, settings: { waTemplate: S.settings.waTemplate } };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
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
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.patients) || !Array.isArray(data.sessions)) throw new Error('bad');
      if (!confirm('الملف فيه ' + data.patients.length + ' مريض و' + data.sessions.length + ' جلسة.\nرح ينحذف كل شي موجود حالياً وينستبدل بمحتوى الملف. متأكد؟')) return;
      await DB.replaceAll(data.patients, data.sessions);
      if (data.settings && data.settings.waTemplate) await DB.setSetting('waTemplate', data.settings.waTemplate);
      await DB.setSetting('lastBackup', new Date().toISOString());
      await load(); toast('رجعت البيانات ✓'); render();
    } catch (err) {
      alert('هالملف مو نسخة احتياطية صالحة من التطبيق.');
    } finally { input.value = ''; }
  },

  async deleteDemo() {
    if (!confirm('حذف كل المرضى التجريبيين مع جلساتهم؟')) return;
    for (const p of S.patients.filter(x => x.demo)) await DB.removePatient(p.id, sessionsOf(p.id).map(s => s.id));
    await load(); toast('انحذفت البيانات التجريبية'); render();
  },
  async addDemo() { await seedDemo(); await load(); toast('انضافت البيانات التجريبية'); render(); }
};

/* ---------- بيانات تجريبية (3 مرضى وهميين) ---------- */
async function seedDemo() {
  const t = todayStr();
  const P = o => ({ id: DB.newId(), createdAt: Date.now(), demo: true, group: '', notes: '', ...o });
  const Ss = (pid, o) => ({ id: DB.newId(), patientId: pid, createdAt: Date.now(), demo: true, notes: '', done: false, nextDate: '', important: false, ...o });
  const st = addDays(t, -60);
  const a = P({ name: 'سامر الخطيب (تجريبي)', phone: '0911111111', category: 'active', group: 'A', startDate: st, notes: 'مريض تجريبي — بحث نشط' });
  const b = P({ name: 'ليلى حداد (تجريبي)', phone: '0922222222', category: 'archive', startDate: addDays(t, -400), notes: 'مريضة تجريبية — أرشيف' });
  const c = P({ name: 'كريم نصر (تجريبي)', phone: '0933333333', category: 'rare', startDate: addDays(t, -120), notes: 'عضة مفتوحة هيكلية — حالة نادرة تجريبية' });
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
    if (!S.settings.firstUse) { const now = new Date().toISOString(); await DB.setSetting('firstUse', now); S.settings.firstUse = now; }
    if (!(await DB.getSetting('demoSeeded', false)) && S.patients.length === 0) { await seedDemo(); await DB.setSetting('demoSeeded', true); await load(); }
  } catch (err) {
    $('#main').innerHTML = '<div class="banner danger">صار خطأ بفتح قاعدة البيانات: ' + esc(err.message) + '</div>';
    return;
  }
  window.addEventListener('hashchange', () => { S.navCount++; render(); window.scrollTo(0, 0); });
  $('#back').onclick = () => goBackOr('home');
  render();
  // اطلب من المتصفح ما يمسح البيانات
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  // إعادة الرسم عند فتح التطبيق بيوم جديد
  let lastDay = todayStr();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && todayStr() !== lastDay) { lastDay = todayStr(); render(); } });
}

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
start();
