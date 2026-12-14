/* ============================================================
   BFF — PROTOTYPE DATA LAYER  (no login, local demo)
   ------------------------------------------------------------
   This is the PROTOTYPE build of BFF. It mirrors the real app's
   data layer (same Store API that app.js expects) but with the
   accounts/cloud parts removed:

     • There is NO login. The app opens straight to a pre-loaded
       demo account for "Jordan" so a visitor can get a feel for
       how BFF works before signing up for the real thing.
     • All data lives in this browser only (localStorage). Edits
       you make (add a transaction, change a budget, etc.) stick
       until you hit "Reset demo data" on the Profile page.
     • The demo is seeded fresh against the CURRENT week each time
       a new browser loads it, so the home screen always looks
       alive (this week's spending, budgets near their caps, etc.).

   The real, account-backed app lives at bff-web.netlify.app.
   ============================================================ */

const Store = (function () {
  const SESSION_KEY = 'bffproto.session.v1';
  const DATA_PREFIX = 'bffproto.data.';
  const DEMO_ID = 'demo-jordan';

  const CATEGORIES = ['Food', 'Transport', 'Fun', 'School', 'Rent', 'Other'];
  const DEFAULT_CATEGORY_COLORS = {
    Food: '#ef7d57', Transport: '#4aa3df', Fun: '#c774e8',
    School: '#3fb27f', Rent: '#e8a33d', Other: '#94a3b8',
  };
  const FALLBACK_CAT_COLOR = '#94a3b8';
  const DEFAULT_CATEGORY_ICONS = {
    Food: 'Utensils', Transport: 'Plane', Fun: 'PartyPopper',
    School: 'GraduationCap', Rent: 'House', Other: 'MoreHorizontal',
  };
  const DEFAULT_CATEGORY_ICON = 'Tag';
  const FALLBACK_CATEGORY = 'Other';
  function defaultCategories() {
    return CATEGORIES.map(function (n) {
      return { name: n, color: DEFAULT_CATEGORY_COLORS[n] || FALLBACK_CAT_COLOR, icon: DEFAULT_CATEGORY_ICONS[n] || DEFAULT_CATEGORY_ICON };
    });
  }
  function normName(s) { return String(s == null ? '' : s).trim(); }

  const ACCOUNT_PALETTE = ['#4aa3df', '#3fb27f', '#e8a33d', '#c774e8', '#ec6a9c', '#6c8cff', '#ef7d57', '#f2c94c', '#7d8597', '#111827'];
  const DEFAULT_ACCOUNT_COLORS = { acc_checking: '#4aa3df', acc_savings: '#3fb27f' };
  function nextAccountColor(d) {
    const used = (d.accounts || []).map(function (a) { return a.color; });
    const free = ACCOUNT_PALETTE.find(function (c) { return used.indexOf(c) === -1; });
    return free || ACCOUNT_PALETTE[(d.accounts || []).length % ACCOUNT_PALETTE.length];
  }

  /* ---------- tiny storage helpers ---------- */
  function read(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }

  /* ---------- date helpers (all relative to today) ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function todayISO() { return iso(new Date()); }
  function daysAgoISO(n) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return iso(d); }
  // Monday-start index of today (0 = Mon ... 6 = Sun) — matches app.js weekRange().
  function todayWeekIndex() { const b = new Date(); return (b.getDay() + 6) % 7; }
  function mondayOfThisWeek() {
    const b = new Date(); b.setHours(12, 0, 0, 0);
    const day = (b.getDay() + 6) % 7;
    const m = new Date(b); m.setDate(b.getDate() - day);
    return m;
  }
  // ISO date for a weekday of THIS week (0 = Mon), clamped so it's never in the future.
  function thisWeekISO(dayIdx) {
    const idx = Math.min(dayIdx, todayWeekIndex());
    const m = mondayOfThisWeek();
    const d = new Date(m); d.setDate(m.getDate() + idx);
    return iso(d);
  }
  // ISO date for the Sunday just before this week's Monday (used as the balance anchor).
  function lastSundayISO() { const m = mondayOfThisWeek(); const d = new Date(m); d.setDate(m.getDate() - 1); return iso(d); }

  /* ============================================================
     THE DEMO SEED  (Jordan's pre-loaded account)
     ------------------------------------------------------------
     Built fresh against the current week so the home screen always
     shows live-looking numbers. Amounts are chosen so that:
       • Checking balance lands on $84.20,
       • Food is at $122 / $150 (the "80%" heads-up),
       • Transport $38/$80, Fun $47/$100, School $15/$50 this week.
     ============================================================ */
  function seedData() {
    const anchor = lastSundayISO(); // only transactions after this move the balance

    // This-week transactions (drive weekly totals, budgets, and the balance).
    // Newest first so the Home "Recent" list reads naturally.
    const week = [
      { name: 'Dining hall',    amount: 25.00, tag: 'Food',      type: 'expense', date: thisWeekISO(6) },
      { name: 'Steam',          amount: 9.01,  tag: 'Fun',       type: 'expense', date: thisWeekISO(6) },
      { name: 'Whole Foods',    amount: 31.00, tag: 'Food',      type: 'expense', date: thisWeekISO(4) },
      { name: 'Movie night',    amount: 15.00, tag: 'Fun',       type: 'expense', date: thisWeekISO(4) },
      { name: 'Uber',           amount: 12.60, tag: 'Transport', type: 'expense', date: thisWeekISO(4) },
      { name: 'Chipotle',       amount: 12.25, tag: 'Food',      type: 'expense', date: thisWeekISO(3) },
      { name: 'Venmo · Alex',   amount: 12.00, tag: 'Fun',       type: 'expense', date: thisWeekISO(3) },
      { name: 'Amazon',         amount: 24.50, tag: 'Other',     type: 'expense', date: thisWeekISO(2) },
      { name: 'Corner Cafe',    amount: 6.50,  tag: 'Food',      type: 'expense', date: thisWeekISO(2) },
      { name: 'Metro bus pass', amount: 16.00, tag: 'Transport', type: 'expense', date: thisWeekISO(2) },
      { name: 'Course reader',  amount: 15.00, tag: 'School',    type: 'expense', date: thisWeekISO(1) },
      { name: 'Sweetgreen',     amount: 13.25, tag: 'Food',      type: 'expense', date: thisWeekISO(1) },
      { name: "Trader Joe's",   amount: 34.00, tag: 'Food',      type: 'expense', date: thisWeekISO(0) },
      { name: 'Uber',           amount: 9.40,  tag: 'Transport', type: 'expense', date: thisWeekISO(0) },
      { name: 'Spotify',        amount: 10.99, tag: 'Fun',       type: 'expense', date: thisWeekISO(0) },
      { name: 'Paycheck',       amount: 210.00, tag: 'Income',   type: 'income',  date: thisWeekISO(0) },
    ];
    // This week: in = 210, out = 246.50  ->  net -36.50.
    // Checking anchor balance 120.70 + (-36.50) = 84.20 shown on Home.

    // Older transactions (before the anchor) — they enrich the History page and
    // the Month/Year charts but never shift the current balance.
    const past = [
      { name: 'Concert tickets', amount: 42.00,  tag: 'Fun',       type: 'expense', date: daysAgoISO(9) },
      { name: 'Kroger',          amount: 28.75,  tag: 'Food',      type: 'expense', date: daysAgoISO(10) },
      { name: 'Metro card',      amount: 20.00,  tag: 'Transport', type: 'expense', date: daysAgoISO(11) },
      { name: 'Paycheck',        amount: 210.00, tag: 'Income',    type: 'income',  date: daysAgoISO(12) },
      { name: 'Rent',            amount: 600.00, tag: 'Rent',      type: 'expense', date: daysAgoISO(20) },
      { name: 'Textbook',        amount: 64.99,  tag: 'School',    type: 'expense', date: daysAgoISO(22) },
      { name: 'Groceries',       amount: 38.40,  tag: 'Food',      type: 'expense', date: daysAgoISO(24) },
      { name: 'Chipotle',        amount: 11.75,  tag: 'Food',      type: 'expense', date: daysAgoISO(41) },
      { name: 'Uber',            amount: 14.20,  tag: 'Transport', type: 'expense', date: daysAgoISO(44) },
      { name: 'Rent',            amount: 600.00, tag: 'Rent',      type: 'expense', date: daysAgoISO(50) },
      { name: 'Paycheck',        amount: 210.00, tag: 'Income',    type: 'income',  date: daysAgoISO(47) },
    ];

    const transactions = week.concat(past).map(function (t) {
      return {
        id: uid('t'),
        name: t.name, amount: t.amount, tag: t.tag, type: t.type,
        date: t.date, accountId: 'acc_checking', createdAt: Date.now(),
      };
    });

    const budgetCreated = daysAgoISO(56); // ~8 weeks of budget history to browse
    const budgets = [
      { category: 'Food',      cap: 150 },
      { category: 'Transport', cap: 80  },
      { category: 'Fun',       cap: 100 },
      { category: 'School',    cap: 50  },
    ].map(function (b) {
      return { id: uid('b'), category: b.category, cap: b.cap, period: 'week', createdAt: budgetCreated, caps: [{ cap: b.cap, from: budgetCreated }] };
    });

    return {
      profile: { name: 'Jordan', email: 'jordan@example.com' },
      prefs: {
        notifBudget: true, notifWeekly: true, notifTips: false,
        largeText: false, highContrast: false, reduceMotion: false, darkMode: false,
        coachConsent: true, // skip the Coach consent gate in the demo
      },
      startingBalance: 0,
      accounts: [
        { id: 'acc_checking', name: 'Checking', type: 'checking', startingBalance: 0, color: DEFAULT_ACCOUNT_COLORS.acc_checking, anchorDate: anchor, anchorBalance: 120.70 },
        { id: 'acc_savings',  name: 'Savings',  type: 'savings',  startingBalance: 820, color: DEFAULT_ACCOUNT_COLORS.acc_savings },
      ],
      transactions: transactions,
      categories: defaultCategories(),
      budgets: budgets,
      savings: [
        { id: uid('s'), name: 'Emergency cushion', saved: 340, goal: 500,  due: 'Dec 15' },
        { id: uid('s'), name: 'Spring break',      saved: 80,  goal: 500,  due: 'Apr 10' },
        { id: uid('s'), name: 'New laptop',        saved: 220, goal: 1200, due: 'Jun 1'  },
      ],
      journal: [
        { id: uid('j'), text: 'Cooked at home four nights this week. Skipping delivery actually feels good — and my food budget is finally under control.', created: new Date(Date.now() - 2 * 86400000).toISOString() },
        { id: uid('j'), text: 'Payday! Moved a little into my emergency cushion before I could spend it. Small wins add up.', created: new Date(Date.now() - 5 * 86400000).toISOString() },
      ],
      recurring: [],    // { id, name, amount, tag, type, accountId, freq:'weekly'|'biweekly'|'monthly'|'custom', interval, unit:'day'|'week'|'month', nextDate:'YYYY-MM-DD', createdAt }
      entitlements: { coach: true },
    };
  }

  /* ---------- per-"user" data storage ---------- */
  function dataKey(id) { return DATA_PREFIX + id; }
  function loadData(id) { return read(dataKey(id), null); }
  function saveData(id, d) { write(dataKey(id), d); }

  /* ---------- session (always the demo user) ---------- */
  function demoSession() { return { id: DEMO_ID, email: 'jordan@example.com', name: 'Jordan' }; }
  function currentUser() { return read(SESSION_KEY, null); }

  /* Make sure the demo is signed in and seeded. Runs once on load. */
  function bootstrapDemo() {
    if (!currentUser()) write(SESSION_KEY, demoSession());
    if (!loadData(DEMO_ID)) { const d = seedData(); normalize(d); saveData(DEMO_ID, d); }
  }

  /* Wipe the demo and re-seed it fresh (used by "Reset demo data"). */
  function resetDemo() {
    try { localStorage.removeItem(dataKey(DEMO_ID)); localStorage.removeItem(SESSION_KEY); } catch (e) {}
    bootstrapDemo();
    if (typeof location !== 'undefined') location.href = 'index.html';
  }

  /* ---------- migrations / integrity (mirrors the real app) ---------- */
  function normalize(d) {
    if (!d) return false;
    let changed = false;
    if (!Array.isArray(d.accounts) || d.accounts.length === 0) {
      d.accounts = [
        { id: 'acc_checking', name: 'Checking', type: 'checking', startingBalance: d.startingBalance || 0, color: DEFAULT_ACCOUNT_COLORS.acc_checking },
        { id: 'acc_savings',  name: 'Savings',  type: 'savings',  startingBalance: 0, color: DEFAULT_ACCOUNT_COLORS.acc_savings },
      ];
      changed = true;
    }
    d.accounts.forEach(function (a, i) {
      if (!a.color) { a.color = DEFAULT_ACCOUNT_COLORS[a.id] || ACCOUNT_PALETTE[i % ACCOUNT_PALETTE.length]; changed = true; }
    });
    const primary = (d.accounts.find(function (a) { return a.type === 'checking'; }) || d.accounts[0]).id;
    (d.transactions || []).forEach(function (t) { if (!t.accountId) { t.accountId = primary; changed = true; } });
    if (!Array.isArray(d.categories) || d.categories.length === 0) {
      d.categories = defaultCategories();
      changed = true;
    } else {
      d.categories = d.categories.map(function (c) {
        if (typeof c === 'string') { changed = true; return { name: c, color: DEFAULT_CATEGORY_COLORS[c] || FALLBACK_CAT_COLOR, icon: DEFAULT_CATEGORY_ICONS[c] || DEFAULT_CATEGORY_ICON }; }
        var out = c;
        if (!out.color) { changed = true; out = Object.assign({}, out, { color: DEFAULT_CATEGORY_COLORS[c.name] || FALLBACK_CAT_COLOR }); }
        if (!out.icon) { changed = true; out = Object.assign({}, out, { icon: DEFAULT_CATEGORY_ICONS[c.name] || DEFAULT_CATEGORY_ICON }); }
        return out;
      });
      if (!d.categories.some(function (c) { return c.name === FALLBACK_CATEGORY; })) {
        d.categories.push({ name: FALLBACK_CATEGORY, color: DEFAULT_CATEGORY_COLORS[FALLBACK_CATEGORY], icon: DEFAULT_CATEGORY_ICONS[FALLBACK_CATEGORY] });
        changed = true;
      }
    }
    (d.budgets || []).forEach(function (b) { if (!b.period) { b.period = 'week'; changed = true; } });
    (d.budgets || []).forEach(function (b) { if (!b.id) { b.id = uid('b'); changed = true; } });
    (d.savings || []).forEach(function (s) { if (!s.id) { s.id = uid('s'); changed = true; } });
    (d.budgets || []).forEach(function (b) {
      if (!b.createdAt) { b.createdAt = todayISO(); changed = true; }
      if (!Array.isArray(b.caps) || !b.caps.length) { b.caps = [{ cap: Number(b.cap) || 0, from: b.createdAt }]; changed = true; }
    });
    // Recurring: field didn't exist before the recurring-payments feature.
    if (!Array.isArray(d.recurring)) { d.recurring = []; changed = true; }
    (d.recurring || []).forEach(function (r) { if (!r.id) { r.id = uid('r'); changed = true; } });
    return changed;
  }

  /* ============================================================
     RECURRING PAYMENTS / INCOME
     ------------------------------------------------------------
     A recurring rule is a template that auto-posts a real transaction
     each time it comes due. Because this is a static app that only runs
     when opened, we "catch up" on load: for every rule whose nextDate is
     on or before today, post that occurrence and advance nextDate — in a
     loop, so missed periods (e.g. app not opened for a month) all post.
     ============================================================ */
  function parseDay(s) {
    const p = String(s || '').split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function fmtDay(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function addMonths(d, n) {
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + n);
    const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, dim));
    return d;
  }
  function advanceDate(dateStr, freq, interval, unit) {
    const d = parseDay(dateStr);
    const n = Math.max(1, Number(interval) || 1);
    if (freq === 'weekly') d.setDate(d.getDate() + 7);
    else if (freq === 'biweekly') d.setDate(d.getDate() + 14);
    else if (freq === 'monthly') addMonths(d, 1);
    else {
      if (unit === 'week') d.setDate(d.getDate() + n * 7);
      else if (unit === 'month') addMonths(d, n);
      else d.setDate(d.getDate() + n);
    }
    return fmtDay(d);
  }
  function recurringLabel(r) {
    if (r.freq === 'weekly') return 'Weekly';
    if (r.freq === 'biweekly') return 'Every 2 weeks';
    if (r.freq === 'monthly') return 'Monthly';
    const n = Math.max(1, Number(r.interval) || 1);
    const unit = r.unit === 'week' ? 'week' : r.unit === 'month' ? 'month' : 'day';
    return n === 1 ? ('Every ' + unit) : ('Every ' + n + ' ' + unit + 's');
  }
  function processRecurring(d) {
    if (!d || !Array.isArray(d.recurring) || !d.recurring.length) return false;
    const today = todayISO();
    let changed = false;
    d.recurring.forEach(function (r) {
      if (!r.nextDate) return;
      let guard = 0;
      while (String(r.nextDate) <= String(today) && guard < 600) {
        guard++;
        d.transactions.unshift({
          id: uid('t'), createdAt: Date.now(),
          name: r.name, amount: r.amount, tag: r.tag, type: r.type,
          date: r.nextDate, accountId: r.accountId, recurringId: r.id
        });
        r.nextDate = advanceDate(r.nextDate, r.freq, r.interval, r.unit);
        changed = true;
      }
    });
    return changed;
  }

  function accountTxSum(d, accountId, afterDate) {
    const primary = (d.accounts.find(function (a) { return a.type === 'checking'; }) || d.accounts[0] || {}).id;
    let sum = 0;
    (d.transactions || []).forEach(function (t) {
      const aid = t.accountId || primary;
      if (aid !== accountId) return;
      if (afterDate && !(String(t.date) > String(afterDate))) return;
      sum += (t.type === 'income' ? t.amount : -t.amount);
    });
    return sum;
  }
  function accountBalance(d, accountId) {
    const x = (d.accounts || []).find(function (a) { return a.id === accountId; });
    if (!x) return 0;
    if (x.anchorDate != null) return (Number(x.anchorBalance) || 0) + accountTxSum(d, accountId, x.anchorDate);
    return (Number(x.startingBalance) || 0) + accountTxSum(d, accountId);
  }

  function getState() {
    const cu = currentUser();
    if (!cu) return null;
    const d = loadData(cu.id);
    if (!d) return null;
    if (normalize(d)) saveData(cu.id, d);
    return d;
  }
  function setState(d) { const cu = currentUser(); if (cu) saveData(cu.id, d); return d; }
  function mutate(fn) { const d = getState(); if (!d) return null; fn(d); setState(d); return d; }

  return {
    CATEGORIES: CATEGORIES,

    /* ---- auth shims (no real login in the prototype) ----
       app.js calls these on boot; they resolve instantly to the demo user
       so the app opens straight to Jordan's home screen. The sign-up /
       sign-in helpers exist only so nothing throws if something references
       them — there is no login page in this build. */
    currentUser: currentUser,
    resolveSession: function () { bootstrapDemo(); return Promise.resolve(currentUser()); },
    syncFromCloud: function () { return Promise.resolve(); },
    signOut: function () { resetDemo(); },
    signUp: function () { return Promise.resolve(currentUser()); },
    signIn: function () { return Promise.resolve(currentUser()); },
    signInWithGoogle: function () { return Promise.resolve(true); },
    changePassword: function () { return Promise.reject(new Error('This is the demo — password changes are only in the full app.')); },
    resetPassword: function () { return Promise.reject(new Error('This is the demo — password reset is only in the full app.')); },
    resetDemo: resetDemo,

    // state
    getState: getState, setState: setState, mutate: mutate,

    // profile + prefs
    updateProfile: function (name, email) {
      const cu = currentUser(); if (!cu) return null;
      if (name) { cu.name = name; write(SESSION_KEY, cu); }
      return mutate(function (d) { d.profile.name = name; d.profile.email = email; });
    },
    getPrefs: function () { const d = getState(); return d ? d.prefs : null; },
    setPref: function (key, val) { return mutate(function (d) { d.prefs[key] = val; }); },

    // transactions
    addTransaction: function (t) {
      return mutate(function (d) { d.transactions.unshift(Object.assign({ id: uid('t'), createdAt: Date.now() }, t)); });
    },
    updateTransaction: function (id, patch) {
      return mutate(function (d) { const x = d.transactions.find(function (t) { return t.id === id; }); if (x) Object.assign(x, patch); });
    },
    deleteTransaction: function (id) {
      return mutate(function (d) { d.transactions = d.transactions.filter(function (t) { return t.id !== id; }); });
    },

    // recurring payments / income
    getRecurring: function () { const d = getState(); return d && Array.isArray(d.recurring) ? d.recurring.slice() : []; },
    recurringLabel: recurringLabel,
    // Next occurrence date after `dateStr` for a given cadence. Used when
    // turning an existing one-off transaction into a repeating one.
    nextRecurDate: function (dateStr, freq, interval, unit) { return advanceDate(dateStr, freq, interval, unit); },
    addRecurring: function (r) {
      return mutate(function (d) {
        if (!Array.isArray(d.recurring)) d.recurring = [];
        const rule = Object.assign({ id: uid('r'), createdAt: Date.now() }, r);
        if (!rule.nextDate) rule.nextDate = todayISO();
        d.recurring.push(rule);
        processRecurring(d);
      });
    },
    updateRecurring: function (id, patch) {
      return mutate(function (d) { const x = (d.recurring || []).find(function (r) { return r.id === id; }); if (x) Object.assign(x, patch); });
    },
    deleteRecurring: function (id) {
      return mutate(function (d) { d.recurring = (d.recurring || []).filter(function (r) { return r.id !== id; }); });
    },
    processRecurring: function () { const d = getState(); if (!d) return false; if (processRecurring(d)) { setState(d); return true; } return false; },

    importTransactions: function (list, accountId) {
      if (!Array.isArray(list) || list.length === 0) return null;
      return mutate(function (d) {
        const primary = (d.accounts.find(function (a) { return a.type === 'checking'; }) || d.accounts[0]).id;
        const acct = accountId && d.accounts.some(function (a) { return a.id === accountId; }) ? accountId : primary;
        list.forEach(function (t) {
          d.transactions.unshift(Object.assign({ id: uid('t'), createdAt: Date.now(), imported: true, accountId: acct }, t));
        });
      });
    },

    // categories
    getCategories: function () { const d = getState(); return d && Array.isArray(d.categories) ? d.categories.slice() : defaultCategories(); },
    getCategoryNames: function () { return this.getCategories().map(function (c) { return c.name; }); },
    getCategoryColor: function (name) {
      const c = this.getCategories().find(function (x) { return x.name === name; });
      return c ? c.color : FALLBACK_CAT_COLOR;
    },
    getCategory: function (name) { return this.getCategories().find(function (x) { return x.name === name; }) || null; },
    addCategory: function (name, color, icon) {
      name = normName(name);
      if (!name) return null;
      mutate(function (d) {
        if (d.categories.some(function (c) { return c.name.toLowerCase() === name.toLowerCase(); })) return;
        const cat = { name: name, color: color || FALLBACK_CAT_COLOR, icon: icon || DEFAULT_CATEGORY_ICON };
        const oi = d.categories.findIndex(function (c) { return c.name === FALLBACK_CATEGORY; });
        if (oi === -1) d.categories.push(cat); else d.categories.splice(oi, 0, cat);
      });
      return name;
    },
    updateCategory: function (oldName, patch) {
      patch = patch || {};
      return mutate(function (d) {
        const c = d.categories.find(function (x) { return x.name === oldName; });
        if (!c) return;
        const newName = patch.name != null ? normName(patch.name) : c.name;
        const collides = newName && newName.toLowerCase() !== oldName.toLowerCase() &&
          d.categories.some(function (x) { return x.name.toLowerCase() === newName.toLowerCase(); });
        if (newName && !collides && newName !== oldName && oldName !== FALLBACK_CATEGORY) {
          d.transactions.forEach(function (t) { if (t.tag === oldName) t.tag = newName; });
          d.budgets.forEach(function (b) { if (b.category === oldName) b.category = newName; });
          c.name = newName;
        }
        if (patch.color) c.color = patch.color;
        if (patch.icon) c.icon = patch.icon;
      });
    },
    deleteCategory: function (name) {
      if (name === FALLBACK_CATEGORY) return null;
      return mutate(function (d) {
        if (!d.categories.some(function (c) { return c.name === name; })) return;
        d.categories = d.categories.filter(function (c) { return c.name !== name; });
        d.transactions.forEach(function (t) { if (t.tag === name) t.tag = FALLBACK_CATEGORY; });
        let hasOther = d.budgets.some(function (b) { return b.category === FALLBACK_CATEGORY; });
        d.budgets = d.budgets.filter(function (b) {
          if (b.category !== name) return true;
          if (hasOther) return false;
          b.category = FALLBACK_CATEGORY; hasOther = true; return true;
        });
      });
    },

    // accounts
    getAccounts: function () { const d = getState(); return d ? d.accounts : []; },
    addAccount: function (a) {
      const id = uid('acc');
      mutate(function (d) {
        d.accounts.push({
          id: id,
          name: (a && a.name) || 'Account',
          type: (a && a.type) || 'checking',
          startingBalance: (a && Number(a.startingBalance)) || 0,
          color: (a && a.color) || nextAccountColor(d),
        });
      });
      return id;
    },
    getAccountColor: function (id) {
      const d = getState(); if (!d) return ACCOUNT_PALETTE[0];
      const a = (d.accounts || []).find(function (x) { return x.id === id; });
      return (a && a.color) || ACCOUNT_PALETTE[0];
    },
    updateAccount: function (id, patch) {
      return mutate(function (d) { const x = d.accounts.find(function (a) { return a.id === id; }); if (x) Object.assign(x, patch); });
    },
    setAccountBalance: function (id, target, asOf) {
      return mutate(function (d) {
        const x = d.accounts.find(function (a) { return a.id === id; });
        if (!x) return;
        x.anchorDate = asOf || todayISO();
        x.anchorBalance = Number(target) || 0;
      });
    },
    computeAccountBalance: function (id) { const d = getState(); return d ? accountBalance(d, id) : 0; },
    deleteAccount: function (id) {
      return mutate(function (d) {
        if (d.accounts.length <= 1) return;
        const remaining = d.accounts.filter(function (a) { return a.id !== id; });
        const fallback = (remaining.find(function (a) { return a.type === 'checking'; }) || remaining[0]).id;
        d.transactions.forEach(function (t) { if (t.accountId === id) t.accountId = fallback; });
        d.accounts = remaining;
      });
    },
    transfer: function (fromId, toId, amount) {
      const amt = Number(amount) || 0;
      if (amt <= 0 || fromId === toId) return null;
      return mutate(function (d) {
        const from = d.accounts.find(function (a) { return a.id === fromId; });
        const to = d.accounts.find(function (a) { return a.id === toId; });
        if (!from || !to) return;
        if (from.anchorDate != null) from.anchorBalance = (Number(from.anchorBalance) || 0) - amt;
        else from.startingBalance = (from.startingBalance || 0) - amt;
        if (to.anchorDate != null) to.anchorBalance = (Number(to.anchorBalance) || 0) + amt;
        else to.startingBalance = (to.startingBalance || 0) + amt;
      });
    },

    // budgets
    saveBudget: function (b) {
      return mutate(function (d) {
        const today = todayISO();
        if (b.id) {
          const x = d.budgets.find(function (o) { return o.id === b.id; });
          if (!x) return;
          if (!Array.isArray(x.caps) || !x.caps.length) x.caps = [{ cap: Number(x.cap) || 0, from: x.createdAt || today }];
          Object.assign(x, b);
          const last = x.caps[x.caps.length - 1];
          if (Number(b.cap) !== Number(last.cap)) {
            if (last.from === today) last.cap = Number(b.cap);
            else x.caps.push({ cap: Number(b.cap), from: today });
          }
        } else {
          d.budgets.push(Object.assign({}, b, { id: uid('b'), createdAt: today, caps: [{ cap: Number(b.cap) || 0, from: today }] }));
        }
      });
    },
    deleteBudget: function (id) { return mutate(function (d) { d.budgets = d.budgets.filter(function (b) { return b.id !== id; }); }); },

    // savings
    saveSaving: function (s) {
      return mutate(function (d) {
        if (s.id) d.savings = d.savings.map(function (x) { return x.id === s.id ? Object.assign(x, s) : x; });
        else d.savings.push(Object.assign({}, s, { id: uid('s') }));
      });
    },
    deleteSaving: function (id) { return mutate(function (d) { d.savings = d.savings.filter(function (s) { return s.id !== id; }); }); },
    archiveSaving: function (id) { return mutate(function (d) { const x = d.savings.find(function (s) { return s.id === id; }); if (x) x.archived = true; }); },
    unarchiveSaving: function (id) { return mutate(function (d) { const x = d.savings.find(function (s) { return s.id === id; }); if (x) x.archived = false; }); },

    // journal
    addJournal: function (text) {
      return mutate(function (d) { d.journal.unshift({ id: uid('j'), text: text, created: new Date().toISOString() }); });
    },
    deleteJournal: function (id) { return mutate(function (d) { d.journal = d.journal.filter(function (e) { return e.id !== id; }); }); },

    // Coach entitlement (unlocked in the demo)
    isCoachUnlocked: function () { const d = getState(); return !!(d && d.entitlements && d.entitlements.coach); },
    unlockCoach: function () { return mutate(function (d) { d.entitlements.coach = true; }); },

    exportData: function () { const d = getState(); return d ? JSON.stringify(d, null, 2) : '{}'; },
  };
})();

/* Seed + sign in the demo user the moment this file loads, before app.js
   runs, so the very first paint is Jordan's populated home screen. */
Store.resolveSession();
/* Expose the reset action for the Profile page's "Reset demo data" button. */
if (typeof window !== 'undefined') window.resetDemo = function () { Store.resetDemo(); };
