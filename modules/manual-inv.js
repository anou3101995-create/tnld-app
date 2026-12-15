/* Manual Inv: the Owner's paper form, rendered in the source document's order. */
(function (global) {
  'use strict';

  var ROWS = 5;
  var COLUMNS = ['super95', 'regular91', 'diesel', 'lubricant', 'remark'];
  var REASONS = [
    { key: 'urgent', label: 'ລູກຄ້າສັ່ງດ່ວນ Urgent order' },
    { key: 'company', label: 'ບັນຫາທາງ ບ/ສ Cause of company' },
    { key: 'computer', label: 'ບັນຫາຈາກລະບົບຄອມພິວເຕີ້ Cause of Computer' },
    { key: 'other', label: 'ອື່ນໆ Other' }
  ];
  var styleDone = false;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function blankRow() {
    return { super95: '', regular91: '', diesel: '', lubricant: '', remark: '' };
  }

  function blank() {
    var rows = [];
    for (var i = 0; i < ROWS; i += 1) rows.push(blankRow());
    return {
      docNo: '', code: '', customer: '', deliveryDate: '', fillTime: '', plate: '',
      rows: rows, issuedBy: '', depotDriverName: '', depotDriverSigned: '',
      reasons: { urgent: false, company: false, computer: false, other: false },
      comments: '', sealNo: '', receiverName: '', customerDriverName: '',
      customerSigned: '', customerDriverSigned: '', customerDate: '', driverDate: '',
      date: '', dateISO: '', driver: '', depot: 'PVOIL LAO THANALENG DEPOT',
      litres30: null, litres15: null, lossGain: null
    };
  }

  function isoFromDate(value) {
    var m = String(value || '').match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
    return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : '';
  }

  function hydrate(doc) {
    var data = blank();
    if (!doc) return data;
    Object.keys(data).forEach(function (key) {
      if (doc[key] !== undefined && doc[key] !== null) data[key] = doc[key];
    });
    data.rows = Array.isArray(doc.rows) ? doc.rows.slice(0, ROWS).map(function (row) {
      var result = blankRow();
      COLUMNS.forEach(function (key) { result[key] = row && row[key] !== undefined ? String(row[key]) : ''; });
      return result;
    }) : blank().rows;
    while (data.rows.length < ROWS) data.rows.push(blankRow());
    data.reasons = Object.assign({ urgent: false, company: false, computer: false, other: false }, doc.reasons || {});

    /* Preserve previously entered legacy fuel quantities when opening old records. */
    if (!Array.isArray(doc.rows) && Array.isArray(doc.lines)) {
      doc.lines.forEach(function (line) {
        var product = String(line.product || '').toLowerCase();
        var key = product.indexOf('super') >= 0 ? 'super95' :
          (product.indexOf('regular') >= 0 ? 'regular91' : (product.indexOf('diesel') >= 0 ? 'diesel' : ''));
        if (key && line.qty !== undefined && line.qty !== null) data.rows[0][key] = String(line.qty);
      });
    }
    if (!data.deliveryDate) data.deliveryDate = doc.date || '';
    if (!data.driver) data.driver = data.customerDriverName || doc.driver || '';
    if (!data.customerDriverName) data.customerDriverName = data.driver || '';
    return data;
  }

  function style() {
    if (styleDone || document.getElementById('mod-manual-style')) return;
    styleDone = true;
    var css = document.createElement('style');
    css.id = 'mod-manual-style';
    css.textContent = [
      '.mod-manual{color:#172033}',
      '.mod-manual .manual-workspace{display:grid;grid-template-columns:minmax(0,210mm) minmax(340px,1fr);gap:18px;align-items:start}',
      '.mod-manual .manual-entry,.mod-manual .manual-saved{background:#fff;border:1px solid #d7dce3;border-radius:10px;padding:16px;margin-bottom:14px}',
      '.mod-manual .manual-entry h2,.mod-manual .manual-saved h2{font-size:18px;margin:0 0 12px}',
      '.mod-manual .manual-group{border-top:1px solid #e5e7eb;padding-top:12px;margin-top:12px}',
      '.mod-manual .manual-group h3{font-size:15px;margin:0 0 9px}',
      '.mod-manual .manual-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 12px}',
      '.mod-manual label.manual-field{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#4b5563;min-width:0}',
      '.mod-manual .manual-field input{width:100%;box-sizing:border-box;padding:7px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:14px;color:#111827;background:#fff}',
      '.mod-manual .manual-entry-table-wrap{overflow-x:auto}',
      '.mod-manual table.manual-entry-table{border-collapse:collapse;width:100%;min-width:540px;margin:4px 0}',
      '.mod-manual .manual-entry-table th,.mod-manual .manual-entry-table td{border:1px solid #cbd5e1;padding:4px;text-align:left;font-size:11px;vertical-align:middle}',
      '.mod-manual .manual-entry-table input{box-sizing:border-box;width:100%;min-width:48px;border:1px solid #d1d5db;border-radius:4px;padding:5px;font:inherit}',
      '.mod-manual .manual-reasons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px}',
      '.mod-manual .manual-reasons label{display:flex;align-items:flex-start;gap:7px;font-size:13px}',
      '.mod-manual .manual-reasons input{margin:3px 0 0}',
      '.mod-manual .manual-actions{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}',
      '.mod-manual .manual-btn{border:1px solid #cbd5e1;background:#fff;border-radius:7px;padding:8px 12px;font:inherit;font-size:13px;cursor:pointer}',
      '.mod-manual .manual-btn.primary{background:#0f766e;border-color:#0f766e;color:#fff;font-weight:700}',
      '.mod-manual .manual-list{list-style:none;padding:0;margin:0}',
      '.mod-manual .manual-list li{display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:1px solid #e5e7eb;padding:9px 0;font-size:13px}',
      '.mod-manual .manual-list small{display:block;color:#6b7280}',
      '.mod-manual .manual-list .manual-item-actions{display:flex;gap:5px;flex-shrink:0}',
      '.mod-manual .manual-paper{display:flex;flex-direction:column;min-height:297mm;padding:9mm 9mm 8mm;font-size:9.2pt;line-height:1.2;overflow-wrap:normal}',
      '.mod-manual .manual-paper *{box-sizing:border-box}',
      '.mod-manual .manual-paper-header{position:relative;text-align:center;font-size:8.6pt;line-height:1.18;font-weight:700;padding-left:18mm}',
      '.mod-manual .manual-logo{position:absolute;left:0;top:0;width:15mm;height:21mm;object-fit:contain}',
      '.mod-manual .manual-paper-code{text-align:right;font-size:8pt;margin:2px 0 0}',
      '.mod-manual .manual-title{text-align:center;font-size:13pt;font-weight:700;margin:5px 0 3px}',
      '.mod-manual .manual-depot{text-align:center;font-size:8.6pt;font-weight:700;margin:0 0 4px}',
      '.mod-manual .manual-meta{display:grid;grid-template-columns:1.15fr .9fr .8fr;gap:3px 10px;margin:3px 0 5px;font-size:8.3pt}',
      '.mod-manual .manual-meta>div,.mod-manual .manual-depot-fields>div,.mod-manual .manual-customer-fields>div{display:flex;align-items:baseline;gap:3px;min-width:0}',
      '.mod-manual .manual-meta .paper-fill,.mod-manual .manual-depot-fields .paper-fill,.mod-manual .manual-customer-fields .paper-fill{display:inline-block;flex:1;min-width:10mm}',
      '.mod-manual .manual-meta .plate{grid-column:1 / -1}',
      '.mod-manual .manual-section{font-weight:700;font-size:8.5pt;margin:4px 0 3px}',
      '.mod-manual table.manual-paper-grid{width:100%;table-layout:fixed;border-collapse:collapse;font-size:7.4pt;line-height:1.12}',
      '.mod-manual .manual-paper-grid th,.mod-manual .manual-paper-grid td{border:1px solid #111827;padding:2px 3px;vertical-align:middle}',
      '.mod-manual .manual-paper-grid th{text-align:center;font-weight:700}',
      '.mod-manual .manual-paper-grid .manual-no{width:7%;text-align:center}',
      '.mod-manual .manual-paper-grid .manual-fuel{width:15%}',
      '.mod-manual .manual-paper-grid .manual-lube{width:22%}',
      '.mod-manual .manual-paper-grid .manual-remark{width:26%}',
      '.mod-manual .manual-paper-grid tbody td{height:7.1mm}',
      '.mod-manual .paper-fill{display:block;min-height:1.15em;min-width:9px;border-bottom:1px dotted #374151;padding:0 2px 1px;overflow-wrap:anywhere}',
      '.mod-manual .manual-paper-grid .paper-fill{display:block;width:100%}',
      '.mod-manual .manual-paper-grid .manual-no .paper-fill{border-bottom:0}',
      '.mod-manual .manual-depot-fields{display:grid;grid-template-columns:1fr 1fr;gap:2px 14px;font-size:8.1pt}',
      '.mod-manual .manual-depot-fields .signature-line{grid-column:1 / -1}',
      '.mod-manual .manual-reason-paper{display:grid;grid-template-columns:1fr 1.55fr;gap:2px 8px;font-size:7.7pt;margin:3px 0}',
      '.mod-manual .manual-reason-paper .reason-item{display:flex;align-items:flex-start;gap:4px}',
      '.mod-manual .paper-checkbox{display:inline-flex;align-items:center;justify-content:center;flex:0 0 3.1mm;width:3.1mm;height:3.1mm;border:1px solid #111827;line-height:1;font-size:8pt;font-weight:700}',
      '.mod-manual .manual-comments{font-size:8pt;margin:3px 0}',
      '.mod-manual .manual-note{font-size:7.8pt;font-weight:700;margin:4px 0 2px}',
      '.mod-manual .manual-seal{font-size:8.1pt;margin:2px 0 3px}',
      '.mod-manual .manual-customer-title{font-weight:700;font-size:8.5pt;margin:4px 0 2px}',
      '.mod-manual .manual-confirm{font-size:8pt;font-weight:700;margin:0 0 2px}',
      '.mod-manual .manual-customer-fields{display:grid;grid-template-columns:1fr 1fr;gap:2px 14px;font-size:7.8pt}',
      '.mod-manual .manual-footer{margin-top:auto;padding-top:4px;text-align:center;font-weight:700;font-size:7.6pt;line-height:1.15}',
      '.mod-manual .manual-footer div+div{margin-top:2px}',
      '@media(max-width:1100px){.mod-manual .manual-workspace{grid-template-columns:minmax(0,1fr)}}',
      '@media(max-width:860px){.mod-manual .manual-workspace{grid-template-columns:minmax(0,1fr)}.mod-manual .manual-paper{width:100%;min-height:0;padding:13px 10px;font-size:8pt}.mod-manual .manual-paper-header{font-size:7.6pt;padding-left:15mm}.mod-manual .manual-logo{width:12mm;height:17mm}.mod-manual .manual-paper-code{font-size:7pt}.mod-manual .manual-title{font-size:11pt}.mod-manual .manual-depot{font-size:7.5pt}.mod-manual .manual-meta{font-size:7.2pt;gap:3px 5px}.mod-manual .manual-paper-grid{font-size:6.3pt!important}.mod-manual .manual-paper-grid th,.mod-manual .manual-paper-grid td{padding:2px 1px!important}.mod-manual .manual-paper-grid tbody td{height:7mm}.mod-manual .manual-depot-fields,.mod-manual .manual-customer-fields{font-size:7pt}.mod-manual .manual-reason-paper{font-size:6.8pt;gap:2px 4px}.mod-manual .manual-note,.mod-manual .manual-comments,.mod-manual .manual-confirm{font-size:7pt}.mod-manual .manual-footer{font-size:6.7pt}.mod-manual .manual-fields{grid-template-columns:1fr}}',
      '@media print{body> :not(main){display:none!important}main>.screen:not(#screen-manual){display:none!important}.mod-manual .manual-workspace>div:not(.tnld-paper){display:none!important}.mod-manual .manual-entry,.mod-manual .manual-saved{display:none!important}.mod-manual .manual-workspace{display:block}.mod-manual .manual-paper{width:190mm;min-height:277mm;height:277mm;padding:0;font-size:8.4pt;line-height:1.12;border:0;box-shadow:none;margin:0;overflow:hidden}.mod-manual .manual-paper-header{font-size:8pt}.mod-manual .manual-paper-code{font-size:7.5pt}.mod-manual .manual-title{font-size:12pt;margin:3px 0 2px}.mod-manual .manual-depot{font-size:8pt;margin-bottom:2px}.mod-manual .manual-meta{font-size:7.6pt;margin:2px 0 3px;gap:2px 8px}.mod-manual .manual-section{font-size:8pt;margin:3px 0 2px}.mod-manual table.manual-paper-grid{font-size:6.7pt}.mod-manual .manual-paper-grid tbody td{height:6.3mm}.mod-manual .manual-depot-fields{font-size:7.5pt}.mod-manual .manual-reason-paper{font-size:7pt}.mod-manual .manual-comments,.mod-manual .manual-note,.mod-manual .manual-seal,.mod-manual .manual-confirm{font-size:7.3pt}.mod-manual .manual-customer-title{font-size:8pt;margin:3px 0 2px}.mod-manual .manual-customer-fields{font-size:7.1pt}.mod-manual .manual-footer{font-size:7pt}.mod-manual .paper-checkbox{print-color-adjust:exact;-webkit-print-color-adjust:exact}}'
    ].join('\n');
    document.head.appendChild(css);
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

    var state = { doc: blank(), editingId: null };
    var workspace = el('div', 'manual-workspace');
    var paper = el('div', 'tnld-paper manual-paper');
    var right = el('div');
    var entry = el('section', 'manual-entry');
    var saved = el('section', 'manual-saved');
    workspace.appendChild(paper);
    right.appendChild(entry);
    right.appendChild(saved);
    workspace.appendChild(right);
    root.appendChild(workspace);

    function fill(parent, value) {
      var line = el('span', 'paper-fill', value || '');
      return parent.appendChild(line);
    }

    function paperLabel(parent, label, value) {
      var holder = el('div');
      holder.appendChild(el('span', null, label + ' '));
      fill(holder, value);
      parent.appendChild(holder);
      return holder;
    }

    function addInput(parent, label, key, type) {
      var wrap = el('label', 'manual-field');
      wrap.appendChild(el('span', null, label));
      var input = el('input');
      input.type = type || 'text';
      input.value = state.doc[key] || '';
      input.addEventListener('input', function () {
        state.doc[key] = input.value;
        if (key === 'customerDriverName') state.doc.driver = input.value;
        if (key === 'deliveryDate') {
          state.doc.date = input.value;
          state.doc.dateISO = isoFromDate(input.value);
        }
        renderPaper();
      });
      wrap.appendChild(input);
      parent.appendChild(wrap);
      return input;
    }

    function entrySection(title) {
      var section = el('div', 'manual-group');
      section.appendChild(el('h3', null, title));
      entry.appendChild(section);
      return section;
    }

    function drawEntry() {
      entry.textContent = '';
      entry.appendChild(el('h2', null, 'Manual Inv — ກອກຂໍ້ມູນໃນເອກະສານ'));

      var customerGroup = entrySection('ຂໍ້ມູນລູກຄ້າ / ການຈັດສົ່ງ');
      var fields = el('div', 'manual-fields');
      customerGroup.appendChild(fields);
      addInput(fields, 'ເລກລະຫັດ Code TNLD', 'code');
      addInput(fields, 'ຊື່ສາງ Depot', 'depot');
      addInput(fields, 'ເລກທີ່ເອກະສານ Document No.', 'docNo');
      addInput(fields, 'ຊື່ລູກຄ້າ Customer\'s name', 'customer');
      addInput(fields, 'ສົ່ງສິນຄ້າວັນທີ Delivered date:', 'deliveryDate');
      addInput(fields, 'ເວລາເຕີມ Time Load:', 'fillTime');
      addInput(fields, 'ທະບຽນລົດຂົນສົ່ງ Truck\'s License plate:', 'plate');

      var productGroup = entrySection('ລາຍລະອຽດຂອງປະເພດສິນຄ້າ Product delivery detail');
      var wrap = el('div', 'manual-entry-table-wrap');
      var formTable = el('table', 'manual-entry-table');
      var head = el('thead'), headRow = el('tr');
      ['#', 'ແອັດຊັງພິເສດ (Super 95)', 'ແອັດຊັງ (Regular 91)', 'ກາຊວນ (Diesel)', 'Lubricant', 'Remark'].forEach(function (label) {
        headRow.appendChild(el('th', null, label));
      });
      head.appendChild(headRow);
      formTable.appendChild(head);
      var body = el('tbody');
      state.doc.rows.forEach(function (row, index) {
        var tr = el('tr');
        tr.appendChild(el('td', null, String(index + 1)));
        COLUMNS.forEach(function (key) {
          var td = el('td');
          var input = el('input');
          input.type = 'text';
          input.value = row[key] || '';
          input.setAttribute('aria-label', 'Row ' + (index + 1) + ' ' + key);
          input.addEventListener('input', function () { row[key] = input.value; renderPaper(); });
          td.appendChild(input);
          tr.appendChild(td);
        });
        body.appendChild(tr);
      });
      formTable.appendChild(body);
      wrap.appendChild(formTable);
      productGroup.appendChild(wrap);

      var depotGroup = entrySection('ສຳລັບຫ້ອງການ ທ່ານາແລ້ງ Depot part');
      var depotFields = el('div', 'manual-fields');
      depotGroup.appendChild(depotFields);
      addInput(depotFields, 'ອອກບົງມືໂດຍ Issued by:', 'issuedBy');
      addInput(depotFields, 'ຊື່ພະນັກງານຂັບລົດ Driver\'s name:', 'depotDriverName');
      addInput(depotFields, 'ລາຍເຊັນພະນັກງານຂັບລົດ Driver\'s signed', 'depotDriverSigned');

      var reasonGroup = entrySection('ເຫດຜົນ');
      var reasonInputs = el('div', 'manual-reasons');
      reasonGroup.appendChild(reasonInputs);
      REASONS.forEach(function (reason) {
        var label = el('label');
        var checkbox = el('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !!state.doc.reasons[reason.key];
        checkbox.addEventListener('change', function () { state.doc.reasons[reason.key] = checkbox.checked; renderPaper(); });
        label.appendChild(checkbox);
        label.appendChild(el('span', null, reason.label));
        reasonInputs.appendChild(label);
      });
      var reasonFields = el('div', 'manual-fields');
      reasonGroup.appendChild(reasonFields);
      addInput(reasonFields, 'ອະທິບາຍເຫດຜົນຂອງການອອກບົງມື Comments on reasons:', 'comments');
      addInput(reasonFields, 'ໝາຍເລກຫອຍ Seal No:', 'sealNo');

      var customerPart = entrySection('ສຳລັບລູກຄ້າ Customer part');
      var customerFields = el('div', 'manual-fields');
      customerPart.appendChild(customerFields);
      addInput(customerFields, 'Receiver\'s name:', 'receiverName');
      addInput(customerFields, 'Driver\'s name:', 'customerDriverName');
      addInput(customerFields, 'Signed:', 'customerSigned');
      addInput(customerFields, 'Driver\'s signed:', 'customerDriverSigned');
      addInput(customerFields, 'Date:', 'customerDate');
      addInput(customerFields, 'Date:', 'driverDate');

      var actions = el('div', 'manual-actions');
      var printButton = el('button', 'manual-btn', 'ພິມເອກະສານ');
      printButton.type = 'button';
      printButton.addEventListener('click', function () { global.print(); });
      actions.appendChild(printButton);
      var saveButton = el('button', 'manual-btn', state.editingId ? 'ບັນທຶກການແກ້' : 'ບັນທຶກ');
      saveButton.type = 'button';
      saveButton.addEventListener('click', saveDocument);
      actions.appendChild(saveButton);
      var clearButton = el('button', 'manual-btn', 'ລ້າງຟອມ');
      clearButton.type = 'button';
      clearButton.addEventListener('click', function () { state.doc = blank(); state.editingId = null; drawEntry(); renderPaper(); });
      actions.appendChild(clearButton);
      entry.appendChild(actions);
    }

    function renderPaper() {
      var d = state.doc;
      paper.textContent = '';

      var header = el('header', 'manual-paper-header');
      var logo = el('img', 'manual-logo');
      logo.src = 'assets/logos/pvoil-manual.png';
      logo.alt = 'PVOIL';
      header.appendChild(logo);
      header.appendChild(el('div', null, 'ບໍລິສັດ ເປໂຕຼຫວຽດນາມ ອອຍ ລາວ ຈໍາໜ່າຍພາຍໃນ ຈຳກັດຜູ້ດຽວ'));
      header.appendChild(el('div', 'manual-paper-code', 'ເລກລະຫັດ Code TNLD ' + (d.code || '')));
      header.appendChild(el('div', null, 'PETROVIETNAM OIL LAO PETROLEUM DOMESTIC TRADING SOLE CO.,LTD'));
      paper.appendChild(header);

      paper.appendChild(el('div', 'manual-title', 'ບົງມື MANAUL INVOICE'));
      paper.appendChild(el('div', 'manual-depot', d.depot || ''));

      var meta = el('div', 'manual-meta');
      paperLabel(meta, 'ຊື່ລູກຄ້າ Customer\'s name', d.customer);
      paperLabel(meta, 'ສົ່ງສິນຄ້າວັນທີ Delivered date:', d.deliveryDate);
      paperLabel(meta, 'ເວລາເຕີມ Time Load:', d.fillTime);
      var plate = paperLabel(meta, 'ທະບຽນລົດຂົນສົ່ງ Truck\'s License plate:', d.plate);
      plate.className += ' plate';
      paper.appendChild(meta);

      paper.appendChild(el('div', 'manual-section', 'ລາຍລະອຽດຂອງປະເພດສິນຄ້າທີ່ຈັດສົ່ງແກ່ລູກຄ້າ Product delivery detail'));
      var table = el('table', 'manual-paper-grid');
      var colgroup = el('colgroup');
      ['manual-no', 'manual-fuel', 'manual-fuel', 'manual-fuel', 'manual-lube', 'manual-remark'].forEach(function (cls) {
        var col = el('col', cls); colgroup.appendChild(col);
      });
      table.appendChild(colgroup);
      var thead = el('thead');
      var top = el('tr');
      var no = el('th', null, 'ລຳດັບ Nol'); no.rowSpan = 2; top.appendChild(no);
      var product = el('th', null, 'ລາຍລະອຽດຂອງປະເພດສິນຄ້າ Product description'); product.colSpan = 3; top.appendChild(product);
      var lubricant = el('th', null, 'ຊື່ປະເພດນໍ້າມັນເຄື່ອງ Lubricant'); lubricant.rowSpan = 2; top.appendChild(lubricant);
      var remark = el('th', null, 'ໝາຍເຫດ Remark'); remark.rowSpan = 2; top.appendChild(remark);
      thead.appendChild(top);
      var sub = el('tr');
      ['ແອັດຊັງພິເສດ (Super 95)', 'ແອັດຊັງ (Regular 91)', 'ກາຊວນ (Diesel)'].forEach(function (label) { sub.appendChild(el('th', null, label)); });
      thead.appendChild(sub);
      table.appendChild(thead);
      var tbody = el('tbody');
      d.rows.forEach(function (row, index) {
        var tr = el('tr');
        var number = el('td', 'manual-no');
        number.appendChild(el('span', null, String(index + 1)));
        tr.appendChild(number);
        COLUMNS.forEach(function (key) {
          var td = el('td');
          fill(td, row[key]);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      paper.appendChild(table);

      paper.appendChild(el('div', 'manual-section', 'ສຳລັບຫ້ອງການ ທ່ານາແລ້ງ Depot part'));
      var depotFields = el('div', 'manual-depot-fields');
      paperLabel(depotFields, 'ອອກບົງມືໂດຍ Issued by:', d.issuedBy);
      paperLabel(depotFields, 'ຊື່ພະນັກງານຂັບລົດ Driver\'s name:', d.depotDriverName);
      var driverSign = paperLabel(depotFields, 'ລາຍເຊັນພະນັກງານຂັບລົດ Driver\'s signed', d.depotDriverSigned);
      driverSign.className += ' signature-line';
      paper.appendChild(depotFields);

      var reasonPaper = el('div', 'manual-reason-paper');
      REASONS.forEach(function (reason) {
        var item = el('div', 'reason-item');
        item.appendChild(el('span', 'paper-checkbox', d.reasons[reason.key] ? '✓' : ''));
        item.appendChild(el('span', null, reason.label));
        reasonPaper.appendChild(item);
      });
      paper.appendChild(reasonPaper);

      var comments = el('div', 'manual-comments');
      comments.appendChild(el('span', null, 'ອະທິບາຍເຫດຜົນຂອງການອອກບົງມື Comments on reasons: '));
      fill(comments, d.comments);
      paper.appendChild(comments);

      paper.appendChild(el('div', 'manual-note', 'ບົງມືນີ້ ແມ່ນໃຊ້ແທນ ໃປຢັ້ງຢືນ ການຮັບນໍ້າມັນ( This manual invoice is apply for products received)'));
      var seal = el('div', 'manual-seal');
      seal.appendChild(el('span', null, 'ໝາຍເລກຫອຍ Seal No: '));
      fill(seal, d.sealNo);
      paper.appendChild(seal);

      paper.appendChild(el('div', 'manual-customer-title', 'ສຳລັບລູກຄ້າ Customer part'));
      paper.appendChild(el('div', 'manual-confirm', 'ຢັ້ງຢືນໄດ້ຮັບສິນຄ້າຄົບຖ້ວນຕາມຈຳນວນແລ້ວ Product confirmation.'));
      var customerFields = el('div', 'manual-customer-fields');
      paperLabel(customerFields, 'ຊື່ຜູ້ຮັບສິນຄ້າ Receiver\'s name:', d.receiverName);
      paperLabel(customerFields, 'ຊື່ຜູ້ຂັບລົດ Driver\'s name:', d.customerDriverName);
      paperLabel(customerFields, 'ລາຍເຊັນ Signed:', d.customerSigned);
      paperLabel(customerFields, 'ລາຍເຊັນຜູ້ຂັບລົດ Driver\'s signed:', d.customerDriverSigned);
      paperLabel(customerFields, 'ວັນທີ Date:', d.customerDate);
      paperLabel(customerFields, 'ວັນທີ Date:', d.driverDate);
      paper.appendChild(customerFields);

      var footer = el('footer', 'manual-footer');
      footer.appendChild(el('div', null, '143 SITHANE ROAD VIENTIANE CAPITAL'));
      footer.appendChild(el('div', null, 'LAO PDR, PO BOX 153 TEL: 021-214142 FAX: 021-215605'));
      paper.appendChild(footer);
    }

    function saveDocument() {
      var doc = JSON.parse(JSON.stringify(state.doc));
      doc.id = state.editingId || undefined;
      doc.date = doc.deliveryDate || '';
      doc.dateISO = isoFromDate(doc.deliveryDate);
      doc.driver = doc.customerDriverName || '';
      doc.depot = doc.depot || '';
      /* This paper has no price/total calculation; retain report fields without inventing values. */
      doc.litres30 = null;
      doc.litres15 = null;
      doc.lossGain = null;
      global.TNLDStore.save('manual', doc);
      state.editingId = null;
      drawEntry();
      drawList();
    }

    function drawList() {
      saved.textContent = '';
      saved.appendChild(el('h2', null, 'ເອກະສານທີ່ບັນທຶກແລ້ວ'));
      var docs = global.TNLDStore.list('manual').slice().sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      if (!docs.length) {
        saved.appendChild(el('p', null, 'ຍັງບໍ່ມີເອກະສານ.'));
        return;
      }
      var list = el('ul', 'manual-list');
      docs.forEach(function (doc) {
        var item = el('li');
        var text = el('div');
        text.appendChild(el('div', null, (doc.customer || '—') + ' · ' + (doc.deliveryDate || doc.date || '—')));
        text.appendChild(el('small', null, doc.docNo || 'Manual Inv'));
        item.appendChild(text);
        var buttons = el('div', 'manual-item-actions');
        [['ເປີດ', 'open'], ['ສຳເນົາ', 'copy'], ['ລຶບ', 'delete']].forEach(function (action) {
          var button = el('button', 'manual-btn', action[0]);
          button.type = 'button';
          button.addEventListener('click', function () {
            if (action[1] === 'delete') {
              if (!global.confirm('ລຶບເອກະສານນີ້?')) return;
              global.TNLDStore.remove('manual', doc.id);
              if (state.editingId === doc.id) { state.doc = blank(); state.editingId = null; drawEntry(); renderPaper(); }
              drawList();
              return;
            }
            state.doc = hydrate(doc);
            state.editingId = action[1] === 'open' ? doc.id : null;
            if (action[1] === 'copy') {
              delete state.doc.id;
              state.doc.docNo = '';
            }
            drawEntry();
            renderPaper();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
          buttons.appendChild(button);
        });
        item.appendChild(buttons);
        list.appendChild(item);
      });
      saved.appendChild(list);
    }

    drawEntry();
    renderPaper();
    drawList();
  }

  function unmount() {}

  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({ id: 'manual', label: 'Manual Inv', storeKind: 'manual', mount: mount, unmount: unmount });
})(window);
