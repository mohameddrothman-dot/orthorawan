/* =========================================================
   money.js — المدفوعات + قائمة الإعدادات
   الدفعة: session.paidSYP / paidUSD · كلفة العلاج: patient.costSYP / costUSD
   ========================================================= */
const CURRENCIES = [['SYP', 'ليرة سورية'], ['USD', 'دولار']];

/* "١٥٠,٠٠٠" ← 150000 · الفاضي 0 · الغلط null */
function parseMoney(txt) {
  const s = String(txt || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/[\s,،٬]/g, '');
  if (!s) return 0;
  return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : null;
}
function fmtMoney(n, cur) { return n.toLocaleString('en-US') + ' ' + (cur === 'USD' ? '$' : 'ل.س'); }
function paidTotals(sessions) {
  const sum = cur => Math.round(sessions.reduce((n, s) => n + (s['paid' + cur] || 0), 0) * 100) / 100;
  return { SYP: sum('SYP'), USD: sum('USD') };
}
function moneyText(o) { return CURRENCIES.filter(([c]) => o[c]).map(([c]) => fmtMoney(o[c], c)).join(' + '); }
/* الباقي لكل عملة لحالها، وبس للعملة اللي إلها كلفة */
function remaining(p, paid) {
  const out = {};
  for (const [c] of CURRENCIES) if (p['cost' + c]) out[c] = Math.round((p['cost' + c] - paid[c]) * 100) / 100;
  return out;
}
/* بيقرا الخانتين وبيحطهن على obj. بيرجّع false إذا المكتوب مو رقم */
function readMoney(get, prefix, obj) {
  const values = CURRENCIES.map(([c]) => [prefix + c, parseMoney(get(prefix + c))]);
  if (values.some(([, v]) => v === null)) { payError('المبلغ لازم يكون رقم'); return false; }
  for (const [k, v] of values) if (v) obj[k] = v; else delete obj[k];
  return true;
}
function payError(msg) { if (typeof tell === 'function') tell(msg); else alert(msg); }
function payEditable() { return typeof canEdit !== 'function' || canEdit(); }

/* ---------- قطع الواجهة ---------- */
function moneyInputs(prefix, obj) {
  return '<div class="pay-two">' + CURRENCIES.map(([c, name]) => '<label>' + name + '<input name="' + prefix + c + '" inputmode="decimal" dir="ltr" autocomplete="off" placeholder="0" value="' + (obj[prefix + c] || '') + '"></label>').join('') + '</div>';
}
/* بنموذج المريض الجديد: اختياري */
function costFields() { return '<div class="lbl">💵 كلفة العلاج الكاملة <small>(اختياري)</small></div>' + moneyInputs('cost', {}); }
/* بنموذج الجلسة */
function paidFields(s) { return '<div class="lbl">💵 المدفوع بهالجلسة <small>(اختياري)</small></div>' + moneyInputs('paid', s); }
/* ببطاقة الجلسة */
function paidLine(s) {
  const money = moneyText(paidTotals([s]));
  return money ? '<div class="s-field"><span>المدفوع</span><bdi class="money">' + money + '</bdi></div>' : '';
}
/* بصفحة المريض */
function payButton(p) {
  const paid = moneyText(paidTotals(sessionsOf(p.id)));
  return '<button class="btn block" onclick="go(\'pay/' + p.id + '\')">💵 مدفوعات المريض' + (paid ? ': <bdi>' + paid + '</bdi>' : '') + '</button>';
}
function paidNote(sessions) {
  const money = moneyText(paidTotals(sessions));
  return money ? '\nانتباه: رح تنحذف كمان الدفعات المسجّلة (' + money + ').' : '';
}

/* ---------- قسم المدفوعات ---------- */
function paySummaryLine(p) {
  const paid = paidTotals(sessionsOf(p.id)), rest = remaining(p, paid);
  const left = CURRENCIES.filter(([c]) => rest[c] > 0).map(([c]) => fmtMoney(rest[c], c)).join(' + ');
  const parts = [];
  if (moneyText(paid)) parts.push('مدفوع: <bdi class="money">' + moneyText(paid) + '</bdi>');
  if (left) parts.push('باقي: <bdi class="money pay-left">' + left + '</bdi>');
  else if (Object.keys(rest).length) parts.push('<span class="badge ok">خالص ✓</span>');
  return parts.join(' · ') || 'ما في دفعات';
}
function viewPayments() {
  const list = S.patients.slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  if (!list.length) return '<div class="empty">ما في مرضى لسا</div>';
  const total = moneyText(paidTotals(S.sessions.filter(s => getPatient(s.patientId))));
  return '<div class="card pay-total"><span>مجموع المقبوض من كل المرضى:</span> <b><bdi class="money">' + (total || '0') + '</bdi></b></div>' +
    '<div class="search-box">' + I.search + '<input type="search" placeholder="ابحث باسم المريض…" oninput="App.filterPay(this.value)" autocomplete="off"></div>' +
    '<div class="card list">' + list.map(p => '<div class="row pay-row" data-name="' + esc(normalizeArabic(p.name)) + '" onclick="go(\'pay/' + p.id + '\')"><div class="row-main"><div class="row-title">' + esc(p.name) + '</div>' +
      '<div class="row-sub">' + paySummaryLine(p) + '</div></div></div>').join('') + '</div>';
}
function viewPay(pid) {
  const p = getPatient(pid);
  if (!p) return '<div class="empty">المريض مو موجود</div>';
  const ss = sessionsOf(pid).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
  const paid = paidTotals(ss), rest = remaining(p, paid), edit = payEditable();
  const line = (label, v, cls) => '<div class="pay-line"><span>' + label + '</span><bdi class="money ' + (cls || '') + '">' + v + '</bdi></div>';
  const rows = CURRENCIES.filter(([c]) => p['cost' + c] || paid[c]).map(([c, name]) => '<div class="pay-block"><b>' + name + '</b>' +
    (p['cost' + c] ? line('الكلفة', fmtMoney(p['cost' + c], c)) : '') + line('المدفوع', fmtMoney(paid[c], c)) +
    (rest[c] === undefined ? '' : rest[c] < 0 ? line('دفع زيادة', fmtMoney(-rest[c], c)) : line('الباقي', fmtMoney(rest[c], c), rest[c] ? 'pay-left' : '')) + '</div>').join('');
  const pays = ss.filter(s => s.paidSYP || s.paidUSD);
  return '<button class="btn block" onclick="go(\'patient/' + p.id + '\')">صفحة المريض: ' + esc(p.name) + '</button>' +
    '<div class="card">' + (rows || '<p class="hint">لسا ما في دفعات ولا كلفة.</p>') + '</div>' +
    '<h2>الدفعات حسب تاريخ الجلسة <span class="count">' + pays.length + '</span></h2>' +
    (pays.length ? '<div class="card list">' + pays.map(s => '<div class="row"' + (edit ? ' onclick="go(\'session/' + p.id + '/' + s.id + '\')"' : '') + '><div class="row-main"><div class="row-title">' + fmtDate(s.date) + '</div></div>' +
      '<bdi class="money pay-amt">' + moneyText(paidTotals([s])) + '</bdi></div>').join('') + '</div>' +
      (edit ? '<p class="hint">👆 اكبس على الدفعة لتعدّلها.</p>' : '') : '<div class="empty">ما في دفعات مسجّلة</div>') +
    (edit ? '<button class="btn primary block" onclick="go(\'session/' + p.id + '\')">جلسة جديدة مع دفعة</button>' +
      '<form class="card form" onsubmit="App.saveCost(event,\'' + p.id + '\')"><h3>كلفة العلاج الكاملة</h3>' +
      '<p class="hint">اختياري. الباقي بينحسب لكل عملة لحالها (ما في سعر صرف).</p>' + moneyInputs('cost', p) +
      '<button class="btn block" type="submit">حفظ الكلفة</button></form>' : '');
}
const PAY_ACTIONS = {
  filterPay(q) {
    const n = normalizeArabic(q);
    document.querySelectorAll('.pay-row').forEach(r => { r.hidden = !!n && !r.dataset.name.includes(n); });
  },
  async saveCost(e, pid) {
    e.preventDefault();
    if (typeof blocked === 'function' && blocked()) return;
    const f = e.target.elements, p = { ...getPatient(pid) };
    if (!readMoney(k => f[k].value, 'cost', p)) return;
    await DB.put('patients', p); await load(); toast('انحفظت الكلفة ✓'); render();
  }
};

/* ---------- قائمة الإعدادات ----------
   بتاخد صفحة الإعدادات القديمة (كرت لكل قسم) وبتعرضها قائمة، وكل قسم بصفحتو.
   config = [{ group, items: [{ key, icon, title, match: ['عنوان الكرت', ...] }] }] */
function splitSettings(html, config) {
  const box = document.createElement('div');
  box.innerHTML = html;
  const items = config.flatMap(g => g.items), pages = {}, top = [];
  const extra = [];
  for (const card of [...box.children]) {
    const h = card.querySelector('h3');
    if (!h) { top.push(card.outerHTML); continue; }
    const title = h.textContent.trim();
    let it = items.find(x => x.match.some(m => title.includes(m)));
    if (!it) { it = { key: 'x' + extra.length, icon: '•', title, match: [title] }; extra.push(it); items.push(it); }
    pages[it.key] = (pages[it.key] || '') + card.outerHTML;
  }
  return { pages, top, items, extra };
}
function settingsTitle(config, key) {
  const it = config.flatMap(g => g.items).find(x => x.key === key);
  return it ? it.title : 'الإعدادات';
}
function settingsView(html, config, key) {
  const s = splitSettings(html, config);
  if (key && s.pages[key]) return s.pages[key];
  const groups = s.extra.length ? config.concat([{ group: 'تاني', items: s.extra }]) : config;
  return s.top.join('') + groups.map(g => {
    const rows = g.items.filter(it => s.pages[it.key]).map(it =>
      '<div class="row set-row" onclick="go(\'settings/' + it.key + '\')"><span class="set-ic">' + it.icon + '</span><div class="row-main"><div class="row-title">' + it.title + '</div></div><span class="chev">‹</span></div>').join('');
    return rows ? '<h2>' + g.group + '</h2><div class="card list">' + rows + '</div>' : '';
  }).join('');
}
