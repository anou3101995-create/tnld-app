/* Round 18: import and export for the four documents (Excel .xlsx, PDF, Excel import).
   Uses the store API only: window.TNLDStore.list / save, keys unchanged. */
(function (global) {
  'use strict';

  var KINDS = [
    { kind: 'cargo', label: 'Cargo Receipt' },
    { kind: 'invoice', label: 'ໃບຈ່າຍ / PVO' },
    { kind: 'manual', label: 'Manual Inv' },
    { kind: 'ho', label: 'HO ບັນທຶກການນຳສົ່ງ' }
  ];

  var STYLE_ID = 'mod-io-style';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      '.mod-io{font-size:15px;color:var(--ink,#16202b)}',
      '.mod-io .io-head{display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin-bottom:14px}',
      '.mod-io .io-head h2{font-size:17px;font-weight:700;margin:0}',
      '.mod-io .io-hint{margin:0;color:#5b6b7c;font-size:13.5px}',
      '.mod-io .io-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}',
      '.mod-io .io-card{background:#fff;border:1px solid #e3e8ef;border-radius:10px;padding:14px}',
      '.mod-io .io-card h3{margin:0 0 4px;font-size:15.5px;font-weight:700}',
      '.mod-io .io-count{display:inline-block;background:#2b6cb0;color:#fff;font-weight:700;font-size:12.5px;border-radius:8px;padding:2px 9px}',
      '.mod-io .io-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
      '.mod-io .io-btn{appearance:none;border:1px solid #e3e8ef;background:#fff;color:#22303d;font:inherit;font-size:13.5px;padding:7px 12px;border-radius:9px;cursor:pointer}',
      '.mod-io .io-btn:hover{background:#f7fafc}',
      '.mod-io .io-btn.primary{background:#0f766e;border-color:#0f766e;color:#fff;font-weight:700}',
      '.mod-io .io-btn.primary:hover{background:#0d6a62}',
      '.mod-io .io-log{margin-top:16px;border:1px solid #e3e8ef;border-radius:10px;padding:12px;background:#fff;font-size:13.5px;line-height:1.55;min-height:46px}',
      '.mod-io .io-log .ok{color:#0f766e;font-weight:700}',
      '.mod-io .io-log .bad{color:#b42318;font-weight:700}',
      '.mod-io .io-log div+div{margin-top:4px}',
      '@media print{.mod-io{display:none}}'
    ].join('\n');
    var el = document.createElement('style');
    el.id = STYLE_ID;
    el.textContent = css;
    document.head.appendChild(el);
  }

  function stamp() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  function keysOf(rows) {
    var seen = {};
    rows.forEach(function (row) {
      Object.keys(row || {}).forEach(function (k) { seen[k] = true; });
    });
    return Object.keys(seen);
  }

  function coerce(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value;
    var text = String(value).trim();
    if (text === '') return '';
    if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
    return text;
  }

  function mount(root) {
    injectStyle();
    root.textContent = '';
    root.className = 'screen-body mod-io';

    var head = document.createElement('div');
    head.className = 'io-head';
    var h2 = document.createElement('h2');
    h2.textContent = 'ນຳເຂົ້າ ແລະ ສົ່ງອອກເອກະສານ';
    var hint = document.createElement('p');
    hint.className = 'io-hint';
    hint.textContent = 'Excel (.xlsx) ສົ່ງອອກ ແລະ ນຳເຂົ້າໄດ້; PDF ພິມຕາມເອກະສານທີ່ເປີດຢູ່ (A4, ຟອນ Phetsarath OT)';
    head.appendChild(h2);
    head.appendChild(hint);
    root.appendChild(head);

    var grid = document.createElement('div');
    grid.className = 'io-grid';

    var log = document.createElement('div');
    log.className = 'io-log';
    log.textContent = 'ຍັງບໍ່ມີການເຄື່ອນໄຫວ';

    function say(text, good) {
      var line = document.createElement('div');
      var tag = document.createElement('span');
      tag.className = good ? 'ok' : 'bad';
      tag.textContent = good ? 'ສຳເລັດ: ' : 'ຜິດພາດ: ';
      line.appendChild(tag);
      line.appendChild(document.createTextNode(text));
      log.innerHTML = '';
      log.appendChild(line);
    }

    function rowsFor(kind) {
      var store = global.TNLDStore;
      if (!store || typeof store.list !== 'function') return [];
      try { return store.list(kind) || []; } catch (e) { return []; }
    }

    function exportExcel(kind, label) {
      if (!global.XLSX) { say('ບໍ່ພົບຕົວອ່ານ Excel ໃນໜ້ານີ້', false); return; }
      var rows = rowsFor(kind);
      if (!rows.length) { say(label + ': ຍັງບໍ່ມີເອກະສານທີ່ບັນທຶກໄວ້', false); return; }
      try {
        var ws = global.XLSX.utils.json_to_sheet(rows, { header: keysOf(rows) });
        var wb = global.XLSX.utils.book_new();
        global.XLSX.utils.book_append_sheet(wb, ws, kind);
        global.XLSX.writeFile(wb, 'tnld-' + kind + '-' + stamp() + '.xlsx');
        say(label + ': ສົ່ງອອກ ' + rows.length + ' ເອກະສານ ເປັນ Excel ແລ້ວ', true);
      } catch (e) {
        say(label + ': ສົ່ງອອກ Excel ບໍ່ໄດ້ (' + e.message + ')', false);
      }
    }

    function exportTemplate(kind, label) {
      if (!global.XLSX) { say('ບໍ່ພົບຕົວອ່ານ Excel ໃນໜ້ານີ້', false); return; }
      var rows = rowsFor(kind);
      var header = keysOf(rows);
      if (!header.length) header = ['id'];
      try {
        var ws = global.XLSX.utils.aoa_to_sheet([header]);
        var wb = global.XLSX.utils.book_new();
        global.XLSX.utils.book_append_sheet(wb, ws, kind);
        global.XLSX.writeFile(wb, 'tnld-' + kind + '-template.xlsx');
        say(label + ': ໄຟລ໌ແບບຟອມ (ຫົວຄໍລຳດຽວກັນກັບຂໍ້ມູນ) ດາວໂຫຼດແລ້ວ', true);
      } catch (e) {
        say(label + ': ສ້າງແບບຟອມບໍ່ໄດ້ (' + e.message + ')', false);
      }
    }

    function importExcel(file, kind, label) {
      if (!global.XLSX) { say('ບໍ່ພົບຕົວອ່ານ Excel ໃນໜ້ານີ້', false); return; }
      var store = global.TNLDStore;
      if (!store || typeof store.save !== 'function') { say('ບໍ່ພົບບ່ອນເກັບຂໍ້ມູນ', false); return; }
      var reader = new FileReader();
      reader.onload = function (ev) {
        var rows;
        try {
          var wb = global.XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
          var ws = wb.Sheets[wb.SheetNames[0]];
          rows = global.XLSX.utils.sheet_to_json(ws, { defval: '' });
        } catch (e) {
          say(label + ': ອ່ານໄຟລ໌ບໍ່ໄດ້ (' + e.message + ')', false);
          return;
        }
        if (!rows.length) { say(label + ': ໄຟລ໌ນີ້ຫວ່າງເປົ່າ', false); return; }
        var ok = 0, skip = 0, bad = [];
        rows.forEach(function (raw, index) {
          var doc = {}, filled = 0;
          Object.keys(raw || {}).forEach(function (key) {
            var value = coerce(raw[key]);
            if (value !== '') filled += 1;
            doc[key] = value;
          });
          if (!filled) { skip += 1; return; }
          try {
            store.save(kind, doc);
            ok += 1;
          } catch (e) {
            bad.push('ແຖວ ' + (index + 2) + ': ' + e.message);
          }
        });
        var text = label + ': ນຳເຂົ້າ ' + ok + ' ແຖວ, ຂ້າມ ' + skip + ' ແຖວ';
        if (bad.length) text += ' | ' + bad.slice(0, 4).join(' ; ');
        say(text, bad.length === 0);
        render();
      };
      reader.onerror = function () { say(label + ': ອ່ານໄຟລ໌ບໍ່ໄດ້', false); };
      reader.readAsArrayBuffer(file);
    }

    function exportPdf(kind, label) {
      var tab = document.querySelector('.tab[data-module="' + kind + '"]');
      if (!tab) { say(label + ': ບໍ່ພົບໜ້າເອກະສານ', false); return; }
      tab.click();
      say(label + ': ເປີດໜ້າເອກະສານແລ້ວ, ກຳລັງເປີດໜ້າພິມ (A4)', true);
      setTimeout(function () { global.print(); }, 800);
    }

    function render() {
      grid.innerHTML = '';
      KINDS.forEach(function (item) {
        var rows = rowsFor(item.kind);
        var card = document.createElement('div');
        card.className = 'io-card';

        var h3 = document.createElement('h3');
        h3.textContent = item.label;
        var count = document.createElement('span');
        count.className = 'io-count';
        count.textContent = rows.length + ' ເອກະສານ';

        var actions = document.createElement('div');
        actions.className = 'io-actions';

        var bExcel = document.createElement('button');
        bExcel.className = 'io-btn primary';
        bExcel.type = 'button';
        bExcel.textContent = 'ສົ່ງອອກ Excel';
        bExcel.addEventListener('click', function () { exportExcel(item.kind, item.label); });

        var bPdf = document.createElement('button');
        bPdf.className = 'io-btn';
        bPdf.type = 'button';
        bPdf.textContent = 'PDF / ພິມ';
        bPdf.addEventListener('click', function () { exportPdf(item.kind, item.label); });

        var label = document.createElement('label');
        label.className = 'io-btn';
        label.textContent = 'ນຳເຂົ້າ Excel';
        var file = document.createElement('input');
        file.type = 'file';
        file.accept = '.xlsx,.xls,.csv';
        file.style.display = 'none';
        file.addEventListener('change', function () {
          if (file.files && file.files[0]) importExcel(file.files[0], item.kind, item.label);
          file.value = '';
        });
        label.appendChild(file);

        var bTpl = document.createElement('button');
        bTpl.className = 'io-btn';
        bTpl.type = 'button';
        bTpl.textContent = 'ແບບຟອມ';
        bTpl.addEventListener('click', function () { exportTemplate(item.kind, item.label); });

        actions.appendChild(bExcel);
        actions.appendChild(bPdf);
        actions.appendChild(label);
        actions.appendChild(bTpl);

        card.appendChild(h3);
        card.appendChild(count);
        card.appendChild(actions);
        grid.appendChild(card);
      });
    }

    render();
    root.appendChild(grid);
    root.appendChild(log);

    var note = document.createElement('p');
    note.className = 'io-hint';
    note.style.marginTop = '10px';
    note.textContent = 'ຫົວຄໍລຳໃນ Excel ໃຊ້ຄີດຽວກັນກັບບ່ອນເກັບຂໍ້ມູນ (store keys), ຊ່ອງຫວ່າງຈະຖືກປະໄວ້ຫວ່າງ, ບໍ່ມີການປະດິດຄ່າ.';
    root.appendChild(note);

    root.__ioRefresh = render;
  }

  function unmount() {}

  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({
    id: 'io',
    label: 'ນຳເຂົ້າ / ສົ່ງອອກ',
    storeKind: null,
    mount: mount,
    unmount: unmount
  });
})(window);
