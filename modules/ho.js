/* HO monthly report module (round 17, L5-adjacent).
 * The HO paper layout is not verified: this renders the monthly summary structure the Owner asked
 * for (one row per loading point) and says so on the sheet. Document on the left, entry on the right. */
(function (global) {
  'use strict';

  var POINTS = ['NP', 'PTP', 'PWP', 'PRW', 'UCS', 'DSW', 'PAKSAN', 'PTTKm28'];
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

  function style() {
    if (styleDone || document.getElementById('mod-ho-style')) return;
    styleDone = true;
    var css = document.createElement('style');
    css.id = 'mod-ho-style';
    css.textContent = [
      '.mod-ho{--ink:#1f2937;--mut:#6b7280;--line:#e5e7eb;--teal:#0f766e;font-size:15px;color:var(--ink)}',
      '.mod-ho .ho-card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px;margin-bottom:14px}',
      '.mod-ho h2{font-size:18px;margin:0 0 4px}',
      '.mod-ho .ho-sub{color:var(--mut);font-size:13px;margin:0 0 12px}',
      '.mod-ho .ho-split{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:16px;align-items:start}',
      '.mod-ho .ho-sheet{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px 18px 14px;color:#111827}',
      '.mod-ho .ho-sheet h3{font-size:16px;margin:0 0 2px}',
      '.mod-ho .ho-doc-sub{font-size:12px;color:#4b5563;margin:0 0 12px}',
      '.mod-ho .ho-sheet table{width:100%;border-collapse:collapse}',
      '.mod-ho .ho-sheet th,.mod-ho .ho-sheet td{border:1px solid #94a3b8;padding:5px 6px;font-size:12.5px}',
      '.mod-ho .ho-sheet th{background:#f1f5f9;color:#334155;font-weight:600}',
      '.mod-ho .ho-sheet td.n{text-align:right;font-variant-numeric:tabular-nums}',
      '.mod-ho .ho-hdr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;margin-bottom:12px;font-size:12.5px}',
      '.mod-ho .ho-hdr b{font-weight:600;display:block}',
      '.mod-ho .ho-hdr span{color:#4b5563}',
      '.mod-ho .ho-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px;font-size:12px;color:#4b5563;text-align:center}',
      '.mod-ho .ho-sign div{border-top:1px solid #94a3b8;padding-top:6px;min-height:44px}',
      '.mod-ho .ho-blank{color:#cbd5e1}',
      '.mod-ho .ho-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px 14px}',
      '.mod-ho label.ho-f{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}',
      '.mod-ho .ho-f input{padding:7px 9px;border:1px solid #d1d5db;border-radius:8px;font:inherit;font-size:14px;color:var(--ink);background:#fff;min-width:0}',
      '.mod-ho .ho-wrap{overflow-x:auto}',
      '.mod-ho .ho-wrap table{border-collapse:collapse;width:100%;min-width:620px}',
      '.mod-ho .ho-wrap th,.mod-ho .ho-wrap td{border-bottom:1px solid var(--line);padding:5px 6px;font-size:13px}',
      '.mod-ho .ho-wrap td input{width:100%;box-sizing:border-box;padding:5px 6px;border:1px solid #d1d5db;border-radius:6px;font:inherit;font-size:13px}',
      '.mod-ho .ho-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.mod-ho .ho-btn{border:1px solid #d1d5db;background:#fff;border-radius:8px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer}',
      '.mod-ho .ho-btn.primary{background:var(--teal);border-color:var(--teal);color:#fff;font-weight:600}',
      '.mod-ho .ho-note{background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:10px;font-size:13px;color:#7c2d12;margin-top:10px}',
      '.mod-ho .ho-list{list-style:none;margin:0;padding:0}',
      '.mod-ho .ho-list li{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0}',
      '.mod-ho .ho-list small{color:var(--mut)}',
      '.mod-ho .ho-miss{list-style:none;margin:8px 0 0;padding:0;font-size:13px;color:#7c2d12}',
      '@media(max-width:900px){.mod-ho .ho-split{grid-template-columns:1fr}}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function blank() {
    return {
      month: '', preparedBy: '', checkedBy: '', date: '',
      rows: POINTS.map(function (p) {
        return { point: p, trips: '', qty30: '', qty15: '', lossAmb: '', loss30: '' };
      })
    };
  }

  function rowTotals(r) {
    var q30 = num(r.qty30), q15 = num(r.qty15), la = num(r.lossAmb), l30 = num(r.loss30);
    return {
      q30: q30, q15: q15, la: la, l30: l30,
      pctAmb: la === null || q30 === null || q30 === 0 ? null : la / q30 * 100,
      pct30: l30 === null || q15 === null || q15 === 0 ? null : l30 / q15 * 100
    };
  }
  function docTotals(d) {
    var t = { trips: 0, q30: 0, q15: 0, la: 0, l30: 0, any: false };
    d.rows.forEach(function (r) {
      var v = rowTotals(r);
      if (num(r.trips) !== null) t.trips += num(r.trips);
      if (v.q30 !== null) { t.q30 += v.q30; t.any = true; }
      if (v.q15 !== null) t.q15 += v.q15;
      if (v.la !== null) t.la += v.la;
      if (v.l30 !== null) t.l30 += v.l30;
    });
    t.pctAmb = t.q30 ? t.la / t.q30 * 100 : null;
    t.pct30 = t.q15 ? t.l30 / t.q15 * 100 : null;
    return t;
  }

  function mount(root) {
    if (!global.TNLDStore) {
      root.textContent = '';
      root.appendChild(el('p', null, 'ບໍ່ພົບບ່ອນເກັບຂໍ້ມູນ (TNLDStore)'));
      return;
    }
    style();
    root.classList.add('mod-ho');
    root.textContent = '';

    var state = { doc: blank(), editingId: null, refs: [] };
    var wrap = el('div');
    root.appendChild(wrap);

    var head = el('div', 'ho-card');
    head.appendChild(el('h2', null, 'HO ລາຍເດືອນ'));
    head.appendChild(el('p', 'ho-sub', 'ສະຫຼຸບລາຍເດືອນຕາມຈຸດຂົນສົ່ງ: ຖ້ຽວ, ລິດ 30°C/15°C, loss. ເອກະສານຢູ່ຊ້າຍ, ກອກຂໍ້ມູນຢູ່ຂວາ.'));
    wrap.appendChild(head);

    var formCard = el('div', 'ho-card');
    wrap.appendChild(formCard);
    var listCard = el('div', 'ho-card');
    wrap.appendChild(listCard);

    function field(parent, label, key, type) {
      var l = el('label', 'ho-f');
      l.appendChild(el('span', null, label));
      var input = el('input');
      input.type = type || 'text';
      input.value = state.doc[key] || '';
      input.addEventListener('input', function () { state.doc[key] = input.value; recalc(); });
      l.appendChild(input);
      parent.appendChild(l);
      return input;
    }

    function drawForm() {
      formCard.textContent = '';
      var split = el('div', 'ho-split');
      var sheet = el('div', 'ho-sheet');
      var paper = el('div');
      sheet.appendChild(paper);
      var panel = el('div', 'ho-panel');
      split.appendChild(sheet); split.appendChild(panel);
      formCard.appendChild(split);
      state.paper = paper;

      panel.appendChild(el('h2', null, 'ກອກຂໍ້ມູນ HO'));
      var grid = el('div', 'ho-grid');
      field(grid, 'ເດືອນ (YYYY-MM)', 'month', 'month');
      field(grid, 'ຜູ້ກຽມ', 'preparedBy');
      field(grid, 'ຜູ້ກວດ', 'checkedBy');
      field(grid, 'ວັນທີ (d.m.yyyy)', 'date');
      panel.appendChild(grid);

      panel.appendChild(el('h3', null, 'ຕາມຈຸດຂົນສົ່ງ'));
      var wrapT = el('div', 'ho-wrap');
      var t = el('table');
      var thead = el('thead'), trh = el('tr');
      ['ຈຸດ', 'ຖ້ຽວ', 'ລິດ 30°C', 'ລິດ 15°C', 'loss amb', 'loss 30°C'].forEach(function (x) {
        trh.appendChild(el('th', null, x));
      });
      thead.appendChild(trh); t.appendChild(thead);
      var tbody = el('tbody');
      state.refs = [];
      state.doc.rows.forEach(function (r) {
        var tr = el('tr');
        tr.appendChild(el('td', null, r.point));
        var ref = {};
        ['trips', 'qty30', 'qty15', 'lossAmb', 'loss30'].forEach(function (key) {
          var td = el('td');
          var inp = el('input');
          inp.value = r[key] || '';
          inp.inputMode = 'decimal';
          inp.addEventListener('input', function () { r[key] = inp.value; recalc(); });
          td.appendChild(inp); tr.appendChild(td);
          ref[key] = inp;
        });
        state.refs.push(ref);
        tbody.appendChild(tr);
      });
      t.appendChild(tbody); wrapT.appendChild(t); panel.appendChild(wrapT);

      var acts = el('div', 'ho-acts');
      var save = el('button', 'ho-btn primary', state.editingId ? 'ບັນທຶກການແກ້' : 'ບັນທຶກເອກະສານ');
      save.type = 'button';
      save.addEventListener('click', function () {
        var t2 = docTotals(state.doc);
        var doc = JSON.parse(JSON.stringify(state.doc));
        doc.id = state.editingId || undefined;
        doc.docNo = state.doc.month;
        doc.dateISO = state.doc.month ? state.doc.month + '-01' : '';
        doc.depot = 'HO';
        doc.litres30 = t2.q30 || null;
        doc.litres15 = t2.q15 || null;
        doc.lossGain = t2.la || null;
        doc.kindLabel = 'HO';
        global.TNLDStore.save('ho', doc);
        state.editingId = null;
        drawList(); drawForm();
      });
      var reset = el('button', 'ho-btn', 'ລ້າງຟອມ');
      reset.type = 'button';
      reset.addEventListener('click', function () { state.doc = blank(); state.editingId = null; drawForm(); });
      acts.appendChild(save); acts.appendChild(reset);
      panel.appendChild(acts);

      var miss = el('ul', 'ho-miss');
      miss.id = 'ho-missing';
      panel.appendChild(miss);
      panel.appendChild(el('div', 'ho-note', 'ໂຄງ HO ແທ້: ຍັງບໍ່ມີໄຟເດືອນ 9 ທີ່ກອກແລ້ວ. ຕາຕະລາງນີ້ເປັນສະຫຼຸບລາຍເດືອນຕາມຈຸດ — ສົ່ງໄຟ HO ມາ ແລ້ວປັບໃຫ້ກົງໂຄງ.'));
      recalc();
    }

    function renderSheet() {
      var paper = state.paper;
      if (!paper) return;
      var d = state.doc, tt = docTotals(d);
      paper.textContent = '';
      paper.appendChild(el('h3', null, 'HO · ລາຍງານລາຍເດືອນ'));
      paper.appendChild(el('p', 'ho-doc-sub', 'ສະຫຼຸບຕາມຈຸດຂົນສົ່ງ — ລິດ 30°C, ລິດ 15°C ແລະ ສ່ວນຕ່າງ'));

      var hdr = el('div', 'ho-hdr');
      function kv(label, value) {
        var w = el('div');
        w.appendChild(el('span', null, label));
        var b = el('b', null, value || '·');
        if (!value) b.className = 'ho-blank';
        w.appendChild(b);
        hdr.appendChild(w);
      }
      kv('ເດືອນ', d.month);
      kv('ວັນທີອອກ', d.date);
      kv('ຜູ້ກຽມ', d.preparedBy);
      kv('ຜູ້ກວດ', d.checkedBy);
      paper.appendChild(hdr);

      var t = el('table');
      var thead = el('thead'), trh = el('tr');
      ['ຈຸດ', 'ຖ້ຽວ', 'ລິດ 30°C', 'ລິດ 15°C', 'loss amb', 'loss 30°C', '% amb', '% 30°C'].forEach(function (x) { trh.appendChild(el('th', null, x)); });
      thead.appendChild(trh); t.appendChild(thead);
      var tbody = el('tbody');
      d.rows.forEach(function (r) {
        var v = rowTotals(r);
        var tr = el('tr');
        tr.appendChild(el('td', null, r.point));
        [r.trips, v.q30, v.q15, v.la, v.l30].forEach(function (x) {
          tr.appendChild(el('td', 'n', x === null || x === '' || x === undefined ? '·' : (typeof x === 'number' ? fmt(x) : String(x))));
        });
        tr.appendChild(el('td', 'n', v.pctAmb === null ? '·' : fmt(v.pctAmb) + ' %'));
        tr.appendChild(el('td', 'n', v.pct30 === null ? '·' : fmt(v.pct30) + ' %'));
        tbody.appendChild(tr);
      });
      var trT = el('tr');
      trT.appendChild(el('td', null, 'ລວມ'));
      [tt.trips || null, tt.q30, tt.q15, tt.la, tt.l30].forEach(function (x) {
        trT.appendChild(el('td', 'n', x === null || x === 0 ? '·' : fmt(x)));
      });
      trT.appendChild(el('td', 'n', tt.pctAmb === null ? '·' : fmt(tt.pctAmb) + ' %'));
      trT.appendChild(el('td', 'n', tt.pct30 === null ? '·' : fmt(tt.pct30) + ' %'));
      tbody.appendChild(trT);
      t.appendChild(tbody);
      paper.appendChild(t);

      var sign = el('div', 'ho-sign');
      ['ຜູ້ກຽມ', 'ຜູ້ກວດ', 'ຜູ້ອະນຸມັດ'].forEach(function (x) { sign.appendChild(el('div', null, x)); });
      paper.appendChild(sign);
    }

    function recalc() {
      var d = state.doc, tt = docTotals(d);
      var miss = [];
      if (!d.month) miss.push('ເດືອນ');
      if (!d.date) miss.push('ວັນທີອອກ');
      if (!d.preparedBy) miss.push('ຜູ້ກຽມ');
      if (!d.checkedBy) miss.push('ຜູ້ກວດ');
      d.rows.forEach(function (r) {
        if (num(r.qty30) === null && num(r.qty15) === null && num(r.lossAmb) === null) {
          miss.push(r.point + ': ຍັງບໍ່ມີຕົວເລກ');
        }
      });
      var ul = document.getElementById('ho-missing');
      if (ul) {
        ul.textContent = '';
        (miss.length ? miss : ['ຄົບທຸກຊ່ອງທີ່ຈຳເປັນ']).slice(0, 12).forEach(function (m) { ul.appendChild(el('li', null, '· ' + m)); });
      }
      renderSheet();
    }

    function drawList() {
      listCard.textContent = '';
      listCard.appendChild(el('h2', null, 'ເອກະສານ HO ທີ່ບັນທຶກແລ້ວ'));
      var docs = global.TNLDStore.list('ho').slice().sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      if (!docs.length) {
        listCard.appendChild(el('p', 'ho-sub', 'ຍັງບໍ່ມີເອກະສານ.'));
        return;
      }
      var ul = el('ul', 'ho-list');
      docs.forEach(function (doc) {
        var li = el('li');
        var left = el('div');
        left.appendChild(el('div', null, (doc.month || 'ບໍ່ມີເດືອນ') + ' · ຜູ້ກຽມ ' + (doc.preparedBy || '—')));
        left.appendChild(el('small', null, 'ລິດ 30°C ' + (doc.litres30 ? fmt(doc.litres30) : '—') + ' · ລິດ 15°C ' + (doc.litres15 ? fmt(doc.litres15) : '—')));
        var right = el('div');
        ['ເປີດ', 'ລຶບ'].forEach(function (label) {
          var b = el('button', 'ho-btn', label);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (label === 'ລຶບ') {
              if (!global.confirm('ລຶບເອກະສານນີ້?')) return;
              global.TNLDStore.remove('ho', doc.id);
              if (state.editingId === doc.id) { state.doc = blank(); state.editingId = null; }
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
  global.TNLD_MODULES.push({ id: 'ho', label: 'HO ລາຍເດືອນ', storeKind: 'ho', mount: mount, unmount: unmount });
})(window);
