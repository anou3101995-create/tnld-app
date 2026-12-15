/* Round 18 L1: Cargo Receipt papers. The four papers follow docs/originals/cargo-*.md. */
(function (global) {
  'use strict';

  var DEPOTS = {
    IRPC: {
      label: 'IRPC', no: '1605/ PVO- Depot TNL', date: '12/12/2026',
      supplier: [
        'The IRPC PUBLIC COMPANY LIMITED',
        '555/2, Energy Complex, Building B, 9th Floor, Vibhavadi Rangsit Road, Chatuchak District,',
        'Bangkok 10900, Thailand.',
        'Tel: (038) 611-333,613-571-5'
      ], po: 'As per Purchase order No: 4275/ PVOIL          Date: 07/11/2026',
      filled: 'Regular 91'
    },
    BSRC: {
      label: 'BSRC', no: '1538/ PVO-Depot TNL', date: '04/10/2026',
      supplier: [
        'Bangchak Sriracha Public Company Limited',
        'Head Office: 3195/21-29 Rama IV Road, Klong Ton, Klong Toey District, Bangkok 10110.',
        'Bangkok Office, VTT FL.22nd',
        'Tel.: +66(0)203358888 FAX: 02-335-8000'
      ], po: 'As per Purchase order No: 4061/ PVOIL                      Date: 01/10/2026',
      filled: 'Gasoil'
    },
    PTT: {
      label: 'PTT', no: '1619/ PVO-Depot TNL', date: '12/12/2026',
      supplier: [
        'The PTT oil and Retail Business Public Company Limited.',
        '555/2 Energy Complex Bldg. B, 12th FL., Vibhavadi Rangsit Rd., Chatuchak, Bangkok 10900.',
        'Tel: +66(0) 2196 5959 Public Company Registration No. / Tax ID. 0107561000013'
      ], po: 'As per Purchase orders No: 4249/  PVOIL                 Date: 01/12/2026',
      filled: 'Gasoil', remark: 'Remark: Cargo Receipt for PVOTNLD'
    },
    SPRC: {
      label: 'SPRC', no: '1618/ PVO-Depot TNL', date: '12.12.2026',
      supplier: [
        'STAR FULE MARKETING LIMITED Head office: 19 TOWER 3, SCB Park, 7th floor Ratchapisek Road, Chatuchak, BANGKOK Thailand 10900.',
        'Tel.: +66(0)20783500'
      ], po: 'As per Purchase order No: 4274 / PVOIL                    Date: 07/12/2026',
      filled: 'Gasoil'
    }
  };
  var ORDER = ['IRPC', 'BSRC', 'PTT', 'SPRC'];
  var PRODUCTS = ['Premium', 'Regular', 'Gasoil', 'Fuel Oil C'];
  var styleDone = false;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function number(value) {
    var n = Number(String(value || '').replace(/,/g, '').trim());
    return value !== '' && isFinite(n) ? n : null;
  }
  function money(value) {
    return value === null ? '' : value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function blankState(id) {
    var meta = DEPOTS[id];
    var poMatch = meta.po.match(/No:\s*(.*?)\s+Date:\s*(.*)$/);
    return {
      id: id, no: meta.no, date: meta.date,
      poNo: poMatch ? poMatch[1] : '', poDate: poMatch ? poMatch[2] : '',
      supplier: meta.supplier.slice(), remark: meta.remark || 'Remark: Cargo Receipt for PVO-TNLD',
      products: PRODUCTS.map(function (name) { return { name: name, litres: '', price: '' }; })
    };
  }
  function addField(parent, label, value, onInput, multiline) {
    var wrap = el('label', 'cr-field');
    wrap.appendChild(el('span', null, label));
    var input = multiline ? el('textarea') : el('input');
    input.value = value || '';
    input.addEventListener('input', function () { onInput(input.value); });
    wrap.appendChild(input);
    parent.appendChild(wrap);
    return input;
  }
  function style() {
    if (styleDone || document.getElementById('cargo-receipt-style')) return;
    styleDone = true;
    var css = el('style');
    css.id = 'cargo-receipt-style';
    css.textContent = [
      '.cargo-receipt{color:#111827}',
      '.cargo-receipt .cr-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin:0 auto 12px;max-width:210mm}',
      '.cargo-receipt .cr-tab,.cargo-receipt .cr-action{border:1px solid #9ca3af;background:#fff;border-radius:6px;padding:8px 12px;font:inherit;cursor:pointer}',
      '.cargo-receipt .cr-tab[aria-selected="true"],.cargo-receipt .cr-action.primary{background:#0f766e;color:#fff;border-color:#0f766e;font-weight:700}',
      '.cargo-receipt .cr-layout{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:18px;align-items:start}',
      '.cargo-receipt .tnld-paper{margin:0}',
      '.cargo-receipt .cr-form{background:#fff;border:1px solid #d1d5db;border-radius:8px;padding:14px}',
      '.cargo-receipt .cr-form h2{font-size:17px;margin:0 0 10px}',
      '.cargo-receipt .cr-form h3{font-size:14px;margin:15px 0 7px}',
      '.cargo-receipt .cr-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.cargo-receipt .cr-field{display:flex;flex-direction:column;gap:3px;font-size:12px;color:#374151}',
      '.cargo-receipt .cr-field input,.cargo-receipt .cr-field textarea{box-sizing:border-box;width:100%;padding:6px;border:1px solid #9ca3af;border-radius:4px;font:inherit;color:#111827;background:#fff}',
      '.cargo-receipt .cr-field textarea{min-height:42px;resize:vertical}',
      '.cargo-receipt .cr-product{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px}',
      '.cargo-receipt .cr-product strong{grid-column:1/-1;font-size:12px}',
      '.cargo-receipt .cr-sum{font-size:13px;margin-top:12px;padding-top:8px;border-top:1px solid #d1d5db}',
      '.cargo-receipt .cr-sum b{display:block;margin-top:3px}',
      '.cargo-receipt .cr-saved{margin-top:16px;padding-top:12px;border-top:1px solid #d1d5db}.cargo-receipt .cr-saved h3{margin:0 0 8px;font-size:14px}.cargo-receipt .cr-saved-item{display:flex;justify-content:space-between;gap:8px;align-items:center;border-top:1px solid #e5e7eb;padding:8px 0;font-size:12px}.cargo-receipt .cr-saved-actions{display:flex;gap:5px;flex-wrap:wrap}.cargo-receipt .cr-saved .cr-action{padding:5px 8px;font-size:12px}',
      '.cargo-receipt .cr-paper-head{text-align:center;line-height:1.3}',
      '.cargo-receipt .cr-paper-head p{margin:0}',
      '.cargo-receipt .cr-company{font-size:12pt;font-weight:700}',
      '.cargo-receipt .cr-meta{text-align:right;margin:9px 0 4px;line-height:1.35}',
      '.cargo-receipt .cr-title{text-align:center;font-size:13.5pt;font-weight:700;margin:10px 0 9px}',
      '.cargo-receipt .cr-intro{margin:0 0 7px}',
      '.cargo-receipt .cr-supplier{margin:0 0 10px;white-space:pre-wrap}',
      '.cargo-receipt .cr-paper table{table-layout:fixed}',
      '.cargo-receipt .cr-paper th,.cargo-receipt .cr-paper td{height:21px}',
      '.cargo-receipt .cr-paper th:nth-child(1){width:22%}.cargo-receipt .cr-paper th:nth-child(2){width:28%}.cargo-receipt .cr-paper th:nth-child(3){width:17%}.cargo-receipt .cr-paper th:nth-child(4){width:16%}.cargo-receipt .cr-paper th:nth-child(5){width:17%}',
      '.cargo-receipt .cr-paper .cr-num{text-align:right}',
      '.cargo-receipt .cr-remark{margin:10px 0 0;white-space:pre-wrap}',
      '.cargo-receipt .cr-depot{text-align:right;margin:0}',
      '@media(max-width:860px){.cargo-receipt .cr-layout{grid-template-columns:1fr}.cargo-receipt .cr-form{order:2}.cargo-receipt .tnld-paper{order:1}}',
      '@media print{.cargo-receipt .cr-layout{display:block}.cargo-receipt .cr-form{display:none}.cargo-receipt .tnld-paper{display:block}.cargo-receipt .cr-paper{width:100%}}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function mount(root) {
    style();
    root.classList.add('cargo-receipt');
    root.textContent = '';
    var state = { id: 'IRPC', doc: blankState('IRPC'), editingId: null };
    var toolbar = el('div', 'cr-toolbar');
    root.appendChild(toolbar);
    var layout = el('div', 'cr-layout');
    root.appendChild(layout);
    var paper = el('div', 'tnld-paper cr-paper');
    layout.appendChild(paper);
    var form = el('div', 'cr-form');
    layout.appendChild(form);

    function text(parent, cls, value) { parent.appendChild(el('p', cls, value)); }
    function renderPaper() {
      var d = state.doc, meta = DEPOTS[state.id];
      paper.textContent = '';
      var head = el('div', 'cr-paper-head');
      text(head, null, 'ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ');
      text(head, null, 'ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນາຖາວອນ');
      text(head, null, '****************');
      text(head, 'cr-company', 'ບໍລິສັດ ເປໂຕຣຫວຽດນາມ ອອຍ ລາວ ຈໍາກັດ');
      text(head, 'cr-company', 'PETROVIETNAM OIL LAO CO.,LTD.');
      text(head, null, 'Member of Petrovietnam Oil Coperation');
      text(head, null, '143 Sithan Road, P.O Box 153, Vientiane, Lao P.D.R');
      text(head, null, 'Tel: (856 021)-214142, 212842, Fax: (856 021)-215605');
      paper.appendChild(head);
      text(paper, 'cr-meta', 'No: ' + (d.no || '') + '\nDate: ' + (d.date || ''));
      text(paper, 'cr-title', 'CARGO RECEIPT CERTIFICATE');
      text(paper, 'cr-intro', 'We, the undersigned, acting on behalf of PETROVIETNAM OIL LAO declare having received the goods ordered in good condition in Thanaleng Depot, LAO P.D.R from');
      text(paper, 'cr-supplier', d.supplier.join('\n'));
      text(paper, null, 'The Description of goods is as follow:');

      var table = el('table', 'p-grid');
      var thead = el('thead'), hrow = el('tr');
      ['LOCATION', 'DESCRIPTION', 'QUANTITIES IN LITRS', 'Unit Price (USD)', 'Amount (USD)'].forEach(function (label) { hrow.appendChild(el('th', null, label)); });
      thead.appendChild(hrow); table.appendChild(thead);
      var body = el('tbody');
      d.products.forEach(function (product, index) {
        var row = el('tr');
        var amount = number(product.litres) === null || number(product.price) === null ? '' : money(number(product.litres) * number(product.price));
        [index === 0 ? 'PVO-TNLD' : '', product.name === 'Regular' && state.id === 'IRPC' ? 'Regular 91' : product.name, product.litres, product.price, amount].forEach(function (value, col) {
          row.appendChild(el('td', col > 2 ? 'cr-num' : '', value || ''));
        });
        body.appendChild(row);
      });
      var total = d.products.reduce(function (sum, product) {
        var litres = number(product.litres), price = number(product.price);
        return litres === null || price === null ? sum : sum + litres * price;
      }, 0);
      function totalRow(label) {
        var row = el('tr', 'p-total');
        row.appendChild(el('td', null, label));
        row.appendChild(el('td', null, '')); row.appendChild(el('td', null, ''));
        row.appendChild(el('td', null, ''));
        row.appendChild(el('td', 'cr-num', total ? money(total) : ''));
        return row;
      }
      body.appendChild(totalRow('Total Product ='));
      body.appendChild(totalRow('Grand Total ='));
      table.appendChild(body); paper.appendChild(table);
      text(paper, 'cr-remark', d.remark);
      text(paper, 'cr-remark', d.poNo || d.poDate ? 'As per Purchase order No: ' + d.poNo + '   Date: ' + d.poDate : '');
      text(paper, 'cr-remark', 'We acknowledge receipt and confirmation on PVOIL’s good receipt.');
      text(paper, 'cr-depot', 'THANALENG DEPOT');
    }

    function renderForm() {
      form.textContent = '';
      form.appendChild(el('h2', null, 'Cargo Receipt · ' + state.id));
      var grid = el('div', 'cr-grid');
      addField(grid, 'Doc no', state.doc.no, function (v) { state.doc.no = v; renderPaper(); });
      addField(grid, 'Date', state.doc.date, function (v) { state.doc.date = v; renderPaper(); });
      addField(grid, 'Purchase order no', state.doc.poNo, function (v) { state.doc.poNo = v; renderPaper(); });
      addField(grid, 'PO date', state.doc.poDate, function (v) { state.doc.poDate = v; renderPaper(); });
      form.appendChild(grid);
      form.appendChild(el('h3', null, 'Supplier block'));
      state.doc.supplier.forEach(function (value, index) {
        addField(form, 'Supplier line ' + (index + 1), value, function (v) { state.doc.supplier[index] = v; renderPaper(); });
      });
      form.appendChild(el('h3', null, 'Products'));
      state.doc.products.forEach(function (product) {
        var row = el('div', 'cr-product');
        row.appendChild(el('strong', null, product.name === 'Regular' && state.id === 'IRPC' ? 'Regular 91' : product.name));
        addField(row, 'Litres', product.litres, function (v) { product.litres = v; renderPaper(); });
        addField(row, 'Unit price USD', product.price, function (v) { product.price = v; renderPaper(); });
        form.appendChild(row);
      });
      addField(form, 'Remark', state.doc.remark, function (v) { state.doc.remark = v; renderPaper(); }, true);
      var sum = dTotal(state.doc.products);
      var summary = el('div', 'cr-sum');
      summary.appendChild(el('span', null, 'Amount = litres × unit price'));
      summary.appendChild(el('b', null, 'Total Product = ' + (sum ? money(sum) : '')));
      summary.appendChild(el('b', null, 'Grand Total = ' + (sum ? money(sum) : '')));
      form.appendChild(summary);
      var actions = el('div', 'cr-toolbar');
      var save = el('button', 'cr-action primary', state.editingId ? 'ບັນທຶກການແກ້' : 'ບັນທຶກ');
      save.type = 'button'; save.addEventListener('click', function () {
        var copy = JSON.parse(JSON.stringify(state.doc));
        copy.id = state.editingId || undefined;
        copy.depotId = state.id;
        copy.kindLabel = 'Cargo Receipt';
        global.TNLDStore.save('cargo', copy);
        state.editingId = null;
        renderForm(); renderPaper(); renderList();
      });
      actions.appendChild(save);
      var print = el('button', 'cr-action', 'ພິມເອກະສານ');
      print.type = 'button'; print.addEventListener('click', function () { global.print(); });
      actions.appendChild(print);
      var reset = el('button', 'cr-action', 'ລ້າງຟອມ');
      reset.type = 'button'; reset.addEventListener('click', function () { state.doc = blankState(state.id); state.editingId = null; renderForm(); renderPaper(); });
      actions.appendChild(reset); form.appendChild(actions);
      renderList();
    }
    function renderList() {
      var previous = form.querySelector('.cr-saved');
      if (previous) previous.remove();
      var card = el('section', 'cr-saved');
      card.appendChild(el('h3', null, 'ບັນທຶກແລ້ວ'));
      var docs = global.TNLDStore.list('cargo').slice().sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      if (!docs.length) { card.appendChild(el('p', null, 'ຍັງບໍ່ມີເອກະສານ.')); form.appendChild(card); return; }
      docs.forEach(function (doc) {
        var item = el('div', 'cr-saved-item'), label = el('div', null, (doc.depotId || 'Cargo') + ' · ' + (doc.no || '—'));
        item.appendChild(label);
        var buttons = el('div', 'cr-saved-actions');
        [['ເປີດ', 'open'], ['ສຳເນົາ', 'copy'], ['ລຶບ', 'delete']].forEach(function (action) {
          var button = el('button', 'cr-action', action[0]); button.type = 'button';
          button.addEventListener('click', function () {
            if (action[1] === 'delete') { if (!global.confirm('ລຶບເອກະສານນີ້?')) return; global.TNLDStore.remove('cargo', doc.id); renderList(); return; }
            state.id = doc.depotId || 'IRPC';
            state.doc = JSON.parse(JSON.stringify(doc));
            state.editingId = action[1] === 'open' ? doc.id : null;
            if (action[1] === 'copy') { delete state.doc.id; delete state.doc.createdAt; delete state.doc.updatedAt; }
            Array.prototype.forEach.call(toolbar.querySelectorAll('.cr-tab'), function (tab) { tab.setAttribute('aria-selected', tab.textContent === DEPOTS[state.id].label ? 'true' : 'false'); });
            renderForm(); renderPaper();
          });
          buttons.appendChild(button);
        });
        item.appendChild(buttons); card.appendChild(item);
      });
      form.appendChild(card);
    }
    function dTotal(products) {
      return products.reduce(function (sum, product) {
        var litres = number(product.litres), price = number(product.price);
        return litres === null || price === null ? sum : sum + litres * price;
      }, 0);
    }
    ORDER.forEach(function (id) {
      var tab = el('button', 'cr-tab', DEPOTS[id].label);
      tab.type = 'button'; tab.setAttribute('aria-selected', id === state.id ? 'true' : 'false');
      tab.addEventListener('click', function () {
        state.id = id; state.doc = blankState(id); state.editingId = null;
        Array.prototype.forEach.call(toolbar.querySelectorAll('.cr-tab'), function (button) { button.setAttribute('aria-selected', button.textContent === DEPOTS[id].label ? 'true' : 'false'); });
        renderForm(); renderPaper();
      });
      toolbar.appendChild(tab);
    });
    renderForm(); renderPaper();
  }

  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({ id: 'cargo', label: 'Cargo Receipt', storeKind: 'cargo', mount: mount, unmount: function () {} });
})(window);
