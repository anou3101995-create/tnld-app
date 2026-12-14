/* Cargo Receipt module (round 17, L1).
 * Four depot layouts: PTT (PHUTTHIPHONG), IRPC, SPRC (level of loading), BSRC (generic).
 * Rules: docs/module-contract.md, docs/patterns/*.md. No network, no invented values. */
(function (global) {
  'use strict';

  var COEF = { REGULAR: 0.00119, DIESEL: 0.00083, GASOIL: 0.00084 };
  var DEPOTS = [
    { id: 'PTT', label: 'PTT · PHUTTHIPHONG' },
    { id: 'IRPC', label: 'IRPC' },
    { id: 'SPRC', label: 'SPRC · Level of loading' },
    { id: 'BSRC', label: 'BSRC' }
  ];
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
  function chip(kind, text) {
    var c = el('span', 'mc-chip mc-' + kind, text);
    return c;
  }
  function isoFromDate(s) {
    var m = String(s || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!m) return '';
    return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  }
  function yearBad(s) {
    var m = String(s || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    return m && Number(m[3]) !== 2026 ? m[3] : null;
  }

  function style() {
    if (styleDone || document.getElementById('mod-cargo-style')) return;
    styleDone = true;
    var css = document.createElement('style');
    css.id = 'mod-cargo-style';
    css.textContent = [
      '.mod-cargo{--ink:#1f2937;--mut:#6b7280;--line:#e5e7eb;--teal:#0f766e;font-size:15px;color:var(--ink)}',
      '.mod-cargo .mc-card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:14px}',
      '.mod-cargo h2{font-size:18px;margin:0 0 4px}',
      '.mod-cargo .mc-sub{color:var(--mut);font-size:13px;margin:0 0 12px}',
      '.mod-cargo .mc-tabs{display:flex;flex-wrap:wrap;gap:18px;border-bottom:1px solid var(--line);margin-bottom:14px}',
      '.mod-cargo .mc-tab{background:none;border:0;padding:8px 0;font:inherit;color:var(--mut);cursor:pointer;border-bottom:2px solid transparent}',
      '.mod-cargo .mc-tab[aria-selected="true"]{color:var(--ink);font-weight:700;border-bottom-color:var(--teal)}',
      '.mod-cargo .mc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px 14px}',
      '.mod-cargo label.mc-f{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}',
      '.mod-cargo .mc-f input,.mod-cargo .mc-f select{padding:7px 9px;border:1px solid #d1d5db;border-radius:8px;font:inherit;font-size:14px;color:var(--ink);background:#fff;min-width:0}',
      '.mod-cargo .mc-f input.is-bad{border-color:#dc2626;background:#fef2f2}',
      '.mod-cargo .mc-wrap{overflow-x:auto}',
      '.mod-cargo table{border-collapse:collapse;width:100%;min-width:560px}',
      '.mod-cargo th,.mod-cargo td{border-bottom:1px solid var(--line);padding:6px 6px;text-align:left;font-size:13px}',
      '.mod-cargo th{color:var(--mut);font-weight:600;white-space:nowrap}',
      '.mod-cargo td input{width:100%;box-sizing:border-box;padding:5px 6px;border:1px solid #d1d5db;border-radius:6px;font:inherit;font-size:13px;min-width:64px}',
      '.mod-cargo td.num,.mod-cargo th.num{text-align:right;font-variant-numeric:tabular-nums}',
      '.mod-cargo .mc-total{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:14px}',
      '.mod-cargo .mc-box{border:1px solid var(--line);border-radius:8px;padding:10px}',
      '.mod-cargo .mc-box span{display:block;color:var(--mut);font-size:12px;margin-bottom:2px}',
      '.mod-cargo .mc-box strong{font-size:16px;font-variant-numeric:tabular-nums}',
      '.mod-cargo .mc-chip{display:inline-block;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:700;color:#fff;background:#475569}',
      '.mod-cargo .mc-ok{background:#15803d}.mod-cargo .mc-warn{background:#b45309}.mod-cargo .mc-bad{background:#b91c1c}.mod-cargo .mc-info{background:#1d4ed8}',
      '.mod-cargo .mc-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.mod-cargo .mc-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}',
      '.mod-cargo .mc-btn.primary{background:var(--teal);border-color:var(--teal);color:#fff;font-weight:600}',
      '.mod-cargo .mc-list{list-style:none;margin:0;padding:0}',
      '.mod-cargo .mc-list li{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0}',
      '.mod-cargo .mc-list small{color:var(--mut)}',
      '.mod-cargo .mc-miss{list-style:none;margin:8px 0 0;padding:0;font-size:13px;color:#7c2d12}',
      '.mod-cargo .mc-note{background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:10px;font-size:13px;color:#7c2d12;margin-top:10px}',
      '.mod-cargo .mc-empty{color:var(--mut);font-size:13px}',
      '.mod-cargo .mc-split{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:16px;align-items:start}',
      '.mod-cargo .mc-sheet{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px 18px 14px;color:#111827}',
      '.mod-cargo .mc-sheet h3{font-size:16px;margin:0 0 2px;letter-spacing:.02em}',
      '.mod-cargo .mc-sheet .mc-doc-sub{font-size:12px;color:#4b5563;margin:0 0 12px}',
      '.mod-cargo .mc-sheet table{width:100%;min-width:0;border-collapse:collapse}',
      '.mod-cargo .mc-sheet th,.mod-cargo .mc-sheet td{border:1px solid #94a3b8;padding:5px 6px;font-size:12.5px}',
      '.mod-cargo .mc-sheet th{background:#f1f5f9;color:#334155;font-weight:600}',
      '.mod-cargo .mc-sheet .mc-hdr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;margin-bottom:12px;font-size:12.5px}',
      '.mod-cargo .mc-sheet .mc-hdr b{font-weight:600;display:block;color:#111827}',
      '.mod-cargo .mc-sheet .mc-hdr span{color:#4b5563}',
      '.mod-cargo .mc-sheet .mc-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px;font-size:12px;color:#4b5563;text-align:center}',
      '.mod-cargo .mc-sheet .mc-sign div{border-top:1px solid #94a3b8;padding-top:6px;min-height:44px}',
      '.mod-cargo .mc-sheet .mc-blank{color:#cbd5e1}',
      '@media(max-width:900px){.mod-cargo .mc-split{grid-template-columns:1fr}}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function blank(depot) {
    var d = {
      depot: depot || 'PTT', docNo: '', date: '', truck: '', product: 'REGULAR',
      origin: '', destination: '', delivery: '', invoice: '',
      location: '', loaded30: '', lines: []
    };
    if (d.depot === 'IRPC') {
      d.lines = [1, 2, 3].map(function () { return { location: '', desc: '', mm: '', litres: '', price: '' }; });
    } else if (d.depot === 'SPRC') {
      d.lines = [];
      addTruck(d);
    } else {
      d.lines = [1, 2, 3, 4, 5].map(function () { return blankLine(d.depot); });
    }
    return d;
  }
  function blankLine(depot) {
    if (depot === 'SPRC') return { truck: '', mm: '', litres: '' };
    return { temp: '', obs: '', l30: '', vcf: '' };
  }
  function addTruck(d) {
    for (var i = 0; i < 5; i += 1) d.lines.push(blankLine('SPRC'));
  }

  function coef(product) { return COEF[String(product || '').toUpperCase()] || null; }

  function line30(d, line) {
    var typed = num(line.l30);
    if (typed !== null) return typed;
    if (d.depot === 'IRPC') {
      var litres = num(line.litres);
      return litres;
    }
    var obs = num(line.obs), vcf = num(line.vcf);
    if (obs !== null && vcf !== null) return obs * vcf;
    return null;
  }
  function line15(d, line) {
    var l30 = line30(d, line);
    var a = coef(d.product);
    if (l30 === null || a === null) return null;
    if (d.depot === 'SPRC' || d.depot === 'IRPC') {
      var t = num(line.temp);
      return t === null ? null : l30 * (1 - a * (t - 15));
    }
    var temp = num(line.temp);
    if (temp === null) return null;
    return l30 * (1 - a * (temp - 15));
  }

  function totals(d) {
    var sum30 = 0, sum15 = 0, seen30 = 0, seen15 = 0, amount = 0, priced = 0, missing = [];
    d.lines.forEach(function (line, i) {
      var l30 = line30(d, line), l15 = line15(d, line);
      if (l30 !== null) { sum30 += l30; seen30 += 1; }
      if (l15 !== null) { sum15 += l15; seen15 += 1; }
      if (d.depot === 'IRPC') {
        var price = num(line.price);
        if (l30 !== null && price !== null) { amount += l30 * price; priced += 1; }
      }
    });
    if (d.depot === 'SPRC') {
      // mm alone never becomes litres: flag rows that only carry mm
      d.lines.forEach(function (line, i) {
        if (num(line.mm) !== null && num(line.litres) === null) missing.push('ແຖວ ' + (i + 1) + ': ລິດ (mm ມີແຕ່ລິດຍັງບໍ່ມີ)');
      });
    }
    if (d.depot === 'IRPC') {
      d.lines.forEach(function (line, i) {
        if (num(line.litres) !== null && num(line.price) === null) missing.push('ແຖວ ' + (i + 1) + ': Unit Price');
      });
      if (priced < d.lines.length) missing.push('ລາຄາ: ມີແຕ່ ' + priced + '/' + d.lines.length + ' ແຖວ');
    }
    d.lines.forEach(function (line, i) {
      if (d.depot === 'IRPC') return;
      if (line30(d, line) === null) missing.push('ແຖວ ' + (i + 1) + ': ລິດ 30°C');
      else if (line15(d, line) === null) missing.push('ແຖວ ' + (i + 1) + ': ອຸນຫະພູມ (ຄິດ 15°C)');
    });
    if (!d.docNo) missing.push('ເລກເອກະສານ');
    if (!d.date) missing.push('ວັນທີ');
    if (!d.truck && d.depot !== 'SPRC' && d.depot !== 'IRPC') missing.push('ລົດ');
    var loaded = num(d.loaded30);
    var loss = loaded === null || seen30 === 0 ? null : sum30 - loaded;
    var pct = loss === null || loaded === 0 ? null : (loss / loaded) * 100;
    return {
      sum30: seen30 ? sum30 : null, sum15: seen15 ? sum15 : null,
      loss: loss, pct: pct, amount: priced ? amount : null, priced: priced, missing: missing
    };
  }

  function mount(root) {
    if (!global.TNLDStore) {
      root.textContent = '';
      root.appendChild(el('p', 'mod-cargo', 'ບໍ່ພົບບ່ອນເກັບຂໍ້ມູນ (TNLDStore)'));
      return;
    }
    style();
    root.classList.add('mod-cargo');
    root.textContent = '';

    var state = { doc: blank('PTT'), editingId: null, refs: [] };
    var wrap = el('div');
    root.appendChild(wrap);

    var head = el('div', 'mc-card');
    var h = el('h2', null, 'Cargo Receipt');
    head.appendChild(h);
    head.appendChild(el('p', 'mc-sub', 'ເລືອກຄັງ, ກອກຄ່າທີ່ພິມໃນເອກະສານ, ລະບົບຄິດ ລິດ 30°C · 15°C · ສ່ວນຕ່າງ.'));
    var tabs = el('div', 'mc-tabs');
    tabs.setAttribute('role', 'tablist');
    head.appendChild(tabs);
    wrap.appendChild(head);

    var formCard = el('div', 'mc-card');
    wrap.appendChild(formCard);
    var listCard = el('div', 'mc-card');
    wrap.appendChild(listCard);

    function drawTabs() {
      tabs.textContent = '';
      DEPOTS.forEach(function (dep) {
        var b = el('button', 'mc-tab', dep.label);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', state.doc.depot === dep.id ? 'true' : 'false');
        b.addEventListener('click', function () {
          if (state.doc.depot === dep.id) return;
          state.doc = blank(dep.id);
          state.editingId = null;
          drawTabs(); drawForm(); drawList();
        });
        tabs.appendChild(b);
      });
    }

    function field(parent, label, key, type, list) {
      var l = el('label', 'mc-f');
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
        input.type = type || 'text';
        input.value = state.doc[key] || '';
      }
      input.addEventListener('input', function () {
        state.doc[key] = list ? input.value : input.value;
        recalc();
        if (key === 'date') markDate(input);
      });
      input.addEventListener('change', function () { state.doc[key] = input.value; recalc(); });
      l.appendChild(input);
      parent.appendChild(l);
      return input;
    }

    function markDate(input) {
      var bad = yearBad(state.doc.date);
      input.classList.toggle('is-bad', !!bad);
      input.title = bad ? 'ປີ ' + bad + ' ບໍ່ແມ່ນ 2026' : '';
    }

    function drawForm() {
      formCard.textContent = '';
      var split = el('div', 'mc-split');
      var sheet = el('div', 'mc-sheet');
      var paper = el('div');
      sheet.appendChild(paper);
      var panel = el('div', 'mc-panel');
      split.appendChild(sheet); split.appendChild(panel);
      formCard.appendChild(split);
      var d = state.doc;
      state.paper = paper;
      var title = el('h2', null, 'ກອກຂໍ້ມູນ: ' + d.depot + (d.docNo ? ' · ' + d.docNo : ''));
      panel.appendChild(title);
      panel.appendChild(el('p', 'mc-sub', d.depot === 'BSRC'
        ? 'ໂຄງ BSRC ຍັງບໍ່ມີເອກະສານຕົວຢ່າງ — ຖັນອາດຕ້ອງແກ້ເມື່ອໄດ້ເອກະສານຈິງ'
        : 'ກອກຄ່າຈາກເອກະສານ; ຊ່ອງທີ່ບໍ່ມີຈະຂຶ້ນ ຂາດ.'));

      var grid = el('div', 'mc-grid');
      field(grid, 'ເລກເອກະສານ', 'docNo');
      var dateInput = field(grid, 'ວັນທີ (d.m.yyyy)', 'date');
      field(grid, 'ສິນຄ້າ', 'product', null, ['REGULAR', 'DIESEL', 'GASOIL']);
      if (d.depot === 'IRPC') {
        field(grid, 'LOCATION (ຫົວ)', 'location');
        field(grid, 'ລົດ', 'truck');
      } else if (d.depot === 'SPRC') {
        field(grid, 'ຈຸດຂົນສົ່ງ', 'origin');
        field(grid, 'ປາຍທາງ', 'destination');
      } else {
        field(grid, 'ລົດ', 'truck');
        field(grid, 'ຕົ້ນທາງ', 'origin');
        field(grid, 'ປາຍທາງ', 'destination');
        field(grid, 'Delivery no.', 'delivery');
        field(grid, 'Invoice no.', 'invoice');
      }
      panel.appendChild(grid);
      markDate(dateInput);

      panel.appendChild(el('h3', null, d.depot === 'IRPC' ? 'ລາຍການ' : (d.depot === 'SPRC' ? 'ລົດ ແລະ ຊ່ອງ (5 ຊ່ອງ/ລົດ)' : 'ຊ່ອງນ້ຳມັນ')));
      var wrapT = el('div', 'mc-wrap');
      var t = el('table');
      var thead = el('thead'), trh = el('tr');
      var heads = d.depot === 'IRPC'
        ? ['#', 'LOCATION', 'DESCRIPTION', 'mm', 'ລິດ', 'Unit Price', 'Amount']
        : (d.depot === 'SPRC'
          ? ['#', 'ລົດ', 'mm', 'ລິດ', 'ລິດ 15°C']
          : ['#', 'ອຸນຫະພູມ °C', 'ລິດວັດ', 'VCF', 'ລິດ 30°C', 'ລິດ 15°C']);
      heads.forEach(function (x, i) {
        var th = el('th', i === 0 ? '' : (i >= heads.length - 3 && d.depot !== 'IRPC' ? 'num' : ''), x);
        trh.appendChild(th);
      });
      thead.appendChild(trh); t.appendChild(thead);
      var tbody = el('tbody');
      state.refs = [];
      d.lines.forEach(function (line, i) {
        var tr = el('tr');
        tr.appendChild(el('td', null, String(i + 1)));
        var ref = {};
        function cellInput(key, cls) {
          var td = el('td', cls || '');
          var inp = el('input');
          inp.value = line[key] || '';
          inp.setAttribute('inputmode', 'decimal');
          inp.addEventListener('input', function () { line[key] = inp.value; recalc(); });
          td.appendChild(inp);
          tr.appendChild(td);
          return inp;
        }
        if (d.depot === 'IRPC') {
          ref.location = cellInput('location');
          ref.desc = cellInput('desc');
          ref.mm = cellInput('mm');
          ref.litres = cellInput('litres');
          ref.price = cellInput('price');
          var amountTd = el('td', 'num'); tr.appendChild(amountTd); ref.amount = amountTd;
        } else if (d.depot === 'SPRC') {
          ref.truck = cellInput('truck');
          ref.mm = cellInput('mm');
          ref.litres = cellInput('litres');
          var l15 = el('td', 'num'); tr.appendChild(l15); ref.l15 = l15;
        } else {
          ref.temp = cellInput('temp');
          ref.obs = cellInput('obs');
          ref.vcf = cellInput('vcf');
          ref.l30 = cellInput('l30');
          var out15 = el('td', 'num'); tr.appendChild(out15); ref.out15 = out15;
        }
        state.refs.push(ref);
        tbody.appendChild(tr);
      });
      t.appendChild(tbody);
      wrapT.appendChild(t);
      panel.appendChild(wrapT);

      if (d.depot === 'SPRC') {
        var add = el('button', 'mc-btn', '+ ເພີ່ມລົດ (5 ຊ່ອງ)');
        add.type = 'button';
        add.addEventListener('click', function () { addTruck(state.doc); drawForm(); });
        panel.appendChild(add);
      }

      var totalBox = el('div', 'mc-total');
      function box(label, id) {
        var b = el('div', 'mc-box');
        b.appendChild(el('span', null, label));
        var strong = el('strong', null, '—');
        strong.id = id;
        b.appendChild(strong);
        totalBox.appendChild(b);
        return strong;
      }
      var t30 = box('ລວມ ລິດ 30°C', 'mc-t30');
      var t15 = box('ລວມ ລິດ 15°C', 'mc-t15');
      var tAmount = null;
      if (d.depot === 'IRPC') tAmount = box('ລວມ Amount (ແຖວທີ່ມີລາຄາ)', 'mc-tamt');
      var lossBox = box('ສ່ວນຕ່າງ (loss / gain)', 'mc-loss');
      sheet.appendChild(totalBox);
      var loadedLabel = el('label', 'mc-f');
      loadedLabel.appendChild(el('span', null, 'ລິດສົ່ງ 30°C (ຖ້າມີ ເພື່ອຄິດ loss)'));
      var loadedInput = el('input');
      loadedInput.inputMode = 'decimal';
      loadedInput.value = d.loaded30 || '';
      loadedInput.addEventListener('input', function () { d.loaded30 = loadedInput.value; recalc(); });
      loadedLabel.appendChild(loadedInput);
      panel.appendChild(loadedLabel);

      var acts = el('div', 'mc-acts');
      var save = el('button', 'mc-btn primary', state.editingId ? 'ບັນທຶກການແກ້' : 'ບັນທຶກເອກະສານ');
      save.type = 'button';
      save.addEventListener('click', function () {
        var tt = totals(state.doc);
        var doc = JSON.parse(JSON.stringify(state.doc));
        doc.id = state.editingId || undefined;
        doc.litres30 = tt.sum30;
        doc.litres15 = tt.sum15;
        doc.lossGain = tt.loss;
        doc.dateISO = isoFromDate(doc.date);
        doc.depotLabel = state.doc.depot;
        global.TNLDStore.save('cargo', doc);
        state.editingId = null;
        drawList();
        drawForm();
      });
      var reset = el('button', 'mc-btn', 'ລ້າງຟອມ');
      reset.type = 'button';
      reset.addEventListener('click', function () { state.doc = blank(state.doc.depot); state.editingId = null; drawForm(); });
      var ex = el('button', 'mc-btn', 'ໃສ່ຕົວຢ່າງ PTT');
      ex.type = 'button';
      ex.title = 'ຕົວຢ່າງຈາກເອກະສານ PHUTTHIPHONG 10.12.2026 (ຫົວເອກະສານເທົ່ານັ້ນ)';
      ex.addEventListener('click', function () {
        state.doc = blank('PTT');
        state.doc.docNo = 'PP01';
        state.doc.date = '10.12.2026';
        state.doc.truck = '74-6474';
        state.doc.origin = 'PHUTTHIPHONG';
        state.doc.destination = 'THANALENG';
        state.doc.delivery = '7016211811';
        state.doc.invoice = '8804251541';
        state.editingId = null;
        drawTabs(); drawForm();
      });
      acts.appendChild(save); acts.appendChild(reset); acts.appendChild(ex);
      panel.appendChild(acts);

      var miss = el('ul', 'mc-miss');
      miss.id = 'mc-missing';
      panel.appendChild(miss);
      if (d.depot === 'BSRC') {
        panel.appendChild(el('div', 'mc-note', 'BSRC: ໂຄງເອກະສານຕົວຈິງຍັງບໍ່ມີ. ຖັນທີ່ສະແດງເປັນໂຄງທົ່ວໄປ ຈະຕ້ອງແກ້ເມື່ອໄດ້ເອກະສານຈິງ.'));
      }
      if (d.depot === 'IRPC') {
        panel.appendChild(el('div', 'mc-note', 'IRPC: ບໍ່ມີເອກະສານຕົວຢ່າງ ແລະ ບໍ່ມີລາຄາ — ລາຄາຕ້ອງກອກເອງ.'));
      }

      state.t30 = t30; state.t15 = t15; state.tLoss = lossBox; state.tAmount = tAmount;
      recalc();
    }

    function sheetCell(text, cls, isNum) {
      var td = el(isNum ? 'td' : 'td', cls || '', text);
      return td;
    }

    function renderSheet() {
      var paper = state.paper;
      if (!paper) return;
      var d = state.doc, tt = totals(d), a = coef(d.product);
      paper.textContent = '';
      var title = el('h3', null, 'CARGO RECEIPT · ' + d.depot);
      paper.appendChild(title);
      paper.appendChild(el('p', 'mc-doc-sub', d.depot === 'PTT'
        ? 'ຮູບແບບເອກະສານ PTT (PHUTTHIPHONG delivery note) — ຫົວ + 5 ຊ່ອງ + ຍອດລວມ'
        : (d.depot === 'IRPC'
          ? 'ຮູບແບບເອກະສານ IRPC — LOCATION, DESCRIPTION, QUANTITIES, Unit Price, Amount'
          : (d.depot === 'SPRC'
            ? 'ຮູບແບບ SPRC Level of loading — ລົດ 5 ຊ່ອງ ຕໍ່ຄັນ'
            : 'ໂຄງທົ່ວໄປ — ຍັງບໍ່ມີເອກະສານ BSRC ຕົວຈິງ'))));

      var hdr = el('div', 'mc-hdr');
      function kv(label, value) {
        var w = el('div');
        w.appendChild(el('span', null, label));
        var b = el('b', null, value || '·');
        if (!value) b.className = 'mc-blank';
        w.appendChild(b);
        hdr.appendChild(w);
      }
      kv('ເລກເອກະສານ', d.docNo);
      kv('ວັນທີ', d.date);
      kv('ສິນຄ້າ', d.product);
      if (d.depot === 'IRPC') {
        kv('LOCATION', d.location);
        kv('ລົດ', d.truck);
      } else if (d.depot === 'SPRC') {
        kv('ຈຸດຂົນສົ່ງ', d.origin);
        kv('ປາຍທາງ', d.destination);
      } else {
        kv('ລົດ', d.truck);
        kv('ຕົ້ນທາງ', d.origin);
        kv('ປາຍທາງ', d.destination);
        kv('Delivery no.', d.delivery);
        kv('Invoice no.', d.invoice);
      }
      paper.appendChild(hdr);

      var t = el('table');
      var thead = el('thead'), trh = el('tr');
      var heads = d.depot === 'IRPC'
        ? ['LOCATION', 'DESCRIPTION', 'mm', 'ລິດ', 'Unit Price', 'Amount']
        : (d.depot === 'SPRC'
          ? ['ລົດ', 'mm', 'ລິດ', 'ລິດ 15°C']
          : ['ຊ່ອງ', 'ອຸນຫະພູມ °C', 'ລິດວັດ', 'VCF', 'ລິດ 30°C', 'ລິດ 15°C']);
      heads.forEach(function (x) { trh.appendChild(el('th', null, x)); });
      thead.appendChild(trh); t.appendChild(thead);
      var tbody = el('tbody');
      d.lines.forEach(function (line, i) {
        var tr = el('tr');
        var l30 = line30(d, line), l15 = line15(d, line);
        function td(text) {
          var c = el('td', null, text === null || text === undefined || text === '' ? '·' : String(text));
          if (text === null || text === undefined || text === '') c.className = 'mc-blank';
          return c;
        }
        if (d.depot === 'IRPC') {
          tr.appendChild(td(line.location));
          tr.appendChild(td(line.desc));
          tr.appendChild(td(line.mm));
          tr.appendChild(td(l30 === null ? '' : fmt(l30)));
          tr.appendChild(td(num(line.price) === null ? '' : fmt(num(line.price))));
          tr.appendChild(td(l30 !== null && num(line.price) !== null ? fmt(l30 * num(line.price)) : ''));
        } else if (d.depot === 'SPRC') {
          tr.appendChild(td(line.truck));
          tr.appendChild(td(line.mm));
          tr.appendChild(td(l30 === null ? '' : fmt(l30)));
          tr.appendChild(td(l15 === null ? '' : fmt(l15)));
        } else {
          tr.appendChild(td(String(i + 1)));
          tr.appendChild(td(line.temp));
          tr.appendChild(td(line.obs));
          tr.appendChild(td(line.vcf));
          tr.appendChild(td(l30 === null ? '' : fmt(l30)));
          tr.appendChild(td(l15 === null ? '' : fmt(l15)));
        }
        tbody.appendChild(tr);
      });
      var trT = el('tr');
      trT.appendChild(el('td', null, 'ລວມ'));
      var span = d.depot === 'IRPC' ? 4 : (d.depot === 'SPRC' ? 2 : 4);
      for (var i = 1; i < span; i += 1) trT.appendChild(el('td', null, ''));
      if (d.depot === 'IRPC') {
        trT.appendChild(el('td', null, tt.amount === null ? '·' : fmt(tt.amount)));
      } else {
        trT.appendChild(el('td', null, tt.sum30 === null ? '·' : fmt(tt.sum30)));
        trT.appendChild(el('td', null, tt.sum15 === null ? '·' : fmt(tt.sum15)));
      }
      tbody.appendChild(trT);
      t.appendChild(tbody);
      paper.appendChild(t);

      if (d.loaded30) {
        var lossRow = el('p', 'mc-doc-sub');
        lossRow.style.marginTop = '8px';
        lossRow.textContent = 'ລິດສົ່ງ 30°C: ' + fmt(num(d.loaded30)) + ' ລິດ · ສ່ວນຕ່າງ: ' +
          (tt.loss === null ? '—' : fmt(tt.loss) + ' ລິດ (' + fmt(tt.pct) + ' %)');
        paper.appendChild(lossRow);
      }

      var sign = el('div', 'mc-sign');
      ['ຜູ້ສົ່ງ', 'ຜູ້ຮັບ', 'ວັນທີ'].forEach(function (x) { sign.appendChild(el('div', null, x)); });
      paper.appendChild(sign);
    }

    function recalc() {
      var d = state.doc, tt = totals(d);
      var truck30 = {}, truck15 = {};
      d.lines.forEach(function (line, i) {
        var ref = state.refs[i] || {};
        var l30 = line30(d, line), l15 = line15(d, line);
        if (ref.out15) ref.out15.textContent = d.depot === 'IRPC' ? '' : (l15 === null ? '' : fmt(l15));
        if (ref.l15) ref.l15.textContent = l15 === null ? '' : fmt(l15);
        if (ref.amount) ref.amount.textContent = (l30 !== null && num(line.price) !== null) ? fmt(l30 * num(line.price)) : (l30 !== null ? 'ຂາດ' : '');
        if (d.depot === 'SPRC' && line.truck) {
          if (l30 !== null) truck30[line.truck] = (truck30[line.truck] || 0) + l30;
          if (l15 !== null) truck15[line.truck] = (truck15[line.truck] || 0) + l15;
        }
      });
      if (state.t30) state.t30.textContent = tt.sum30 === null ? '—' : fmt(tt.sum30) + ' ລິດ';
      if (state.t15) state.t15.textContent = tt.sum15 === null ? '—' : fmt(tt.sum15) + ' ລິດ';
      if (state.tAmount) state.tAmount.textContent = tt.amount === null ? '—' : fmt(tt.amount) + ' ₭';
      if (state.tLoss) {
        if (tt.loss === null) state.tLoss.textContent = '—';
        else state.tLoss.textContent = fmt(tt.loss) + ' ລິດ (' + fmt(tt.pct) + ' %)';
      }
      var miss = document.getElementById('mc-missing');
      if (miss) {
        miss.textContent = '';
        if (!tt.missing.length) {
          miss.appendChild(el('li', null, 'ຄົບທຸກຊ່ອງທີ່ຈຳເປັນ'));
        } else {
          tt.missing.slice(0, 12).forEach(function (m) { miss.appendChild(el('li', null, '· ' + m)); });
        }
      }
      renderSheet();
    }

    function drawList() {
      listCard.textContent = '';
      listCard.appendChild(el('h2', null, 'ເອກະສານທີ່ບັນທຶກແລ້ວ'));
      var docs = global.TNLDStore.list('cargo').slice().sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      if (!docs.length) {
        listCard.appendChild(el('p', 'mc-empty', 'ຍັງບໍ່ມີເອກະສານ. ກອກ ແລ້ວກົດ ບັນທຶກ.'));
        return;
      }
      var ul = el('ul', 'mc-list');
      docs.forEach(function (doc) {
        var li = el('li');
        var left = el('div');
        var t = el('div', null, (doc.docNo || 'ບໍ່ມີເລກ') + ' · ' + (doc.depot || '') + ' · ' + (doc.date || 'ບໍ່ມີວັນທີ'));
        var s = el('small', null, (doc.litres30 !== null && doc.litres30 !== undefined ? fmt(doc.litres30) + ' ລິດ 30°C · ' : '') +
          (doc.litres15 !== null && doc.litres15 !== undefined ? fmt(doc.litres15) + ' ລິດ 15°C' : ''));
        left.appendChild(t); left.appendChild(s);
        var right = el('div');
        ['ເປີດ', 'ສຳເນົາ', 'ລຶບ'].forEach(function (label) {
          var b = el('button', 'mc-btn', label);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (label === 'ລຶບ') {
              if (!global.confirm('ລຶບເອກະສານນີ້?')) return;
              global.TNLDStore.remove('cargo', doc.id);
              if (state.editingId === doc.id) { state.doc = blank(state.doc.depot); state.editingId = null; }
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
        li.appendChild(right); li.insertBefore(left, right);
        ul.appendChild(li);
      });
      listCard.appendChild(ul);
    }

    drawTabs();
    drawForm();
    drawList();
  }

  function unmount() { /* drafts stay in the module state until the tab is reopened */ }

  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({ id: 'cargo', label: 'Cargo Receipt', storeKind: 'cargo', mount: mount, unmount: unmount });
})(window);
