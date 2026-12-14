/* ============================================================
   PENNY — APP LOGIC (shared by every page)
   Reads/writes real user data through Store (data.js, loaded
   first). Every screen is gated behind a signed-in account, and
   all numbers (balance, weekly totals, budget usage, charts) are
   computed live from the user's transactions.
   ============================================================ */

/* ---------- Icon set (lucide-style inline SVGs) ---------- */
const ICON = {
  Utensils: '<path d="M3 2v7a3 3 0 0 0 3 3v10M9 2v20M9 2v7M6 2v7"/><path d="M17 2v20M17 14c0-3 1-8 4-8"/>',
  Plane: '<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a1 1 0 0 0-.9 1.7l4.6 3.3-1.7 3.4-2.3-.3a.9.9 0 0 0-.7 1.5l2.5 2.5 2.5 2.5a.9.9 0 0 0 1.5-.7l-.3-2.3 3.4-1.7 3.3 4.6a1 1 0 0 0 1.7-.9Z"/>',
  PartyPopper: '<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10M22 13l-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17M11 2 9.66 2.68a2.14 2.14 0 0 0-1.14 2.09c.02.68-.5 1.24-1.18 1.24H7"/>',
  GraduationCap: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1 2.5 2 6 2s6-1 6-2v-5"/>',
  House: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  MoreHorizontal: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  TrendingUp: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
  HelpCircle: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  ArrowUpRight: '<path d="M7 17 17 7M7 7h10v10"/>',
  ArrowDownRight: '<path d="M7 7l10 10M17 7v10H7"/>',
  ArrowRight: '<path d="M5 12h14M13 5l7 7-7 7"/>',
  AlertTriangle: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/>',
  Pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  Plus: '<path d="M12 5v14M5 12h14"/>',
  ChevronLeft: '<path d="M15 18l-6-6 6-6"/>',
  ChevronRight: '<path d="M9 18l6-6-6-6"/>',
  PiggyBank: '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5Z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/>',
  Trash2: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>',
  Send: '<path d="M5 12h14M13 5l7 7-7 7"/>',
  Target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  Lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  Sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
  X: '<path d="M18 6 6 18M6 6l12 12"/>',
};
function svg(name, cls) {
  return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICON[name] || '') + '</svg>';
}
function iconForTag(tag) {
  switch (tag) {
    case 'Food': return 'Utensils';
    case 'Transport': return 'Plane';
    case 'Fun': return 'PartyPopper';
    case 'School': return 'GraduationCap';
    case 'Rent': return 'House';
    case 'Income': return 'TrendingUp';
    default: return 'MoreHorizontal';
  }
}
const CATEGORY_ICON = { Food: 'Utensils', Transport: 'Plane', Fun: 'PartyPopper', School: 'GraduationCap', Rent: 'House', Other: 'MoreHorizontal' };
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
function money(n) { const v = Math.abs(Number(n) || 0); return '$' + v.toFixed(2).replace(/\.00$/, ''); }

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
}

/* ---------- Dates ---------- */
function parseDate(s) { return new Date(String(s) + 'T12:00:00'); }
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function stripTime(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
function sameDay(a, b) { return stripTime(a) === stripTime(b); }
function weekRange(offset) {
  const base = new Date(); base.setHours(12, 0, 0, 0); base.setDate(base.getDate() + offset * 7);
  const day = (base.getDay() + 6) % 7;
  const s = new Date(base); s.setDate(base.getDate() - day);
  const e = new Date(s); e.setDate(s.getDate() + 6);
  return [s, e];
}
function whenLabel(dateStr) {
  const d = parseDate(dateStr), now = new Date();
  const diff = Math.round((stripTime(now) - stripTime(d)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff > 1 && diff < 7) return d.toLocaleDateString(undefined, { weekday: 'long' });
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/* ---------- Computed values from a user's state ---------- */
function computeBalance(d) {
  let bal = d.startingBalance || 0;
  d.transactions.forEach(function (t) { bal += (t.type === 'income' ? t.amount : -t.amount); });
  return bal;
}
function inWindow(t, period, offset) {
  const d = parseDate(t.date);
  if (period === 'Day') { const day = new Date(); day.setDate(day.getDate() + offset); return sameDay(d, day); }
  if (period === 'Week') { const r = weekRange(offset); return stripTime(d) >= stripTime(r[0]) && stripTime(d) <= stripTime(r[1]); }
  if (period === 'Month') { const m = new Date(); m.setMonth(m.getMonth() + offset); return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth(); }
  const y = new Date().getFullYear() + offset; return d.getFullYear() === y;
}
function budgetSpentThisWeek(d, category) {
  const r = weekRange(0);
  return d.transactions.reduce(function (sum, t) {
    if (t.type === 'income' || t.tag !== category) return sum;
    const dt = parseDate(t.date);
    return (stripTime(dt) >= stripTime(r[0]) && stripTime(dt) <= stripTime(r[1])) ? sum + t.amount : sum;
  }, 0);
}
function weekTotals(d) {
  const r = weekRange(0); let inc = 0, out = 0;
  d.transactions.forEach(function (t) {
    const dt = parseDate(t.date);
    if (stripTime(dt) >= stripTime(r[0]) && stripTime(dt) <= stripTime(r[1])) {
      if (t.type === 'income') inc += t.amount; else out += t.amount;
    }
  });
  return { inc: inc, out: out };
}
function bucketSeries(transactions, period, offset) {
  const exp = transactions.filter(function (t) { return t.type !== 'income'; });
  const now = new Date(); now.setHours(12, 0, 0, 0);
  if (period === 'Year') {
    const year = now.getFullYear() + offset;
    const values = new Array(12).fill(0);
    exp.forEach(function (t) { const d = parseDate(t.date); if (d.getFullYear() === year) values[d.getMonth()] += t.amount; });
    return { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: values };
  }
  if (period === 'Month') {
    const m = new Date(now); m.setMonth(m.getMonth() + offset);
    const values = [0, 0, 0, 0, 0];
    exp.forEach(function (t) { const d = parseDate(t.date); if (d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth()) values[Math.min(4, Math.floor((d.getDate() - 1) / 7))] += t.amount; });
    const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    return { labels: ['1–7', '8–14', '15–21', '22–28', '29–' + last], values: values };
  }
  if (period === 'Day') {
    // We only capture a date (no bank-linked time), so an hourly axis would be
    // guesswork. Instead, break the day's spending down by category.
    const day = new Date(now); day.setDate(day.getDate() + offset);
    const cats = (typeof Store !== 'undefined' && Store.CATEGORIES) ? Store.CATEGORIES : [];
    const map = {}; cats.forEach(function (c) { map[c] = 0; });
    exp.forEach(function (t) { const d = parseDate(t.date); if (sameDay(d, day) && map.hasOwnProperty(t.tag)) map[t.tag] += t.amount; });
    const labels = [], values = [];
    cats.forEach(function (c) { if (map[c] > 0) { labels.push(c); values.push(map[c]); } });
    if (labels.length === 0) return { labels: ['No spending'], values: [0] };
    return { labels: labels, values: values };
  }
  const s = weekRange(offset)[0];
  const values = new Array(7).fill(0);
  exp.forEach(function (t) { const d = parseDate(t.date); const diff = Math.round((stripTime(d) - stripTime(s)) / 86400000); if (diff >= 0 && diff < 7) values[diff] += t.amount; });
  return { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: values };
}

/* ---------- Preferences (per user) ---------- */
function applyPrefs(p) {
  p = p || {};
  const root = document.documentElement;
  root.classList.toggle('dark', !!p.darkMode);
  root.classList.toggle('hc', !!p.highContrast);
  root.classList.toggle('large-text', !!p.largeText);
  root.style.setProperty('--motion-scale', p.reduceMotion ? '0' : '1');
}

/* ---------- Identity: show the account's name + photo everywhere ---------- */
function applyIdentity() {
  const cu = Store.currentUser();
  const d = Store.getState();
  const fullName = (d && d.profile && d.profile.name) || (cu && cu.name) || '';
  const first = fullName ? fullName.split(' ')[0] : 'Profile';
  // The brand (top-left) is the static "BFF" logo — we never overwrite it.
  // Identity goes into the profile button, home chip, and profile page.
  document.querySelectorAll('.js-username').forEach(function (el) { el.textContent = first; });
  const title = document.getElementById('p-title');
  if (title) title.textContent = fullName || 'Profile';

  const avatar = d && d.profile && d.profile.avatar;
  document.querySelectorAll('.js-avatar').forEach(function (holder) {
    if (avatar) {
      let img = holder.querySelector('img.avatar-img');
      if (!img) { img = document.createElement('img'); img.className = 'avatar-img'; img.alt = ''; holder.appendChild(img); }
      img.src = avatar;
      const ph = holder.querySelector('svg'); if (ph) ph.style.display = 'none';
    } else {
      const img = holder.querySelector('img.avatar-img'); if (img) img.remove();
      const ph = holder.querySelector('svg'); if (ph) ph.style.display = '';
    }
  });
}

/* ---------- Auth guard ---------- */
function requireAuth() {
  const cu = Store.currentUser();
  if (!cu) { location.replace('login.html'); return null; }
  return cu;
}

/* ---------- Mobile sheet ---------- */
function initSheet() {
  const sheet = document.getElementById('sheet');
  const overlay = document.getElementById('sheet-overlay');
  const openBtn = document.getElementById('menu-btn');
  const closeBtn = document.getElementById('sheet-close');
  if (!sheet) return;
  const open = function () { sheet.classList.add('open'); overlay.classList.add('open'); };
  const close = function () { sheet.classList.remove('open'); overlay.classList.remove('open'); };
  window.closeSheet = close;
  if (openBtn) openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (overlay) overlay.addEventListener('click', close);
  sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
}

/* ---------- SVG area chart ---------- */
function renderChart(el, labels, values) {
  // Match the viewBox width to the element's real pixel width so the SVG isn't
  // stretched horizontally (which otherwise distorts the axis text).
  const W = Math.max(320, Math.round(el.clientWidth) || 620), H = 240, padL = 44, padR = 10, padT = 12, padB = 26;
  const iw = W - padL - padR, ih = H - padT - padB;
  const max = Math.max(10, ...values);
  const niceMax = Math.ceil(max / 25) * 25 || 25;
  const x = function (i) { return padL + (values.length <= 1 ? iw / 2 : (i / (values.length - 1)) * iw); };
  const y = function (v) { return padT + ih - (v / niceMax) * ih; };
  let grid = '', yl = '';
  for (let r = 0; r <= 4; r++) {
    const gy = padT + (r / 4) * ih;
    grid += '<line class="grid-line" x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '"/>';
    const val = Math.round(niceMax * (1 - r / 4));
    yl += '<text class="axis-label" x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end">$' + val + '</text>';
  }
  let xl = '';
  labels.forEach(function (lb, i) { xl += '<text class="axis-label" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(lb) + '</text>'; });
  const pts = values.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ');
  el.innerHTML =
    '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--primary)" stop-opacity="0.5"/><stop offset="100%" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>' +
    grid + '<polygon fill="url(#spendFill)" points="' + padL + ',' + (padT + ih) + ' ' + pts + ' ' + (padL + iw) + ',' + (padT + ih) + '"/><polyline class="line" points="' + pts + '"/>' + yl + xl + '</svg>';

  // Keep the 1:1 mapping on resize so text never stretches.
  if (el.__chartResize) window.removeEventListener('resize', el.__chartResize);
  el.__chartResize = function () { renderChart(el, labels, values); };
  window.addEventListener('resize', el.__chartResize);
}

/* ============================================================
   ADD TRANSACTION DIALOG (shared)
   ============================================================ */
function initAddDialog() {
  const overlay = document.getElementById('add-dialog');
  if (!overlay) return;
  const nameEl = document.getElementById('add-where');
  const amtEl = document.getElementById('add-amount');
  const catEl = document.getElementById('add-category');
  const dateEl = document.getElementById('add-date');
  const saveBtn = document.getElementById('add-save');

  // Categories are for spending only; money coming in is logged as Income.
  catEl.innerHTML = Store.CATEGORIES.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');

  // Expense / Income toggle, injected once at the top of the dialog body
  // (so we don't have to hand-edit the shared dialog on every page).
  let txType = 'expense';
  const nameField = nameEl.closest('.field');
  const nameLbl = nameField ? nameField.querySelector('.lbl') : null;
  const catField = catEl.closest('.field');
  const body = overlay.querySelector('.dialog-body');
  const seg = document.createElement('div');
  seg.className = 'seg type-seg';
  seg.id = 'add-type';
  seg.innerHTML = '<button type="button" data-t="expense" class="active">Expense</button><button type="button" data-t="income">Income</button>';
  if (body) body.insertBefore(seg, body.firstChild);
  function applyType() {
    seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.t === txType); });
    const income = txType === 'income';
    if (catField) catField.style.display = income ? 'none' : '';
    if (nameLbl) nameLbl.textContent = income ? 'Source' : 'Where';
    nameEl.placeholder = income ? 'Venmo, paycheck…' : "Trader Joe's";
  }
  seg.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () { txType = b.dataset.t; applyType(); refresh(); });
  });

  function refresh() { saveBtn.disabled = !nameEl.value.trim() || Number(amtEl.value) <= 0 || (dateEl && !dateEl.value); }
  nameEl.addEventListener('input', refresh);
  amtEl.addEventListener('input', refresh);
  if (dateEl) dateEl.addEventListener('input', refresh);

  window.openAdd = function (cat) {
    txType = 'expense'; applyType();
    nameEl.value = ''; amtEl.value = '';
    catEl.value = cat && Store.CATEGORIES.includes(cat) ? cat : 'Food';
    if (dateEl) dateEl.value = todayStr();
    refresh(); overlay.classList.add('open');
    setTimeout(function () { nameEl.focus(); }, 30);
  };
  window.closeAdd = function () { overlay.classList.remove('open'); };
  saveBtn.addEventListener('click', function () {
    const name = nameEl.value.trim(), amt = Number(amtEl.value);
    if (!name || amt <= 0) return;
    const income = txType === 'income';
    Store.addTransaction({ name: name, amount: amt, tag: income ? 'Income' : catEl.value, type: income ? 'income' : 'expense', date: dateEl ? dateEl.value : todayStr() });
    closeAdd();
    showToast('Added ' + name + ' · ' + (income ? '+' : '-') + money(amt));
    rerenderPage();
  });
  document.getElementById('add-cancel').addEventListener('click', closeAdd);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeAdd(); });
}

/* ============================================================
   SET CURRENT BALANCE (home only)
   The user types how much they actually have; we back into a
   startingBalance so the displayed balance equals that number
   while every existing transaction still counts.
   ============================================================ */
function initBalanceDialog() {
  const editBtn = document.getElementById('h-edit-balance');
  const balOv = document.getElementById('balance-dialog');
  if (!editBtn || !balOv) return;
  const balInput = document.getElementById('bal-input');
  const close = function () { balOv.classList.remove('open'); };
  editBtn.addEventListener('click', function () {
    const d = Store.getState();
    balInput.value = Number(computeBalance(d).toFixed(2));
    balOv.classList.add('open');
    setTimeout(function () { balInput.focus(); balInput.select(); }, 30);
  });
  document.getElementById('bal-cancel').addEventListener('click', close);
  balOv.addEventListener('click', function (e) { if (e.target === balOv) close(); });
  document.getElementById('bal-save').addEventListener('click', function () {
    const target = Number(balInput.value) || 0;
    Store.mutate(function (s) {
      const txsum = computeBalance(s) - (s.startingBalance || 0);
      s.startingBalance = target - txsum;
    });
    close();
    showToast('Balance updated');
    renderHome();
  });
}

/* ============================================================
   HOME
   ============================================================ */
function renderHome() {
  const cu = Store.currentUser();
  const d = Store.getState();
  const bal = computeBalance(d);
  const whole = Math.trunc(Math.abs(bal));
  const cents = Math.abs(bal).toFixed(2).split('.')[1];
  const wt = weekTotals(d);

  document.getElementById('h-greet').textContent = 'Hi, ' + (d.profile.name || cu.name) + ' 👋';
  document.getElementById('h-balance').textContent = (bal < 0 ? '-$' : '$') + whole;
  document.getElementById('h-cents').textContent = '.' + cents;
  document.getElementById('h-in').textContent = money(wt.inc);
  document.getElementById('h-out').textContent = money(wt.out);

  // Heads up: only surfaced when a budget is verging on its weekly cap (>= 80%)
  const withUse = d.budgets.map(function (b) { const spent = budgetSpentThisWeek(d, b.category); return { b: b, spent: spent, pct: b.cap > 0 ? spent / b.cap : 0 }; }).sort(function (a, b) { return b.pct - a.pct; });
  const warnEl = document.querySelector('.warn-card');
  const top = withUse[0];
  const warnBtn = warnEl ? warnEl.querySelector('.warn-btn') : null;
  const heroEl = document.querySelector('.hero');
  const over = top && top.b.cap > 0 && top.spent > top.b.cap;
  if (top && top.pct >= 0.8) {
    if (warnEl) { warnEl.style.display = ''; warnEl.classList.toggle('over', !!over); }
    if (heroEl) heroEl.style.gridColumn = '';
    if (over) {
      document.getElementById('h-warn-title').textContent = top.b.category + ' budget is over';
      document.getElementById('h-warn-sub').textContent = 'Over by ' + money(top.spent - top.b.cap) + ' this week';
      if (warnBtn) { warnBtn.textContent = 'Resolve'; warnBtn.setAttribute('href', 'goals.html?focus=' + top.b.id); }
    } else {
      document.getElementById('h-warn-title').textContent = top.b.category + ' budget at ' + Math.round(top.pct * 100) + '%';
      document.getElementById('h-warn-sub').textContent = money(top.spent) + ' / ' + money(top.b.cap) + ' this week';
      if (warnBtn) { warnBtn.textContent = 'Review ' + top.b.category.toLowerCase() + ' spending'; warnBtn.setAttribute('href', 'history.html'); }
    }
  } else {
    if (warnEl) { warnEl.style.display = 'none'; warnEl.classList.remove('over'); }
    if (heroEl) heroEl.style.gridColumn = '1 / -1'; // hero spans full width when there's no alert
  }

  // Budget goals
  const bg = document.getElementById('h-budgets');
  if (d.budgets.length === 0) {
    bg.innerHTML = '<a class="tile link" href="goals.html" style="text-align:center;color:var(--muted-foreground)">No budgets yet — tap to add your first.</a>';
  } else {
    bg.innerHTML = withUse.slice(0, 2).map(function (o) {
      const pct = o.b.cap > 0 ? Math.min(100, Math.round(o.pct * 100)) : 0; const warn = pct >= 80;
      return '<a class="tile link" href="goals.html?focus=' + o.b.id + '"><div class="saving-row"><div><p class="tile-name">' + esc(o.b.category) + '</p><p class="tile-sub" style="margin-top:0">This week</p></div><p class="saving-amt">' + money(o.spent) + '<span class="of"> / ' + money(o.b.cap) + '</span></p></div><div class="bar"><i class="' + (warn ? 'warn' : '') + '" style="width:' + pct + '%"></i></div></a>';
    }).join('');
  }

  // Savings goals
  const sg = document.getElementById('h-savings');
  if (d.savings.length === 0) {
    sg.innerHTML = '<a class="tile link" href="goals.html" style="text-align:center;color:var(--muted-foreground)">No savings goals yet — tap to add one.</a>';
  } else {
    sg.innerHTML = d.savings.slice(0, 2).map(function (g) {
      const pct = g.goal > 0 ? Math.round((g.saved / g.goal) * 100) : 0;
      return '<a class="tile link" href="goals.html?focus=' + g.id + '"><div class="saving-row"><div><p class="tile-name">' + esc(g.name) + '</p><p class="tile-sub" style="margin-top:0">Due ' + esc(g.due || '—') + '</p></div><p class="saving-amt">' + money(g.saved) + '<span class="of"> / ' + money(g.goal) + '</span></p></div><div class="bar"><i style="width:' + pct + '%"></i></div></a>';
    }).join('');
  }

  // Recent
  const rc = document.getElementById('h-recent');
  if (d.transactions.length === 0) {
    rc.innerHTML = '<li class="empty" style="list-style:none">No transactions yet. Add one to get started.</li>';
  } else {
    rc.innerHTML = d.transactions.slice(0, 5).map(function (t) {
      const pos = t.type === 'income';
      return '<li class="tx hoverable"><a class="tx-left" href="history.html"><span class="tx-ic">' + svg(iconForTag(t.tag)) + '</span><div style="min-width:0"><p class="tx-name">' + esc(t.name) + '</p><p class="tx-meta">' + esc(t.tag) + ' · ' + whenLabel(t.date) + '</p></div></a><div class="tx-right"><span class="tx-amt ' + (pos ? 'pos' : '') + '">' + (pos ? '+' : '-') + money(t.amount) + '</span></div></li>';
    }).join('');
  }

  // Quick add categories
  document.getElementById('h-catgrid').innerHTML = Store.CATEGORIES.map(function (c) {
    return '<button class="cat-tile" onclick="openAdd(\'' + c + '\')"><span class="ci">' + svg(CATEGORY_ICON[c]) + '</span><span class="cl">' + c + '</span></button>';
  }).join('');

  // Chart
  let period = 'Week';
  const chartEl = document.getElementById('h-chart');
  const headingEl = document.getElementById('h-chart-heading');
  function draw() {
    const s = bucketSeries(d.transactions, period, 0);
    renderChart(chartEl, s.labels, s.values);
    headingEl.textContent = period === 'Day' ? 'Today' : 'This ' + period.toLowerCase();
  }
  document.querySelectorAll('#h-period button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      period = btn.dataset.p;
      document.querySelectorAll('#h-period button').forEach(function (b) { b.classList.toggle('active', b === btn); });
      draw();
    });
  });
  draw();
}

/* ============================================================
   HISTORY
   ============================================================ */
function renderHistory() {
  const d = Store.getState();
  let period = 'Week', offset = 0, filter = 'All', editingId = null;
  const filters = ['All'].concat(Store.CATEGORIES);
  const chartEl = document.getElementById('hi-chart');
  const listEl = document.getElementById('hi-list');
  const headingEl = document.getElementById('hi-heading');
  const rangeEl = document.getElementById('hi-range');
  const nextBtn = document.getElementById('hi-next');
  const uncatBtn = document.getElementById('hi-uncat');

  document.querySelectorAll('#hi-period button').forEach(function (btn) {
    btn.addEventListener('click', function () { period = btn.dataset.p; offset = 0; syncSeg(); draw(); });
  });
  document.getElementById('hi-filters').innerHTML = filters.map(function (f) { return '<button class="chip ' + (f === 'All' ? 'active' : '') + '" data-f="' + f + '">' + f + '</button>'; }).join('');
  document.querySelectorAll('#hi-filters button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      filter = btn.dataset.f;
      document.querySelectorAll('#hi-filters button').forEach(function (b) { b.classList.toggle('active', b === btn); });
      draw();
    });
  });
  document.getElementById('hi-prev').addEventListener('click', function () { offset -= 1; draw(); });
  nextBtn.addEventListener('click', function () { if (offset < 0) { offset += 1; draw(); } });

  function syncSeg() { document.querySelectorAll('#hi-period button').forEach(function (b) { b.classList.toggle('active', b.dataset.p === period); }); }
  function rangeLabel() {
    if (period === 'Day') { const dd = new Date(); dd.setDate(dd.getDate() + offset); return offset === 0 ? 'Today' : dd.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }); }
    if (period === 'Week') { const r = weekRange(offset); const mo = function (m) { return m.toLocaleDateString(undefined, { month: 'short' }); }; return mo(r[0]) === mo(r[1]) ? mo(r[0]) + ' ' + r[0].getDate() + '–' + r[1].getDate() : mo(r[0]) + ' ' + r[0].getDate() + '–' + mo(r[1]) + ' ' + r[1].getDate(); }
    if (period === 'Month') { const m = new Date(); m.setMonth(m.getMonth() + offset); return m.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); }
    return String(new Date().getFullYear() + offset);
  }
  function heading() {
    if (offset === 0) return period === 'Day' ? 'Today' : period === 'Week' ? 'This week' : period === 'Month' ? 'This month' : 'This year';
    return rangeLabel();
  }
  function visible() {
    return d.transactions.filter(function (t) {
      if (filter !== 'All' && t.tag !== filter) return false;
      return inWindow(t, period, offset);
    });
  }

  const summaryEl = document.getElementById('hi-summary');
  function draw() {
    const s = bucketSeries(d.transactions, period, offset);
    renderChart(chartEl, s.labels, s.values);
    headingEl.textContent = heading();
    rangeEl.textContent = rangeLabel();
    nextBtn.disabled = offset === 0;

    // In / Out / Net for the whole period (income excluded from the chart, shown here)
    if (summaryEl) {
      let inSum = 0, outSum = 0;
      d.transactions.forEach(function (t) { if (inWindow(t, period, offset)) { if (t.type === 'income') inSum += t.amount; else outSum += t.amount; } });
      const net = inSum - outSum;
      summaryEl.innerHTML =
        '<div class="io-item"><span class="io-label">In</span><span class="io-val pos">+' + money(inSum) + '</span></div>' +
        '<div class="io-item"><span class="io-label">Out</span><span class="io-val">−' + money(outSum) + '</span></div>' +
        '<div class="io-item"><span class="io-label">Net</span><span class="io-val ' + (net >= 0 ? 'pos' : 'neg') + '">' + (net < 0 ? '−' : '+') + money(Math.abs(net)) + '</span></div>';
    }

    uncatBtn.style.display = 'none'; // every add has a category in this app

    const rows = visible();
    if (rows.length === 0) {
      listEl.innerHTML = '<li style="text-align:center;padding:32px 0;color:var(--muted-foreground);font-size:14px;list-style:none">No transactions in this period.</li>';
      return;
    }
    listEl.innerHTML = rows.map(function (t) {
      const pos = t.type === 'income';
      return '<li class="tx"><div class="tx-left"><span class="tx-ic big">' + svg(iconForTag(t.tag)) + '</span><div style="min-width:0"><p class="tx-name">' + esc(t.name) + '</p><p class="tx-meta">' + esc(t.tag) + ' · ' + whenLabel(t.date) + '</p></div></div><div class="tx-right">' +
        (pos ? '' : '<button class="icon-edit ring" data-cat="' + t.id + '" aria-label="Recategorize ' + esc(t.name) + '">' + svg('Pencil') + '</button>') +
        '<button class="icon-edit ring" data-del="' + t.id + '" aria-label="Delete ' + esc(t.name) + '">' + svg('Trash2') + '</button>' +
        '<span class="tx-amt ' + (pos ? 'pos' : '') + '">' + (pos ? '+' : '-') + money(t.amount) + '</span></div></li>';
    }).join('');
    listEl.querySelectorAll('[data-cat]').forEach(function (b) { b.addEventListener('click', function () { openCategorize(b.dataset.cat); }); });
    listEl.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { Store.deleteTransaction(b.dataset.del); Object.assign(d, Store.getState()); showToast('Transaction deleted'); draw(); }); });
  }

  const overlay = document.getElementById('cat-dialog');
  document.getElementById('cat-grid').innerHTML = Store.CATEGORIES.map(function (c) { return '<button class="cat-tile" data-pick="' + c + '"><span class="ci">' + svg(CATEGORY_ICON[c]) + '</span><span class="cl">' + c + '</span></button>'; }).join('');
  overlay.querySelectorAll('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (editingId) { Store.updateTransaction(editingId, { tag: b.dataset.pick, type: 'expense' }); Object.assign(d, Store.getState()); showToast('Recategorized as ' + b.dataset.pick); }
      closeCategorize(); draw();
    });
  });
  document.getElementById('cat-cancel').addEventListener('click', closeCategorize);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeCategorize(); });
  function openCategorize(id) { editingId = id; const t = d.transactions.find(function (x) { return x.id === id; }); document.getElementById('cat-desc').textContent = t ? t.name + ' · ' + money(t.amount) : ''; overlay.classList.add('open'); }
  function closeCategorize() { editingId = null; overlay.classList.remove('open'); }

  syncSeg(); draw();
}

/* ============================================================
   GOALS
   ============================================================ */
function renderGoals() {
  const d = Store.getState();
  const savEl = document.getElementById('g-savings');
  const budEl = document.getElementById('g-budgets');

  function draw() {
    if (d.savings.length === 0) savEl.innerHTML = '<p class="empty">No savings goals yet. Add one with the + button above.</p>';
    else savEl.innerHTML = d.savings.map(function (g) {
      const pct = g.goal > 0 ? Math.min(100, Math.round((g.saved / g.goal) * 100)) : 0;
      return '<div class="tile" id="goal-' + g.id + '"><div class="saving-row"><div><p class="tile-name">' + esc(g.name) + '</p><p class="tile-sub" style="margin-top:0">Due ' + esc(g.due || '—') + '</p></div><div class="edit-controls"><p class="saving-amt">' + money(g.saved) + '<span class="of"> / ' + money(g.goal) + '</span></p><button class="small-edit" data-edit-s="' + g.id + '" aria-label="Edit ' + esc(g.name) + '">' + svg('Pencil') + '</button></div></div><div class="bar"><i style="width:' + pct + '%"></i></div></div>';
    }).join('');

    if (d.budgets.length === 0) budEl.innerHTML = '<p class="empty">No budgets yet. Add one with the + button above.</p>';
    else budEl.innerHTML = d.budgets.map(function (b) {
      const spent = budgetSpentThisWeek(d, b.category);
      const pct = b.cap > 0 ? Math.round((spent / b.cap) * 100) : 0;
      const capped = Math.min(100, pct);
      const over = b.cap > 0 && spent > b.cap;
      const warn = pct >= 80;
      const sub = over ? 'Over by ' + money(spent - b.cap) + ' this week' : money(spent) + ' of ' + money(b.cap) + ' this week';
      const nudge = over ? '<div class="over-nudge">' +
          '<p class="over-nudge-title">No worries — it happens! 💛</p>' +
          '<p class="over-nudge-body">You\'ve gone a little over your ' + esc(b.category) + ' budget. Want to adjust it, or get a few tips?</p>' +
          '<div class="over-nudge-actions"><a class="btn btn-outline btn-sm" href="coach.html">Ask BFF for tips</a>' +
          '<button class="btn btn-primary btn-sm" data-edit-b="' + b.id + '">Edit this budget</button></div></div>' : '';
      return '<div class="tile' + (over ? ' tile-over' : '') + '" id="goal-' + b.id + '">' +
        '<div class="saving-row"><div><p class="tile-name">' + esc(b.category) + '</p>' +
        '<p class="tile-sub' + (over ? ' over-text' : '') + '" style="margin-top:0">' + sub + '</p></div>' +
        '<div class="edit-controls"><p class="saving-amt' + (over ? ' over-text' : '') + '">' + money(spent) + '<span class="of"> / ' + money(b.cap) + '</span></p>' +
        '<button class="small-edit" data-edit-b="' + b.id + '" aria-label="Edit ' + esc(b.category) + ' budget">' + svg('Pencil') + '</button></div></div>' +
        '<div class="bar"><i class="' + (over ? 'over' : (warn ? 'warn' : '')) + '" style="width:' + capped + '%"></i></div>' + nudge + '</div>';
    }).join('');

    savEl.querySelectorAll('[data-edit-s]').forEach(function (b) { b.addEventListener('click', function () { openSaving(d.savings.find(function (s) { return s.id === b.dataset.editS; })); }); });
    budEl.querySelectorAll('[data-edit-b]').forEach(function (b) { b.addEventListener('click', function () { openBudget(d.budgets.find(function (x) { return x.id === b.dataset.editB; })); }); });
  }

  const chooser = document.getElementById('choose-dialog');
  document.getElementById('g-new').addEventListener('click', function () { chooser.classList.add('open'); });
  document.getElementById('choose-cancel').addEventListener('click', function () { chooser.classList.remove('open'); });
  chooser.addEventListener('click', function (e) { if (e.target === chooser) chooser.classList.remove('open'); });
  document.getElementById('choose-saving').addEventListener('click', function () { chooser.classList.remove('open'); openSaving(null); });
  document.getElementById('choose-budget').addEventListener('click', function () { chooser.classList.remove('open'); openBudget(null); });

  // Savings dialog
  const sOv = document.getElementById('saving-dialog');
  let sEditId = null;
  function openSaving(item) {
    sEditId = item ? item.id : null;
    document.getElementById('saving-title').textContent = item ? 'Edit savings goal' : 'New savings goal';
    document.getElementById('sv-name').value = item ? item.name : '';
    document.getElementById('sv-saved').value = item ? item.saved : 0;
    document.getElementById('sv-goal').value = item ? item.goal : 0;
    document.getElementById('sv-due').value = item ? (item.due || '') : '';
    document.getElementById('sv-delete').style.display = item ? '' : 'none';
    sOv.classList.add('open');
  }
  function closeSaving() { sOv.classList.remove('open'); }
  document.getElementById('sv-cancel').addEventListener('click', closeSaving);
  sOv.addEventListener('click', function (e) { if (e.target === sOv) closeSaving(); });
  document.getElementById('sv-save').addEventListener('click', function () {
    const name = document.getElementById('sv-name').value.trim();
    const goal = Number(document.getElementById('sv-goal').value);
    if (!name || goal <= 0) { showToast('Give it a name and a goal amount.'); return; }
    Store.saveSaving({ id: sEditId, name: name, saved: Number(document.getElementById('sv-saved').value) || 0, goal: goal, due: document.getElementById('sv-due').value.trim() || '—' });
    Object.assign(d, Store.getState());
    showToast(sEditId ? 'Savings goal updated' : 'Savings goal added');
    closeSaving(); draw();
  });
  document.getElementById('sv-delete').addEventListener('click', function () { Store.deleteSaving(sEditId); Object.assign(d, Store.getState()); showToast('Savings goal removed'); closeSaving(); draw(); });

  // Budget dialog (category dropdown; spent is computed, not entered)
  const bOv = document.getElementById('budget-dialog');
  let bEditId = null;
  const bdCat = document.getElementById('bd-label');
  bdCat.innerHTML = Store.CATEGORIES.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
  function openBudget(item) {
    bEditId = item ? item.id : null;
    document.getElementById('budget-title').textContent = item ? 'Edit budget' : 'New budget';
    bdCat.value = item ? item.category : 'Food';
    document.getElementById('bd-cap').value = item ? item.cap : '';
    document.getElementById('bd-delete').style.display = item ? '' : 'none';
    bOv.classList.add('open');
  }
  function closeBudget() { bOv.classList.remove('open'); }
  document.getElementById('bd-cancel').addEventListener('click', closeBudget);
  bOv.addEventListener('click', function (e) { if (e.target === bOv) closeBudget(); });
  document.getElementById('bd-save').addEventListener('click', function () {
    const category = bdCat.value;
    const cap = Number(document.getElementById('bd-cap').value);
    if (cap <= 0) { showToast('Enter a weekly cap.'); return; }
    Store.saveBudget({ id: bEditId, category: category, cap: cap });
    Object.assign(d, Store.getState());
    showToast(bEditId ? 'Budget updated' : 'Budget added');
    closeBudget(); draw();
  });
  document.getElementById('bd-delete').addEventListener('click', function () { Store.deleteBudget(bEditId); Object.assign(d, Store.getState()); showToast('Budget removed'); closeBudget(); draw(); });

  draw();
  const focus = new URLSearchParams(location.search).get('focus');
  if (focus) {
    const el = document.getElementById('goal-' + focus);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('ring-focus'); setTimeout(function () { el.classList.remove('ring-focus'); }, 2000); }
  }
}

/* ============================================================
   COACH — locked until purchased (paid upgrade, wired later)
   ============================================================ */
function renderCoach() {
  const lockedEl = document.getElementById('coach-locked');
  const appEl = document.getElementById('coach-app');
  const unlocked = Store.isCoachUnlocked();
  if (lockedEl) lockedEl.style.display = unlocked ? 'none' : '';
  if (appEl) appEl.style.display = unlocked ? '' : 'none';

  const unlockBtn = document.getElementById('coach-unlock');
  if (unlockBtn) unlockBtn.addEventListener('click', function () {
    showToast('Coach is coming soon — payments aren’t live yet.');
  });

  if (!unlocked) return;
  // (Placeholder chat — real AI Coach is added later.)
  const scroll = document.getElementById('c-scroll');
  const input = document.getElementById('c-input');
  if (!scroll) return;
  let msgs = [{ from: 'coach', text: 'Hi! I’m Coach. Ask me anything about your budget.' }];
  function draw() { scroll.innerHTML = msgs.map(function (m) { return '<div class="msg-row ' + m.from + '"><div class="bubble ' + m.from + '">' + esc(m.text) + '</div></div>'; }).join(''); scroll.scrollTop = scroll.scrollHeight; }
  function send() { const text = input.value.trim(); if (!text) return; msgs.push({ from: 'you', text: text }); msgs.push({ from: 'coach', text: 'Thanks! Full Coach responses are coming soon.' }); input.value = ''; draw(); }
  document.getElementById('c-send').addEventListener('click', send);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
  draw();
}

/* ============================================================
   JOURNAL
   ============================================================ */
function renderJournal() {
  const listEl = document.getElementById('j-list');
  const area = document.getElementById('j-area');
  const saveBtn = document.getElementById('j-save');
  function entries() { return Store.getState().journal; }
  function draw() {
    const items = entries();
    if (items.length === 0) { listEl.innerHTML = '<p class="empty">No entries yet. Your first reflection will show up here.</p>'; return; }
    listEl.innerHTML = items.map(function (e) {
      return '<article class="entry"><div class="entry-top"><p class="entry-date">' + esc(new Date(e.created).toLocaleString()) + '</p><button class="icon-edit" data-del="' + e.id + '" aria-label="Delete entry">' + svg('Trash2') + '</button></div><p class="entry-text">' + esc(e.text) + '</p></article>';
    }).join('');
    listEl.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { Store.deleteJournal(b.dataset.del); draw(); showToast('Entry deleted'); }); });
  }
  function refresh() { saveBtn.disabled = !area.value.trim(); }
  area.addEventListener('input', refresh);
  saveBtn.addEventListener('click', function () { const text = area.value.trim(); if (!text) return; Store.addJournal(text); area.value = ''; refresh(); draw(); showToast('Entry saved'); });
  refresh(); draw();
}

/* ============================================================
   PHOTO CROPPER (Instagram-style: drag to pan, slider to zoom)
   Renders the visible circle to a 256px JPEG on save.
   ============================================================ */
function openCropper(src, onDone) {
  const overlay = document.getElementById('crop-dialog');
  const stage = document.getElementById('crop-stage');
  const img = document.getElementById('crop-img');
  const range = document.getElementById('crop-range');
  if (!overlay || !stage || !img || !range) { onDone(src); return; } // graceful fallback

  const OUT = 256;
  let STAGE = 260, baseScale = 1, zoom = 1, scale = 1;
  let tx = 0, ty = 0;               // image top-left within the stage
  let natW = 0, natH = 0;
  let dragging = false, startX = 0, startY = 0, startTx = 0, startTy = 0;

  function clamp() {
    const dw = natW * scale, dh = natH * scale;
    tx = Math.min(0, Math.max(STAGE - dw, tx));
    ty = Math.min(0, Math.max(STAGE - dh, ty));
  }
  function paint() {
    img.style.width = (natW * scale) + 'px';
    img.style.height = (natH * scale) + 'px';
    img.style.left = tx + 'px';
    img.style.top = ty + 'px';
  }
  function setZoom(z, cx, cy) {
    // zoom toward a stage point (cx,cy); default = stage center
    cx = (cx == null ? STAGE / 2 : cx); cy = (cy == null ? STAGE / 2 : cy);
    const imgX = (cx - tx) / scale, imgY = (cy - ty) / scale;
    zoom = z; scale = baseScale * zoom;
    tx = cx - imgX * scale; ty = cy - imgY * scale;
    clamp(); paint();
  }

  function onDown(e) {
    dragging = true;
    const p = e.touches ? e.touches[0] : e;
    startX = p.clientX; startY = p.clientY; startTx = tx; startTy = ty;
    e.preventDefault();
  }
  function onMove(e) {
    if (!dragging) return;
    const p = e.touches ? e.touches[0] : e;
    tx = startTx + (p.clientX - startX);
    ty = startTy + (p.clientY - startY);
    clamp(); paint();
  }
  function onUp() { dragging = false; }

  stage.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  stage.addEventListener('touchstart', onDown, { passive: false });
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onUp);
  range.oninput = function () { setZoom(Number(range.value)); };

  function teardown() {
    stage.removeEventListener('mousedown', onDown);
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('mouseup', onUp);
    stage.removeEventListener('touchstart', onDown);
    window.removeEventListener('touchmove', onMove);
    window.removeEventListener('touchend', onUp);
    range.oninput = null;
    overlay.classList.remove('open');
  }
  document.getElementById('crop-cancel').onclick = teardown;
  overlay.onclick = function (e) { if (e.target === overlay) teardown(); };
  document.getElementById('crop-save').onclick = function () {
    const canvas = document.createElement('canvas');
    canvas.width = OUT; canvas.height = OUT;
    const ctx = canvas.getContext('2d');
    const sSize = STAGE / scale, sx = -tx / scale, sy = -ty / scale;
    let dataUrl;
    try { ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, OUT, OUT); dataUrl = canvas.toDataURL('image/jpeg', 0.85); }
    catch (e) { dataUrl = src; }
    teardown();
    onDone(dataUrl);
  };

  img.onload = function () {
    natW = img.naturalWidth || 1; natH = img.naturalHeight || 1;
    overlay.classList.add('open');
    // Measure the stage after it becomes visible, then center at zoom 1.
    setTimeout(function () {
      STAGE = stage.clientWidth || 260;
      baseScale = STAGE / Math.min(natW, natH);   // "cover" the square at zoom 1
      range.value = '1';
      scale = baseScale; zoom = 1;
      tx = (STAGE - natW * scale) / 2; ty = (STAGE - natH * scale) / 2;
      clamp(); paint();
    }, 30);
  };
  img.src = src;
}

/* ============================================================
   PROFILE
   ============================================================ */
function renderProfile() {
  const d = Store.getState();
  document.getElementById('p-name').value = d.profile.name || '';
  document.getElementById('p-email').value = d.profile.email || '';

  document.getElementById('p-save-account').addEventListener('click', function () {
    Store.updateProfile(document.getElementById('p-name').value.trim(), document.getElementById('p-email').value.trim());
    applyIdentity();               // reflect the new name in nav + title immediately
    showToast('Profile saved');
  });

  /* ---- Profile photo ---- */
  const photoInput = document.getElementById('p-photo-input');
  const photoBtn = document.getElementById('p-photo-btn');
  const photoRemove = document.getElementById('p-photo-remove');
  function paintAvatar() {
    applyIdentity();               // repaints #p-avatar, #p-photo-preview, nav badge
    const has = !!(Store.getState().profile.avatar);
    if (photoRemove) photoRemove.style.display = has ? '' : 'none';
  }
  if (photoBtn && photoInput) {
    photoBtn.addEventListener('click', function () { photoInput.click(); });
    photoInput.addEventListener('change', function () {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () { openCropper(reader.result, function (dataUrl) {
        Store.mutate(function (d) { d.profile.avatar = dataUrl; });
        paintAvatar();
        showToast('Photo updated');
      }); };
      reader.readAsDataURL(file);
      photoInput.value = '';
    });
  }
  if (photoRemove) photoRemove.addEventListener('click', function () {
    Store.mutate(function (d) { delete d.profile.avatar; });
    paintAvatar();
    showToast('Photo removed');
  });
  paintAvatar();

  document.querySelectorAll('[data-toggle]').forEach(function (sw) {
    const key = sw.dataset.toggle;
    sw.classList.toggle('on', !!d.prefs[key]);
    sw.addEventListener('click', function () {
      const val = !d.prefs[key];
      Store.setPref(key, val); d.prefs[key] = val;
      sw.classList.toggle('on', val);
      applyPrefs(d.prefs);
    });
  });

  const pw = document.getElementById('p-password');
  if (pw) pw.addEventListener('click', function () {
    const oldPass = window.prompt('Enter your current password:');
    if (oldPass === null) return;
    const newPass = window.prompt('Enter a new password (at least 6 characters):');
    if (newPass === null) return;
    Store.changePassword(oldPass, newPass).then(function () { showToast('Password changed'); }).catch(function (err) { showToast(err.message); });
  });

  const ex = document.getElementById('p-export');
  if (ex) ex.addEventListener('click', function () {
    const blob = new Blob([Store.exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'penny-data.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('Your data was exported');
  });

  const so = document.getElementById('p-signout');
  if (so) so.addEventListener('click', function () { Store.signOut(); location.replace('login.html'); });
}

/* ============================================================
   Re-render current page after a shared mutation (e.g. add txn)
   ============================================================ */
function rerenderPage() {
  const page = document.body.dataset.page;
  try {
    if (page === 'home') renderHome();
    else if (page === 'history') renderHistory();
    else if (page === 'goals') renderGoals();
  } catch (e) {}
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  const page = document.body.dataset.page;
  if (page === 'login') { if (typeof initLogin === 'function') initLogin(); return; }

  if (!requireAuth()) return;          // redirects to login if signed out
  applyPrefs(Store.getPrefs());
  applyIdentity();                     // account name + photo in nav
  initSheet();
  initAddDialog();

  if (page === 'home') { initBalanceDialog(); renderHome(); }
  else if (page === 'history') renderHistory();
  else if (page === 'goals') renderGoals();
  else if (page === 'coach') renderCoach();
  else if (page === 'journal') renderJournal();
  else if (page === 'profile') renderProfile();
});

/* Apply saved theme as early as possible to avoid a flash */
(function () { try { const p = Store.getPrefs(); if (p) applyPrefs(p); } catch (e) {} })();
