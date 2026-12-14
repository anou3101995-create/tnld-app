/* Invoice / PVO module (round 17, L2).
 * Two documents on plain text sub-tabs: ໃບຈ່າຍນ້ຳມັນອອກສາງ and TNLD PVO Bill of Loading.
 * No price, VAT rate or coefficient is invented: every one is typed by the Owner. */
(function (global) {
  'use strict';

  var COEF = { REGULAR: 0.00119, DIESEL: 0.00083, GASOIL: 0.00084 };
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
  function coef(p) { return COEF[String(p || '').toUpperCase()] || null; }

  function style() {
    if (styleDone || document.getElementById('mod-invoice-style')) return;
    styleDone = true;
    var css = document.createElement('style');
    css.id = 'mod-invoice-style';
    css.textContent = [
      '.mod-invoice{--ink:#1f2937;--mut:#6b7280;--line:#e5e7eb;--teal:#0f766e;font-size:15px;color:var(--ink)}',
      '.mod-invoice .mi-card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:14px}',
      '.mod-invoice h2{font-size:18px;margin:0 0 4px}',
      '.mod-invoice .mi-sub{color:var(--mut);font-size:13px;margin:0 0 12px}',
      '.mod-invoice .mi-tabs{display:flex;gap:18px;border-bottom:1px solid var(--line);margin-bottom:14px}',
      '.mod-invoice .mi-tab{background:none;border:0;padding:8px 0;font:inherit;color:var(--mut);cursor:pointer;border-bottom:2px solid transparent}',
      '.mod-invoice .mi-tab[aria-selected="true"]{color:var(--ink);font-weight:700;border-bottom-color:var(--teal)}',
      '.mod-invoice .mi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px 14px}',
      '.mod-invoice label.mi-f{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}',
      '.mod-invoice .mi-f input,.mod-invoice .mi-f select{padding:7px 9px;border:1px solid #d1d5db;border-radius:8px;font:inherit;font-size:14px;color:var(--ink);background:#fff;min-width:0}',
      '.mod-invoice .mi-f input.is-bad{border-color:#dc2626;background:#fef2f2}',
      '.mod-invoice .mi-wrap{overflow-x:auto}',
      '.mod-invoice table{border-collapse:collapse;width:100%;min-width:520px}',
      '.mod-invoice th,.mod-invoice td{border-bottom:1px solid var(--line);padding:6px;text-align:left;font-size:13px}',
      '.mod-invoice th{color:var(--mut);font-weight:600;white-space:nowrap}',
      '.mod-invoice td input{width:100%;box-sizing:border-box;padding:5px 6px;border:1px solid #d1d5db;border-radius:6px;font:inherit;font-size:13px;min-width:64px}',
      '.mod-invoice th.num,.mod-invoice td.num{text-align:right;font-variant-numeric:tabular-nums}',
      '.mod-invoice .mi-total{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:14px}',
      '.mod-invoice .mi-box{border:1px solid var(--line);border-radius:8px;padding:10px}',
      '.mod-invoice .mi-box span{display:block;color:var(--mut);font-size:12px}',
      '.mod-invoice .mi-box strong{font-size:16px;font-variant-numeric:tabular-nums}',
      '.mod-invoice .mi-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.mod-invoice .mi-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}',
      '.mod-invoice .mi-btn.primary{background:var(--teal);border-color:var(--teal);color:#fff;font-weight:600}',
      '.mod-invoice .mi-list{list-style:none;margin:0;padding:0}',
      '.mod-invoice .mi-list li{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0}',
      '.mod-invoice .mi-list small{color:var(--mut)}',
      '.mod-invoice .mi-miss{list-style:none;margin:8px 0 0;padding:0;font-size:13px;color:#7c2d12}',
      '.mod-invoice .mi-note{background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:10px;font-size:13px;color:#7c2d12;margin-top:10px}',
      '.mod-invoice .mi-chip{display:inline-block;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:700;color:#fff;background:#475569}',
      '.mod-invoice .mi-warn{background:#b45309}.mod-invoice .mi-info{background:#1d4ed8}.mod-invoice .mi-ok{background:#15803d}',
      '.mod-invoice .mi-split{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:16px;align-items:start}',
      '.mod-invoice .mi-sheet{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px 18px 14px;color:#111827}',
      '.mod-invoice .mi-sheet h3{font-size:16px;margin:0 0 2px}',
      '.mod-invoice .mi-sheet .mi-doc-sub{font-size:12px;color:#4b5563;margin:0 0 12px}',
      '.mod-invoice .mi-sheet table{width:100%;min-width:0;border-collapse:collapse}',
      '.mod-invoice .mi-sheet th,.mod-invoice .mi-sheet td{border:1px solid #94a3b8;padding:5px 6px;font-size:12.5px}',
      '.mod-invoice .mi-sheet th{background:#f1f5f9;color:#334155;font-weight:600;white-space:normal}',
      '.mod-invoice .mi-sheet td.num{text-align:right;font-variant-numeric:tabular-nums}',
      '.mod-invoice .mi-sheet .mi-hdr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;margin-bottom:12px;font-size:12.5px}',
      '.mod-invoice .mi-sheet .mi-hdr b{font-weight:600;display:block;color:#111827}',
      '.mod-invoice .mi-sheet .mi-hdr span{color:#4b5563}',
      '.mod-invoice .mi-sheet .mi-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px;font-size:12px;color:#4b5563;text-align:center}',
      '.mod-invoice .mi-sheet .mi-sign div{border-top:1px solid #94a3b8;padding-top:6px;min-height:44px}',
      '.mod-invoice .mi-sheet .mi-blank{color:#cbd5e1}',
      '@media(max-width:900px){.mod-invoice .mi-split{grid-template-columns:1fr}}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function blank(type) {
    return {
      type: type || 'issue', docNo: '', date: '', customer: '', origin: '', destination: '',
      truck: '', driver: '', vatRate: '', pvoNo: '', billNo: '', deliveryNo: '', invoiceNo: '',
      sealNo: '', product: 'REGULAR', qty30: '', density: '', temp: '', received30: '', remark: '',
      lines: [
        { product: 'REGULAR', qty: '', price: '' },
        { product: 'DIESEL', qty: '', price: '' }
      ]
    };
  }

  function totals(d) {
    var missing = [], qty = 0, seenQty = 0, subtotal = 0, priced = 0;
    if (d.type === 'issue') {
      d.lines.forEach(function (line, i) {
        var q = num(line.qty), p = num(line.price);
        if (q !== null) { qty += q; seenQty += 1; }
        if (q !== null && p !== null) { subtotal += q * p; priced += 1; }
        else if (q !== null) missing.push('ແຖວ ' + (i + 1) + ': ລາຄາ/ລິດ');
      });
      var vatRate = num(d.vatRate);
      var vat = vatRate === null || !priced ? null : subtotal * vatRate / 100;
      return {
        qty: seenQty ? qty : null, subtotal: priced ? subtotal : null, vat: vat,
        grand: vat === null ? null : subtotal + vat,
        missing: missing.concat(baseMissing(d, true))
      };
    }
    var q = num(d.qty30), r = num(d.received30);
    var loss = q === null || r === null ? null : r - q;
    var pct = loss === null || q === 0 ? null : loss / q * 100;
    return { qty: q, subtotal: null, vat: null, grand: null, loss: loss, pct: pct, missing: baseMissing(d, false) };
  }
  function baseMissing(d, needCustomer) {
    var m = [];
    if (!d.docNo) m.push(d.type === 'issue' ? 'ເລກໃບຈ່າຍ' : 'ເລກ PVO');
    if (!d.date) m.push('ວັນທີ');
    if (!d.truck) m.push('ລົດ');
    if (!d.driver) m.push('ຄົນຂັບ');
    if (needCustomer && !d.customer) m.push('ລູກຄ້າ');
    if (!d.origin) m.push('ຕົ້ນທາງ');
    if (!d.destination) m.push('ປາຍທາງ');
    if (d.type === 'pvo') {
      if (!d.deliveryNo) m.push('Delivery no.');
      if (!d.invoiceNo) m.push('Invoice no.');
      if (num(d.qty30) === null) m.push('ລິດສົ່ງ 30°C');
      if (num(d.received30) === null) m.push('ລິດຮັບ 30°C');
      if (num(d.temp) === null) m.push('ອຸນຫະພູມ');
      if (num(d.density) === null) m.push('ຄວາມໜາແໜ້ນ');
    }
    return m;
  }

  function mount(root) {
    if (!global.TNLDStore) {
      root.textContent = '';
      root.appendChild(el('p', null, 'ບໍ່ພົບບ່ອນເກັບຂໍ້ມູນ (TNLDStore)'));
      return;
    }
    style();
    root.classList.add('mod-invoice');
    root.textContent = '';

    var state = { doc: blank('issue'), editingId: null, refs: [] };
    var wrap = el('div');
    root.appendChild(wrap);

    var head = el('div', 'mi-card');
    head.appendChild(el('h2', null, 'ໃບຈ່າຍ / PVO'));
    head.appendChild(el('p', 'mi-sub', 'ສອງເອກະສານ: ໃບຈ່າຍນ້ຳມັນອອກສາງ ແລະ TNLD PVO Bill of Loading. ລາຄາ ແລະ VAT ກອກເອງ.'));
    var tabs = el('div', 'mi-tabs');
    head.appendChild(tabs);
    wrap.appendChild(head);

    var formCard = el('div', 'mi-card');
    wrap.appendChild(formCard);
    var listCard = el('div', 'mi-card');
    wrap.appendChild(listCard);

    function drawTabs() {
      tabs.textContent = '';
      [{ id: 'issue', label: 'ໃບຈ່າຍນ້ຳມັນອອກສາງ' }, { id: 'pvo', label: 'TNLD PVO Bill of Loading' }].forEach(function (t) {
        var b = el('button', 'mi-tab', t.label);
        b.type = 'button';
        b.setAttribute('aria-selected', state.doc.type === t.id ? 'true' : 'false');
        b.addEventListener('click', function () {
          if (state.doc.type === t.id) return;
          state.doc = blank(t.id);
          state.editingId = null;
          drawTabs(); drawForm(); drawList();
        });
        tabs.appendChild(b);
      });
    }

    function field(parent, label, key, list) {
      var l = el('label', 'mi-f');
      l.appendChild(el('span', null, label));
      var input;
      if (list) {
        input = el('select');
        list.forEach(function (v) {
          var o = el('option', null, v);
          o.value = v;
          if (state.doc[key] === v) o.selected = true;
          input.appendChild(o);
        });
      } else {
        input = el('input');
        input.type = 'text';
        input.value = state.doc[key] || '';
      }
      input.addEventListener('input', function () { state.doc[key] = input.value; recalc(); });
      input.addEventListener('change', function () { state.doc[key] = input.value; recalc(); });
      l.appendChild(input);
      parent.appendChild(l);
      return input;
    }

    function drawForm() {
      formCard.textContent = '';
      var split = el('div', 'mi-split');
      var sheet = el('div', 'mi-sheet');
      var paper = el('div');
      sheet.appendChild(paper);
      var panel = el('div', 'mi-panel');
      split.appendChild(sheet); split.appendChild(panel);
      formCard.appendChild(split);
      state.paper = paper;
      var d = state.doc;
      panel.appendChild(el('h2', null, d.type === 'issue' ? 'ໃບຈ່າຍ: ' + (d.docNo || '—') : 'PVO: ' + (d.pvoNo || '—')));
      var grid = el('div', 'mi-grid');
      if (d.type === 'issue') {
        field(grid, 'ເລກໃບຈ່າຍ', 'docNo');
        var di = field(grid, 'ວັນທີ (d.m.yyyy)', 'date');
        field(grid, 'ລູກຄ້າ', 'customer');
        field(grid, 'ຕົ້ນທາງ', 'origin');
        field(grid, 'ປາຍທາງ', 'destination');
        field(grid, 'ລົດ', 'truck');
        field(grid, 'ຄົນຂັບ', 'driver');
        field(grid, 'VAT %', 'vatRate');
        di.addEventListener('input', function () { di.classList.toggle('is-bad', !!yearBad(d.date)); });
      } else {
        field(grid, 'ເລກ PVO', 'pvoNo');
        field(grid, 'Bill of Lading', 'billNo');
        field(grid, 'Delivery no.', 'deliveryNo');
        field(grid, 'Invoice no.', 'invoiceNo');
        field(grid, 'ວັນທີ (d.m.yyyy)', 'date');
        field(grid, 'ລົດ', 'truck');
        field(grid, 'ຄົນຂັບ', 'driver');
        field(grid, 'ຕົ້ນທາງ', 'origin');
        field(grid, 'ປາຍທາງ', 'destination');
        field(grid, 'Seal no.', 'sealNo');
        field(grid, 'ສິນຄ້າ', 'product', ['REGULAR', 'DIESEL', 'GASOIL']);
        field(grid, 'ລິດສົ່ງ 30°C', 'qty30');
        field(grid, 'ຄວາມໜາແໜ້ນ (kg/l)', 'density');
        field(grid, 'ອຸນຫະພູມ °C', 'temp');
        field(grid, 'ລິດຮັບ 30°C', 'received30');
        field(grid, 'ໝາຍເຫດ', 'remark');
      }
      panel.appendChild(grid);

      if (d.type === 'issue') {
        panel.appendChild(el('h3', null, 'ລາຍການສິນຄ້າ'));
        var wrapT = el('div', 'mi-wrap');
        var t = el('table');
        var thead = el('thead'), trh = el('tr');
        ['#', 'ສິນຄ້າ', 'ລິດ 30°C', 'ລາຄາ/ລິດ (₭)', 'Amount (₭)'].forEach(function (x, i) {
          trh.appendChild(el('th', i >= 2 ? 'num' : '', x));
        });
        thead.appendChild(trh); t.appendChild(thead);
        var tbody = el('tbody');
        state.refs = [];
        d.lines.forEach(function (line, i) {
          var tr = el('tr');
          tr.appendChild(el('td', null, String(i + 1)));
          var tdP = el('td');
          var sel = el('select');
          ['REGULAR', 'DIESEL', 'GASOIL'].forEach(function (p) {
            var o = el('option', null, p); o.value = p; if (line.product === p) o.selected = true; sel.appendChild(o);
          });
          sel.addEventListener('change', function () { line.product = sel.value; recalc(); });
          tdP.appendChild(sel); tr.appendChild(tdP);
          var ref = {};
          ref.qty = (function () {
            var td = el('td', 'num'); var inp = el('input');
            inp.value = line.qty || ''; inp.inputMode = 'decimal';
            inp.addEventListener('input', function () { line.qty = inp.value; recalc(); });
            td.appendChild(inp); tr.appendChild(td); return inp;
          })();
          ref.price = (function () {
            var td = el('td', 'num'); var inp = el('input');
            inp.value = line.price || ''; inp.inputMode = 'decimal';
            inp.addEventListener('input', function () { line.price = inp.value; recalc(); });
            td.appendChild(inp); tr.appendChild(td); return inp;
          })();
          ref.amount = el('td', 'num');
          tr.appendChild(ref.amount);
          state.refs.push(ref);
          tbody.appendChild(tr);
        });
        t.appendChild(tbody); wrapT.appendChild(t); panel.appendChild(wrapT);
        var add = el('button', 'mi-btn', '+ ເພີ່ມລາຍການ');
        add.type = 'button';
        add.addEventListener('click', function () { d.lines.push({ product: 'REGULAR', qty: '', price: '' }); drawForm(); });
        panel.appendChild(add);
      }

      var totalBox = el('div', 'mi-total');
      function box(label) {
        var b = el('div', 'mi-box');
        b.appendChild(el('span', null, label));
        var s = el('strong', null, '—');
        b.appendChild(s); totalBox.appendChild(b); return s;
      }
      state.tQty = box('ລວມ ລິດ 30°C');
      if (d.type === 'issue') {
        state.tSub = box('ລວມເງິນ');
        state.tVat = box('VAT');
        state.tGrand = box('ລວມທັງໝົດ');
      } else {
        state.tLoss = box('ສ່ວນຕ່າງ (loss / gain)');
        state.t15 = box('ລິດ 15°C (ຄຳນວນ)');
      }
      sheet.appendChild(totalBox);
      panel.appendChild(el('div', 'mi-note', 'ລາຄາ, VAT ແລະ ຄ່າທີ່ບໍ່ມີໃນເອກະສານ ບໍ່ຖືກເຕີມເອງ. ຊ່ອງທີ່ຂາດຈະຢູ່ໃນລາຍການຂ້າງລຸ່ມ.'));

      var acts = el('div', 'mi-acts');
      var save = el('button', 'mi-btn primary', state.editingId ? 'ບັນທຶກການແກ້' : 'ບັນທຶກ');
      save.type = 'button';
      save.addEventListener('click', function () {
        var tt = totals(state.doc);
        var doc = JSON.parse(JSON.stringify(state.doc));
        doc.id = state.editingId || undefined;
        doc.litres30 = tt.qty;
        doc.lossGain = tt.loss === undefined ? null : tt.loss;
        doc.dateISO = isoFromDate(doc.date);
        doc.docNo = doc.type === 'issue' ? doc.docNo : doc.pvoNo;
        if (doc.litres30 !== null && doc.litres30 !== undefined) {
          var a = coef(doc.product), t = num(doc.temp);
          doc.litres15 = a && t !== null ? doc.litres30 * (1 - a * (t - 15)) : null;
        } else {
          doc.litres15 = null;
        }
        global.TNLDStore.save('invoice', doc);
        state.editingId = null;
        drawList(); drawForm();
      });
      var reset = el('button', 'mi-btn', 'ລ້າງຟອມ');
      reset.type = 'button';
      reset.addEventListener('click', function () { state.doc = blank(state.doc.type); state.editingId = null; drawForm(); });
      var ex = el('button', 'mi-btn', 'ໃສ່ຕົວຢ່າງ');
      ex.type = 'button';
      ex.title = 'ຂໍ້ມູນຈາກເອກະສານ PHUTTHIPHONG 10.12.2026';
      ex.addEventListener('click', function () {
        state.doc = blank(state.doc.type);
        state.doc.date = '10.12.2026';
        if (state.doc.type === 'issue') {
          state.doc.truck = '74-6474';
          state.doc.origin = 'PHUTTHIPHONG';
          state.doc.destination = 'THANALENG';
          state.doc.lines = [{ product: 'REGULAR', qty: '', price: '' }];
        } else {
          state.doc.truck = '74-6474';
          state.doc.deliveryNo = '7016211811';
          state.doc.invoiceNo = '8804251541';
          state.doc.origin = 'PHUTTHIPHONG';
          state.doc.destination = 'THANALENG';
        }
        state.editingId = null;
        drawForm();
      });
      acts.appendChild(save); acts.appendChild(reset); acts.appendChild(ex);
      panel.appendChild(acts);

      var miss = el('ul', 'mi-miss');
      miss.id = 'mi-missing';
      panel.appendChild(miss);
      recalc();
    }

    function renderSheet() {
      var paper = state.paper;
      if (!paper) return;
      var d = state.doc, tt = totals(d);
      paper.textContent = '';

      if (d.type === 'issue') {
        paper.appendChild(el('h3', null, 'ໃບຈ່າຍນ້ຳມັນອອກສາງ'));
        paper.appendChild(el('p', 'mi-doc-sub', 'ຜູ້ຂາຍ · ລູກຄ້າ · ລາຍການສິນຄ້າ · ຍອດເງິນ'));
        var hdr = el('div', 'mi-hdr');
        function kv(label, value) {
          var w = el('div');
          w.appendChild(el('span', null, label));
          var b = el('b', null, value || '·');
          if (!value) b.className = 'mi-blank';
          w.appendChild(b);
          hdr.appendChild(w);
        }
        kv('ເລກໃບຈ່າຍ', d.docNo);
        kv('ວັນທີ', d.date);
        kv('ລູກຄ້າ', d.customer);
        kv('ລົດ', d.truck);
        kv('ຄົນຂັບ', d.driver);
        kv('ຕົ້ນທາງ', d.origin);
        kv('ປາຍທາງ', d.destination);
        kv('VAT %', d.vatRate);
        paper.appendChild(hdr);

        var t = el('table');
        var thead = el('thead'), trh = el('tr');
        ['#', 'ສິນຄ້າ', 'ລິດ 30°C', 'ລາຄາ/ລິດ', 'Amount'].forEach(function (x, i) {
          trh.appendChild(el('th', i >= 2 ? 'num' : '', x));
        });
        thead.appendChild(trh); t.appendChild(thead);
        var tbody = el('tbody');
        d.lines.forEach(function (line, i) {
          var q = num(line.qty), p = num(line.price);
          var tr = el('tr');
          tr.appendChild(el('td', null, String(i + 1)));
          tr.appendChild(el('td', null, line.product));
          tr.appendChild(el('td', 'num', q === null ? '·' : fmt(q)));
          tr.appendChild(el('td', 'num', p === null ? '·' : fmt(p)));
          tr.appendChild(el('td', 'num', q !== null && p !== null ? fmt(q * p) : '·'));
          tbody.appendChild(tr);
        });
        t.appendChild(tbody);
        paper.appendChild(t);
        paper.appendChild(el('p', 'mi-doc-sub',
          'ລວມ ' + (tt.qty === null ? '·' : fmt(tt.qty) + ' ລິດ') +
          ' · ເງິນ ' + (tt.subtotal === null ? '·' : fmt(tt.subtotal) + ' ₭') +
          ' · VAT ' + (tt.vat === null ? '·' : fmt(tt.vat) + ' ₭') +
          ' · ລວມທັງໝົດ ' + (tt.grand === null ? '·' : fmt(tt.grand) + ' ₭')));
      } else {
        paper.appendChild(el('h3', null, 'TNLD PVO · BILL OF LOADING'));
        paper.appendChild(el('p', 'mi-doc-sub', 'ສົ່ງອອກ · ຮັບ · ສ່ວນຕ່າງ 30°C ແລະ 15°C'));
        var hdr2 = el('div', 'mi-hdr');
        function kv2(label, value) {
          var w = el('div');
          w.appendChild(el('span', null, label));
          var b = el('b', null, value || '·');
          if (!value) b.className = 'mi-blank';
          w.appendChild(b);
          hdr2.appendChild(w);
        }
        kv2('ເລກ PVO', d.pvoNo);
        kv2('B/L', d.billNo);
        kv2('Delivery no.', d.deliveryNo);
        kv2('Invoice no.', d.invoiceNo);
        kv2('ວັນທີ', d.date);
        kv2('ລົດ', d.truck);
        kv2('ຄົນຂັບ', d.driver);
        kv2('ຕົ້ນທາງ', d.origin);
        kv2('ປາຍທາງ', d.destination);
        kv2('Seal no.', d.sealNo);
        kv2('ສິນຄ້າ', d.product);
        kv2('ຄວາມໜາແໜ້ນ', d.density);
        kv2('ອຸນຫະພູມ', d.temp);
        paper.appendChild(hdr2);

        var a = coef(d.product), temp = num(d.temp), q = num(d.qty30);
        var l15 = a && temp !== null && q !== null ? q * (1 - a * (temp - 15)) : null;
        var t2 = el('table');
        var th2 = el('thead'), tr2 = el('tr');
        ['ລິດສົ່ງ 30°C', 'ລິດ 15°C (ຄຳນວນ)', 'ລິດຮັບ 30°C', 'ສ່ວນຕ່າງ', '%'].forEach(function (x) { tr2.appendChild(el('th', 'num', x)); });
        th2.appendChild(tr2); t2.appendChild(th2);
        var tb2 = el('tbody'), tr3 = el('tr');
        tr3.appendChild(el('td', 'num', q === null ? '·' : fmt(q)));
        tr3.appendChild(el('td', 'num', l15 === null ? '·' : fmt(l15)));
        tr3.appendChild(el('td', 'num', num(d.received30) === null ? '·' : fmt(num(d.received30))));
        tr3.appendChild(el('td', 'num', tt.loss === null ? '·' : fmt(tt.loss)));
        tr3.appendChild(el('td', 'num', tt.pct === null ? '·' : fmt(tt.pct) + ' %'));
        tb2.appendChild(tr3);
        t2.appendChild(tb2);
        paper.appendChild(t2);
        if (d.remark) paper.appendChild(el('p', 'mi-doc-sub', 'ໝາຍເຫດ: ' + d.remark));
      }

      var sign = el('div', 'mi-sign');
      ['ຜູ້ສົ່ງ', 'ຜູ້ຮັບ', 'ວັນທີ'].forEach(function (x) { sign.appendChild(el('div', null, x)); });
      paper.appendChild(sign);
    }

    function recalc() {
      var d = state.doc, tt = totals(d);
      if (d.type === 'issue') {
        d.lines.forEach(function (line, i) {
          var ref = state.refs[i] || {};
          var q = num(line.qty), p = num(line.price);
          if (ref.amount) ref.amount.textContent = q !== null && p !== null ? fmt(q * p) : (q !== null ? 'ຂາດ' : '');
        });
        state.tQty.textContent = tt.qty === null ? '—' : fmt(tt.qty) + ' ລິດ';
        state.tSub.textContent = tt.subtotal === null ? '—' : fmt(tt.subtotal) + ' ₭';
        state.tVat.textContent = tt.vat === null ? '—' : fmt(tt.vat) + ' ₭';
        state.tGrand.textContent = tt.grand === null ? '—' : fmt(tt.grand) + ' ₭';
      } else {
        state.tQty.textContent = tt.qty === null ? '—' : fmt(tt.qty) + ' ລິດ';
        state.tLoss.textContent = tt.loss === null ? '—' : fmt(tt.loss) + ' ລິດ (' + fmt(tt.pct) + ' %)';
        var a = coef(d.product), t = num(d.temp), q = num(d.qty30);
        state.t15.textContent = a && t !== null && q !== null ? fmt(q * (1 - a * (t - 15))) + ' ລິດ' : '—';
      }
      var miss = document.getElementById('mi-missing');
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
      var docs = global.TNLDStore.list('invoice').slice().sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      if (!docs.length) {
        listCard.appendChild(el('p', 'mi-sub', 'ຍັງບໍ່ມີເອກະສານ.'));
        return;
      }
      var ul = el('ul', 'mi-list');
      var pairs = {};
      docs.forEach(function (doc) {
        if (doc.deliveryNo && doc.invoiceNo) {
          var k = doc.deliveryNo + '|' + doc.invoiceNo;
          pairs[k] = (pairs[k] || 0) + 1;
        }
      });
      docs.forEach(function (doc) {
        var li = el('li');
        var left = el('div');
        var name = doc.type === 'issue' ? 'ໃບຈ່າຍ ' + (doc.docNo || '—') : 'PVO ' + (doc.pvoNo || '—');
        left.appendChild(el('div', null, name + ' · ' + (doc.date || 'ບໍ່ມີວັນທີ') + ' · ' + (doc.truck || 'ບໍ່ມີລົດ')));
        var s = el('small', null, (doc.litres30 !== null && doc.litres30 !== undefined ? fmt(doc.litres30) + ' ລິດ' : '') +
          (doc.deliveryNo ? ' · D ' + doc.deliveryNo : ''));
        left.appendChild(s);
        if (doc.deliveryNo && doc.invoiceNo && pairs[doc.deliveryNo + '|' + doc.invoiceNo] > 1) {
          var warn = el('span', 'mi-chip mi-warn', 'Delivery+Invoice ຊ້ຳ');
          warn.title = 'ມີເອກະສານອື່ນໃຊ້ Delivery/Invoice ຄູ່ດຽວກັນ';
          left.appendChild(warn);
        }
        var right = el('div');
        ['ເປີດ', 'ສຳເນົາ', 'ລຶບ'].forEach(function (label) {
          var b = el('button', 'mi-btn', label);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (label === 'ລຶບ') {
              if (!global.confirm('ລຶບເອກະສານນີ້?')) return;
              global.TNLDStore.remove('invoice', doc.id);
              if (state.editingId === doc.id) { state.doc = blank(state.doc.type); state.editingId = null; }
            } else if (label === 'ສຳເນົາ') {
              state.doc = JSON.parse(JSON.stringify(doc));
              delete state.doc.id; delete state.doc.createdAt; delete state.doc.updatedAt;
              state.doc.docNo = (state.doc.docNo || '') + '-copy';
              state.editingId = null;
              drawTabs(); drawForm();
              return;
            } else {
              state.doc = JSON.parse(JSON.stringify(doc));
              state.editingId = doc.id;
              drawTabs(); drawForm();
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

    drawTabs(); drawForm(); drawList();
  }

  function unmount() {}

  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({ id: 'invoice', label: 'ໃບຈ່າຍ / PVO', storeKind: 'invoice', mount: mount, unmount: unmount });
})(window);
