/* ============================================================
   PENNY — DATA + AUTH LAYER  (the "filing cabinet")
   ------------------------------------------------------------
   This file is the ONLY place that knows how accounts and data
   are stored. Right now it uses the browser's own storage
   (localStorage), so everything works with zero setup.

   >>> To move to real cloud accounts (e.g. Supabase) later, you
   only rewrite the INSIDES of the functions below. The names and
   what they return can stay the same, so app.js won't need to
   change. That's why every auth call returns a Promise (async).
   ============================================================ */

const Store = (function () {
  const USERS_KEY = 'penny.users.v1';       // { email: {id,email,name,pass} }
  const SESSION_KEY = 'penny.session.v1';   // { id, email }
  const DATA_PREFIX = 'penny.data.';        // per-user data, keyed by id

  const CATEGORIES = ['Food', 'Transport', 'Fun', 'School', 'Rent', 'Other'];

  /* ---------- tiny storage helpers ---------- */
  function read(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  /* Light obfuscation only — NOT real security. A real backend
     (Supabase) handles passwords properly; this is fine for a
     local demo but don't store real secrets here. */
  function hash(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = (((h << 5) + h) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(16);
  }

  function users() { return read(USERS_KEY, {}); }
  function saveUsers(u) { write(USERS_KEY, u); }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }

  function blankData(name, email) {
    return {
      profile: { name: name, email: email },
      prefs: {
        notifBudget: true, notifWeekly: true, notifTips: false,
        largeText: false, highContrast: false, reduceMotion: false, darkMode: false,
      },
      startingBalance: 0,
      transactions: [], // { id, name, amount, tag, type:'expense'|'income', date:'YYYY-MM-DD', createdAt }
      budgets: [],      // { id, category, cap }
      savings: [],      // { id, name, saved, goal, due }
      journal: [],      // { id, text, created }
      entitlements: { coach: false },
    };
  }

  function dataKey(id) { return DATA_PREFIX + id; }
  function loadData(id) { return read(dataKey(id), null); }
  function saveData(id, d) { write(dataKey(id), d); }

  /* ============================================================
     AUTH  (async, so a real backend is a drop-in replacement)
     ============================================================ */
  function signUp(fields) {
    return new Promise(function (resolve, reject) {
      const email = String(fields.email || '').trim().toLowerCase();
      const name = String(fields.name || '').trim();
      const password = String(fields.password || '');
      if (!email || !email.includes('@')) return reject(new Error('Please enter a valid email.'));
      if (password.length < 6) return reject(new Error('Password must be at least 6 characters.'));
      const u = users();
      if (u[email]) return reject(new Error('An account with that email already exists. Try logging in.'));
      const id = uid('u');
      const displayName = name || email.split('@')[0];
      u[email] = { id: id, email: email, name: displayName, pass: hash(password) };
      saveUsers(u);
      saveData(id, blankData(displayName, email));
      write(SESSION_KEY, { id: id, email: email });
      resolve(currentUser());
    });
  }

  function signIn(fields) {
    return new Promise(function (resolve, reject) {
      const email = String(fields.email || '').trim().toLowerCase();
      const password = String(fields.password || '');
      const rec = users()[email];
      if (!rec || rec.pass !== hash(password)) return reject(new Error('Wrong email or password.'));
      write(SESSION_KEY, { id: rec.id, email: email });
      resolve(currentUser());
    });
  }

  function signOut() { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} }

  function currentUser() {
    const s = read(SESSION_KEY, null);
    if (!s) return null;
    const u = users()[s.email];
    if (!u) return null;
    return { id: u.id, email: u.email, name: u.name };
  }

  function changePassword(oldPass, newPass) {
    return new Promise(function (resolve, reject) {
      const cu = currentUser();
      if (!cu) return reject(new Error('You are not signed in.'));
      const u = users(); const rec = u[cu.email];
      if (rec.pass !== hash(String(oldPass || ''))) return reject(new Error('Current password is incorrect.'));
      if (String(newPass || '').length < 6) return reject(new Error('New password must be at least 6 characters.'));
      rec.pass = hash(newPass); saveUsers(u); resolve(true);
    });
  }

  /* Local password reset — no email server exists in a browser-only
     app, so recovery is a direct reset: prove you know the account
     email, then set a new password. */
  function resetPassword(email, newPass) {
    return new Promise(function (resolve, reject) {
      const addr = String(email || '').trim().toLowerCase();
      const u = users(); const rec = u[addr];
      if (!rec) return reject(new Error('No account found with that email.'));
      if (String(newPass || '').length < 6) return reject(new Error('New password must be at least 6 characters.'));
      rec.pass = hash(newPass); saveUsers(u); resolve(true);
    });
  }

  /* ============================================================
     DATA  (per signed-in user)
     ============================================================ */
  function getState() { const cu = currentUser(); return cu ? loadData(cu.id) : null; }
  function setState(d) { const cu = currentUser(); if (cu) saveData(cu.id, d); return d; }
  function mutate(fn) { const d = getState(); if (!d) return null; fn(d); setState(d); return d; }

  return {
    CATEGORIES: CATEGORIES,

    // auth
    signUp: signUp, signIn: signIn, signOut: signOut,
    currentUser: currentUser, changePassword: changePassword, resetPassword: resetPassword,

    // state
    getState: getState, setState: setState, mutate: mutate,

    // profile + prefs
    updateProfile: function (name, email) {
      const cu = currentUser(); if (!cu) return null;
      const u = users();
      if (u[cu.email]) { u[cu.email].name = name || u[cu.email].name; saveUsers(u); }
      return mutate(function (d) { d.profile.name = name; d.profile.email = email; });
    },
    getPrefs: function () { const d = getState(); return d ? d.prefs : null; },
    setPref: function (key, val) { return mutate(function (d) { d.prefs[key] = val; }); },

    // transactions
    addTransaction: function (t) {
      return mutate(function (d) {
        d.transactions.unshift(Object.assign({ id: uid('t'), createdAt: Date.now() }, t));
      });
    },
    updateTransaction: function (id, patch) {
      return mutate(function (d) { const x = d.transactions.find(function (t) { return t.id === id; }); if (x) Object.assign(x, patch); });
    },
    deleteTransaction: function (id) {
      return mutate(function (d) { d.transactions = d.transactions.filter(function (t) { return t.id !== id; }); });
    },

    // budgets  (spent is computed from transactions, never stored)
    saveBudget: function (b) {
      return mutate(function (d) {
        if (b.id) d.budgets = d.budgets.map(function (x) { return x.id === b.id ? Object.assign(x, b) : x; });
        else d.budgets.push(Object.assign({ id: uid('b') }, b));
      });
    },
    deleteBudget: function (id) { return mutate(function (d) { d.budgets = d.budgets.filter(function (b) { return b.id !== id; }); }); },

    // savings
    saveSaving: function (s) {
      return mutate(function (d) {
        if (s.id) d.savings = d.savings.map(function (x) { return x.id === s.id ? Object.assign(x, s) : x; });
        else d.savings.push(Object.assign({ id: uid('s') }, s));
      });
    },
    deleteSaving: function (id) { return mutate(function (d) { d.savings = d.savings.filter(function (s) { return s.id !== id; }); }); },

    // journal
    addJournal: function (text) {
      return mutate(function (d) { d.journal.unshift({ id: uid('j'), text: text, created: new Date().toISOString() }); });
    },
    deleteJournal: function (id) { return mutate(function (d) { d.journal = d.journal.filter(function (e) { return e.id !== id; }); }); },

    // Coach entitlement (the paid upgrade — wired to real billing later)
    isCoachUnlocked: function () { const d = getState(); return !!(d && d.entitlements && d.entitlements.coach); },
    unlockCoach: function () { return mutate(function (d) { d.entitlements.coach = true; }); },

    exportData: function () { const d = getState(); return d ? JSON.stringify(d, null, 2) : '{}'; },
  };
})();
