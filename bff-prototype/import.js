/* ============================================================
   BFF — BANK STATEMENT IMPORT
   ------------------------------------------------------------
   Adds an "Import from bank" flow to the shared Add-transaction
   dialog: upload a downloaded statement (CSV / OFX / QFX), we
   auto-categorize it, show a preview you can edit, then bulk-add
   the chosen rows into one account (Checking by default).

   This file only ADDS behavior — it never changes app.js or
   data.js. Loaded after app.js on every page.
   ============================================================ */
(function () {
  'use strict';

  function icon(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
  }
  var UPLOAD_GLYPH = '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>';

  /* ============================================================
     STATEMENT PARSING
     ============================================================ */
  /* Merchant keyword -> BFF category. First match wins; anything
     unmatched falls back to "Other" (fixable in the preview). */
  var CATEGORY_RULES = [
    { cat: 'Food', words: ['grocer', 'market', 'supermarket', 'trader joe', 'whole foods', 'safeway', 'kroger', 'aldi', 'costco', 'walmart', 'target', 'restaurant', 'cafe', 'coffee', 'starbucks', 'dunkin', 'mcdonald', 'chipotle', 'pizza', 'burger', 'taco', 'diner', 'deli', 'bakery', 'doordash', 'ubereats', 'uber eats', 'grubhub', 'postmates', 'food'] },
    { cat: 'Transport', words: ['uber', 'lyft', 'gas', 'shell', 'chevron', 'exxon', 'bp ', 'fuel', 'parking', 'transit', 'metro', 'subway ', 'mta', 'bart', 'toll', 'delta', 'united', 'american air', 'southwest', 'airline', 'airlines', 'amtrak', 'car rental', 'hertz', 'enterprise'] },
    { cat: 'Fun', words: ['netflix', 'spotify', 'hulu', 'disney', 'hbo', 'max ', 'youtube', 'apple.com/bill', 'itunes', 'steam', 'playstation', 'xbox', 'nintendo', 'cinema', 'movie', 'amc', 'theater', 'bar ', 'pub', 'brewing', 'concert', 'ticketmaster', 'game', 'entertain'] },
    { cat: 'School', words: ['tuition', 'university', 'college', 'bookstore', 'campus', 'student', 'edu ', 'coursera', 'udemy', 'chegg', 'pearson'] },
    { cat: 'Rent', words: ['rent', 'landlord', 'apartment', 'apt ', 'property mgmt', 'leasing', 'mortgage', 'realty', 'housing'] }
  ];
  function autoCategory(name) {
    var n = (' ' + String(name || '').toLowerCase() + ' ');
    for (var i = 0; i < CATEGORY_RULES.length; i++) {
      var r = CATEGORY_RULES[i];
      for (var j = 0; j < r.words.length; j++) {
        if (n.indexOf(r.words[j]) !== -1) return r.cat;
      }
    }
    return 'Other';
  }

  var MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toISO(y, m, d) {
    if (!y || !m || !d) return null;
    if (y < 100) y += 2000;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    return y + '-' + pad(m) + '-' + pad(d);
  }
  function parseFlexibleDate(raw) {
    if (!raw) return null;
    var s = String(raw).trim().replace(/^["']|["']$/g, '');
    if (!s) return null;
    var m;
    m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    if (m) return toISO(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{4})(\d{2})(\d{2})/);
    if (m && s.length >= 8 && /^\d+$/.test(s.slice(0, 8))) return toISO(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/);
    if (m) {
      var a = +m[1], b = +m[2], y = +m[3];
      if (a > 12 && b <= 12) return toISO(y, b, a);
      return toISO(y, a, b);
    }
    m = s.match(/([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})/);
    if (m && MONTHS[m[1].slice(0, 3).toLowerCase()]) return toISO(+m[3], MONTHS[m[1].slice(0, 3).toLowerCase()], +m[2]);
    m = s.match(/(\d{1,2})\s+([A-Za-z]{3,})\.?\s+(\d{4})/);
    if (m && MONTHS[m[2].slice(0, 3).toLowerCase()]) return toISO(+m[3], MONTHS[m[2].slice(0, 3).toLowerCase()], +m[1]);
    var d = new Date(s);
    if (!isNaN(d.getTime())) return toISO(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return null;
  }

  function parseAmount(raw) {
    if (raw == null) return NaN;
    var s = String(raw).trim();
    if (!s) return NaN;
    var neg = /^\(.*\)$/.test(s) || /-/.test(s) || /\bDR\b/i.test(s);
    var pos = /\bCR\b/i.test(s);
    s = s.replace(/[()]/g, '').replace(/[^0-9.\-]/g, '');
    var v = parseFloat(s);
    if (isNaN(v)) return NaN;
    v = Math.abs(v);
    return (neg && !pos) ? -v : v;
  }

  function splitCSVLine(line, delim) {
    var out = [], cur = '', inQ = false;
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (inQ) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') inQ = false;
        else cur += c;
      } else {
        if (c === '"') inQ = true;
        else if (c === delim) { out.push(cur); cur = ''; }
        else cur += c;
      }
    }
    out.push(cur);
    return out.map(function (x) { return x.trim(); });
  }
  function detectDelimiter(sample) {
    var counts = { ',': 0, ';': 0, '\t': 0 };
    Object.keys(counts).forEach(function (d) { counts[d] = (sample.split(d).length - 1); });
    var best = ',', bestN = -1;
    Object.keys(counts).forEach(function (d) { if (counts[d] > bestN) { bestN = counts[d]; best = d; } });
    return best;
  }
  function findCol(headers, patterns) {
    for (var p = 0; p < patterns.length; p++) {
      for (var i = 0; i < headers.length; i++) {
        if (patterns[p].test(headers[i])) return i;
      }
    }
    return -1;
  }

  function parseCSV(text) {
    var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim() !== ''; });
    if (lines.length < 2) return { rows: [], error: 'This file has no rows to import.' };
    var delim = detectDelimiter(lines[0]);
    var headers = splitCSVLine(lines[0], delim).map(function (h) { return h.toLowerCase(); });

    var dateIdx = findCol(headers, [/^date$/, /trans.*date/, /post.*date/, /date/]);
    var amtIdx = findCol(headers, [/^amount$/, /amount/, /^amt$/]);
    var debitIdx = findCol(headers, [/debit/, /withdraw/, /paid out/, /money out/, /outflow/]);
    var creditIdx = findCol(headers, [/credit/, /deposit/, /paid in/, /money in/, /inflow/]);
    var descIdx = findCol(headers, [/descrip/, /payee/, /merchant/, /name/, /memo/, /detail/, /narrat/, /reference/]);

    var hasHeader = (dateIdx !== -1 || amtIdx !== -1 || descIdx !== -1);
    var start = hasHeader ? 1 : 0;
    if (!hasHeader) { dateIdx = 0; descIdx = 1; amtIdx = 2; }
    if (descIdx === -1) descIdx = headers.length > 1 ? 1 : 0;

    var rows = [];
    for (var i = start; i < lines.length; i++) {
      var f = splitCSVLine(lines[i], delim);
      var date = parseFlexibleDate(f[dateIdx]);
      var name = (f[descIdx] || '').replace(/\s+/g, ' ').trim() || 'Transaction';
      var amount, type;
      if (amtIdx !== -1 && f[amtIdx] != null && f[amtIdx] !== '') {
        var v = parseAmount(f[amtIdx]);
        if (isNaN(v)) continue;
        type = v < 0 ? 'expense' : 'income';
        amount = Math.abs(v);
      } else {
        var deb = debitIdx !== -1 ? Math.abs(parseAmount(f[debitIdx])) : NaN;
        var cred = creditIdx !== -1 ? Math.abs(parseAmount(f[creditIdx])) : NaN;
        if (!isNaN(deb) && deb > 0) { amount = deb; type = 'expense'; }
        else if (!isNaN(cred) && cred > 0) { amount = cred; type = 'income'; }
        else continue;
      }
      if (!date || !amount || amount <= 0) continue;
      rows.push(makeRow(name, amount, type, date));
    }
    if (rows.length === 0) return { rows: [], error: 'Couldn’t find any transactions with a date and amount. Try a different export (CSV works best).' };
    return { rows: rows };
  }

  function parseOFX(text) {
    var rows = [];
    var blocks = text.split(/<STMTTRN>/i).slice(1);
    blocks.forEach(function (b) {
      function tag(name) {
        var m = b.match(new RegExp('<' + name + '>([^<\\r\\n]+)', 'i'));
        return m ? m[1].trim() : '';
      }
      var amt = parseAmount(tag('TRNAMT'));
      if (isNaN(amt) || amt === 0) return;
      var name = (tag('NAME') || tag('MEMO') || 'Transaction').replace(/\s+/g, ' ').trim();
      var date = parseFlexibleDate(tag('DTPOSTED'));
      if (!date) return;
      rows.push(makeRow(name, Math.abs(amt), amt < 0 ? 'expense' : 'income', date));
    });
    if (rows.length === 0) return { rows: [], error: 'No transactions found in this OFX/QFX file.' };
    return { rows: rows };
  }

  function makeRow(name, amount, type, date) {
    return {
      name: name,
      amount: amount,
      type: type,
      date: date,
      tag: type === 'income' ? 'Income' : autoCategory(name),
      include: true
    };
  }

  function parseStatement(filename, text) {
    var lower = (filename || '').toLowerCase();
    if (/\.ofx$|\.qfx$/.test(lower) || /<OFX>/i.test(text) || /<STMTTRN>/i.test(text)) {
      return parseOFX(text);
    }
    return parseCSV(text);
  }
  if (typeof window !== 'undefined') {
    window.__bffParseStatement = parseStatement;
    window.__bffParsePdfLines = parsePdfLines; // test hook for PDF line parsing
  }

  /* ============================================================
     IMPORT UI  (overlay reusing styles.css .overlay/.dialog)
     ============================================================ */
  var fileInput, overlay, parsedRows = [];

  function money(n) {
    var v = Math.abs(Number(n) || 0);
    return '$' + v.toFixed(2).replace(/\.00$/, '');
  }
  function toast(msg) { if (typeof window.showToast === 'function') window.showToast(msg); }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function fmtDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function accounts() {
    return (typeof Store !== 'undefined' && Store.getAccounts) ? Store.getAccounts() : [];
  }

  function ensureUI() {
    if (overlay) return;
    fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv,.ofx,.qfx,.pdf,text/csv,text/plain,application/pdf';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      handleFile(file);
      fileInput.value = '';
    });
    document.body.appendChild(fileInput);

    overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.id = 'bff-import';
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeImport(); });
    document.body.appendChild(overlay);
  }

  function openImport() { ensureUI(); renderIntro(); overlay.classList.add('open'); }
  function closeImport() { if (overlay) overlay.classList.remove('open'); }
  window.openImport = openImport;

  function renderIntro() {
    overlay.innerHTML =
      '<div class="dialog import-dialog">' +
        '<h3>Import from your bank</h3>' +
        '<p class="d-desc">Download your transactions from your bank’s website or app, then upload that file here. We’ll sort and categorize them for you.</p>' +
        '<div class="dialog-body">' +
          '<div class="import-dropzone" id="idz">' +
            icon(UPLOAD_GLYPH) +
            '<div class="idz-title">Choose a statement file</div>' +
            '<div class="idz-sub">CSV, PDF, or OFX / QFX</div>' +
          '</div>' +
          '<p class="import-hint"><strong>Where to get this:</strong> In your bank’s site, open an account, look for <em>Download</em>, <em>Export</em>, or <em>Statements</em>. A <em>CSV</em> reads most accurately; if your bank only offers a <em>PDF</em>, that works too — just double-check the amounts on the next screen.</p>' +
        '</div>' +
        '<div class="dialog-foot">' +
          '<button class="btn btn-outline" id="imp-cancel">Cancel</button>' +
        '</div>' +
      '</div>';

    var dz = overlay.querySelector('#idz');
    dz.addEventListener('click', function () { fileInput.click(); });
    ['dragenter', 'dragover'].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('drag'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('drag'); });
    });
    dz.addEventListener('drop', function (e) {
      var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file) return;
      handleFile(file);
    });
    overlay.querySelector('#imp-cancel').addEventListener('click', closeImport);
  }

  /* Route a chosen file: PDFs go through the (async) PDF reader; every
     other type is plain text we can parse right away. */
  function isPdf(file) {
    return /\.pdf$/i.test(file.name || '') || file.type === 'application/pdf';
  }
  function handleFile(file) {
    if (isPdf(file)) {
      renderLoading();
      var reader = new FileReader();
      reader.onload = function () {
        extractPdfText(reader.result)
          .then(function (lines) { showPreview(parsePdfLines(lines), file.name); })
          .catch(function (err) {
            renderError((err && err.message) ? err.message : 'We couldn’t read that PDF.');
          });
      };
      reader.onerror = function () { renderError('We couldn’t open that file.'); };
      reader.readAsArrayBuffer(file);
      return;
    }
    var r = new FileReader();
    r.onload = function () { showPreview(parseStatement(file.name, String(r.result || '')), file.name); };
    r.onerror = function () { renderError('We couldn’t open that file.'); };
    r.readAsText(file);
  }

  function renderLoading() {
    overlay.innerHTML =
      '<div class="dialog import-dialog">' +
        '<h3>Reading your statement…</h3>' +
        '<div class="dialog-body">' +
          '<div class="import-loading"><span class="import-spin" aria-hidden="true"></span>' +
          '<p>Pulling transactions out of your PDF. This can take a few seconds the first time.</p></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- PDF reading (lazy-loaded pdf.js) ---------- */
  var PDFJS_VER = '3.11.174';
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (loadPdfJs._p) return loadPdfJs._p;
    loadPdfJs._p = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/' + PDFJS_VER + '/pdf.min.js';
      s.onload = function () {
        if (!window.pdfjsLib) { reject(new Error('The PDF reader failed to load.')); return; }
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/' + PDFJS_VER + '/pdf.worker.min.js';
        } catch (e) {}
        resolve(window.pdfjsLib);
      };
      s.onerror = function () { reject(new Error('Couldn’t load the PDF reader. Check your internet connection and try again.')); };
      document.head.appendChild(s);
    });
    return loadPdfJs._p;
  }

  /* Turn a PDF into an array of text lines, page by page. */
  function extractPdfText(arrayBuffer) {
    return loadPdfJs().then(function (pdfjsLib) {
      return pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    }).then(function (pdf) {
      var nums = [];
      for (var i = 1; i <= pdf.numPages; i++) nums.push(i);
      return nums.reduce(function (chain, n) {
        return chain.then(function (lines) {
          return pdf.getPage(n)
            .then(function (page) { return page.getTextContent(); })
            .then(function (tc) { return lines.concat(groupLines(tc.items)); });
        });
      }, Promise.resolve([]));
    });
  }

  /* Group the loose text fragments pdf.js returns into visual lines,
     using their y-position, then left-to-right by x. */
  function groupLines(items) {
    var buckets = [];
    items.forEach(function (it) {
      if (!it.str || !it.str.trim()) return;
      var y = it.transform[5], x = it.transform[4];
      var b = null;
      for (var i = 0; i < buckets.length; i++) {
        if (Math.abs(buckets[i].y - y) <= 2.5) { b = buckets[i]; break; }
      }
      if (!b) { b = { y: y, parts: [] }; buckets.push(b); }
      b.parts.push({ x: x, s: it.str });
    });
    buckets.sort(function (a, b) { return b.y - a.y; }); // top of page first
    return buckets.map(function (b) {
      return b.parts.sort(function (p, q) { return p.x - q.x; })
        .map(function (p) { return p.s; }).join(' ').replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
  }

  /* Best-effort parse of statement lines: a line with a date and a
     money amount becomes a transaction. Sign is inferred from
     parentheses / minus signs; the review screen lets the user flip
     anything we get wrong. */
  /* Matches money either comma-grouped (1,500.00) or plain (1500.00). A two
     decimal-place amount is required so we never grab account/reference/auth
     numbers (which are long integer runs with no decimal point). */
  var PDF_MONEY_RE = /(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}/g;
  /* A transaction row starts with a month-abbreviation date, e.g. "Jun 22".
     Many US bank PDFs (US Bank, Chase, Wells Fargo statement views) print the
     day like this and put the year only in the statement-period header. */
  var PDF_ROW_DATE_RE = /^((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)\.?\s+(\d{1,2})\b/i;
  /* A "detail" continuation line — the second/third line of a transaction that
     carries reference/auth codes and (often) the real merchant name. We only
     merge a following line into a transaction if it looks like one of these,
     which keeps page footers and disclosure prose out of the description. */
  var PDF_DETAIL_RE = /(\bREF\s*[#=]|\bREF\s+\d|\bOn\s+\d{6}\b|\bPMT\s*ID|\bID=|CASHOUT|BANK\s*XFER|PAYPAL|MAESTERM|ILNKILNK)/i;

  /* Work out which calendar year a bare "Jun 22" belongs to, using the full
     dates printed in the statement (period header, ending-balance line, etc.). */
  function pdfStatementYears(lines) {
    var full = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})\b/gi;
    var found = [], m;
    (lines || []).forEach(function (l) {
      full.lastIndex = 0;
      while ((m = full.exec(l))) {
        found.push({ mon: MONTHS[m[1].slice(0, 3).toLowerCase()], year: +m[3] });
      }
    });
    if (!found.length) {
      var y = new Date().getFullYear();
      return { start: { mon: 1, year: y }, end: { mon: 12, year: y } };
    }
    found.sort(function (a, b) { return (a.year - b.year) || (a.mon - b.mon); });
    return { start: found[0], end: found[found.length - 1] };
  }
  function pdfYearForMonth(mon, sy) {
    if (sy.start.year === sy.end.year) return sy.end.year;
    // Statement crosses a year boundary (e.g. Dec–Jan): later months belong to
    // the start year, earlier months to the end year.
    return (mon >= sy.start.mon) ? sy.start.year : sy.end.year;
  }

  /* Turn a messy statement description (line 1 + any detail lines) into
     something readable that also still contains the merchant keywords the
     auto-categorizer looks for (DOORDASH, VENMO, TARGET, …). */
  function pdfCleanDesc(s) {
    return String(s || '')
      .replace(/\bRef\s*Number\b/gi, ' ')
      .replace(/\bREF\s*[#=]\s*\w+/gi, ' ')
      .replace(/\bREF\s+\d+\b/gi, ' ')
      .replace(/\bPMT\s*ID=?\w+/gi, ' ')
      .replace(/\bID=\w+/gi, ' ')
      .replace(/\bOn\s+\d{6}\b/gi, ' ')
      .replace(/\bOn\s+\d{2}\/\d{2}\/\d{2}\b/gi, ' ')
      .replace(/\bDebit\s+Purchase\b/gi, ' ')
      .replace(/\bElectronic\s+Deposit\s+From\b/gi, ' ')
      .replace(/\bElectronic\s+Withdrawal\s+To\b/gi, ' ')
      .replace(/\bMobile\s+Banking\s+Transfer\s+(To|From)\s+Account\b/gi, 'Transfer')
      .replace(/\bTransfer\s+(To|From)\s+Account\b/gi, 'Transfer')
      .replace(/\bZelle\s+Instant\s+PMT\s+To\b/gi, 'Zelle to')
      .replace(/-?\s*\bVISA\b/gi, ' ')
      .replace(/\bMAESTERM\b/gi, ' ')
      .replace(/\bILNKILNK\b/gi, ' ')
      .replace(/\$?\s?[\d,]+\.\d{2}\b/g, ' ')      // any money-shaped token (amount already captured)
      .replace(/\b\d{3}-\d{3,4}-?\d{0,4}\b/g, ' ') // phone / merchant service numbers
      .replace(/\d{5,}/g, ' ')                     // auth / account / ref runs (even glued to letters)
      .replace(/\b\d{6}\b/g, ' ')
      .replace(/\bCA\b/g, ' ')                     // trailing state code
      .replace(/[*|•]+/g, ' ')
      .replace(/\s+-\s+/g, ' ')                    // stray hyphen separators
      .replace(/^[\s\-]+|[\s\-]+$/g, '')           // leading/trailing dashes & space
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  /* Section-aware statement parser. Walks the extracted lines top-to-bottom,
     tracking which section we're in (deposits => income, withdrawals =>
     expense) because US-style statements list every amount as a positive
     number and only the section heading tells you the direction. */
  function parsePdfLines(lines) {
    lines = lines || [];
    var sy = pdfStatementYears(lines);
    var rows = [];
    var section = null;   // 'income' | 'expense' | null
    var current = null;   // the row we're currently attaching detail lines to
    var sawSection = false;

    function finalize(row) {
      if (!row) return;
      var desc = pdfCleanDesc(row._desc);
      if (!desc) desc = (row.type === 'income' ? 'Deposit' : 'Withdrawal');
      row.name = desc;
      row.tag = row.type === 'income' ? 'Income' : autoCategory(desc);
      delete row._desc;
    }

    lines.forEach(function (raw) {
      var line = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!line) { finalize(current); current = null; return; }

      // Section boundaries. Order matters: catch "Total …" before "Deposits".
      if (/^(Total\b|Balance\s+Summary|Account\s+Summary|Beginning\s+Balance|Ending\s+Balance)/i.test(line)) {
        finalize(current); current = null; section = null; return;
      }
      if (/^Deposits\s*\/\s*Credits/i.test(line)) {
        finalize(current); current = null; section = 'income'; sawSection = true; return;
      }
      if (/^(Card\s+Withdrawals|Other\s+Withdrawals|Withdrawals|Checks?\s+Paid)/i.test(line)) {
        finalize(current); current = null; section = 'expense'; sawSection = true; return;
      }
      // Column header / page furniture: close any open row, don't parse.
      if (/^(Date\s+Description|Card\s+Number|Page\s+\d+\s+of|Uni-Statement|Account\s+Number|U\.S\.\s*Bank|Member\s+FDIC)/i.test(line)) {
        finalize(current); current = null; return;
      }

      if (!section) return; // outside a transaction section — ignore

      var dm = line.match(PDF_ROW_DATE_RE);
      if (dm) {
        var mon = MONTHS[dm[1].slice(0, 3).toLowerCase()];
        var day = +dm[2];
        var date = toISO(pdfYearForMonth(mon, sy), mon, day);
        var rest = line.slice(dm[0].length);
        var money = rest.match(PDF_MONEY_RE);
        if (!date || !money || !money.length) {
          // A dated line with no real amount (e.g. "Jun 17, 2026" header text)
          // — not a transaction; close the previous row.
          finalize(current); current = null; return;
        }
        finalize(current);
        var amt = parseAmount(money[0]); // first amount = the transaction (any balance comes later)
        if (isNaN(amt) || amt === 0) { current = null; return; }
        current = {
          amount: Math.abs(amt),
          type: section,
          date: date,
          include: true,
          _desc: rest
        };
        rows.push(current);
        return;
      }

      // Not a dated line: only merge it in if it's a recognizable detail line
      // AND we have an open transaction. Anything else closes the row so page
      // footers / disclosures never leak into a description.
      if (current && PDF_DETAIL_RE.test(line)) {
        current._desc += ' ' + line;
      } else {
        finalize(current); current = null;
      }
    });
    finalize(current);

    if (!rows.length) {
      return { rows: [], error: 'We couldn’t find transactions in this PDF. Bank PDFs vary a lot — if it’s a scanned image (a photo of a statement) we can’t read it. A CSV export reads most reliably.' };
    }
    return {
      rows: rows,
      note: sawSection
        ? 'Read from a PDF statement. Deposits are marked as income and withdrawals as spending — tap any amount to flip it if needed, and double-check a couple.'
        : 'This came from a PDF, so amounts and income/spending may need a quick check. Tap an amount to switch it between spending and income.'
    };
  }

  function showPreview(res, filename) {
    if (res.error) { renderError(res.error); return; }
    parsedRows = res.rows;

    var cats = (typeof Store !== 'undefined' && Store.getCategoryNames) ? Store.getCategoryNames()
      : ((typeof Store !== 'undefined' && Store.CATEGORIES) ? Store.CATEGORIES : ['Food', 'Transport', 'Fun', 'School', 'Rent', 'Other']);
    var accts = accounts();
    var want = window.__homeSelectedAccount;
    var acctOpts = accts.map(function (a) {
      return '<option value="' + a.id + '"' + (a.id === want ? ' selected' : '') + '>' + escapeHtml(a.name) + '</option>';
    }).join('');

    overlay.innerHTML =
      '<div class="dialog import-dialog">' +
        '<h3>Review before importing</h3>' +
        '<p class="d-desc">From <strong>' + escapeHtml(filename || 'your file') + '</strong>. Uncheck anything you don’t want, and fix a category if we guessed wrong.</p>' +
        (res.note ? '<p class="import-note">' + escapeHtml(res.note) + '</p>' : '') +
        (accts.length > 1 ? '<label class="field import-acct"><span class="lbl">Import into</span><select class="input" id="imp-acct">' + acctOpts + '</select></label>' : '') +
        '<div class="import-summary" id="imp-summary"></div>' +
        '<ul class="import-list"></ul>' +
        '<div class="dialog-foot">' +
          '<button class="btn btn-outline" id="imp-back">Back</button>' +
          '<button class="btn btn-primary" id="imp-confirm">Import <span id="imp-count">' + parsedRows.length + '</span></button>' +
        '</div>' +
      '</div>';

    var listEl = overlay.querySelector('.import-list');

    function updateCount() {
      var n = listEl.querySelectorAll('input[type="checkbox"]:checked').length;
      overlay.querySelector('#imp-count').textContent = n;
      overlay.querySelector('#imp-confirm').disabled = n === 0;
    }

    function renderSummary() {
      var dates = parsedRows.map(function (r) { return r.date; }).sort();
      var range = dates.length ? (fmtDate(dates[0]) + ' – ' + fmtDate(dates[dates.length - 1])) : '';
      var inc = parsedRows.filter(function (r) { return r.type === 'income'; }).length;
      var exp = parsedRows.length - inc;
      overlay.querySelector('#imp-summary').innerHTML =
        '<span class="import-pill">' + parsedRows.length + ' found</span>' +
        '<span class="import-pill">' + exp + ' spending</span>' +
        '<span class="import-pill">' + inc + ' income</span>' +
        (range ? '<span class="import-pill">' + range + '</span>' : '');
    }

    function renderList() {
      listEl.innerHTML = parsedRows.map(function (r, i) {
        var opts = cats.map(function (c) {
          return '<option value="' + c + '"' + (c === r.tag ? ' selected' : '') + '>' + c + '</option>';
        }).join('');
        var isInc = r.type === 'income';
        return '<li class="import-row' + (r.include === false ? ' excluded' : '') + '" data-i="' + i + '">' +
          '<input type="checkbox"' + (r.include === false ? '' : ' checked') + ' aria-label="Include ' + escapeHtml(r.name) + '">' +
          '<div style="min-width:0">' +
            '<div class="ir-name">' + escapeHtml(r.name) + '</div>' +
            '<div class="ir-meta">' + fmtDate(r.date) + (isInc ? ' · Income' : '') + '</div>' +
          '</div>' +
          '<div class="ir-right">' +
            (isInc ? '' : '<select class="ir-cat">' + opts + '</select>') +
            '<button type="button" class="ir-amt' + (isInc ? ' pos' : '') + '" title="Tap to switch between spending and income">' +
              (isInc ? '+' : '−') + money(r.amount) + '</button>' +
          '</div>' +
        '</li>';
      }).join('');

      listEl.querySelectorAll('.import-row').forEach(function (row) {
        var i = +row.dataset.i;
        var cb = row.querySelector('input[type="checkbox"]');
        cb.addEventListener('change', function () {
          parsedRows[i].include = cb.checked;
          row.classList.toggle('excluded', !cb.checked);
          updateCount();
        });
        var sel = row.querySelector('.ir-cat');
        if (sel) sel.addEventListener('change', function () { parsedRows[i].tag = sel.value; });
        var amtBtn = row.querySelector('.ir-amt');
        if (amtBtn) amtBtn.addEventListener('click', function () {
          var r = parsedRows[i];
          if (r.type === 'income') {
            r.type = 'expense';
            r.tag = autoCategory(r.name);
          } else {
            r.type = 'income';
            r.tag = 'Income';
          }
          renderList();
          renderSummary();
        });
      });
    }

    renderSummary();
    renderList();
    overlay.querySelector('#imp-back').addEventListener('click', renderIntro);
    overlay.querySelector('#imp-confirm').addEventListener('click', confirmImport);
  }

  function confirmImport() {
    var chosen = parsedRows.filter(function (r) { return r.include; }).map(function (r) {
      return { name: r.name, amount: r.amount, tag: r.tag, type: r.type, date: r.date };
    });
    if (chosen.length === 0) return;
    var acctSel = overlay.querySelector('#imp-acct');
    var acctId = acctSel ? acctSel.value : null;
    if (typeof Store !== 'undefined' && typeof Store.importTransactions === 'function') {
      Store.importTransactions(chosen, acctId);
    }
    closeImport();
    toast('Imported ' + chosen.length + ' transaction' + (chosen.length === 1 ? '' : 's'));
    if (typeof window.rerenderPage === 'function') window.rerenderPage();
  }

  function renderError(msg) {
    overlay.innerHTML =
      '<div class="dialog import-dialog">' +
        '<h3>We couldn’t read that file</h3>' +
        '<div class="dialog-body"><p class="import-error">' + escapeHtml(msg) + '</p>' +
        '<p class="import-hint">Tip: most banks let you export as <strong>CSV</strong>, which works best here. Make sure the file includes a date, a description, and an amount column.</p></div>' +
        '<div class="dialog-foot">' +
          '<button class="btn btn-outline" id="imp-back">Try another file</button>' +
        '</div>' +
      '</div>';
    overlay.querySelector('#imp-back').addEventListener('click', renderIntro);
  }

  /* Add an "Import from bank" button into the shared Add-transaction
     dialog (which app.js already builds). */
  function wireAddDialog() {
    var addOverlay = document.getElementById('add-dialog');
    if (!addOverlay) return;
    var body = addOverlay.querySelector('.dialog-body');
    if (!body || body.querySelector('.import-launch')) return;

    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="import-or">or</div>' +
      '<button type="button" class="import-launch">' + icon(UPLOAD_GLYPH) + ' Import from bank</button>';
    body.appendChild(wrap);
    wrap.querySelector('.import-launch').addEventListener('click', function () {
      if (typeof window.closeAdd === 'function') window.closeAdd();
      openImport();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body.dataset.page;
    if (page === 'login') return;
    if (typeof Store === 'undefined' || !Store.currentUser || !Store.currentUser()) return;
    wireAddDialog();
  });
})();
