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
  // Extra glyphs users can pick for their own categories
  Tag: '<path d="M20.59 13.41 11 3.83A2 2 0 0 0 9.59 3H4a1 1 0 0 0-1 1v5.59A2 2 0 0 0 3.83 11l9.58 9.59a2 2 0 0 0 2.83 0l4.35-4.35a2 2 0 0 0 0-2.83Z"/><path d="M7 7h.01"/>',
  Coffee: '<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
  ShoppingBag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  ShoppingCart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  Car: '<path d="M19 17h2l.64-2.54a6 6 0 0 0-.28-3.53l-.85-2.13A2 2 0 0 0 18.66 7H5.34a2 2 0 0 0-1.85 1.3l-.85 2.13a6 6 0 0 0-.28 3.53L2 17h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  Heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
  Dumbbell: '<path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>',
  Gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8"/><path d="M16.5 8a2.5 2.5 0 0 0 0-5C13 3 12 8 12 8"/>',
  Music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  Book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  Smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  Shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"/>',
  PawPrint: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="4" cy="8" r="2"/><path d="M8 14c-1.5 1-2.5 2.5-2.5 4A2.5 2.5 0 0 0 8 20.5c1 0 2-.5 3-.5s2 .5 3 .5a2.5 2.5 0 0 0 2.5-2.5c0-1.5-1-3-2.5-4a4 4 0 0 0-6 0Z"/>',
  Zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
  Coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
  HeartPulse: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/><path d="M3.5 12h4l1.5-3 3 6 1.5-3h4"/>',
  Clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  Archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/>',
  RotateCcw: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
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
// Neutral fallback icon + the set a user can pick from when adding/editing a category.
const DEFAULT_CATEGORY_ICON = 'Tag';
const CATEGORY_ICON_CHOICES = ['Utensils', 'Coffee', 'ShoppingBag', 'ShoppingCart', 'Car', 'Plane', 'House', 'PartyPopper', 'GraduationCap', 'Heart', 'HeartPulse', 'Dumbbell', 'Gift', 'Music', 'Book', 'Smartphone', 'Shirt', 'PawPrint', 'Zap', 'Coins', 'Tag', 'TrendingUp', 'MoreHorizontal'];
// Color choices offered when a user creates or edits a category.
const CATEGORY_PALETTE = ['#ef7d57', '#e8a33d', '#f2c94c', '#3fb27f', '#4aa3df', '#6c8cff', '#c774e8', '#ec6a9c', '#7d8597', '#111827'];
const ACCOUNT_PALETTE = ['#4aa3df', '#3fb27f', '#e8a33d', '#c774e8', '#ec6a9c', '#6c8cff', '#ef7d57', '#f2c94c', '#7d8597', '#111827'];

/* A category's little glyph. Prefers the icon the user picked (stored on the
   category); falls back to the built-in icon, then the income trend icon, then
   a neutral tag. Every category renders a real icon now — no lone color dots. */
function catGlyph(name) {
  const c = (typeof Store !== 'undefined' && Store.getCategory) ? Store.getCategory(name) : null;
  if (c && c.icon && ICON[c.icon]) return svg(c.icon);
  if (CATEGORY_ICON[name]) return svg(CATEGORY_ICON[name]);
  if (name === 'Income') return svg('TrendingUp');
  return svg(DEFAULT_CATEGORY_ICON);
}

/* ---- Category editor (add one / edit one) ----
   Builds its own overlay on the fly so it works on every page without
   touching each HTML file. onSave(name) fires after a successful save;
   onCancel() fires if the user backs out. */
function openCategoryEditor(existingName, onSave, onCancel) {
  const isEdit = !!existingName;
  const current = isEdit ? (Store.getCategories().find(function (c) { return c.name === existingName; }) || {}) : {};
  let chosen = current.color || CATEGORY_PALETTE[0];
  let chosenIcon = current.icon || DEFAULT_CATEGORY_ICON;

  const ov = document.createElement('div');
  ov.className = 'overlay stacked open';
  ov.innerHTML =
    '<div class="dialog cat-editor">' +
      '<h3>' + (isEdit ? 'Edit category' : 'New category') + '</h3>' +
      '<p class="d-desc">Name it, pick an icon and a color. It’ll show up everywhere you categorize spending.</p>' +
      '<div class="dialog-body">' +
        '<label class="field"><span class="lbl">Name</span><input class="input" id="ce-name" maxlength="24" placeholder="e.g. Coffee, Pets, Gym" value="' + esc(current.name || '') + '"></label>' +
        '<div class="field"><span class="lbl">Icon</span><div class="icon-row" id="ce-icons">' +
          CATEGORY_ICON_CHOICES.map(function (ic) { return '<button type="button" class="cat-icon' + (ic === chosenIcon ? ' active' : '') + '" data-icon="' + ic + '" aria-label="' + ic + '">' + svg(ic) + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="field"><span class="lbl">Color</span><div class="swatch-row" id="ce-swatches">' +
          CATEGORY_PALETTE.map(function (c) { return '<button type="button" class="cat-swatch' + (c === chosen ? ' active' : '') + '" data-color="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('') +
        '</div></div>' +
      '</div>' +
      '<div class="dialog-foot">' +
        '<button class="btn btn-outline" id="ce-cancel">Cancel</button>' +
        '<button class="btn btn-primary" id="ce-save" disabled>' + (isEdit ? 'Save' : 'Add category') + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);

  const nameEl = ov.querySelector('#ce-name');
  const saveEl = ov.querySelector('#ce-save');
  function refresh() {
    const v = nameEl.value.trim();
    const dup = v && v.toLowerCase() !== String(existingName || '').toLowerCase() &&
      Store.getCategoryNames().some(function (n) { return n.toLowerCase() === v.toLowerCase(); });
    saveEl.disabled = !v || dup;
    nameEl.classList.toggle('input-error', !!dup);
  }
  nameEl.addEventListener('input', refresh);
  ov.querySelectorAll('.cat-swatch').forEach(function (b) {
    b.addEventListener('click', function () {
      chosen = b.dataset.color;
      ov.querySelectorAll('.cat-swatch').forEach(function (x) { x.classList.toggle('active', x === b); });
    });
  });
  ov.querySelectorAll('.cat-icon').forEach(function (b) {
    b.addEventListener('click', function () {
      chosenIcon = b.dataset.icon;
      ov.querySelectorAll('.cat-icon').forEach(function (x) { x.classList.toggle('active', x === b); });
    });
  });
  function close() { ov.remove(); }
  ov.querySelector('#ce-cancel').addEventListener('click', function () { close(); if (onCancel) onCancel(); });
  ov.addEventListener('click', function (e) { if (e.target === ov) { close(); if (onCancel) onCancel(); } });
  saveEl.addEventListener('click', function () {
    const v = nameEl.value.trim();
    if (!v) return;
    let finalName = v;
    if (isEdit) { Store.updateCategory(existingName, { name: v, color: chosen, icon: chosenIcon }); finalName = v; }
    else { finalName = Store.addCategory(v, chosen, chosenIcon) || v; }
    close();
    if (onSave) onSave(finalName);
  });
  refresh();
  setTimeout(function () { nameEl.focus(); }, 30);
}

/* ---- Manage categories (the full list: add / edit / delete) ----
   Opened from the edit symbol on the History page. onChange() re-renders
   the calling page so edits show up immediately. */
function openManageCategories(onChange) {
  const ov = document.createElement('div');
  ov.className = 'overlay stacked open';
  document.body.appendChild(ov);

  function bump() { if (onChange) onChange(); }
  function render() {
    const cats = Store.getCategories();
    ov.innerHTML =
      '<div class="dialog cat-manage">' +
        '<h3>Edit categories</h3>' +
        '<p class="d-desc">Rename, recolor, or remove. Deleting one moves its transactions to “Other.”</p>' +
        '<ul class="cat-manage-list">' +
          cats.map(function (c) {
            const locked = c.name === 'Other';
            return '<li class="cat-manage-row">' +
              '<span class="cmr-glyph" style="color:' + c.color + '">' + catGlyph(c.name) + '</span>' +
              '<span class="cmr-name">' + esc(c.name) + (locked ? ' <span class="cmr-lock">· fallback</span>' : '') + '</span>' +
              '<span class="cmr-actions">' +
                '<button class="small-edit" data-edit="' + esc(c.name) + '" aria-label="Edit ' + esc(c.name) + '">' + svg('Pencil') + '</button>' +
                (locked ? '' : '<button class="small-edit" data-del="' + esc(c.name) + '" aria-label="Delete ' + esc(c.name) + '">' + svg('Trash2') + '</button>') +
              '</span>' +
            '</li>';
          }).join('') +
        '</ul>' +
        '<button class="btn btn-outline btn-block" id="cm-add">' + svg('Plus') + ' Add category</button>' +
        '<div class="dialog-foot"><button class="btn btn-primary" id="cm-done">Done</button></div>' +
      '</div>';

    ov.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openCategoryEditor(b.dataset.edit, function () { render(); bump(); }); });
    });
    ov.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        const name = b.dataset.del;
        if (window.confirm('Delete “' + name + '”? Its transactions will move to “Other.”')) {
          Store.deleteCategory(name); render(); bump();
        }
      });
    });
    ov.querySelector('#cm-add').addEventListener('click', function () {
      openCategoryEditor(null, function () { render(); bump(); });
    });
    ov.querySelector('#cm-done').addEventListener('click', function () { ov.remove(); });
  }
  ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
  render();
}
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

/* ---------- Accounts ---------- */
function primaryAccountId(d) {
  const a = (d.accounts || []).find(function (x) { return x.type === 'checking'; });
  return a ? a.id : ((d.accounts && d.accounts[0]) ? d.accounts[0].id : null);
}
function accountById(d, id) { return (d.accounts || []).find(function (a) { return a.id === id; }) || null; }
function accountLabel(a) {
  if (!a) return 'Balance';
  if (a.type === 'credit') return a.name + ' owed';
  return a.name + ' balance';
}
/* One account's balance = its starting balance + its own transactions.
   Legacy transactions with no accountId count toward the primary (Checking). */
function computeAccountBalance(d, accountId) {
  const acc = accountById(d, accountId);
  if (!acc) return 0;
  // Reconciled accounts anchor to a date: only transactions dated after the
  // anchor move the balance, so importing older statements doesn't shift it.
  const anchored = acc.anchorDate != null;
  let bal = anchored ? (Number(acc.anchorBalance) || 0) : (acc.startingBalance || 0);
  const def = primaryAccountId(d);
  d.transactions.forEach(function (t) {
    const aid = t.accountId || def;
    if (aid !== accountId) return;
    if (anchored && !(String(t.date) > String(acc.anchorDate))) return;
    bal += (t.type === 'income' ? t.amount : -t.amount);
  });
  return bal;
}

/* ---------- Computed values from a user's state ---------- */
/* Total across every account (net worth). */
function computeBalance(d) {
  return (d.accounts || []).reduce(function (sum, a) { return sum + computeAccountBalance(d, a.id); }, 0);
}
function inWindow(t, period, offset) {
  const d = parseDate(t.date);
  if (period === 'Day') { const day = new Date(); day.setDate(day.getDate() + offset); return sameDay(d, day); }
  if (period === 'Week') { const r = weekRange(offset); return stripTime(d) >= stripTime(r[0]) && stripTime(d) <= stripTime(r[1]); }
  if (period === 'Month') { const m = new Date(); m.setMonth(m.getMonth() + offset); return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth(); }
  const y = new Date().getFullYear() + offset; return d.getFullYear() === y;
}
/* A budget's current window. Weekly = this Mon–Sun; Monthly = this calendar
   month; Custom = a rolling window of the last N days ending today. */
function budgetPeriodRange(b) {
  const p = (b && b.period) || 'week';
  const now = new Date();
  if (p === 'month') {
    const s = new Date(now.getFullYear(), now.getMonth(), 1);
    const e = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return [s, e];
  }
  if (p === 'custom') {
    const n = Math.max(1, Number(b.days) || 7);
    const e = new Date();
    const s = new Date(); s.setDate(e.getDate() - (n - 1));
    return [s, e];
  }
  if (p === 'once') {
    // Fixed, non-repeating window: from when the budget was created through
    // its due date. It never rolls forward.
    const s = b.createdAt ? parseDate(b.createdAt) : new Date();
    const e = b.due ? parseDate(b.due) : new Date();
    return [s, e];
  }
  return weekRange(0);
}
/* A one-time budget is "expired" once today is past its due date — at which
   point it leaves the active Budgets list and shows in the Archive. */
function budgetIsExpired(b) {
  if (!b || b.period !== 'once' || !b.due) return false;
  return stripTime(new Date()) > stripTime(parseDate(b.due));
}
/* Spending in a budget's category within its current period window. */
function budgetSpent(d, b) {
  const r = budgetPeriodRange(b);
  return d.transactions.reduce(function (sum, t) {
    if (t.type === 'income' || t.tag !== b.category) return sum;
    const dt = parseDate(t.date);
    return (stripTime(dt) >= stripTime(r[0]) && stripTime(dt) <= stripTime(r[1])) ? sum + t.amount : sum;
  }, 0);
}
/* Human label for a budget's period, e.g. "this week" / "this month" / "in 14 days". */
function budgetPeriodLabel(b) {
  const p = (b && b.period) || 'week';
  if (p === 'month') return 'this month';
  if (p === 'custom') return 'in ' + Math.max(1, Number(b.days) || 7) + ' days';
  if (p === 'once') {
    if (!b.due) return 'one-time';
    return 'by ' + parseDate(b.due).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  return 'this week';
}
function budgetPeriodLabelCap(b) { const l = budgetPeriodLabel(b); return l.charAt(0).toUpperCase() + l.slice(1); }
// Back-compat: some callers still ask "this week" by category name.
function budgetSpentThisWeek(d, category) { return budgetSpent(d, { category: category, period: 'week' }); }

/* Past period windows for a budget, most-recent-first, going back `back`
   periods (weekly/monthly/custom). The current in-progress period is excluded. */
function budgetPastRanges(b, back) {
  const p = (b && b.period) || 'week';
  const ranges = [];
  if (p === 'once') {
    // A one-time budget has a single window and only counts as "past" once its
    // due date has elapsed. Until then there's nothing to archive.
    const dueD = b.due ? parseDate(b.due) : new Date();
    if (stripTime(new Date()) > stripTime(dueD)) {
      const s = b.createdAt ? parseDate(b.createdAt) : dueD;
      ranges.push([s, dueD]);
    }
    return ranges;
  }
  if (p === 'month') {
    const now = new Date();
    for (let k = 1; k <= back; k++) {
      ranges.push([new Date(now.getFullYear(), now.getMonth() - k, 1), new Date(now.getFullYear(), now.getMonth() - k + 1, 0)]);
    }
  } else if (p === 'custom') {
    const n = Math.max(1, Number(b.days) || 7);
    for (let k = 1; k <= back; k++) {
      const e = new Date(); e.setDate(e.getDate() - n * k);
      const s = new Date(e); s.setDate(e.getDate() - (n - 1));
      ranges.push([s, e]);
    }
  } else {
    for (let k = 1; k <= back; k++) ranges.push(weekRange(-k));
  }
  return ranges;
}
/* The cap that was in effect on a given ISO date, from a budget's cap history.
   Falls back to the current cap for budgets with no recorded history. */
function budgetCapForDate(b, iso) {
  const caps = (Array.isArray(b.caps) && b.caps.length) ? b.caps : [{ cap: b.cap, from: b.createdAt || iso }];
  let eff = caps[0].cap;
  for (let i = 0; i < caps.length; i++) { if (String(caps[i].from) <= iso) eff = caps[i].cap; else break; }
  return eff;
}
function isoOf(dt) { return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); }
/* A budget's track record: one entry per fully-elapsed period since the budget
   was created, each measured against the cap that was in effect during that
   period (so editing the cap today never rewrites the past). */
function budgetHistory(d, b) {
  const MAX = 104; // ~2y weekly / 8y monthly — plenty, and bounds the DOM
  if (!b.createdAt) return [];
  const startDt = parseDate(b.createdAt);
  const out = [];
  const ranges = budgetPastRanges(b, MAX);
  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i];
    if (stripTime(r[0]) < stripTime(startDt)) break; // period began before the budget existed
    const cap = budgetCapForDate(b, isoOf(r[0]));
    const spent = (d.transactions || []).reduce(function (sum, t) {
      if (t.type === 'income' || t.tag !== b.category) return sum;
      const dt = parseDate(t.date);
      return (stripTime(dt) >= stripTime(r[0]) && stripTime(dt) <= stripTime(r[1])) ? sum + t.amount : sum;
    }, 0);
    out.push({ start: r[0], end: r[1], spent: spent, cap: cap, over: cap > 0 && spent > cap });
  }
  return out;
}
/* Friendly label for one past period, e.g. "Jul 14–20" or "June 2026". */
function periodDateLabel(r, period) {
  const mo = function (m) { return m.toLocaleDateString(undefined, { month: 'short' }); };
  if (period === 'month') return r.start.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const s = r.start, e = r.end;
  return mo(s) === mo(e) ? mo(s) + ' ' + s.getDate() + '–' + e.getDate() : mo(s) + ' ' + s.getDate() + '–' + mo(e) + ' ' + e.getDate();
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
    const cats = (typeof Store !== 'undefined' && Store.getCategoryNames) ? Store.getCategoryNames() : [];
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
  if (!cu) { location.replace('index.html'); return null; }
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
  const acctEl = document.getElementById('add-account');
  const saveBtn = document.getElementById('add-save');
  const titleEl = overlay.querySelector('h3');
  const descEl = overlay.querySelector('.d-desc');
  let editTxId = null; // null = adding; otherwise editing an existing transaction
  let editRecurId = null; // set when editing a recurring rule (from Profile)

  // Categories are for spending only; money coming in is logged as Income.
  // The list is user-editable, so rebuild it (with a "+ New category" escape
  // hatch) each time the dialog opens.
  let lastCat = 'Food';
  function buildCatOptions() {
    const names = Store.getCategoryNames();
    catEl.innerHTML = names.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') +
      '<option value="__newcat__">+ New category…</option>';
  }
  buildCatOptions();
  catEl.addEventListener('change', function () {
    if (catEl.value === '__newcat__') {
      openCategoryEditor(null, function (name) { buildCatOptions(); catEl.value = name || lastCat; lastCat = catEl.value; },
        function () { catEl.value = lastCat; });
    } else { lastCat = catEl.value; }
  });

  // Which account did the money hit? (Checking, Savings, a credit card, …)
  function fillAccounts() {
    if (!acctEl) return;
    const accts = Store.getAccounts();
    acctEl.innerHTML = accts.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('');
  }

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

  // ----- Repeat / recurring controls (injected once, like the type toggle) -----
  // A checkbox turns the transaction into a recurring rule. When on, a
  // frequency picker appears; "Custom" reveals an "every N days/weeks/months".
  const recurWrap = document.createElement('div');
  recurWrap.className = 'recur-wrap';
  recurWrap.innerHTML =
    '<label class="recur-toggle"><input type="checkbox" id="add-recur"><span>Repeat transaction</span></label>' +
    '<div class="recur-opts" id="add-recur-opts" hidden>' +
      '<label class="field"><span class="lbl">How often</span>' +
        '<select class="input" id="add-recur-freq">' +
          '<option value="weekly">Weekly</option>' +
          '<option value="biweekly">Every 2 weeks</option>' +
          '<option value="monthly" selected>Monthly</option>' +
          '<option value="custom">Custom…</option>' +
        '</select></label>' +
      '<div class="two-col" id="add-recur-custom" hidden>' +
        '<label class="field"><span class="lbl">Every</span><input class="input" id="add-recur-interval" type="number" min="1" step="1" value="1"></label>' +
        '<label class="field"><span class="lbl">Unit</span><select class="input" id="add-recur-unit"><option value="day">Days</option><option value="week">Weeks</option><option value="month">Months</option></select></label>' +
      '</div>' +
      '<p class="recur-note" id="add-recur-note"></p>' +
    '</div>';
  if (body) body.appendChild(recurWrap);
  const recurChk = recurWrap.querySelector('#add-recur');
  const recurOpts = recurWrap.querySelector('#add-recur-opts');
  const recurFreq = recurWrap.querySelector('#add-recur-freq');
  const recurCustom = recurWrap.querySelector('#add-recur-custom');
  const recurInterval = recurWrap.querySelector('#add-recur-interval');
  const recurUnit = recurWrap.querySelector('#add-recur-unit');
  const recurNote = recurWrap.querySelector('#add-recur-note');
  function recurRuleFromUI() {
    const freq = recurFreq.value;
    return {
      freq: freq,
      interval: freq === 'custom' ? Math.max(1, parseInt(recurInterval.value, 10) || 1) : 1,
      unit: freq === 'custom' ? recurUnit.value : null,
    };
  }
  function updateRecurNote() {
    if (!recurChk.checked) return;
    const r = recurRuleFromUI();
    const label = Store.recurringLabel ? Store.recurringLabel(r).toLowerCase() : r.freq;
    const first = dateEl && dateEl.value ? new Date(dateEl.value + 'T00:00:00').toLocaleDateString() : 'the chosen date';
    const future = dateEl && dateEl.value && dateEl.value > todayStr();
    recurNote.textContent = (future ? 'Starts ' : 'Starting ') + first + ', then repeats ' + label + '. BFF logs each one for you automatically. You can view, edit, or stop recurring transactions under Profile & Settings.';
  }
  function syncRecurUI() {
    recurOpts.hidden = !recurChk.checked;
    recurCustom.hidden = recurFreq.value !== 'custom';
    updateRecurNote();
  }
  recurChk.addEventListener('change', syncRecurUI);
  recurFreq.addEventListener('change', syncRecurUI);
  recurInterval.addEventListener('input', updateRecurNote);
  recurUnit.addEventListener('change', updateRecurNote);

  function refresh() { saveBtn.disabled = !nameEl.value.trim() || Number(amtEl.value) <= 0 || (dateEl && !dateEl.value); }
  nameEl.addEventListener('input', refresh);
  amtEl.addEventListener('input', refresh);
  if (dateEl) dateEl.addEventListener('input', function () { refresh(); updateRecurNote(); });

  // Reset the Repeat controls to their default (off) state.
  function resetRecurUI() { recurChk.checked = false; recurChk.disabled = false; recurFreq.value = 'monthly'; recurInterval.value = '1'; recurUnit.value = 'day'; syncRecurUI(); }

  window.openAdd = function (cat) {
    editTxId = null; editRecurId = null;
    if (titleEl) titleEl.textContent = 'Add transaction';
    if (descEl) descEl.textContent = 'Log a spend or income to keep your week accurate.';
    if (saveBtn) saveBtn.textContent = 'Save';
    if (recurWrap) recurWrap.hidden = false; resetRecurUI();
    txType = 'expense'; applyType();
    nameEl.value = ''; amtEl.value = '';
    buildCatOptions();
    const names = Store.getCategoryNames();
    catEl.value = cat && names.includes(cat) ? cat : (names[0] || 'Other');
    lastCat = catEl.value;
    if (dateEl) dateEl.value = todayStr();
    fillAccounts();
    // Default to whatever account the home screen is showing, else Checking.
    if (acctEl) {
      const d = Store.getState();
      const want = window.__homeSelectedAccount || primaryAccountId(d);
      if (want && acctEl.querySelector('option[value="' + want + '"]')) acctEl.value = want;
    }
    refresh(); overlay.classList.add('open');
    setTimeout(function () { nameEl.focus(); }, 30);
  };
  // Open the same dialog pre-filled to edit an existing transaction in full
  // (name, amount, category, date, account) — not just its category.
  window.openEditTx = function (id) {
    const t = Store.getState().transactions.find(function (x) { return x.id === id; });
    if (!t) return;
    editTxId = id; editRecurId = null;
    if (titleEl) titleEl.textContent = 'Edit transaction';
    if (descEl) descEl.textContent = 'Update any detail of this transaction.';
    if (saveBtn) saveBtn.textContent = 'Save changes';
    // Show the Repeat controls (default off) so a one-off can be turned into a
    // repeating transaction from here, matching Add transaction. If Repeat is
    // turned on, saving also creates a rule that continues from the next date.
    if (recurWrap) { recurWrap.hidden = false; resetRecurUI(); }
    txType = t.type === 'income' ? 'income' : 'expense'; applyType();
    nameEl.value = t.name || '';
    amtEl.value = t.amount;
    buildCatOptions();
    const names = Store.getCategoryNames();
    catEl.value = (t.tag && names.includes(t.tag)) ? t.tag : (names[0] || 'Other');
    lastCat = catEl.value;
    if (dateEl) dateEl.value = t.date || todayStr();
    fillAccounts();
    if (acctEl && t.accountId && acctEl.querySelector('option[value="' + t.accountId + '"]')) acctEl.value = t.accountId;
    refresh(); overlay.classList.add('open');
    setTimeout(function () { nameEl.focus(); }, 30);
  };
  // Open the dialog to edit an existing recurring rule (from Profile). The
  // date field here is the rule's NEXT occurrence; Repeat is forced on and
  // locked (to end a rule, use Stop on the Profile card).
  window.openEditRecurring = function (id) {
    const rule = Store.getRecurring().find(function (x) { return x.id === id; });
    if (!rule) return;
    editTxId = null; editRecurId = id;
    if (titleEl) titleEl.textContent = 'Edit recurring';
    if (descEl) descEl.textContent = 'Update the amount, timing, or account for this recurring transaction.';
    if (saveBtn) saveBtn.textContent = 'Save changes';
    txType = rule.type === 'income' ? 'income' : 'expense'; applyType();
    nameEl.value = rule.name || '';
    amtEl.value = rule.amount;
    buildCatOptions();
    const names = Store.getCategoryNames();
    catEl.value = (rule.tag && names.includes(rule.tag)) ? rule.tag : (names[0] || 'Other');
    lastCat = catEl.value;
    if (dateEl) dateEl.value = rule.nextDate || todayStr();
    fillAccounts();
    if (acctEl && rule.accountId && acctEl.querySelector('option[value="' + rule.accountId + '"]')) acctEl.value = rule.accountId;
    if (recurWrap) {
      recurWrap.hidden = false;
      recurChk.checked = true; recurChk.disabled = true;
      recurFreq.value = rule.freq || 'monthly';
      recurInterval.value = rule.freq === 'custom' ? String(rule.interval || 1) : '1';
      recurUnit.value = rule.freq === 'custom' ? (rule.unit || 'day') : 'day';
      syncRecurUI();
    }
    refresh(); overlay.classList.add('open');
    setTimeout(function () { nameEl.focus(); }, 30);
  };
  window.closeAdd = function () { overlay.classList.remove('open'); editTxId = null; editRecurId = null; if (recurChk) recurChk.disabled = false; };
  saveBtn.addEventListener('click', function () {
    const name = nameEl.value.trim(), amt = Number(amtEl.value);
    if (!name || amt <= 0) return;
    const income = txType === 'income';
    const fields = { name: name, amount: amt, tag: income ? 'Income' : catEl.value, type: income ? 'income' : 'expense', date: dateEl ? dateEl.value : todayStr(), accountId: acctEl ? acctEl.value : undefined };
    if (editRecurId) {
      // Editing an existing recurring rule: patch it, then catch up in case
      // the next date was moved to today or earlier.
      const r = recurRuleFromUI();
      Store.updateRecurring(editRecurId, {
        name: name, amount: amt, tag: fields.tag, type: fields.type,
        accountId: fields.accountId, nextDate: fields.date,
        freq: r.freq, interval: r.interval, unit: r.unit,
      });
      if (Store.processRecurring) { try { Store.processRecurring(); } catch (e) {} }
      closeAdd();
      if (window.__drawRecur) window.__drawRecur();
      showToast('Updated ' + name);
    } else if (editTxId) {
      Store.updateTransaction(editTxId, fields);
      if (recurChk && recurChk.checked) {
        // Turned this one-off into a repeating transaction. The edited row is
        // the first occurrence, so the rule starts on the NEXT date to avoid
        // re-posting the same one.
        const r = recurRuleFromUI();
        const next = Store.nextRecurDate ? Store.nextRecurDate(fields.date, r.freq, r.interval, r.unit) : fields.date;
        Store.addRecurring(Object.assign({
          name: name, amount: amt, tag: fields.tag, type: fields.type,
          accountId: fields.accountId, nextDate: next,
        }, r));
        closeAdd();
        if (window.__drawRecur) window.__drawRecur();
        const cadence = Store.recurringLabel ? Store.recurringLabel(r).toLowerCase() : r.freq;
        showToast('Updated ' + name + ' · now repeats ' + cadence);
      } else {
        closeAdd();
        showToast('Updated ' + name);
      }
    } else if (recurChk && recurChk.checked) {
      // Recurring: save a rule (which auto-posts today's occurrence, or waits
      // if the first date is in the future) instead of a one-off transaction.
      const r = recurRuleFromUI();
      const rule = Store.addRecurring(Object.assign({
        name: name, amount: amt, tag: fields.tag, type: fields.type,
        accountId: fields.accountId, nextDate: fields.date,
      }, r));
      closeAdd();
      if (window.__drawRecur) window.__drawRecur();
      const cadence = Store.recurringLabel ? Store.recurringLabel(rule).toLowerCase() : r.freq;
      const future = fields.date > todayStr();
      showToast((future ? 'Scheduled ' : 'Repeating ') + name + ' · ' + cadence);
    } else {
      Store.addTransaction(fields);
      closeAdd();
      showToast('Added ' + name + ' · ' + (income ? '+' : '-') + money(amt));
    }
    rerenderPage();
  });
  document.getElementById('add-cancel').addEventListener('click', closeAdd);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeAdd(); });
}

/* ============================================================
   ACCOUNT EDITOR (home only)
   The pencil on the balance card opens this. It edits the selected
   account (name, type, balance/owed), transfers money to another
   account, or deletes it. The "+" on the account toggle opens the
   same dialog in "new account" mode.
   ============================================================ */
function initAccountDialog() {
  const ov = document.getElementById('account-dialog');
  if (!ov) return;
  const titleEl = document.getElementById('acc-title');
  const descEl = document.getElementById('acc-desc');
  const nameEl = document.getElementById('acc-name');
  const typeEl = document.getElementById('acc-type');
  const balEl = document.getElementById('acc-bal');
  const balLbl = document.getElementById('acc-bal-lbl');
  const balDateEl = document.getElementById('acc-bal-date');
  const swatchEl = document.getElementById('acc-swatches');
  let chosenColor = ACCOUNT_PALETTE[0];

  // Paint the swatch row and keep chosenColor in sync with the active swatch.
  function renderSwatches() {
    if (!swatchEl) return;
    swatchEl.innerHTML = ACCOUNT_PALETTE.map(function (c) {
      return '<button type="button" class="cat-swatch' + (c === chosenColor ? ' active' : '') + '" data-color="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>';
    }).join('');
    swatchEl.querySelectorAll('.cat-swatch').forEach(function (b) {
      b.addEventListener('click', function () {
        chosenColor = b.dataset.color;
        swatchEl.querySelectorAll('.cat-swatch').forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });
  }
  const xferWrap = document.getElementById('acc-transfer');
  const xferTo = document.getElementById('acc-xfer-to');
  const xferAmt = document.getElementById('acc-xfer-amt');
  const xferBtn = document.getElementById('acc-xfer-btn');
  const delBtn = document.getElementById('acc-delete');
  const close = function () { ov.classList.remove('open'); };

  let mode = 'edit';     // 'edit' | 'new'
  let editingId = null;

  function syncBalLabel() {
    balLbl.textContent = typeEl.value === 'credit' ? 'Amount owed ($)' : 'Current balance ($)';
  }
  typeEl.addEventListener('change', syncBalLabel);

  window.openAccountDialog = function (accountId, m) {
    const d = Store.getState();
    mode = m || 'edit';
    editingId = accountId;

    if (mode === 'new') {
      titleEl.textContent = 'Add account';
      descEl.textContent = 'Add a checking, savings, or credit card account.';
      nameEl.value = '';
      typeEl.value = 'checking';
      balEl.value = '';
      if (balDateEl) balDateEl.value = todayStr();
      // Suggest the next unused palette color for a brand-new account.
      const used = (d.accounts || []).map(function (x) { return x.color; });
      chosenColor = ACCOUNT_PALETTE.find(function (c) { return used.indexOf(c) === -1; }) || ACCOUNT_PALETTE[0];
      renderSwatches();
      xferWrap.style.display = 'none';
      delBtn.style.display = 'none';
    } else {
      const a = accountById(d, accountId);
      if (!a) return;
      titleEl.textContent = 'Edit account';
      descEl.textContent = 'Update this account, move money, or remove it.';
      nameEl.value = a.name;
      typeEl.value = a.type || 'checking';
      const bal = computeAccountBalance(d, a.id);
      // Credit shows the positive amount you owe.
      balEl.value = Number((a.type === 'credit' ? -bal : bal).toFixed(2));
      if (balDateEl) balDateEl.value = a.anchorDate || todayStr();
      chosenColor = a.color || ACCOUNT_PALETTE[0];
      renderSwatches();

      const others = d.accounts.filter(function (x) { return x.id !== a.id; });
      const canMove = others.length > 0;
      xferWrap.style.display = canMove ? '' : 'none';
      if (canMove) {
        xferTo.innerHTML = others.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + '</option>'; }).join('');
        xferAmt.value = '';
      }
      delBtn.style.display = d.accounts.length > 1 ? '' : 'none';
    }
    syncBalLabel();
    ov.classList.add('open');
    setTimeout(function () { nameEl.focus(); }, 30);
  };

  document.getElementById('acc-cancel').addEventListener('click', close);
  ov.addEventListener('click', function (e) { if (e.target === ov) close(); });

  // The pencil on the hero opens the currently-selected account for editing.
  const heroEdit = document.getElementById('h-edit-balance');
  if (heroEdit) heroEdit.addEventListener('click', function () {
    const sel = window.__homeSelectedAccount || primaryAccountId(Store.getState());
    if (sel) window.openAccountDialog(sel, 'edit');
  });
  const heroAdd = document.getElementById('h-add-acct');
  if (heroAdd) heroAdd.addEventListener('click', function () { window.openAccountDialog(null, 'new'); });

  document.getElementById('acc-save').addEventListener('click', function () {
    const type = typeEl.value;
    const name = nameEl.value.trim() || (type === 'credit' ? 'Credit card' : type === 'savings' ? 'Savings' : 'Checking');
    const entered = Number(balEl.value) || 0;
    const target = type === 'credit' ? -entered : entered; // credit input is "owed"
    const asOf = (balDateEl && balDateEl.value) || todayStr();

    if (mode === 'new') {
      const id = Store.addAccount({ name: name, type: type, color: chosenColor });
      Store.setAccountBalance(id, target, asOf); // anchor the opening balance to its date
      window.__homeSelectedAccount = id;
      showToast('Account added');
    } else {
      Store.updateAccount(editingId, { name: name, type: type, color: chosenColor });
      Store.setAccountBalance(editingId, target, asOf);
      showToast('Account updated');
    }
    close();
    renderHome();
  });

  if (xferBtn) xferBtn.addEventListener('click', function () {
    const amt = Number(xferAmt.value) || 0;
    if (amt <= 0) { showToast('Enter an amount to transfer'); return; }
    const toId = xferTo.value;
    Store.transfer(editingId, toId, amt);
    const to = accountById(Store.getState(), toId);
    close();
    showToast('Transferred ' + money(amt) + ' to ' + (to ? to.name : 'account'));
    renderHome();
  });

  if (delBtn) delBtn.addEventListener('click', function () {
    const d = Store.getState();
    const a = accountById(d, editingId);
    if (!a) return;
    if (!window.confirm('Delete "' + a.name + '"? Its transactions move to your main account.')) return;
    Store.deleteAccount(editingId);
    window.__homeSelectedAccount = null;
    close();
    showToast('Account removed');
    renderHome();
  });
}

/* Build the account toggle + balance shown on the home hero. */
function renderAccountHero(d) {
  const toggle = document.getElementById('h-acct-toggle');
  const accts = d.accounts || [];
  // Default selection is always Checking; keep the user's pick if still valid.
  let selId = window.__homeSelectedAccount;
  if (!selId || !accountById(d, selId)) selId = primaryAccountId(d);
  window.__homeSelectedAccount = selId;

  if (toggle) {
    // Chips only — the "+ Add" button now lives in the hero-actions group on the right.
    toggle.innerHTML =
      '<div class="acct-seg">' +
        accts.map(function (a) {
          return '<button type="button" class="acct-chip' + (a.id === selId ? ' active' : '') + '" data-acct="' + a.id + '">' + esc(a.name) + '</button>';
        }).join('') +
      '</div>';
    toggle.querySelectorAll('[data-acct]').forEach(function (b) {
      b.addEventListener('click', function () { window.__homeSelectedAccount = b.dataset.acct; renderHome(); });
    });
  }

  const acc = accountById(d, selId);
  const bal = computeAccountBalance(d, selId);
  const shown = acc && acc.type === 'credit' ? -bal : bal; // credit shows amount owed
  const whole = Math.trunc(Math.abs(shown));
  const cents = Math.abs(shown).toFixed(2).split('.')[1];
  const lblEl = document.getElementById('h-balance-label');
  if (lblEl) lblEl.textContent = accountLabel(acc);
  document.getElementById('h-balance').textContent = (shown < 0 ? '-$' : '$') + whole;
  document.getElementById('h-cents').textContent = '.' + cents;
}

/* ============================================================
   HOME
   ============================================================ */
/* ============================================================
   HOME TIP — a weekly, personalized insight computed entirely from
   the user's own transactions. No AI, no network: the pool of
   applicable tips is rebuilt from live data each render, then one is
   chosen by ISO week number so it stays put for the week and rotates
   automatically the next. (An AI-written version can later replace
   the engine behind this same card for paid Coach users.)
   ============================================================ */
function computeTip(d) {
  const exp = (d.transactions || []).filter(function (t) { return t.type !== 'income'; });
  const tips = [];

  // Rule 1 — Weekend vs weekday spending over the last 4 weeks.
  (function () {
    const cd = new Date(); cd.setDate(cd.getDate() - 28); const cutoff = stripTime(cd);
    let weSum = 0, wdSum = 0; const weDays = {}, wdDays = {};
    exp.forEach(function (t) {
      const pd = parseDate(t.date); const ts = stripTime(pd);
      if (ts < cutoff) return;
      const dow = pd.getDay();
      if (dow === 0 || dow === 6) { weSum += t.amount; weDays[ts] = 1; }
      else { wdSum += t.amount; wdDays[ts] = 1; }
    });
    const we = Object.keys(weDays).length, wd = Object.keys(wdDays).length;
    if (we >= 2 && wd >= 3) {
      const weAvg = weSum / we, wdAvg = wdSum / wd;
      if (weAvg > 0 && wdAvg > 0) {
        const diff = Math.round(Math.abs(weAvg - wdAvg) / Math.max(weAvg, wdAvg) * 100);
        if (diff >= 15) {
          if (weAvg < wdAvg) tips.push('You spend about ' + diff + '% less per day on weekends than weekdays. Planning weekday meals ahead could bring those days closer together.');
          else tips.push('Your weekend spending runs about ' + diff + '% higher per day than weekdays. A small weekend budget keeps the fun without the surprise.');
        }
      }
    }
  })();

  // Rule 2 — Biggest spending category this week.
  (function () {
    const r = weekRange(0), lo = stripTime(r[0]), hi = stripTime(r[1]); const byTag = {};
    exp.forEach(function (t) { const ts = stripTime(parseDate(t.date)); if (ts >= lo && ts <= hi) byTag[t.tag] = (byTag[t.tag] || 0) + t.amount; });
    let topTag = null, topAmt = 0;
    Object.keys(byTag).forEach(function (k) { if (byTag[k] > topAmt) { topAmt = byTag[k]; topTag = k; } });
    if (topTag && topAmt > 0) tips.push(topTag + ' is your biggest category this week at ' + money(topAmt) + '. Worth a quick look to see if any of it was a one-off.');
  })();

  // Rule 3 — This week's spending vs last week.
  (function () {
    function out(range) { const lo = stripTime(range[0]), hi = stripTime(range[1]); let s = 0; exp.forEach(function (t) { const ts = stripTime(parseDate(t.date)); if (ts >= lo && ts <= hi) s += t.amount; }); return s; }
    const thisWk = out(weekRange(0)), lastWk = out(weekRange(-1));
    if (lastWk > 0 && thisWk > 0) {
      const diff = Math.round(Math.abs(thisWk - lastWk) / lastWk * 100);
      if (diff >= 15) {
        if (thisWk < lastWk) tips.push('Nice — you\'ve spent about ' + diff + '% less this week than last. Moving that difference into a savings goal locks in the win.');
        else tips.push('Spending is up about ' + diff + '% from last week. No alarm, just worth a glance at where the extra went.');
      }
    }
  })();

  // Rule 4 — A savings goal within reach.
  (function () {
    (d.savings || []).filter(function (g) { return !g.archived && g.goal > 0; }).forEach(function (g) {
      const pct = Math.round(g.saved / g.goal * 100);
      if (pct >= 60 && pct < 100) tips.push('You\'re ' + pct + '% of the way to ' + g.name + '. A small top-up this week would close the gap faster than you\'d think.');
    });
  })();

  // No personalized insight yet (new user / not enough data): a broad,
  // always-true default. As soon as they log spending, the rules above take over.
  const DEFAULT_TIP = 'Try the 50/30/20 split as a starting point: 50% needs, 30% wants, 20% savings. Adjust it to fit your real life.';
  if (!tips.length) return DEFAULT_TIP;

  // Rotate through the applicable personalized tips, changing each Monday.
  // weekRange(0)[0] is the Monday of the current week, so this day-count index
  // increments by exactly 1 every Monday.
  const weekIndex = Math.floor(Math.round(stripTime(weekRange(0)[0]) / 86400000) / 7);
  return tips[weekIndex % tips.length];
}

function renderHome() {
  const cu = Store.currentUser();
  const d = Store.getState();
  const wt = weekTotals(d);

  document.getElementById('h-greet').textContent = 'Hi, ' + (d.profile.name || cu.name) + ' 👋';
  renderAccountHero(d);
  document.getElementById('h-in').textContent = money(wt.inc);
  document.getElementById('h-out').textContent = money(wt.out);

  // Heads up: only surfaced when a budget is verging on its weekly cap (>= 80%).
  // Expired one-time budgets are done, so they don't drive alerts or tiles.
  const withUse = d.budgets.filter(function (b) { return !budgetIsExpired(b); }).map(function (b) { const spent = budgetSpent(d, b); return { b: b, spent: spent, pct: b.cap > 0 ? spent / b.cap : 0 }; }).sort(function (a, b) { return b.pct - a.pct; });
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
      document.getElementById('h-warn-sub').textContent = 'Over by ' + money(top.spent - top.b.cap) + ' ' + budgetPeriodLabel(top.b);
      if (warnBtn) { warnBtn.textContent = 'Resolve'; warnBtn.setAttribute('href', 'goals.html?focus=' + top.b.id); }
    } else {
      document.getElementById('h-warn-title').textContent = top.b.category + ' budget at ' + Math.round(top.pct * 100) + '%';
      document.getElementById('h-warn-sub').textContent = money(top.spent) + ' / ' + money(top.b.cap) + ' ' + budgetPeriodLabel(top.b);
      if (warnBtn) { warnBtn.textContent = 'Review ' + top.b.category.toLowerCase() + ' spending'; warnBtn.setAttribute('href', 'history.html'); }
    }
  } else {
    if (warnEl) { warnEl.style.display = 'none'; warnEl.classList.remove('over'); }
    // Keep the hero at two columns even with no alert — the weekly tip now
    // fills the right column, so the hero never stretches full-width.
    if (heroEl) heroEl.style.gridColumn = '';
  }

  // Budget goals
  const bg = document.getElementById('h-budgets');
  if (withUse.length === 0) {
    bg.innerHTML = '<a class="tile link" href="goals.html" style="text-align:center;color:var(--muted-foreground)">No budgets yet — tap to add your first.</a>';
  } else {
    bg.innerHTML = withUse.slice(0, 2).map(function (o) {
      const pct = o.b.cap > 0 ? Math.min(100, Math.round(o.pct * 100)) : 0; const warn = pct >= 80;
      return '<a class="tile link" href="goals.html?focus=' + o.b.id + '"><div class="saving-row"><div><p class="tile-name">' + esc(o.b.category) + '</p><p class="tile-sub" style="margin-top:0">' + budgetPeriodLabelCap(o.b) + '</p></div><p class="saving-amt">' + money(o.spent) + '<span class="of"> / ' + money(o.b.cap) + '</span></p></div><div class="bar"><i class="' + (warn ? 'warn' : '') + '" style="width:' + pct + '%"></i></div></a>';
    }).join('');
  }

  // Savings goals
  const sg = document.getElementById('h-savings');
  const activeSavings = d.savings.filter(function (g) { return !g.archived; });
  if (activeSavings.length === 0) {
    sg.innerHTML = '<a class="tile link" href="goals.html" style="text-align:center;color:var(--muted-foreground)">No savings goals yet — tap to add one.</a>';
  } else {
    sg.innerHTML = activeSavings.slice(0, 2).map(function (g) {
      const pct = g.goal > 0 ? Math.round((g.saved / g.goal) * 100) : 0;
      return '<a class="tile link" href="goals.html?focus=' + g.id + '"><div class="saving-row"><div><p class="tile-name">' + esc(g.name) + '</p><p class="tile-sub" style="margin-top:0">Due ' + esc(g.due || '—') + '</p></div><p class="saving-amt">' + money(g.saved) + '<span class="of"> / ' + money(g.goal) + '</span></p></div><div class="bar"><i style="width:' + pct + '%"></i></div></a>';
    }).join('');
  }

  // Weekly personalized tip
  const tipEl = document.getElementById('h-tip');
  if (tipEl) {
    const tip = computeTip(d);
    if (tip) { document.getElementById('h-tip-body').textContent = tip; tipEl.style.display = ''; }
    else tipEl.style.display = 'none';
  }

  // Recent
  const rc = document.getElementById('h-recent');
  if (d.transactions.length === 0) {
    rc.innerHTML = '<li class="empty" style="list-style:none;text-align:center">No transactions yet. Add one to get started.</li>';
  } else {
    rc.innerHTML = d.transactions.slice(0, 5).map(function (t) {
      const pos = t.type === 'income';
      return '<li class="tx hoverable"><a class="tx-left" href="history.html"><span class="tx-ic">' + svg(iconForTag(t.tag)) + '</span><div style="min-width:0"><p class="tx-name">' + esc(t.name) + '</p><p class="tx-meta">' + esc(t.tag) + ' · ' + whenLabel(t.date) + '</p></div></a><div class="tx-right"><span class="tx-amt ' + (pos ? 'pos' : '') + '">' + (pos ? '+' : '-') + money(t.amount) + '</span></div></li>';
    }).join('');
  }

  // Quick add categories
  document.getElementById('h-catgrid').innerHTML = Store.getCategories().map(function (c) {
    return '<button class="cat-tile" onclick="openAdd(\'' + esc(c.name).replace(/'/g, "\\'") + '\')"><span class="ci">' + catGlyph(c.name) + '</span><span class="cl">' + esc(c.name) + '</span></button>';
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
// Persists the History view (filters, period, search, sort) across re-renders
// within a single page load, so editing/saving a transaction — which re-runs
// renderHistory() via rerenderPage() — no longer snaps the view back to its
// defaults. Resets naturally on a fresh navigation to history.html.
var historyView = null;
function renderHistory() {
  const d = Store.getState();
  let period = 'Week', offset = 0, filter = 'All', acct = 'All', editingId = null;
  let search = '', sortKey = 'newest'; // mobile search box + sort selection
  let listShowAll = false; // when true the list ignores the graph window and shows every transaction
  const PAGE = 15; let listLimit = PAGE; // how many rows the list shows before "See more"
  // Restore the previously active view if we're re-rendering the same page.
  if (historyView) {
    period = historyView.period; offset = historyView.offset;
    filter = historyView.filter; acct = historyView.acct;
    search = historyView.search; sortKey = historyView.sortKey;
    listShowAll = historyView.listShowAll; listLimit = historyView.listLimit;
  }
  const chartEl = document.getElementById('hi-chart');
  const listEl = document.getElementById('hi-list');
  const headingEl = document.getElementById('hi-heading');
  const rangeEl = document.getElementById('hi-range');
  const nextBtn = document.getElementById('hi-next');
  const uncatBtn = document.getElementById('hi-uncat');

  document.querySelectorAll('#hi-period button').forEach(function (btn) {
    btn.addEventListener('click', function () { period = btn.dataset.p; offset = 0; listLimit = PAGE; listShowAll = false; updateFilterCount(); buildFilterMenu(); syncSeg(); draw(); });
  });
  // ----- Account helpers + filter -----
  // A transaction with no accountId belongs to the primary (Checking) account.
  function txAccountId(t) { return t.accountId || primaryAccountId(d); }
  function accountName(id) { const a = accountById(d, id); return a ? a.name : ''; }
  function accountColor(id) { const a = accountById(d, id); return (a && a.color) || '#94a3b8'; }
  // The transactions that pass the current account filter (feeds chart + list).
  function acctTx() {
    if (acct === 'All') return d.transactions;
    return d.transactions.filter(function (t) { return txAccountId(t) === acct; });
  }
  // A row of chips — "All" + one per account, each with its color dot — that
  // filters everything below by account. Rebuilt live so adding/renaming/
  // recoloring an account is reflected immediately. Hidden with a single account.
  function buildAcctFilters() {
    const el = document.getElementById('hi-acct-filters');
    if (!el) return;
    const accts = d.accounts || [];
    if (accts.length <= 1) { el.innerHTML = ''; el.style.display = 'none'; acct = 'All'; return; }
    el.style.display = '';
    if (acct !== 'All' && !accountById(d, acct)) acct = 'All'; // stay valid after a delete
    const dot = function (color) { return '<span class="cat-dot" style="background:' + color + '"></span>'; };
    el.innerHTML =
      '<button class="chip ' + (acct === 'All' ? 'active' : '') + '" data-a="All">All accounts</button>' +
      accts.map(function (a) {
        return '<button class="chip chip-acct ' + (a.id === acct ? 'active' : '') + '" data-a="' + esc(a.id) + '">' + dot(a.color || '#94a3b8') + esc(a.name) + '</button>';
      }).join('');
    el.querySelectorAll('button[data-a]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        acct = btn.dataset.a; listLimit = PAGE;
        el.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b === btn); });
        draw();
      });
    });
  }

  // Build the filter chips from the user's live category list, and tack an
  // edit (pencil) chip on the end that opens the manage-categories dialog.
  function buildFilters() {
    const filtersEl = document.getElementById('hi-filters');
    const filters = ['All'].concat(Store.getCategoryNames());
    if (filters.indexOf(filter) === -1) filter = 'All'; // stay valid after a delete/rename
    filtersEl.innerHTML = filters.map(function (f) { return '<button class="chip ' + (f === filter ? 'active' : '') + '" data-f="' + esc(f) + '">' + esc(f) + '</button>'; }).join('') +
      '<button class="chip chip-edit" id="hi-editcats" aria-label="Edit categories" title="Edit categories">' + svg('Pencil') + '</button>';
    filtersEl.querySelectorAll('button[data-f]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filter = btn.dataset.f; listLimit = PAGE;
        filtersEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b === btn); });
        draw();
      });
    });
    document.getElementById('hi-editcats').addEventListener('click', function () {
      openManageCategories(function () { Object.assign(d, Store.getState()); buildFilters(); buildCatGrid(); draw(); });
    });
  }
  document.getElementById('hi-prev').addEventListener('click', function () { offset -= 1; listLimit = PAGE; draw(); });
  nextBtn.addEventListener('click', function () { if (offset < 0) { offset += 1; listLimit = PAGE; draw(); } });

  function syncSeg() { document.querySelectorAll('#hi-period button').forEach(function (b) { b.classList.toggle('active', b.dataset.p === period); }); }
  // The date range shown under the heading — always the concrete dates so it
  // never duplicates the (relative) heading above it.
  function rangeLabel() {
    if (period === 'Day') { const dd = new Date(); dd.setDate(dd.getDate() + offset); return dd.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); }
    if (period === 'Week') { const r = weekRange(offset); const mo = function (m) { return m.toLocaleDateString(undefined, { month: 'short' }); }; return mo(r[0]) === mo(r[1]) ? mo(r[0]) + ' ' + r[0].getDate() + '–' + r[1].getDate() : mo(r[0]) + ' ' + r[0].getDate() + '–' + mo(r[1]) + ' ' + r[1].getDate(); }
    if (period === 'Month') { const m = new Date(); m.setMonth(m.getMonth() + offset); return m.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); }
    return String(new Date().getFullYear() + offset);
  }
  // A relative label for the current period ("This week", "Last week",
  // "3 weeks ago", …) so it reads distinctly from the date range below it.
  function heading() {
    const unit = period === 'Day' ? 'day' : period === 'Week' ? 'week' : period === 'Month' ? 'month' : 'year';
    const n = -offset; // offset is 0 or negative (past)
    if (n === 0) return period === 'Day' ? 'Today' : period === 'Week' ? 'This week' : period === 'Month' ? 'This month' : 'This year';
    if (n === 1) return period === 'Day' ? 'Yesterday' : 'Last ' + unit;
    return n + ' ' + unit + 's ago';
  }
  // Transactions passing BOTH the account and category filters (ignoring the
  // time window). Feeds the chart, the In/Out summary, and the list, so the
  // graph reflects a category selection instead of only the list.
  function filteredTx() {
    return acctTx().filter(function (t) { return filter === 'All' || t.tag === filter; });
  }
  function visible() {
    // Default: the list mirrors the graph's period + navigation. The
    // "All transactions" override shows everything without touching the graph.
    if (listShowAll) return filteredTx();
    return filteredTx().filter(function (t) { return inWindow(t, period, offset); });
  }

  const summaryEl = document.getElementById('hi-summary');
  const multiAcct = (d.accounts || []).length > 1;
  function draw() {
    // Snapshot the live view so a later re-render (save, cloud sync) restores it.
    historyView = { period: period, offset: offset, filter: filter, acct: acct, search: search, sortKey: sortKey, listShowAll: listShowAll, listLimit: listLimit };
    const base = filteredTx(); // chart + summary follow the account AND category filters
    const s = bucketSeries(base, period, offset);
    renderChart(chartEl, s.labels, s.values);
    headingEl.textContent = rangeLabel(); // big line: the concrete date(s)
    rangeEl.textContent = heading();      // sub line: the relative label ("This week", "Yesterday", …)
    nextBtn.disabled = offset === 0;

    // In / Out / Net for the whole period (income excluded from the chart, shown here)
    if (summaryEl) {
      let inSum = 0, outSum = 0;
      base.forEach(function (t) { if (inWindow(t, period, offset)) { if (t.type === 'income') inSum += t.amount; else outSum += t.amount; } });
      const net = inSum - outSum;
      summaryEl.innerHTML =
        '<div class="io-item"><span class="io-label">In</span><span class="io-val pos">+' + money(inSum) + '</span></div>' +
        '<div class="io-item"><span class="io-label">Out</span><span class="io-val">−' + money(outSum) + '</span></div>' +
        '<div class="io-item"><span class="io-label">Net</span><span class="io-val ' + (net >= 0 ? 'pos' : 'neg') + '">' + (net < 0 ? '−' : '+') + money(Math.abs(net)) + '</span></div>';
    }

    uncatBtn.style.display = 'none'; // every add has a category in this app

    const rows = sortRows(applySearch(visible())); // list follows search + sort; chart/summary do not
    if (rows.length === 0) {
      const msg = search.trim() ? 'No transactions match your search.' : 'No transactions in this period.';
      listEl.innerHTML = '<li style="text-align:center;padding:32px 0;color:var(--muted-foreground);font-size:14px;list-style:none">' + msg + '</li>';
      return;
    }
    const shownRows = rows.slice(0, listLimit); // cap the list; rest behind "See more"
    listEl.innerHTML = shownRows.map(function (t) {
      const pos = t.type === 'income';
      // When there's more than one account, tag each row with its account color + name.
      const aid = txAccountId(t);
      const acctTagHtml = multiAcct ? '<span class="acct-tag"><span class="cat-dot" style="background:' + accountColor(aid) + '"></span>' + esc(accountName(aid)) + '</span> · ' : '';
      return '<li class="tx"><div class="tx-left"><span class="tx-ic big">' + catGlyph(t.tag) + '</span><div style="min-width:0"><p class="tx-name">' + esc(t.name) + '</p><p class="tx-meta">' + acctTagHtml + esc(t.tag) + ' · ' + whenLabel(t.date) + '</p></div></div><div class="tx-right">' +
        '<button class="icon-edit ring" data-edit="' + t.id + '" aria-label="Edit ' + esc(t.name) + '">' + svg('Pencil') + '</button>' +
        '<button class="icon-edit ring" data-del="' + t.id + '" aria-label="Delete ' + esc(t.name) + '">' + svg('Trash2') + '</button>' +
        '<span class="tx-amt ' + (pos ? 'pos' : '') + '">' + (pos ? '+' : '-') + money(t.amount) + '</span></div></li>';
    }).join('') +
      (rows.length > listLimit
        ? '<li class="see-more-row"><button class="btn btn-outline see-more-btn" id="hi-more">See more (' + (rows.length - listLimit) + ')</button></li>'
        : '');
    listEl.querySelectorAll('[data-edit]').forEach(function (b) { b.addEventListener('click', function () { if (window.openEditTx) window.openEditTx(b.dataset.edit); }); });
    listEl.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { Store.deleteTransaction(b.dataset.del); Object.assign(d, Store.getState()); showToast('Transaction deleted'); draw(); }); });
    const moreBtn = document.getElementById('hi-more');
    if (moreBtn) moreBtn.addEventListener('click', function () { listLimit += PAGE; draw(); });
  }

  const overlay = document.getElementById('cat-dialog');
  function buildCatGrid() {
    const grid = document.getElementById('cat-grid');
    grid.innerHTML = Store.getCategories().map(function (c) { return '<button class="cat-tile" data-pick="' + esc(c.name) + '"><span class="ci">' + catGlyph(c.name) + '</span><span class="cl">' + esc(c.name) + '</span></button>'; }).join('') +
      '<button class="cat-tile cat-tile-add" data-newpick><span class="ci">' + svg('Plus') + '</span><span class="cl">New</span></button>';
    grid.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (editingId) { Store.updateTransaction(editingId, { tag: b.dataset.pick, type: 'expense' }); Object.assign(d, Store.getState()); showToast('Recategorized as ' + b.dataset.pick); }
        closeCategorize(); draw();
      });
    });
    grid.querySelector('[data-newpick]').addEventListener('click', function () {
      openCategoryEditor(null, function (name) {
        Object.assign(d, Store.getState()); buildCatGrid(); buildFilters();
        if (editingId && name) { Store.updateTransaction(editingId, { tag: name, type: 'expense' }); Object.assign(d, Store.getState()); showToast('Recategorized as ' + name); closeCategorize(); draw(); }
      });
    });
  }
  buildCatGrid();
  document.getElementById('cat-cancel').addEventListener('click', closeCategorize);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeCategorize(); });
  function openCategorize(id) { editingId = id; const t = d.transactions.find(function (x) { return x.id === id; }); document.getElementById('cat-desc').textContent = t ? t.name + ' · ' + money(t.amount) : ''; overlay.classList.add('open'); }
  function closeCategorize() { editingId = null; overlay.classList.remove('open'); }

  // ----- Search + sort (mobile controls) -----
  function cmpDate(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }
  function applySearch(rows) {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(function (t) {
      return (t.name || '').toLowerCase().indexOf(q) !== -1 || (t.tag || '').toLowerCase().indexOf(q) !== -1;
    });
  }
  const SORTS = [
    { k: 'newest', label: 'Date: newest first' },
    { k: 'oldest', label: 'Date: oldest first' },
    { k: 'amt-hi', label: 'Amount: high to low' },
    { k: 'amt-lo', label: 'Amount: low to high' },
    { k: 'name-az', label: 'Name: A to Z' },
    { k: 'name-za', label: 'Name: Z to A' },
    { k: 'category', label: 'Category' }
  ];
  function sortRows(rows) {
    const r = rows.slice();
    if (sortKey === 'oldest') r.sort(function (a, b) { return cmpDate(a, b); });
    else if (sortKey === 'amt-hi') r.sort(function (a, b) { return b.amount - a.amount; });
    else if (sortKey === 'amt-lo') r.sort(function (a, b) { return a.amount - b.amount; });
    else if (sortKey === 'name-az') r.sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); });
    else if (sortKey === 'name-za') r.sort(function (a, b) { return (b.name || '').localeCompare(a.name || ''); });
    else if (sortKey === 'category') r.sort(function (a, b) { return (a.tag || '').localeCompare(b.tag || '') || cmpDate(b, a); });
    else r.sort(function (a, b) { return cmpDate(b, a); }); // newest (default)
    return r;
  }

  // ----- Filter/Sort dropdown menus -----
  function dotHtml(color) { return '<span class="cat-dot" style="background:' + color + '"></span>'; }
  function checkSvg() { return '<svg class="dd-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'; }
  function ddOpt(kind, val, labelHtml, active) {
    return '<button class="dd-opt' + (active ? ' active' : '') + '" type="button" data-k="' + kind + '" data-v="' + esc(val) + '"><span class="dd-opt-label">' + labelHtml + '</span>' + (active ? checkSvg() : '') + '</button>';
  }
  function updateFilterCount() {
    const c = document.getElementById('hi-filter-count');
    const btn = document.getElementById('hi-filter-btn');
    let n = 0; if (acct !== 'All') n++; if (filter !== 'All') n++; if (listShowAll) n++;
    if (c) { c.textContent = n ? String(n) : ''; c.style.display = n ? '' : 'none'; }
    if (btn) btn.classList.toggle('has-active', n > 0);
  }
  function buildFilterMenu() {
    const menu = document.getElementById('hi-filter-menu');
    if (!menu) return;
    const accts = d.accounts || [];
    const periodWord = period === 'Day' ? 'day' : period === 'Week' ? 'week' : period === 'Month' ? 'month' : 'year';
    let html = '<div class="dd-title">Filter</div>';
    html += '<div class="dd-head">Time</div>';
    html += ddOpt('p', 'graph', 'Matches graph (' + periodWord + ')', !listShowAll);
    html += ddOpt('p', 'all', 'All transactions', listShowAll);
    if (accts.length > 1) {
      html += '<div class="dd-head">Account</div>';
      html += ddOpt('a', 'All', 'All accounts', acct === 'All');
      html += accts.map(function (a) { return ddOpt('a', a.id, dotHtml(a.color || '#94a3b8') + esc(a.name), a.id === acct); }).join('');
    }
    html += '<div class="dd-head">Category</div>';
    html += ddOpt('f', 'All', 'All categories', filter === 'All');
    html += Store.getCategoryNames().map(function (f) { return ddOpt('f', f, esc(f), f === filter); }).join('');
    html += '<button class="dd-opt dd-opt-action" type="button" data-k="edit"><span class="dd-opt-label">Edit categories</span></button>';
    menu.innerHTML = html;
    menu.querySelectorAll('[data-k]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.dataset.k;
        if (k === 'edit') {
          closeMenus();
          openManageCategories(function () { Object.assign(d, Store.getState()); buildFilters(); buildFilterMenu(); updateFilterCount(); draw(); });
          return;
        }
        if (k === 'a') acct = btn.dataset.v;
        else if (k === 'p') listShowAll = (btn.dataset.v === 'all');
        else filter = btn.dataset.v;
        listLimit = PAGE;
        buildAcctFilters(); buildFilters(); buildFilterMenu(); updateFilterCount(); draw(); // keep menu open for a second pick
      });
    });
  }
  function buildSortMenu() {
    const menu = document.getElementById('hi-sort-menu');
    if (!menu) return;
    menu.innerHTML = '<div class="dd-title">Sort by</div>' + SORTS.map(function (s) {
      return '<button class="dd-opt' + (s.k === sortKey ? ' active' : '') + '" type="button" data-sort="' + s.k + '"><span class="dd-opt-label">' + s.label + '</span>' + (s.k === sortKey ? checkSvg() : '') + '</button>';
    }).join('');
    menu.querySelectorAll('[data-sort]').forEach(function (btn) {
      btn.addEventListener('click', function () { sortKey = btn.dataset.sort; listLimit = PAGE; buildSortMenu(); closeMenus(); draw(); });
    });
  }
  const sheetBackdrop = document.getElementById('hi-sheet-backdrop');
  function closeMenus() {
    document.querySelectorAll('#hi-filter-menu, #hi-sort-menu').forEach(function (m) { m.classList.remove('open'); });
    document.querySelectorAll('#hi-filter-btn, #hi-sort-btn').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (sheetBackdrop) sheetBackdrop.classList.remove('open');
  }
  function toggleMenu(id, btn) {
    const m = document.getElementById(id);
    const willOpen = !m.classList.contains('open');
    closeMenus();
    if (willOpen) { m.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); if (sheetBackdrop) sheetBackdrop.classList.add('open'); }
  }
  // renderHistory() runs again on every re-render (cloud sync, add txn, etc.).
  // These controls are static markup, so re-binding would STACK listeners and
  // a second toggle handler would immediately re-close the menu the first just
  // opened. Clone-and-replace each node first to drop any prior listeners, then
  // bind fresh against the current closure (same trick the chips get for free).
  function freshen(el) { if (el && el.parentNode) { const c = el.cloneNode(true); el.parentNode.replaceChild(c, el); return c; } return el; }
  const filterBtn = freshen(document.getElementById('hi-filter-btn'));
  const sortBtn = freshen(document.getElementById('hi-sort-btn'));
  const filterMenu = document.getElementById('hi-filter-menu');
  const sortMenu = document.getElementById('hi-sort-menu');
  if (filterBtn) filterBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleMenu('hi-filter-menu', filterBtn); });
  if (sortBtn) sortBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleMenu('hi-sort-menu', sortBtn); });
  if (filterMenu) filterMenu.addEventListener('click', function (e) { e.stopPropagation(); });
  if (sortMenu) sortMenu.addEventListener('click', function (e) { e.stopPropagation(); });
  if (!document.__histCloseBound) { document.addEventListener('click', closeMenus); document.__histCloseBound = true; }
  const searchEl = freshen(document.getElementById('hi-search'));
  if (searchEl) { searchEl.value = search; searchEl.addEventListener('input', function () { search = searchEl.value; listLimit = PAGE; draw(); }); }

  buildAcctFilters(); buildFilters(); buildFilterMenu(); buildSortMenu(); updateFilterCount(); syncSeg(); draw();
}

/* ============================================================
   GOALS
   ============================================================ */
function renderGoals() {
  const d = Store.getState();
  const savEl = document.getElementById('g-savings');
  const budEl = document.getElementById('g-budgets');

  // The Due field is a native date picker (YYYY-MM-DD). Show it in a friendly
  // form; legacy free-text values (from before the picker) pass through as-is.
  function formatDue(due) {
    if (!due || due === '—') return '—';
    if (/^\d{4}-\d{2}-\d{2}$/.test(due)) {
      return new Date(due + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return due;
  }

  function savingTile(g) {
    const pct = g.goal > 0 ? Math.min(100, Math.round((g.saved / g.goal) * 100)) : 0;
    return '<div class="tile" id="goal-' + g.id + '"><div class="saving-row"><div><p class="tile-name">' + esc(g.name) + '</p><p class="tile-sub" style="margin-top:0">Due ' + esc(formatDue(g.due)) + '</p></div><div class="edit-controls"><p class="saving-amt">' + money(g.saved) + '<span class="of"> / ' + money(g.goal) + '</span></p><button class="small-edit" data-edit-s="' + g.id + '" aria-label="Edit ' + esc(g.name) + '">' + svg('Pencil') + '</button><button class="small-edit" data-arch-s="' + g.id + '" aria-label="Archive ' + esc(g.name) + '" title="Archive">' + svg('Archive') + '</button><button class="small-edit danger" data-del-s="' + g.id + '" aria-label="Delete ' + esc(g.name) + '" title="Delete">' + svg('Trash2') + '</button></div></div><div class="bar"><i style="width:' + pct + '%"></i></div></div>';
  }
  function draw() {
    const activeSav = d.savings.filter(function (g) { return !g.archived; });
    savEl.innerHTML = activeSav.length === 0
      ? '<p class="empty">No savings goals yet. Add one with the + button above.</p>'
      : activeSav.map(savingTile).join('');

    // Expired one-time budgets drop out of the active list and live in the Archive.
    const activeBud = d.budgets.filter(function (b) { return !budgetIsExpired(b); });
    if (activeBud.length === 0) budEl.innerHTML = '<p class="empty">No budgets yet. Add one with the + button above.</p>';
    else budEl.innerHTML = activeBud.map(function (b) {
      const spent = budgetSpent(d, b);
      const pct = b.cap > 0 ? Math.round((spent / b.cap) * 100) : 0;
      const capped = Math.min(100, pct);
      const over = b.cap > 0 && spent > b.cap;
      const warn = pct >= 80;
      const per = budgetPeriodLabel(b);
      const sub = over ? 'Over by ' + money(spent - b.cap) + ' ' + per : money(spent) + ' of ' + money(b.cap) + ' ' + per;
      const nudge = over ? '<div class="over-nudge">' +
          '<p class="over-nudge-title">No worries — it happens! 💛</p>' +
          '<p class="over-nudge-body">You\'ve gone a little over your ' + esc(b.category) + ' budget. Want to adjust it, or get a few tips?</p>' +
          '<div class="over-nudge-actions"><a class="btn btn-outline btn-sm" href="coach.html">Ask BFF for tips</a>' +
          '<button class="btn btn-primary btn-sm" data-edit-b="' + b.id + '">Edit this budget</button></div></div>' : '';
      return '<div class="tile' + (over ? ' tile-over' : '') + '" id="goal-' + b.id + '">' +
        '<div class="saving-row"><div><p class="tile-name">' + esc(b.category) + '</p>' +
        '<p class="tile-sub' + (over ? ' over-text' : '') + '" style="margin-top:0">' + sub + '</p></div>' +
        '<div class="edit-controls"><p class="saving-amt' + (over ? ' over-text' : '') + '">' + money(spent) + '<span class="of"> / ' + money(b.cap) + '</span></p>' +
        '<button class="small-edit" data-edit-b="' + b.id + '" aria-label="Edit ' + esc(b.category) + ' budget">' + svg('Pencil') + '</button>' +
        '<button class="small-edit danger" data-del-b="' + b.id + '" aria-label="Delete ' + esc(b.category) + ' budget" title="Delete">' + svg('Trash2') + '</button></div></div>' +
        '<div class="bar"><i class="' + (over ? 'over' : (warn ? 'warn' : '')) + '" style="width:' + capped + '%"></i></div>' + nudge + '</div>';
    }).join('');

    savEl.querySelectorAll('[data-edit-s]').forEach(function (b) { b.addEventListener('click', function () { openSaving(d.savings.find(function (s) { return s.id === b.dataset.editS; })); }); });
    savEl.querySelectorAll('[data-arch-s]').forEach(function (b) { b.addEventListener('click', function () { Store.archiveSaving(b.dataset.archS); Object.assign(d, Store.getState()); showToast('Goal archived'); draw(); }); });
    savEl.querySelectorAll('[data-del-s]').forEach(function (b) { b.addEventListener('click', function () { const g = d.savings.find(function (s) { return s.id === b.dataset.delS; }); if (!g) return; if (window.confirm('Delete “' + g.name + '”? This can\'t be undone.')) { Store.deleteSaving(g.id); Object.assign(d, Store.getState()); showToast('Savings goal removed'); draw(); } }); });
    budEl.querySelectorAll('[data-edit-b]').forEach(function (b) { b.addEventListener('click', function () { openBudget(d.budgets.find(function (x) { return x.id === b.dataset.editB; })); }); });
    budEl.querySelectorAll('[data-del-b]').forEach(function (b) { b.addEventListener('click', function () { const x = d.budgets.find(function (o) { return o.id === b.dataset.delB; }); if (!x) return; if (window.confirm('Delete the ' + x.category + ' budget? This can\'t be undone.')) { Store.deleteBudget(x.id); Object.assign(d, Store.getState()); showToast('Budget removed'); draw(); } }); });
  }

  // ---- Single unified Archive: past budget periods + archived savings ----
  function openArchive() {
    const ov = document.createElement('div');
    ov.className = 'overlay open';

    function buildBody() {
      // Budgets: each budget's past periods, grouped by category.
      let budBlocks = d.budgets.map(function (b) {
        const rows = budgetHistory(d, b);
        if (!rows.length) return '';
        const list = rows.map(function (r) {
          const label = periodDateLabel(r, b.period || 'week');
          const badge = r.over
            ? '<span class="badge warn">Over ' + money(r.spent - r.cap) + '</span>'
            : '<span class="badge ok">Under</span>';
          return '<li class="hist-row"><div class="hist-main"><p class="hist-range">' + esc(label) + '</p>' +
            '<p class="hist-amt">' + money(r.spent) + '<span class="of"> / ' + money(r.cap) + '</span></p></div>' + badge + '</li>';
        }).join('');
        const cadence = b.period === 'once' ? 'One-time' : b.period === 'month' ? 'Monthly' : b.period === 'custom' ? ('Every ' + (Number(b.days) || 7) + ' days') : 'Weekly';
        // One-time budgets are done once archived, so let them be deleted here.
        const del = b.period === 'once'
          ? '<button class="small-edit danger" data-del-arch-b="' + b.id + '" aria-label="Delete ' + esc(b.category) + ' budget" title="Delete">' + svg('Trash2') + '</button>'
          : '';
        return '<div class="arch-group"><div class="arch-group-head"><p class="arch-group-title">' + esc(b.category) + ' · ' + cadence + '</p>' + del + '</div>' +
          '<ul class="hist-list">' + list + '</ul></div>';
      }).join('');

      // Savings: archived goals with restore/delete.
      const archSav = d.savings.filter(function (g) { return g.archived; });
      let savBlock = archSav.map(function (g) {
        const pct = g.goal > 0 ? Math.min(100, Math.round((g.saved / g.goal) * 100)) : 0;
        const done = g.goal > 0 && g.saved >= g.goal;
        return '<div class="tile tile-archived"><div class="saving-row"><div><p class="tile-name">' + esc(g.name) +
          (done ? ' <span class="badge ok">Reached</span>' : '') + '</p><p class="tile-sub" style="margin-top:0">Due ' + esc(formatDue(g.due)) + '</p></div>' +
          '<div class="edit-controls"><p class="saving-amt">' + money(g.saved) + '<span class="of"> / ' + money(g.goal) + '</span></p>' +
          '<button class="small-edit" data-unarch-s="' + g.id + '" aria-label="Restore ' + esc(g.name) + '" title="Restore">' + svg('RotateCcw') + '</button>' +
          '<button class="small-edit" data-del-arch="' + g.id + '" aria-label="Delete ' + esc(g.name) + '" title="Delete">' + svg('Trash2') + '</button></div></div>' +
          '<div class="bar"><i style="width:' + pct + '%"></i></div></div>';
      }).join('');

      let body = '';
      if (budBlocks) body += '<h4 class="arch-head">Past budgets</h4>' + budBlocks;
      if (savBlock) body += '<h4 class="arch-head">Archived savings</h4><div class="space-y">' + savBlock + '</div>';
      if (!body) body = '<p class="empty">Nothing here yet. Once a budget period wraps up it lands here with the cap you had at the time, and savings goals show up when you archive them.</p>';
      return body;
    }

    ov.innerHTML = '<div class="dialog dialog-wide"><h3>Archive</h3>' +
      '<p class="d-desc">Your past goals — each finished budget period against the cap you had at the time, plus savings you\'ve archived.</p>' +
      '<div class="dialog-body arch-body">' + buildBody() + '</div>' +
      '<div class="dialog-foot"><button class="btn btn-primary" data-arch-close>Done</button></div></div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); }
    ov.querySelector('[data-arch-close]').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });

    // Re-render the archive body in place (instead of closing the overlay) so
    // restoring/deleting a goal visibly updates the list. Also refresh the
    // Goals page underneath so it reflects the change once the dialog closes.
    function refresh() {
      const bodyEl = ov.querySelector('.arch-body');
      if (bodyEl) bodyEl.innerHTML = buildBody();
      wire();
      draw();
    }
    function wire() {
      ov.querySelectorAll('[data-unarch-s]').forEach(function (b) { b.addEventListener('click', function () { Store.unarchiveSaving(b.dataset.unarchS); Object.assign(d, Store.getState()); showToast('Goal restored'); refresh(); }); });
      ov.querySelectorAll('[data-del-arch]').forEach(function (b) { b.addEventListener('click', function () { Store.deleteSaving(b.dataset.delArch); Object.assign(d, Store.getState()); showToast('Goal removed'); refresh(); }); });
      ov.querySelectorAll('[data-del-arch-b]').forEach(function (b) { b.addEventListener('click', function () { const x = d.budgets.find(function (o) { return o.id === b.dataset.delArchB; }); if (!x) return; if (window.confirm('Delete the ' + x.category + ' budget? This can\'t be undone.')) { Store.deleteBudget(x.id); Object.assign(d, Store.getState()); showToast('Budget removed'); refresh(); } }); });
    }
    wire();
  }
  // NOTE: renderGoals can run more than once per page load (e.g. bootApp then
  // again when syncFromCloud resolves). Persistent elements below use .onclick/
  // .onchange (which overwrite) instead of addEventListener (which stack), so
  // handlers can't double-bind — otherwise one Save click fires twice and adds
  // the goal twice.
  const archiveBtn = document.getElementById('g-archive');
  if (archiveBtn) archiveBtn.onclick = openArchive;

  const chooser = document.getElementById('choose-dialog');
  document.getElementById('g-new').onclick = function () { chooser.classList.add('open'); };
  document.getElementById('choose-cancel').onclick = function () { chooser.classList.remove('open'); };
  chooser.onclick = function (e) { if (e.target === chooser) chooser.classList.remove('open'); };
  document.getElementById('choose-saving').onclick = function () { chooser.classList.remove('open'); openSaving(null); };
  document.getElementById('choose-budget').onclick = function () { chooser.classList.remove('open'); openBudget(null); };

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
  document.getElementById('sv-cancel').onclick = closeSaving;
  sOv.onclick = function (e) { if (e.target === sOv) closeSaving(); };
  document.getElementById('sv-save').onclick = function () {
    const name = document.getElementById('sv-name').value.trim();
    const goal = Number(document.getElementById('sv-goal').value);
    if (!name || goal <= 0) { showToast('Give it a name and a goal amount.'); return; }
    Store.saveSaving({ id: sEditId, name: name, saved: Number(document.getElementById('sv-saved').value) || 0, goal: goal, due: document.getElementById('sv-due').value.trim() || '—' });
    Object.assign(d, Store.getState());
    showToast(sEditId ? 'Savings goal updated' : 'Savings goal added');
    closeSaving(); draw();
  };
  document.getElementById('sv-delete').onclick = function () { Store.deleteSaving(sEditId); Object.assign(d, Store.getState()); showToast('Savings goal removed'); closeSaving(); draw(); };

  // Budget dialog (category dropdown; spent is computed, not entered)
  const bOv = document.getElementById('budget-dialog');
  let bEditId = null;
  const bdCat = document.getElementById('bd-label');
  const bdPeriod = document.getElementById('bd-period');
  const bdPeriodField = document.getElementById('bd-period-field');
  const bdDaysField = document.getElementById('bd-days-field');
  const bdDays = document.getElementById('bd-days');
  const bdOnce = document.getElementById('bd-once');
  const bdDueField = document.getElementById('bd-due-field');
  const bdDue = document.getElementById('bd-due');
  bdCat.innerHTML = Store.getCategoryNames().map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
  // "Don't repeat" swaps the reset cadence for a one-time due date; otherwise
  // only show the "every N days" input when the reset cadence is Custom.
  function syncBudgetPeriod() {
    const once = bdOnce && bdOnce.checked;
    if (bdPeriodField) bdPeriodField.style.display = once ? 'none' : '';
    if (bdDueField) bdDueField.style.display = once ? '' : 'none';
    if (bdDaysField) bdDaysField.style.display = (!once && bdPeriod && bdPeriod.value === 'custom') ? '' : 'none';
  }
  if (bdPeriod) bdPeriod.onchange = syncBudgetPeriod;
  if (bdOnce) bdOnce.onchange = syncBudgetPeriod;
  function openBudget(item) {
    bEditId = item ? item.id : null;
    document.getElementById('budget-title').textContent = item ? 'Edit budget' : 'New budget';
    bdCat.value = item ? item.category : 'Food';
    document.getElementById('bd-cap').value = item ? item.cap : '';
    const isOnce = !!(item && item.period === 'once');
    if (bdOnce) bdOnce.checked = isOnce;
    if (bdPeriod) bdPeriod.value = (item && item.period && item.period !== 'once') ? item.period : 'week';
    if (bdDays) bdDays.value = item && item.days ? item.days : 14;
    if (bdDue) bdDue.value = isOnce && item.due ? item.due : '';
    syncBudgetPeriod();
    document.getElementById('bd-delete').style.display = item ? '' : 'none';
    bOv.classList.add('open');
  }
  function closeBudget() { bOv.classList.remove('open'); }
  document.getElementById('bd-cancel').onclick = closeBudget;
  bOv.onclick = function (e) { if (e.target === bOv) closeBudget(); };
  document.getElementById('bd-save').onclick = function () {
    const category = bdCat.value;
    const cap = Number(document.getElementById('bd-cap').value);
    if (cap <= 0) { showToast('Enter a cap amount.'); return; }
    const once = bdOnce && bdOnce.checked;
    if (once && (!bdDue || !bdDue.value)) { showToast('Pick a due date for this budget.'); return; }
    const period = once ? 'once' : (bdPeriod ? bdPeriod.value : 'week');
    const days = period === 'custom' ? Math.max(1, Number(bdDays.value) || 7) : null;
    const due = once ? bdDue.value : null;
    Store.saveBudget({ id: bEditId, category: category, cap: cap, period: period, days: days, due: due });
    Object.assign(d, Store.getState());
    showToast(bEditId ? 'Budget updated' : 'Budget added');
    closeBudget(); draw();
  };
  document.getElementById('bd-delete').onclick = function () { Store.deleteBudget(bEditId); Object.assign(d, Store.getState()); showToast('Budget removed'); closeBudget(); draw(); };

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
  // TESTING: Coach is unlocked for everyone so it can be tried out.
  // When paid upgrades go live, revert this to `Store.isCoachUnlocked()`.
  const unlocked = true;
  if (lockedEl) lockedEl.style.display = unlocked ? 'none' : '';
  if (appEl) appEl.style.display = unlocked ? '' : 'none';

  const unlockBtn = document.getElementById('coach-unlock');
  if (unlockBtn) unlockBtn.addEventListener('click', function () {
    showToast('Coach is coming soon — payments aren’t live yet.');
  });

  if (!unlocked) return;

  // Real AI Coach: coach-ai.js takes over the chat when it's loaded.
  if (window.CoachAI && typeof window.CoachAI.init === 'function') {
    window.CoachAI.init();
    return;
  }

  // Fallback placeholder chat (only if coach-ai.js failed to load).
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
  const viewer = document.getElementById('j-view');
  const viewDate = document.getElementById('j-view-date');
  const viewText = document.getElementById('j-view-text');
  const viewDelete = document.getElementById('j-view-delete');
  const viewClose = document.getElementById('j-view-close');
  let openId = null;
  function entries() { return Store.getState().journal; }
  function closeViewer() { if (viewer) viewer.classList.remove('open'); openId = null; }
  function openViewer(id) {
    const e = entries().find(function (x) { return String(x.id) === String(id); });
    if (!e || !viewer) return;
    openId = e.id;
    viewDate.textContent = new Date(e.created).toLocaleString();
    viewText.textContent = e.text;
    viewer.classList.add('open');
  }
  function draw() {
    const items = entries();
    if (items.length === 0) { listEl.innerHTML = '<p class="empty">No entries yet. Your first reflection will show up here.</p>'; return; }
    listEl.innerHTML = items.map(function (e) {
      return '<article class="entry" data-view="' + e.id + '" role="button" tabindex="0" style="cursor:pointer"><div class="entry-top"><p class="entry-date">' + esc(new Date(e.created).toLocaleString()) + '</p><button class="icon-edit" data-del="' + e.id + '" aria-label="Delete entry">' + svg('Trash2') + '</button></div><p class="entry-text">' + esc(e.text) + '</p></article>';
    }).join('');
    listEl.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        Store.deleteJournal(b.dataset.del);
        draw();
        showToast('Entry deleted');
      });
    });
    listEl.querySelectorAll('[data-view]').forEach(function (card) {
      card.addEventListener('click', function () { openViewer(card.dataset.view); });
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openViewer(card.dataset.view); }
      });
    });
  }
  if (viewClose) viewClose.addEventListener('click', closeViewer);
  if (viewDelete) viewDelete.addEventListener('click', function () {
    if (openId != null) { Store.deleteJournal(openId); closeViewer(); draw(); showToast('Entry deleted'); }
  });
  if (viewer) viewer.addEventListener('click', function (ev) { if (ev.target === viewer) closeViewer(); });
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

  /* ---- Recurring payments manager ---- */
  function drawRecur() {
    const wrap = document.getElementById('recur-manage');
    if (!wrap) return;
    const rules = Store.getRecurring();
    if (!rules.length) {
      wrap.innerHTML = '<p class="empty">No recurring payments yet. Turn on "Repeat transaction" when you add a transaction to set one up.</p>';
      return;
    }
    const accts = Store.getAccounts();
    function acctName(id) { const a = accts.find(function (x) { return x.id === id; }); return a ? a.name : ''; }
    wrap.innerHTML = '<div class="recur-list">' + rules.map(function (r) {
      const income = r.type === 'income';
      const cadence = Store.recurringLabel(r);
      const next = r.nextDate ? new Date(r.nextDate + 'T00:00:00').toLocaleDateString() : '';
      const an = acctName(r.accountId);
      const meta = cadence + (next ? ' · next ' + next : '') + (an ? ' · ' + an : '');
      return '<div class="recur-row">' +
        '<div class="recur-row-main"><p class="recur-row-name">' + esc(r.name) + '</p><p class="recur-row-meta">' + esc(meta) + '</p></div>' +
        '<span class="recur-row-amt' + (income ? ' income' : '') + '">' + (income ? '+' : '−') + money(r.amount) + '</span>' +
        '<div class="recur-row-actions">' +
          '<button class="recur-edit" data-edit="' + r.id + '">Edit</button>' +
          '<button class="recur-stop" data-stop="' + r.id + '">Stop</button>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
    wrap.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { if (window.openEditRecurring) window.openEditRecurring(b.dataset.edit); });
    });
    wrap.querySelectorAll('[data-stop]').forEach(function (b) {
      b.addEventListener('click', function () {
        Store.deleteRecurring(b.dataset.stop);
        drawRecur();
        showToast('Recurring payment stopped');
      });
    });
  }
  window.__drawRecur = drawRecur; // let the Add/Edit dialog refresh this list
  drawRecur();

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
  if (so) so.addEventListener('click', function () { Store.signOut(); location.replace('index.html'); });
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
function bootApp(page) {
  applyPrefs(Store.getPrefs());
  applyIdentity();                     // account name + photo in nav
  // Auto-post any recurring payments/income that have come due since the
  // last visit, so balances are current before we render anything.
  if (Store.processRecurring) { try { Store.processRecurring(); } catch (e) {} }
  initSheet();
  initAddDialog();

  if (page === 'home') { initAccountDialog(); renderHome(); }
  else if (page === 'history') renderHistory();
  else if (page === 'goals') renderGoals();
  else if (page === 'coach') renderCoach();
  else if (page === 'journal') renderJournal();
  else if (page === 'profile') renderProfile();

  reveal(); // content is rendered — show it
}

/* Reveal the page (see html:not(.ready) rule in styles.css). */
function reveal() { document.documentElement.classList.add('ready'); }

document.addEventListener('DOMContentLoaded', function () {
  const page = document.body.dataset.page;
  // Safety net: never let the page stay hidden if something throws or
  // the network stalls during session resolution.
  setTimeout(reveal, 2500);
  if (page === 'login') { if (typeof initLogin === 'function') initLogin(); reveal(); return; }

  if (Store.currentUser()) {
    // Known on this device → show the cached view instantly, then
    // reconcile with the cloud in the background (pulls changes made
    // on another device and re-renders if anything came down).
    bootApp(page);
    if (Store.syncFromCloud) Store.syncFromCloud();
    return;
  }

  // No local session yet — this is either a signed-out visitor or a
  // fresh return from Google sign-in. Ask Supabase before deciding.
  if (Store.resolveSession) {
    Store.resolveSession().then(function (cu) {
      if (!cu) { location.replace('index.html'); return; }
      bootApp(page);
    }).catch(function () { location.replace('index.html'); });
  } else {
    location.replace('index.html');
  }
});

/* Apply saved theme as early as possible to avoid a flash */
(function () { try { const p = Store.getPrefs(); if (p) applyPrefs(p); } catch (e) {} })();
