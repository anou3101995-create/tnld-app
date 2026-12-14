/* Manual Inv module (round 17, L3).
 * Reproduces the old Manual Inv 30.09.19 paper: header, Super95/Regular91/Diesel table,
 * warehouse stock block, driver line. No price or quantity is invented. */
(function (global) {
  'use strict';

  var PRODUCTS = ['Super95', 'Regular91', 'Diesel'];
  var NF = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  var styleDone = false;

  function fmt(n) { return n === null || n === undefined || isNaN(n) ? '—' : NF.format(n); }
  function num(v) {
    if (v === null || v === undefined) return null;
    var s = String(v).replace(/,/g, '').trim();
    if (!s) return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function isoFromDate(s) {
    var m = String(s || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : '';
  }
  function yearBad(s) {
    var m = String(s || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    return m && Number(m[3]) !== 2026 ? m[3] : null;
  }

  function style() {
    if (styleDone || document.getElementById('mod-manual-style')) return;
    styleDone = true;
    var css = document.createElement('style');
    css.id = 'mod-manual-style';
    css.textContent = [
      '.mod-manual{--ink:#1f2937;--mut:#6b7280;--line:#e5e7eb;--teal:#0f766e;font-size:15px;color:var(--ink)}',
      '.mod-manual .mn-card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:14px}',
      '.mod-manual h2{font-size:18px;margin:0 0 4px}',
      '.mod-manual .mn-sub{color:var(--mut);font-size:13px;margin:0 0 12px}',
      '.mod-manual .mn-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px 14px}',
      '.mod-manual label.mn-f{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}',
      '.mod-manual .mn-f input{padding:7px 9px;border:1px solid #d1d5db;border-radius:8px;font:inherit;font-size:14px;color:var(--ink);background:#fff;min-width:0}',
      '.mod-manual .mn-f input.is-bad{border-color:#dc2626;background:#fef2f2}',
      '.mod-manual .mn-wrap{overflow-x:auto}',
      '.mod-manual table{border-collapse:collapse;width:100%;min-width:520px}',
      '.mod-manual th,.mod-manual td{border-bottom:1px solid var(--line);padding:6px;text-align:left;font-size:13px}',
      '.mod-manual th{color:var(--mut);font-weight:600;white-space:nowrap}',
      '.mod-manual td input{width:100%;box-sizing:border-box;padding:5px 6px;border:1px solid #d1d5db;border-radius:6px;font:inherit;font-size:13px;min-width:70px}',
      '.mod-manual th.num,.mod-manual td.num{text-align:right;font-variant-numeric:tabular-nums}',
      '.mod-manual .mn-total{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:14px}',
      '.mod-manual .mn-box{border:1px solid var(--line);border-radius:8px;padding:10px}',
      '.mod-manual .mn-box span{display:block;color:var(--mut);font-size:12px}',
      '.mod-manual .mn-box strong{font-size:16px;font-variant-numeric:tabular-nums}',
      '.mod-manual .mn-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.mod-manual .mn-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}',
      '.mod-manual .mn-btn.primary{background:var(--teal);border-color:var(--teal);color:#fff;font-weight:600}',
      '.mod-manual .mn-list{list-style:none;margin:0;padding:0}',
      '.mod-manual .mn-list li{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0}',
      '.mod-manual .mn-list small{color:var(--mut)}',
      '.mod-manual .mn-miss{list-style:none;margin:8px 0 0;padding:0;font-size:13px;color:#7c2d12}',
      '.mod-manual .mn-note{background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:10px;font-size:13px;color:#7c2d12;margin-top:10px}',
      '.mod-manual .mn-chip{display:inline-block;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:700;color:#fff;background:#b45309}',
      '.mod-manual td.is-bad{background:#fef2f2;color:#b91c1c;font-weight:600}',
      '.mod-manual .mn-split{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:16px;align-items:start}',
      '.mod-manual .mn-sheet{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px 18px 14px;color:#111827}',
      '.mod-manual .mn-sheet h3{font-size:16px;margin:0 0 2px}',
      '.mod-manual .mn-sheet .mn-doc-sub{font-size:12px;color:#4b5563;margin:0 0 12px}',
      '.mod-manual .mn-sheet table{width:100%;min-width:0;border-collapse:collapse}',
      '.mod-manual .mn-sheet th,.mod-manual .mn-sheet td{border:1px solid #94a3b8;padding:5px 6px;font-size:12.5px}',
      '.mod-manual .mn-sheet th{background:#f1f5f9;color:#334155;font-weight:600}',
      '.mod-manual .mn-sheet .mn-hdr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;margin-bottom:12px;font-size:12.5px}',
      '.mod-manual .mn-sheet .mn-hdr b{font-weight:600;display:block;color:#111827}',
      '.mod-manual .mn-sheet .mn-hdr span{color:#4b5563}',
      '.mod-manual .mn-sheet .mn-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px;font-size:12px;color:#4b5563;text-align:center}',
      '.mod-manual .mn-sheet .mn-sign div{border-top:1px solid #94a3b8;padding-top:6px;min-height:44px}',
      '.mod-manual .mn-sheet .mn-blank{color:#cbd5e1}',
      '@media(max-width:900px){.mod-manual .mn-split{grid-template-columns:1fr}}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function blank() {
    return {
      docNo: '', date: '', customer: '', deliveryDate: '', fillTime: '', plate: '', driver: '',
      vatRate: '', remark: '', receiver: '',
      lines: PRODUCTS.map(function (p) { return { product: p, qty: '', price: '', shortage: '' }; }),
      stock: PRODUCTS.map(function (p) { return { product: p, before: '', in: '', out: '' }; })
    };
  }

  function totals(d) {
    var missing = [], qty = 0, seenQty = 0, subtotal = 0, priced = 0;
    d.lines.forEach(function (line, i) {
      var q = num(line.qty), p = num(line.price);
      if (q !== null) { qty += q; seenQty += 1; }
      if (q !== null && p !== null) { subtotal += q * p; priced += 1; }
      else if (q !== null) missing.push(line.product + ': ລາຄາ/ລິດ');
    });
    var vatRate = num(d.vatRate);
    var vat = vatRate === null || !priced ? null : subtotal * vatRate / 100;
    var base = [];
    if (!d.docNo) base.push('ເລກໃບຈ່າຍ');
    if (!d.date) base.push('ວັນທີ');
    if (!d.customer) base.push('ລູກຄ້າ');
    if (!d.plate) base.push('ປ້າຍລົດ');
    if (!d.driver) base.push('ຊື່ຄົນຂັບ');
    d.stock.forEach(function (s) {
      if (num(s.before) === null && num(s.in) === null && num(s.out) === null) return;
      if (num(s.before) === null || num(s.in) === null || num(s.out) === null) {
        base.push('ສາງ ' + s.product + ': ຕ້ອງມີ ກ່ອນ/ຮັບ/ຈ່າຍ ຄົບ');
      }
    });
    return { qty: seenQty ? qty : null, subtotal: priced ? subtotal : null, vat: vat, grand: vat === null ? null : subtotal + vat, missing: base.concat(missing) };
  }

  function mount(root) {
    if (!global.TNLDStore) {
      root.textContent = '';
      root.appendChild(el('p', null, 'ບໍ່ພົບບ່ອນເກັບຂໍ້ມູນ (TNLDStore)'));
      return;
    }
    style();
    root.classList.add('mod-manual');
    root.textContent = '';

    var state = { doc: blank(), editingId: null, refs: [] };
    var wrap = el('div');
    root.appendChild(wrap);

    var head = el('div', 'mn-card');
    head.appendChild(el('h2', null, 'Manual Inv'));
    head.appendChild(el('p', 'mn-sub', 'ໂຄງຕາມ Manual Inv 30.09.19: ຫົວ, ຕາຕະລາງ Super95/Regular91/Diesel, ສ່ວນສາງ, ລາຍເຊັນຄົນຂັບ. ລາຄາ ແລະ VAT ກອກເອງ.'));
    wrap.appendChild(head);

    var formCard = el('div', 'mn-card');
    wrap.appendChild(formCard);
    var listCard = el('div', 'mn-card');
    wrap.appendChild(listCard);

    function field(parent, label, key) {
      var l = el('label', 'mn-f');
      l.appendChild(el('span', null, label));
      var input = el('input');
      input.value = state.doc[key] || '';
      input.addEventListener('input', function () { state.doc[key] = input.value; recalc(); });
      l.appendChild(input);
      parent.appendChild(l);
      return input;
    }

    function drawForm() {
      formCard.textContent = '';
      var split = el('div', 'mn-split');
      var sheet = el('div', 'mn-sheet');
      var paper = el('div');
      sheet.appendChild(paper);
      var panel = el('div', 'mn-panel');
      split.appendChild(sheet); split.appendChild(panel);
      formCard.appendChild(split);
      state.paper = paper;
      var d = state.doc;
      panel.appendChild(el('h2', null, 'ໃບຈ່າຍ: ' + (d.docNo || '—')));
      var grid = el('div', 'mn-grid');
      field(grid, 'ເລກໃບຈ່າຍ', 'docNo');
      var di = field(grid, 'ວັນທີ (d.m.yyyy)', 'date');
      field(grid, 'ລູກຄ້າ', 'customer');
      field(grid, 'ວັນສົ່ງ', 'deliveryDate');
      field(grid, 'ເວລາຕື່ມ', 'fillTime');
      field(grid, 'ປ້າຍລົດ', 'plate');
      field(grid, 'ຊື່ຄົນຂັບ', 'driver');
      field(grid, 'VAT %', 'vatRate');
      di.addEventListener('input', function () { di.classList.toggle('is-bad', !!yearBad(d.date)); di.title = yearBad(d.date) ? 'ປີ ' + yearBad(d.date) + ' ບໍ່ແມ່ນ 2026' : ''; });
      panel.appendChild(grid);

      panel.appendChild(el('h3', null, 'ຈຳນວນ ແລະ ລາຄາ'));
      var wrapT = el('div', 'mn-wrap');
      var t = el('table');
      var thead = el('thead'), trh = el('tr');
      ['ສິນຄ້າ', 'ລິດ', 'ລາຄາ/ລິດ (₭)', 'Amount (₭)', 'ຂາດ/ເກີນ (ລິດ)'].forEach(function (x, i) {
        trh.appendChild(el('th', i >= 1 && i <= 3 ? 'num' : '', x));
      });
      thead.appendChild(trh); t.appendChild(thead);
      var tbody = el('tbody');
      state.refs = [];
      d.lines.forEach(function (line) {
        var tr = el('tr');
        tr.appendChild(el('td', null, line.product));
        var ref = {};
        ['qty', 'price', 'shortage'].forEach(function (key) {
          var td = el('td', key === 'shortage' ? '' : 'num');
          var inp = el('input');
          inp.value = line[key] || '';
          inp.inputMode = 'decimal';
          inp.addEventListener('input', function () { line[key] = inp.value; recalc(); });
          td.appendChild(inp); tr.appendChild(td);
          ref[key] = inp;
        });
        ref.amount = el('td', 'num'); tr.appendChild(ref.amount);
        state.refs.push(ref);
        tbody.appendChild(tr);
      });
      t.appendChild(tbody); wrapT.appendChild(t); panel.appendChild(wrapT);

      panel.appendChild(el('h3', null, 'ສ່ວນສາງ'));
      var wrapS = el('div', 'mn-wrap');
      var ts = el('table');
      var th2 = el('thead'), tr2 = el('tr');
      ['ສິນຄ້າ', 'ກ່ອນ', 'ຮັບ', 'ຈ່າຍ', 'ຄົງເຫຼືອ'].forEach(function (x, i) { tr2.appendChild(el('th', i >= 1 ? 'num' : '', x)); });
      th2.appendChild(tr2); ts.appendChild(th2);
      var tb2 = el('tbody');
      state.stockRefs = [];
      d.stock.forEach(function (s) {
        var tr = el('tr');
        tr.appendChild(el('td', null, s.product));
        var ref = {};
        ['before', 'in', 'out'].forEach(function (key) {
          var td = el('td', 'num');
          var inp = el('input');
          inp.value = s[key] || '';
          inp.inputMode = 'decimal';
          inp.addEventListener('input', function () { s[key] = inp.value; recalc(); });
          td.appendChild(inp); tr.appendChild(td);
          ref[key] = inp;
        });
        ref.balance = el('td', 'num'); tr.appendChild(ref.balance);
        state.stockRefs.push(ref);
        tb2.appendChild(tr);
      });
      ts.appendChild(tb2); wrapS.appendChild(ts); panel.appendChild(wrapS);

      var totalBox = el('div', 'mn-total');
      function box(label) {
        var b = el('div', 'mn-box');
        b.appendChild(el('span', null, label));
        var s = el('strong', null, '—');
        b.appendChild(s); totalBox.appendChild(b); return s;
      }
      state.tQty = box('ລວມ ລິດ');
      state.tSub = box('ລວມເງິນ');
      state.tVat = box('VAT');
      state.tGrand = box('ລວມທັງໝົດ');
      sheet.appendChild(totalBox);
      panel.appendChild(el('div', 'mn-note', 'ບໍ່ມີລາຄາ, ຈຳນວນ ຫຼື ຊື່ສາງໃດຖືກເຕີມເອງ. ຊ່ອງທີ່ຂາດຈະຢູ່ໃນລາຍການຂ້າງລຸ່ມ.'));

      var acts = el('div', 'mn-acts');
      var save = el('button', 'mn-btn primary', state.editingId ? 'ບັນທຶກການແກ້' : 'ບັນທຶກ');
      save.type = 'button';
      save.addEventListener('click', function () {
        var tt = totals(state.doc);
        var doc = JSON.parse(JSON.stringify(state.doc));
        doc.id = state.editingId || undefined;
        doc.litres30 = tt.qty;
        doc.litres15 = null;
        doc.lossGain = null;
        doc.dateISO = isoFromDate(doc.date);
        global.TNLDStore.save('manual', doc);
        state.editingId = null;
        drawList(); drawForm();
      });
      var reset = el('button', 'mn-btn', 'ລ້າງຟອມ');
      reset.type = 'button';
      reset.addEventListener('click', function () { state.doc = blank(); state.editingId = null; drawForm(); });
      var ex = el('button', 'mn-btn', 'ໃສ່ຕົວຢ່າງໂຄງ');
      ex.type = 'button';
      ex.title = 'ໂຄງເອກະສານເທົ່ານັ້ນ — ບໍ່ມີລາຄາ/ຈຳນວນຈິງ';
      ex.addEventListener('click', function () {
        state.doc = blank();
        state.doc.customer = 'ລູກຄ້າ (ຕົວຢ່າງ)';
        state.doc.fillTime = '08:00';
        state.doc.remark = 'ຕົວຢ່າງໂຄງ — ບໍ່ມີລາຄາ/ຈຳນວນຈິງ';
        state.editingId = null;
        drawForm();
      });
      acts.appendChild(save); acts.appendChild(reset); acts.appendChild(ex);
      panel.appendChild(acts);

      var miss = el('ul', 'mn-miss');
      miss.id = 'mn-missing';
      panel.appendChild(miss);
      recalc();
    }

    function renderSheet() {
      var paper = state.paper;
      if (!paper) return;
      var d = state.doc, tt = totals(d);
      paper.textContent = '';
      paper.appendChild(el('h3', null, 'MANUAL INVOICE · ໃບຈ່າຍນ້ຳມັນ'));
      paper.appendChild(el('p', 'mn-doc-sub', 'ຮູບແບບຕາມ Manual Inv 30.09.19 — ຫົວ, ຕາຕະລາງສິນຄ້າ 3 ຊະນິດ, ສ່ວນສາງ, ລາຍເຊັນ'));

      var hdr = el('div', 'mn-hdr');
      function kv(label, value) {
        var w = el('div');
        w.appendChild(el('span', null, label));
        var b = el('b', null, value || '·');
        if (!value) b.className = 'mn-blank';
        w.appendChild(b);
        hdr.appendChild(w);
      }
      kv('ເລກໃບຈ່າຍ', d.docNo);
      kv('ວັນທີ', d.date);
      kv('ລູກຄ້າ', d.customer);
      kv('ວັນສົ່ງ', d.deliveryDate);
      kv('ເວລາຕື່ມ', d.fillTime);
      kv('ປ້າຍລົດ', d.plate);
      kv('ຊື່ຄົນຂັບ', d.driver);
      paper.appendChild(hdr);

      var t = el('table');
      var thead = el('thead'), trh = el('tr');
      ['ສິນຄ້າ', 'ລິດ', 'ລາຄາ/ລິດ', 'Amount', 'ຂາດ/ເກີນ'].forEach(function (x) { trh.appendChild(el('th', null, x)); });
      thead.appendChild(trh); t.appendChild(thead);
      var tbody = el('tbody');
      d.lines.forEach(function (line) {
        var q = num(line.qty), p = num(line.price);
        var tr = el('tr');
        tr.appendChild(el('td', null, line.product));
        tr.appendChild(el('td', null, q === null ? '·' : fmt(q)));
        tr.appendChild(el('td', null, p === null ? '·' : fmt(p)));
        tr.appendChild(el('td', null, q !== null && p !== null ? fmt(q * p) : '·'));
        tr.appendChild(el('td', null, line.shortage ? String(line.shortage) : '·'));
        tbody.appendChild(tr);
      });
      t.appendChild(tbody);
      paper.appendChild(t);
      paper.appendChild(el('p', 'mn-doc-sub',
        'ລວມ ' + (tt.qty === null ? '·' : fmt(tt.qty) + ' ລິດ') +
        ' · ເງິນ ' + (tt.subtotal === null ? '·' : fmt(tt.subtotal) + ' ₭') +
        ' · VAT ' + (tt.vat === null ? '·' : fmt(tt.vat) + ' ₭') +
        ' · ລວມທັງໝົດ ' + (tt.grand === null ? '·' : fmt(tt.grand) + ' ₭')));

      var ts = el('table');
      var th2 = el('thead'), tr2 = el('tr');
      ['ສາງ · ສິນຄ້າ', 'ກ່ອນ', 'ຮັບ', 'ຈ່າຍ', 'ຄົງເຫຼືອ'].forEach(function (x) { tr2.appendChild(el('th', null, x)); });
      th2.appendChild(tr2); ts.appendChild(th2);
      var tb2 = el('tbody');
      d.stock.forEach(function (s) {
        var b = num(s.before), inn = num(s.in), out = num(s.out);
        var bal = b === null || inn === null || out === null ? null : b + inn - out;
        var tr = el('tr');
        tr.appendChild(el('td', null, s.product));
        tr.appendChild(el('td', null, b === null ? '·' : fmt(b)));
        tr.appendChild(el('td', null, inn === null ? '·' : fmt(inn)));
        tr.appendChild(el('td', null, out === null ? '·' : fmt(out)));
        tr.appendChild(el('td', null, bal === null ? '·' : fmt(bal)));
        tb2.appendChild(tr);
      });
      ts.appendChild(tb2);
      paper.appendChild(ts);

      var sign = el('div', 'mn-sign');
      ['ຜູ້ສົ່ງ', 'ຜູ້ຮັບ', 'ຄົນຂັບ'].forEach(function (x) { sign.appendChild(el('div', null, x)); });
      paper.appendChild(sign);
    }

    function recalc() {
      var d = state.doc, tt = totals(d);
      d.lines.forEach(function (line, i) {
        var ref = state.refs[i] || {};
        var q = num(line.qty), p = num(line.price);
        if (ref.amount) ref.amount.textContent = q !== null && p !== null ? fmt(q * p) : (q !== null ? 'ຂາດ' : '');
      });
      d.stock.forEach(function (s, i) {
        var ref = state.stockRefs[i] || {};
        var b = num(s.before), inn = num(s.in), out = num(s.out);
        var bal = b === null || inn === null || out === null ? null : b + inn - out;
        if (ref.balance) {
          ref.balance.textContent = bal === null ? '—' : fmt(bal);
          ref.balance.classList.toggle('is-bad', bal !== null && bal < 0);
        }
      });
      state.tQty.textContent = tt.qty === null ? '—' : fmt(tt.qty) + ' ລິດ';
      state.tSub.textContent = tt.subtotal === null ? '—' : fmt(tt.subtotal) + ' ₭';
      state.tVat.textContent = tt.vat === null ? '—' : fmt(tt.vat) + ' ₭';
      state.tGrand.textContent = tt.grand === null ? '—' : fmt(tt.grand) + ' ₭';
      var miss = document.getElementById('mn-missing');
      if (miss) {
        miss.textContent = '';
        if (!tt.missing.length) miss.appendChild(el('li', null, 'ຄົບທຸກຊ່ອງທີ່ຈຳເປັນ'));
        else tt.missing.slice(0, 12).forEach(function (m) { miss.appendChild(el('li', null, '· ' + m)); });
      }
      renderSheet();
    }

    function drawList() {
      listCard.textContent = '';
      listCard.appendChild(el('h2', null, 'ເອກະສານທີ່ບັນທຶກແລ້ວ'));
      var docs = global.TNLDStore.list('manual').slice().sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      if (!docs.length) {
        listCard.appendChild(el('p', 'mn-sub', 'ຍັງບໍ່ມີເອກະສານ.'));
        return;
      }
      var ul = el('ul', 'mn-list');
      docs.forEach(function (doc) {
        var li = el('li');
        var left = el('div');
        left.appendChild(el('div', null, (doc.docNo || '—') + ' · ' + (doc.customer || 'ບໍ່ມີລູກຄ້າ') + ' · ' + (doc.date || 'ບໍ່ມີວັນທີ')));
        left.appendChild(el('small', null, doc.litres30 !== null && doc.litres30 !== undefined ? fmt(doc.litres30) + ' ລິດ' : ''));
        var right = el('div');
        ['ເປີດ', 'ສຳເນົາ', 'ລຶບ'].forEach(function (label) {
          var b = el('button', 'mn-btn', label);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (label === 'ລຶບ') {
              if (!global.confirm('ລຶບເອກະສານນີ້?')) return;
              global.TNLDStore.remove('manual', doc.id);
              if (state.editingId === doc.id) { state.doc = blank(); state.editingId = null; }
            } else if (label === 'ສຳເນົາ') {
              state.doc = JSON.parse(JSON.stringify(doc));
              delete state.doc.id; delete state.doc.createdAt; delete state.doc.updatedAt;
              state.doc.docNo = (state.doc.docNo || '') + '-copy';
              state.editingId = null;
              drawForm();
              return;
            } else {
              state.doc = JSON.parse(JSON.stringify(doc));
              state.editingId = doc.id;
              drawForm();
              return;
            }
            drawList();
          });
          right.appendChild(b);
        });
        li.appendChild(left); li.appendChild(right);
        ul.appendChild(li);
      });
      listCard.appendChild(ul);
    }

    drawForm(); drawList();
  }

  function unmount() {}

  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({ id: 'manual', label: 'Manual Inv', storeKind: 'manual', mount: mount, unmount: unmount });
})(window);
