/* ============================================================
   BFF COACH — PROTOTYPE (local, no server)
   ------------------------------------------------------------
   This is the demo version of Coach. Unlike the real app, it
   does NOT call any server or AI provider. Everything runs in
   the browser: it reads Jordan's numbers straight from Store,
   builds a plain summary, and answers with friendly, grounded
   heuristics so the Coach page feels alive in the prototype.

   Public API is identical to the real coach-ai.js so app.js's
   renderCoach() can call window.CoachAI.init() unchanged.
   ============================================================ */

(function () {
  'use strict';

  /* ---------- small helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function money(n) { return '$' + round2(n).toFixed(2); }
  function stripTime(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function parseDate(s) {
    if (s instanceof Date) return s;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var d = new Date(s);
    return isNaN(d) ? new Date() : d;
  }

  function weekRange() {
    if (typeof window.weekRange === 'function') return window.weekRange(0);
    var now = new Date();
    var day = (now.getDay() + 6) % 7; // 0 = Monday
    var start = stripTime(now); start.setDate(start.getDate() - day);
    var end = new Date(start); end.setDate(end.getDate() + 6);
    return [start, end];
  }

  function inThisWeek(dateStr, r) {
    var d = stripTime(parseDate(dateStr));
    return d >= stripTime(r[0]) && d <= stripTime(r[1]);
  }

  function primaryAccountId(d) {
    var a = (d.accounts || []).find(function (x) { return x.type === 'checking'; });
    return a ? a.id : ((d.accounts && d.accounts[0]) ? d.accounts[0].id : null);
  }
  function accountBalance(d, acc) {
    // Prefer the app's own anchored balance math when available.
    if (typeof window.accountBalance === 'function') {
      try { return window.accountBalance(d, acc); } catch (e) {}
    }
    var primary = primaryAccountId(d);
    var bal = acc.startingBalance || 0;
    (d.transactions || []).forEach(function (t) {
      var tid = t.accountId || primary;
      if (tid !== acc.id) return;
      bal += (t.type === 'income' ? t.amount : -t.amount);
    });
    return bal;
  }

  /* ----------------------------------------------------------
     BUILD THE FINANCE SUMMARY (same shape as the real app)
     ---------------------------------------------------------- */
  function buildSummary() {
    if (typeof Store === 'undefined' || !Store.getState) return null;
    var d = Store.getState();
    if (!d) return null;

    var r = weekRange();

    var accounts = (d.accounts || []).map(function (a) {
      var bal = round2(accountBalance(d, a));
      return {
        name: a.name,
        type: a.type,
        balance: a.type === 'credit' ? undefined : bal,
        amountOwed: a.type === 'credit' ? round2(-bal) : undefined
      };
    });
    var balance = (d.accounts || []).reduce(function (sum, a) {
      return sum + accountBalance(d, a);
    }, 0);
    if (!d.accounts || !d.accounts.length) {
      balance = d.startingBalance || 0;
      d.transactions.forEach(function (t) {
        balance += (t.type === 'income' ? t.amount : -t.amount);
      });
    }

    var weekIn = 0, weekOut = 0;
    d.transactions.forEach(function (t) {
      if (!inThisWeek(t.date, r)) return;
      if (t.type === 'income') weekIn += t.amount; else weekOut += t.amount;
    });

    var budgets = (d.budgets || []).map(function (b) {
      var spent = 0;
      d.transactions.forEach(function (t) {
        if (t.type === 'income' || t.tag !== b.category) return;
        if (inThisWeek(t.date, r)) spent += t.amount;
      });
      return {
        category: b.category,
        weeklyCap: round2(b.cap),
        spentThisWeek: round2(spent),
        remainingThisWeek: round2((b.cap || 0) - spent)
      };
    });

    var savings = (d.savings || []).map(function (s) {
      return {
        name: s.name,
        saved: round2(s.saved),
        goal: round2(s.goal),
        remaining: round2((s.goal || 0) - (s.saved || 0)),
        due: s.due || null
      };
    });

    var recent = d.transactions.slice(0, 15).map(function (t) {
      return { date: t.date, name: t.name, category: t.tag, type: t.type, amount: round2(t.amount) };
    });

    var now = stripTime(new Date());
    var daysLeftInWeek = Math.max(1, Math.round((stripTime(r[1]) - now) / 86400000) + 1);

    return {
      currency: 'USD',
      today: new Date().toISOString().slice(0, 10),
      daysLeftInWeek: daysLeftInWeek,
      balance: round2(balance),
      accounts: accounts,
      thisWeek: { moneyIn: round2(weekIn), moneyOut: round2(weekOut) },
      budgets: budgets,
      savingsGoals: savings,
      recentTransactions: recent
    };
  }

  /* ----------------------------------------------------------
     LOCAL ANSWER ENGINE
     Grounded, friendly heuristics over the finance summary.
     ---------------------------------------------------------- */
  function tightestBudget(s) {
    var worst = null;
    (s.budgets || []).forEach(function (b) {
      if (b.weeklyCap <= 0) return;
      var used = b.spentThisWeek / b.weeklyCap;
      if (!worst || used > worst.used) worst = { b: b, used: used };
    });
    return worst;
  }

  function budgetFor(s, name) {
    name = name.toLowerCase();
    return (s.budgets || []).find(function (b) {
      return b.category.toLowerCase() === name || b.category.toLowerCase().indexOf(name) > -1 || name.indexOf(b.category.toLowerCase()) > -1;
    });
  }

  function answer(q, s) {
    if (!s) return "I can't see your numbers right now — try reloading the page.";
    var t = q.toLowerCase();
    var days = s.daysLeftInWeek;

    // Greetings / thanks
    if (/^(hi|hey|hello|yo|sup)\b/.test(t)) {
      return "Hey! I'm here to help with your money. Ask me about your balance, a budget, or your savings goals.";
    }
    if (/(thank|thanks|thx|appreciate)/.test(t)) {
      return "Anytime! You've got this. Want me to check any other category?";
    }

    // Balance / how much money
    if (/(balance|how much (money|do i have)|left in my account|total)/.test(t)) {
      var per = (s.accounts || []).map(function (a) {
        return a.type === 'credit'
          ? a.name + ' owes ' + money(a.amountOwed)
          : a.name + ' ' + money(a.balance);
      }).join(', ');
      return "Your total across accounts is " + money(s.balance) + "." + (per ? " Breakdown: " + per + "." : "");
    }

    // Specific category budget question
    var named = null;
    ['food', 'transport', 'fun', 'school', 'grocer'].forEach(function (k) {
      if (t.indexOf(k) > -1) named = named || budgetFor(s, k === 'grocer' ? 'food' : k);
    });
    if (named && /(budget|spend|left|afford|can i|how much)/.test(t)) {
      var perDay = round2(named.remainingThisWeek / days);
      if (named.remainingThisWeek <= 0) {
        return "You're over your " + named.category + " budget for the week — " + money(named.spentThisWeek) + " spent against a " + money(named.weeklyCap) + " cap. I'd pause " + named.category + " spending until the week resets in " + days + " day" + (days === 1 ? '' : 's') + ".";
      }
      var pct = Math.round(named.spentThisWeek / named.weeklyCap * 100);
      return "You've used " + money(named.spentThisWeek) + " of your " + money(named.weeklyCap) + " " + named.category + " budget (" + pct + "%). That leaves " + money(named.remainingThisWeek) + " for the next " + days + " day" + (days === 1 ? '' : 's') + " — about " + money(perDay) + " a day.";
    }

    // General "can I spend / afford" -> tightest budget
    if (/(can i (spend|afford)|safe to spend|how much can i)/.test(t)) {
      var w = tightestBudget(s);
      if (w) {
        var b = w.b;
        return "Your tightest category is " + b.category + " — " + money(b.remainingThisWeek) + " left this week. Overall you've spent " + money(s.thisWeek.moneyOut) + " and brought in " + money(s.thisWeek.moneyIn) + ". Keep discretionary buys small for the next " + days + " day" + (days === 1 ? '' : 's') + " and you'll stay on track.";
      }
    }

    // Budgets overview
    if (/(budget|on track|overspend|over budget)/.test(t)) {
      var lines = (s.budgets || []).map(function (b) {
        var pct = b.weeklyCap ? Math.round(b.spentThisWeek / b.weeklyCap * 100) : 0;
        return b.category + ' ' + money(b.spentThisWeek) + '/' + money(b.weeklyCap) + ' (' + pct + '%)';
      });
      var w2 = tightestBudget(s);
      var tip = w2 ? " Watch " + w2.b.category + " — it's the closest to its cap." : "";
      return "Here's your week so far: " + lines.join(', ') + "." + tip;
    }

    // Savings goals
    if (/(saving|goal|save|emergency|laptop|spring|cushion)/.test(t)) {
      if (!s.savingsGoals || !s.savingsGoals.length) return "You don't have any savings goals set yet. Want to add one on the Goals page?";
      var g = s.savingsGoals.find(function (x) {
        return t.indexOf(x.name.toLowerCase().split(' ')[0]) > -1;
      }) || s.savingsGoals[0];
      var pct = g.goal ? Math.round(g.saved / g.goal * 100) : 0;
      var due = g.due ? " Target date: " + g.due + "." : "";
      return "'" + g.name + "': you've saved " + money(g.saved) + " of " + money(g.goal) + " (" + pct + "%). " + money(g.remaining) + " to go." + due + " Setting aside a little each week keeps this moving.";
    }

    // This week in/out
    if (/(this week|weekly|in and out|income|earn|made)/.test(t)) {
      return "This week you've brought in " + money(s.thisWeek.moneyIn) + " and spent " + money(s.thisWeek.moneyOut) + ", a net of " + money(s.thisWeek.moneyIn - s.thisWeek.moneyOut) + ". " + days + " day" + (days === 1 ? '' : 's') + " left before the week resets.";
    }

    // Where did money go
    if (/(where|what did i spend|recent|transaction|money go)/.test(t)) {
      var outs = (s.recentTransactions || []).filter(function (x) { return x.type !== 'income'; }).slice(0, 4);
      if (!outs.length) return "I don't see any recent spending — nice and quiet.";
      var list = outs.map(function (x) { return x.name + ' ' + money(x.amount) + ' (' + (x.category || 'other') + ')'; }).join(', ');
      return "Your most recent spending: " + list + ". Anything there you'd trim next time?";
    }

    // Fallback
    var wf = tightestBudget(s);
    var hint = wf ? " For example, you've used " + Math.round(wf.b.spentThisWeek / wf.b.weeklyCap * 100) + "% of your " + wf.b.category + " budget." : "";
    return "I can help with your balance, budgets, weekly spending, or savings goals — just ask." + hint;
  }

  /* ----------------------------------------------------------
     THE CHAT UI (replaces the placeholder in app.js)
     ---------------------------------------------------------- */
  function init() {
    var scroll = document.getElementById('c-scroll');
    var input = document.getElementById('c-input');
    var sendBtn = document.getElementById('c-send');
    if (!scroll || !input || !sendBtn) return;
    startChat(scroll, input, sendBtn);
  }

  function startChat(scroll, input, sendBtn) {
    // Seeded opening conversation so the page feels lived-in.
    var msgs = [
      { from: 'coach', text: "Hi Jordan! I'm Coach. Ask me anything about your money — like “How much can I spend on food this week?” or “Am I on track for my savings goal?”" }
    ];
    var busy = false;

    function draw() {
      scroll.innerHTML = msgs.map(function (m) {
        var cls = m.typing ? 'coach typing' : m.from;
        var body = m.typing ? '<span class="dot"></span><span class="dot"></span><span class="dot"></span>' : esc(m.text);
        return '<div class="msg-row ' + m.from + '"><div class="bubble ' + cls + '">' + body + '</div></div>';
      }).join('');
      scroll.scrollTop = scroll.scrollHeight;
    }

    function send() {
      var text = input.value.trim();
      if (!text || busy) return;
      input.value = '';
      msgs.push({ from: 'you', text: text });

      var summary = buildSummary();
      msgs.push({ from: 'coach', typing: true });
      draw();
      busy = true;
      sendBtn.disabled = true;

      // Brief, human-feeling delay before the local reply.
      var reply = answer(text, summary);
      setTimeout(function () {
        msgs.pop(); // remove typing indicator
        msgs.push({ from: 'coach', text: reply });
        draw();
        busy = false;
        sendBtn.disabled = false;
        input.focus();
      }, 650);
    }

    sendBtn.addEventListener('click', send);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); send(); }
    });
    draw();
  }

  /* ---------- expose (same API as the real coach) ---------- */
  window.CoachAI = { init: init, buildSummary: buildSummary, endpointSet: function () { return true; } };
  if (typeof window !== 'undefined') window.__bffCoachSummary = buildSummary;
})();
