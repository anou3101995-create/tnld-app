/* Invoice / PVO forms (round 18, lane L2).
 * Paper text follows docs/originals/invoice-form.md and pvo-bill-of-loading.md.
 * Existing invoice store keys and report-facing summary fields remain supported. */
(function (global) {
  'use strict';

  var NF = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  var styleDone = false;
  var ISSUE_PRODUCTS = [
    { name: 'ແອັດຊັງທໍາມະດາ / Gasoiline', unit: 'ລິດ' },
    { name: 'ກາຊວນ / Diesel', unit: 'ລິດ' }
  ];
  var PVO_NOTE = 'ເອກະສານສະບັບນີ້ ຕ້ອງນໍາສົ່ງໃຫ້ຕົວແທນຮັບນໍ້າມັນຂອງລູກຄ້າທີ່ ຈຸດຮັບ 1​ໃບ, ຂົນສົ່ງ 1 ໃບ ແລະ ສົ່ງກັບສາງນໍ້າມັນ 1 ໃບ';

  function fmt(n) { return n === null || n === undefined || isNaN(n) ? '—' : NF.format(n); }
  function num(v) {
    if (v === null || v === undefined || String(v).trim() === '') return null;
    var n = Number(String(v).replace(/,/g, '').trim());
    return isFinite(n) ? n : null;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function blank(type) {
    return {
      type: type || 'issue', docNo: '', date: '', customer: '', origin: '', destination: '', storage: '', address: '',
      truck: '', driver: '', vatRate: '10', pvoNo: '', billNo: '', deliveryNo: '', invoiceNo: '',
      saleOrderNo: '', expiredDate: '', transportMethod: '', api: '', sealNo: '', issueDate: '',
      poNo: '', deliveryDate: '', transporter: '', plateNo: '', pksdNo: '', meterLitres: '',
      amountWords: '', lines: [
        { product: ISSUE_PRODUCTS[0].name, qty: '', price: '' },
        { product: ISSUE_PRODUCTS[1].name, qty: '', price: '' }
      ], pvoLines: [{ product: '', qty: '', price: '' }]
    };
  }
  function normalize(doc) {
    var d = doc || blank('issue');
    if (!d.type) d.type = 'issue';
    if (!Array.isArray(d.lines) || !d.lines.length) {
      d.lines = [
        { product: ISSUE_PRODUCTS[0].name, qty: '', price: '' },
        { product: ISSUE_PRODUCTS[1].name, qty: '', price: '' }
      ];
    }
    if (!Array.isArray(d.pvoLines) || !d.pvoLines.length) {
      d.pvoLines = [{ product: d.product || '', qty: d.qty30 || '', price: d.unitPrice || '' }];
    }
    if (d.type === 'pvo') {
      d.pvoNo = d.pvoNo || d.docNo || '';
      d.customer = d.customer || '';
      d.truck = d.truck || d.plateNo || '';
      d.transporter = d.transporter || d.driver || '';
      d.plateNo = d.plateNo || d.truck || '';
      d.deliveryDate = d.deliveryDate || d.date || '';
    }
    if (d.vatRate === undefined || d.vatRate === null || d.vatRate === '') d.vatRate = '10';
    return d;
  }
  function issueTotals(d) {
    var subtotal = 0, any = false, qtyTotal = 0, hasQty = false;
    d.lines.forEach(function (line) {
      var q = num(line.qty), p = num(line.price);
      if (q !== null) { qtyTotal += q; hasQty = true; }
      if (q !== null && p !== null) { subtotal += q * p; any = true; }
    });
    var rate = num(d.vatRate);
    var vat = any && rate !== null ? subtotal * rate / 100 : null;
    return { qty: hasQty ? qtyTotal : null, subtotal: any ? subtotal : null, vat: vat, total: vat === null ? null : subtotal + vat };
  }
  function pvoTotals(d) {
    var subtotal = 0, any = false, qtyTotal = 0, hasQty = false;
    d.pvoLines.forEach(function (line) {
      var q = num(line.qty), p = num(line.price);
      if (q !== null) { qtyTotal += q; hasQty = true; }
      if (q !== null && p !== null) { subtotal += q * p; any = true; }
    });
    return { qty: hasQty ? qtyTotal : null, total: any ? subtotal : null };
  }

  function style() {
    if (styleDone || document.getElementById('mod-invoice-style')) return;
    styleDone = true;
    var css = document.createElement('style');
    css.id = 'mod-invoice-style';
    css.textContent = [
      '.mod-invoice{--mi-ink:#17212b;--mi-muted:#596572;--mi-line:#d8dee5;--mi-teal:#0f766e;color:var(--mi-ink);font-size:15px}',
      '.mod-invoice *{box-sizing:border-box}',
      '.mod-invoice .mi-tabs{display:flex;gap:24px;border-bottom:1px solid var(--mi-line);margin:0 0 16px}',
      '.mod-invoice .mi-tab{appearance:none;background:none;border:0;border-bottom:2px solid transparent;padding:9px 0 8px;color:var(--mi-muted);font:inherit;cursor:pointer}',
      '.mod-invoice .mi-tab[aria-selected="true"]{color:var(--mi-ink);font-weight:700;border-bottom-color:var(--mi-teal)}',
      '.mod-invoice .mi-layout{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(320px,.88fr);gap:18px;align-items:start}',
      '.mod-invoice .mi-paper-side{min-width:0}',
      '.mod-invoice .tnld-paper{position:relative;width:100%;max-width:210mm;min-height:0;margin:0 auto 10px;padding:9mm 9mm 8mm;border-radius:0;font-size:9.5pt;line-height:1.28}',
      '.mod-invoice .mi-paper-logo{position:absolute;left:9mm;top:9mm;width:18mm;height:22mm;object-fit:contain}.mod-invoice .mi-paper-tools{display:flex;justify-content:flex-end;margin:0 auto 8px;max-width:210mm}',
      '.mod-invoice .mi-print{border:1px solid #0f766e;border-radius:8px;background:transparent;color:#0f766e;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}',
      '.mod-invoice .mi-form{min-width:0;background:#fff;border:1px solid #e1e6eb;border-radius:10px;padding:16px}',
      '.mod-invoice .mi-form h2,.mod-invoice .mi-list-card h2{font-size:18px;margin:0 0 12px}',
      '.mod-invoice .mi-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}',
      '.mod-invoice label.mi-field{display:flex;flex-direction:column;gap:4px;color:var(--mi-muted);font-size:13px;min-width:0}',
      '.mod-invoice .mi-field input{width:100%;min-width:0;border:1px solid #cbd5e1;border-radius:6px;padding:7px 8px;color:#17212b;background:#fff;font:inherit;font-size:14px}',
      '.mod-invoice .mi-records{margin-top:14px;padding:10px}.mod-invoice .mi-record-row{display:grid;grid-template-columns:1fr 1fr auto auto;gap:5px;margin:5px 0}.mod-invoice .mi-record-row select,.mod-invoice .mi-record-row input{min-width:0;padding:6px;border:1px solid #cbd5e1;border-radius:5px;font:inherit}',
      '.mod-invoice .mi-line-editor{margin-top:16px;overflow-x:auto}',
      '.mod-invoice .mi-line-editor table{border-collapse:collapse;width:100%;min-width:400px}',
      '.mod-invoice .mi-line-editor th,.mod-invoice .mi-line-editor td{border:1px solid #d8dee5;padding:5px;text-align:left;font-size:13px}',
      '.mod-invoice .mi-line-editor input{width:100%;min-width:68px;border:1px solid #cbd5e1;border-radius:4px;padding:5px;font:inherit}',
      '.mod-invoice .mi-line-editor .mi-num{text-align:right}',
      '.mod-invoice .mi-form-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.mod-invoice .mi-action{border:1px solid #cbd5e1;border-radius:6px;background:white;padding:7px 11px;font:inherit;font-size:13px;cursor:pointer}',
      '.mod-invoice .mi-action.primary{color:#fff;background:#0f766e;border-color:#0f766e;font-weight:700}',
      '.mod-invoice .mi-list-card{margin-top:16px;background:#fff;border:1px solid #e1e6eb;border-radius:10px;padding:14px}',
      '.mod-invoice .mi-saved{list-style:none;padding:0;margin:0}',
      '.mod-invoice .mi-saved li{display:flex;gap:10px;justify-content:space-between;align-items:center;border-top:1px solid #e5e7eb;padding:9px 0}',
      '.mod-invoice .mi-saved-actions{display:flex;gap:5px;flex-wrap:wrap}',
      '.mod-invoice .p-company-block{text-align:center;line-height:1.24;margin:0 0 5px}',
      '.mod-invoice .p-company-lo{font-size:11.5pt;font-weight:700}',
      '.mod-invoice .p-company-en{font-size:10pt;font-weight:700}',
      '.mod-invoice .p-company-address,.mod-invoice .p-company-contact{font-size:8.5pt}',
      '.mod-invoice .p-issue-top{display:block;margin:2px 0 4px}',
      '.mod-invoice .p-issue-header-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:baseline}',
      '.mod-invoice .p-issue-field-right{display:grid;grid-template-columns:auto 1fr;column-gap:6px}',
      '.mod-invoice .p-title{font-size:12pt;letter-spacing:0;margin:2px 0 1px}',
      '.mod-invoice .p-subtitle{font-size:10pt;text-align:center;margin:0 0 6px}',
      '.mod-invoice .p-row{display:grid;grid-template-columns:auto minmax(20px,1fr);gap:4px;align-items:baseline;margin:2px 0}',
      '.mod-invoice .p-row .p-value{min-height:1em;border-bottom:1px dotted #6b7280;padding:0 3px;overflow-wrap:anywhere}',
      '.mod-invoice .p-issue-fields{display:grid;grid-template-columns:1fr 1fr;gap:0 14px;margin:3px 0 6px}',
      '.mod-invoice .p-issue-fields .p-wide{grid-column:1/-1}',
      '.mod-invoice .p-grid{border-collapse:collapse;width:100%;table-layout:fixed;font-size:8.4pt;line-height:1.2;margin:5px 0}',
      '.mod-invoice .p-grid th,.mod-invoice .p-grid td{border:1px solid #111827;padding:3px 4px;vertical-align:middle;overflow-wrap:anywhere}',
      '.mod-invoice .p-grid th{text-align:center;font-weight:700}',
      '.mod-invoice .p-grid .p-center{text-align:center}',
      '.mod-invoice .p-grid .p-right{text-align:right}',
      '.mod-invoice .p-grid input{width:100%;border:0;border-bottom:1px dotted #777;background:transparent;text-align:right;font:inherit;padding:0 2px;min-width:0}',
      '.mod-invoice .p-totals{width:63%;margin:5px 0 5px auto;font-size:8.8pt}',
      '.mod-invoice .p-total-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(84px,32%);gap:8px;padding:2px 0}',
      '.mod-invoice .p-total-label{text-align:right;white-space:pre-line}',
      '.mod-invoice .p-total-value{text-align:right;min-height:1.1em;border-bottom:1px dotted #6b7280;padding:0 3px}',
      '.mod-invoice .p-foot-fields{display:grid;grid-template-columns:1fr 1fr;gap:2px 18px;margin-top:5px;font-size:9pt}',
      '.mod-invoice .p-signatures{margin-top:15px;text-align:center;font-size:8.3pt}',
      '.mod-invoice .p-sign-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}',
      '.mod-invoice .p-sign-line{height:22px;border-bottom:1px dotted #374151;margin-bottom:3px}',
      '.mod-invoice .p-sign-en{font-size:8pt}',
      '.mod-invoice .p-pvo-top{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;align-items:start;margin:7px 0 3px;font-size:8.5pt}',
      '.mod-invoice .p-pvo-top .p-depot{grid-row:1;grid-column:1}',
      '.mod-invoice .p-pvo-top .p-pksd{grid-row:1;grid-column:3;text-align:right}',
      '.mod-invoice .p-pvo-top .p-pvo-tel{grid-row:2;grid-column:1}',
      '.mod-invoice .p-pvo-top .p-title-wrap{grid-row:2;grid-column:2;text-align:center}',
      '.mod-invoice .p-pvo-top .p-title{white-space:nowrap;margin:0}',
      '.mod-invoice .p-pvo-fields{margin:7px 0 5px;font-size:8.5pt}',
      '.mod-invoice .p-pvo-data-row{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:0 10px}',
      '.mod-invoice .p-pvo-data-row.two{grid-template-columns:1fr 1fr}',
      '.mod-invoice .p-pvo-en-row{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:0 10px;font-size:8pt;margin-top:-1px}',
      '.mod-invoice .p-pvo-en-row.two{grid-template-columns:1fr 1fr}',
      '.mod-invoice .p-grand{font-weight:700}',
      '.mod-invoice .p-meter-head{font-size:9pt;margin-top:7px}',
      '.mod-invoice .p-meter-names{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;text-align:center;margin:3px 0 8px;font-size:8.5pt}',
      '.mod-invoice .p-meter-names div{border-bottom:1px dotted #6b7280;padding-bottom:4px}',
      '.mod-invoice .p-meter-reading{display:flex;align-items:baseline;gap:8px;margin:3px 0;font-size:9pt}',
      '.mod-invoice .p-meter-value{display:inline-block;min-width:75px;border-bottom:1px dotted #6b7280;text-align:center}',
      '.mod-invoice .p-pvo-sign{margin-top:11px;text-align:center;font-size:7.7pt;line-height:1.25}',
      '.mod-invoice .p-pvo-sign-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}',
      '.mod-invoice .p-pvo-sign-gap{height:2mm}',
      '.mod-invoice .p-note{border-top:1px solid #111827;margin-top:9px;padding-top:4px;font-size:8pt;line-height:1.25}',
      '.mod-invoice .p-issue-paper{width:190mm;max-width:190mm;min-height:270mm;padding:8mm 13mm;font:9pt/1.3 "Times New Roman",serif}',
      '.mod-invoice .p-issue-paper .mi-paper-logo{left:4mm;top:3mm;width:24mm;height:24mm}',
      '.mod-invoice .p-depot-identity{min-height:27mm;padding-left:30mm;padding-top:2mm;font-weight:700;color:#245b8d;line-height:1.35}',
      '.mod-invoice .p-issue-paper>.p-title,.mod-invoice .p-issue-paper>.p-subtitle{text-align:right;margin-right:1mm}',
      '.mod-invoice .p-issue-top{display:grid;grid-template-columns:1fr 78mm;gap:0 10mm;margin:2mm 0 5mm}',
      '.mod-invoice .p-issue-header-row{grid-template-columns:26mm 1fr;gap:2mm;align-items:center;min-height:8mm}',
      '.mod-invoice .p-issue-title-block{text-align:right}.mod-invoice .p-issue-title-block .p-title,.mod-invoice .p-issue-title-block .p-subtitle{margin:0 0 1mm;text-align:right}',
      '.mod-invoice .p-issue-paper .p-value{min-height:7mm;background:#e7e7e7;border:0;padding:1mm 2mm}',
      '.mod-invoice .p-issue-fields{grid-template-columns:1fr 1fr;gap:1mm 12mm;margin:2mm 0 4mm}',
      '.mod-invoice .p-issue-fields .p-row{grid-template-columns:34mm minmax(0,1fr);gap:3mm;align-items:center;min-height:8mm;margin:0}',
      '.mod-invoice .p-issue-fields .p-row.p-wide{grid-column:1/-1}',
      '.mod-invoice .p-issue-fields .p-row .p-value{min-height:7mm;background:#e7e7e7;border:0;padding:1mm 2mm}',
      '.mod-invoice .p-issue-table{width:92%;margin:3mm auto 2mm;font-size:8.4pt}',
      '.mod-invoice .p-issue-table th,.mod-invoice .p-issue-table td{border:0;padding:2mm 1mm}',
      '.mod-invoice .p-issue-table th{background:#fff;text-align:left}',
      '.mod-invoice .p-totals{width:66%;margin:2mm 0 2mm auto}',
      '.mod-invoice .p-total-row{grid-template-columns:1fr 34mm;gap:9mm;padding:2mm 0}',
      '.mod-invoice .p-total-value{min-height:7mm;background:#e7e7e7;border:0;padding:1mm 2mm}',
      '.mod-invoice .p-foot-fields{grid-template-columns:1fr 1fr;gap:1mm 18mm;margin-top:3mm}',
      '.mod-invoice .p-foot-fields .p-wide{grid-column:1/-1;max-width:145mm;min-height:9mm;background:#e7e7e7;padding:1mm 2mm}',
      '.mod-invoice .p-foot-fields .p-wide .p-value{background:transparent}',
      '.mod-invoice .p-signatures{margin-top:12mm;text-align:left}',
      '.mod-invoice .p-sign-line{display:none}',
      '.mod-invoice .p-sign-row{gap:6mm}',
      '.mod-invoice .p-pvo-paper{width:190mm;max-width:190mm;min-height:270mm;padding:17mm 13mm 10mm;font:9pt/1.25 "Times New Roman",serif}',
      '.mod-invoice .p-pvo-paper .mi-paper-logo{left:3mm;top:5mm;width:24mm;height:24mm}',
      '.mod-invoice .p-pvo-paper .p-company-block{margin-left:28mm;text-align:left;min-height:28mm}',
      '.mod-invoice .p-pvo-top{grid-template-columns:1fr 1fr 1fr;margin:5mm 0 4mm}',
      '.mod-invoice .p-pvo-fields .p-value{display:inline-block;min-width:34mm;min-height:8mm;border:1px solid #555;background:#fff;padding:1mm 2mm}',
      '.mod-invoice .p-pvo-data-row{grid-template-columns:1fr 1fr 1fr;gap:4mm 8mm;margin:3mm 0}',
      '.mod-invoice .p-pvo-en-row{margin-bottom:3mm}',
      '.mod-invoice .p-pvo-table{margin:6mm 0 0;border-color:#111;background:#fff}',
      '.mod-invoice .p-pvo-table th{background:#fff;color:#111;text-align:left}',
      '.mod-invoice .p-pvo-table col:nth-child(1){width:5%!important}.mod-invoice .p-pvo-table col:nth-child(2){width:35%!important}.mod-invoice .p-pvo-table col:nth-child(3){width:20%!important}.mod-invoice .p-pvo-table col:nth-child(4){width:12%!important}.mod-invoice .p-pvo-table col:nth-child(5){width:28%!important}',
      '.mod-invoice .p-pvo-grand{display:flex;justify-content:space-between;align-items:center;margin:0 0 5mm;padding:0 1mm}',
      '.mod-invoice .p-pvo-grand-value{min-width:35mm;min-height:8mm;border:1px solid #111;text-align:right;padding:1mm 2mm}',
      '.mod-invoice .p-meter-names{display:flex;flex-direction:column;align-items:flex-start;gap:2mm;text-align:left;margin:4mm 0}',
      '.mod-invoice .p-meter-check{display:inline-block;width:4mm;height:4mm;border:1px solid #111;margin-right:3mm;vertical-align:middle}',
      '.mod-invoice .p-meter-reading{gap:3mm;margin:4mm 0}.mod-invoice .p-meter-value{min-width:35mm;min-height:8mm;border:1px solid #111;text-align:left}',
      '.mod-invoice .p-pvo-sign{text-align:left;margin-top:5mm}.mod-invoice .p-pvo-sign-row{align-items:start;text-align:left;line-height:1.15}.mod-invoice .p-pvo-sign-row:first-child>div{text-decoration:underline}.mod-invoice .p-pvo-sign-gap{height:2mm!important}',
      '.mod-invoice .p-note{border:0;margin-top:12mm;padding:0;white-space:nowrap}.mod-invoice .p-note strong{display:inline-block;text-decoration:underline;margin-right:18mm}',
      '@media print{.mod-invoice .p-issue-paper,.mod-invoice .p-pvo-paper{width:190mm!important;max-width:none!important;min-height:0!important;padding:8mm 13mm!important;font-family:\"Times New Roman\",serif!important}.mod-invoice .p-pvo-paper{padding:17mm 13mm 10mm!important}.mod-invoice .p-signatures{margin-top:12mm!important}.mod-invoice .p-pvo-sign{margin-top:5mm!important}.mod-invoice .p-pvo-sign-gap{height:2mm!important}}',
      '@media(max-width:900px){.mod-invoice .mi-layout{grid-template-columns:1fr}.mod-invoice .mi-form{grid-row:2}.mod-invoice .mi-paper-side{grid-row:1}}',
      '@media(max-width:520px){.mod-invoice .mi-tabs{gap:16px}.mod-invoice .tnld-paper{padding:12px 9px;font-size:8.2pt}.mod-invoice .p-company-lo{font-size:10pt}.mod-invoice .p-company-en{font-size:8.7pt}.mod-invoice .p-grid{font-size:6.7pt}.mod-invoice .p-grid th,.mod-invoice .p-grid td{padding:2px}.mod-invoice .p-issue-fields{grid-template-columns:1fr;gap:0}.mod-invoice .p-issue-fields .p-wide{grid-column:auto}.mod-invoice .p-issue-top{gap:5px}.mod-invoice .p-signatures{gap:3px;font-size:6.5pt}.mod-invoice .p-sign-en{font-size:6.3pt}.mod-invoice .p-pvo-top{grid-template-columns:1fr 1.2fr .6fr;font-size:7pt}.mod-invoice .p-pvo-top .p-title{font-size:9pt}.mod-invoice .p-pvo-fields{font-size:7pt;gap:0 5px}.mod-invoice .p-pvo-sign{gap:3px;font-size:6pt}.mod-invoice .p-note{font-size:6.8pt}.mod-invoice .p-totals{width:75%}}',
      '@media print{.mod-invoice .mi-layout{display:block}.mod-invoice .mi-form,.mod-invoice .mi-list-card,.mod-invoice .mi-tabs{display:none!important}.mod-invoice .mi-paper-side{display:block}.mod-invoice .mi-paper-tools{display:none!important}.mod-invoice .tnld-paper{width:190mm!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;border-radius:0!important;font-size:8.4pt!important;line-height:1.19!important}.mod-invoice .p-grid{font-size:7.8pt!important}.mod-invoice .p-signatures{margin-top:10px}.mod-invoice .p-pvo-sign{margin-top:7px}.mod-invoice .p-note{margin-top:6px}}'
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
    root.classList.add('mod-invoice');
    root.textContent = '';
    var initialType = new URLSearchParams(global.location.search).get('doc') === 'pvo' ? 'pvo' : 'issue';
    var state = { doc: blank(initialType), editingId: null, refs: {} };
    var tabs = el('div', 'mi-tabs');
    var layout = el('div', 'mi-layout');
    var paperSide = el('div', 'mi-paper-side');
    var form = el('section', 'mi-form');
    var listCard = el('section', 'mi-list-card');
    root.appendChild(tabs);
    root.appendChild(layout);
    layout.appendChild(paperSide);
    layout.appendChild(form);
    root.appendChild(listCard);

    function field(parent, label, key, value, onChange) {
      var lab = el('label', 'mi-field');
      lab.appendChild(el('span', null, label));
      var input = el('input');
      input.type = 'text';
      input.id = 'mi-field-' + key;
      input.value = value === undefined || value === null ? '' : value;
      input.addEventListener('input', function () { onChange(input.value); renderPaper(); });
      lab.appendChild(input);
      parent.appendChild(lab);
      return input;
    }
    function editField(grid, label, key, type) {
      return field(grid, label, key, state.doc[key], function (value) { state.doc[key] = value; });
    }
    function recordBook(parent) {
      if (!global.TNLDStore || !global.TNLDStore.listRecords) return;
      var box=el('section','mi-list-card mi-records'); box.appendChild(el('h2',null,'Saved records'));
      var d=state.doc;
      var items=d.type==='issue' ? [['customer','Customer','customer'],['seal','Seal ID','sealNo'],['vehicle','Vehicle','truck'],['driver','Driver','driver'],['product','Product','product']] : [['customer','Customer','customer'],['vehicle','Plate No','plateNo'],['driver','Transporter','transporter'],['product','Product','product']];
      items.forEach(function(item){
        var row=el('div','mi-record-row'), select=document.createElement('select'), input=document.createElement('input');
        select.setAttribute('aria-label',item[1]+' saved records'); var empty=el('option',null,'Select '+item[1]);empty.value='';select.appendChild(empty);
        global.TNLDStore.listRecords(item[0]).forEach(function(r){var o=el('option',null,r.value);o.value=r.id;select.appendChild(o)});
        input.placeholder='Add or edit '+item[1]; input.setAttribute('aria-label',item[1]+' record value');
        var add=el('button','mi-action','Save'),del=el('button','mi-action','Delete'); add.type='button';del.type='button';
        function apply(value) { var doc=state.doc; if(item[2]==='product'){if(doc.type==='pvo')doc.pvoLines[0].product=value;else doc.lines[0].product=value;}else doc[item[2]]=value; updateAliases(); var target=form.querySelector('#mi-field-'+item[2]); if(target)target.value=value; renderPaper(); }
        select.onchange=function(){var r=global.TNLDStore.listRecords(item[0]).find(function(x){return x.id===select.value});if(r){input.value=r.value;apply(r.value)}};
        add.onclick=function(){var r=global.TNLDStore.saveRecord(item[0],input.value,select.value||undefined);if(!r)return;apply(r.value);drawForm()};
        del.onclick=function(){if(select.value){global.TNLDStore.removeRecord(item[0],select.value);drawForm()}};
        row.append(select,input,add,del);box.appendChild(row);
      }); parent.appendChild(box);
    }
    function labelValue(label, value, cls) {
      var row = el('div', 'p-row' + (cls ? ' ' + cls : ''));
      row.appendChild(el('span', null, label));
      var val = el('span', 'p-value', value || '');
      row.appendChild(val);
      return row;
    }
    function issuePaper(d) {
      var paper = el('div', 'tnld-paper p-issue-paper');
      var logo = el('img', 'mi-paper-logo'); logo.src = 'assets/logos/pvoil-invoice-mark.png'; logo.alt = 'PVOIL'; paper.appendChild(logo);
      var top = el('div', 'p-issue-top');
      var depotIdentity = el('div', 'p-depot-identity');
      depotIdentity.appendChild(el('div', null, d.origin || ''));
      depotIdentity.appendChild(el('div', null, d.destination || ''));
      top.appendChild(depotIdentity);
      var titleBlock = el('div', 'p-issue-title-block');
      titleBlock.appendChild(el('div', 'p-title', 'ໃບຈ່າຍນໍ້າມັນອອກສາງ'));
      titleBlock.appendChild(el('div', 'p-subtitle', 'Stock Outbound'));
      function issueHeaderRow(label, value) {
        var row = el('div', 'p-issue-header-row');
        row.appendChild(el('span', null, label));
        row.appendChild(el('span', 'p-value', value || ''));
        titleBlock.appendChild(row);
      }
      issueHeaderRow('ເລກທີ/Doc No', d.docNo);
      issueHeaderRow('ວັນທີ/ Date', d.date);
      top.appendChild(titleBlock);
      paper.appendChild(top);

      var fields = el('div', 'p-issue-fields');
      fields.appendChild(labelValue('Sale Order No.:', d.saleOrderNo));
      fields.appendChild(labelValue('ວັນໝົດກໍານົດ/ Expired Date:', d.expiredDate));
      var storage = labelValue('ສາງເບີກຈ່າຍ/ Storage:', d.storage, 'p-wide');
      fields.appendChild(storage);
      fields.appendChild(labelValue('ຊື່້ລູກຄ້າ/ Customer Name:', d.customer, 'p-wide'));
      fields.appendChild(labelValue('ທີ່ຢູ່/ Adress:', d.address, 'p-wide'));
      fields.appendChild(labelValue('ຮູບການຂົນສົ່ງ/ Transport Method:', d.transportMethod));
      fields.appendChild(labelValue('ທະບຽນລົດ/ Vehicle No.', d.truck || d.plateNo));
      fields.appendChild(labelValue('ຊືື່ຄົນຂັບ/ Driver Name:', d.driver, 'p-wide'));
      paper.appendChild(fields);

      var table = el('table', 'p-grid p-issue-table');
      table.innerHTML = '<colgroup><col style="width:8%"><col style="width:29%"><col style="width:11%"><col style="width:10%"><col style="width:22%"><col style="width:20%"></colgroup>';
      var head = el('thead');
      var la = el('tr');
      ['ລ/ດ', 'ຊື່ວັດຖຸສິິນຄ້າ', 'ຈໍານວນ', 'ຫົວໜ່ວຍ', 'ລາຄາ ບໍ່ມີ ອມພ', 'ລວມເປັນເງີນ'].forEach(function (x) { var th = el('th', null, x); la.appendChild(th); });
      head.appendChild(la);
      var en = el('tr');
      ['Sr', 'Description', 'Qty', 'Unit', 'Price W/o VAT', 'Amount'].forEach(function (x) { en.appendChild(el('th', null, x)); });
      head.appendChild(en); table.appendChild(head);
      var body = el('tbody');
      d.lines = d.lines.slice(0, 2);
      while (d.lines.length < 2) d.lines.push({ product: ISSUE_PRODUCTS[d.lines.length].name, qty: '', price: '' });
      d.lines.forEach(function (line, i) {
        var tr = el('tr');
        tr.appendChild(el('td', 'p-center', String(i + 1)));
        tr.appendChild(el('td', null, line.product || ''));
        tr.appendChild(el('td', 'p-right', line.qty ? fmt(num(line.qty)) : ''));
        tr.appendChild(el('td', 'p-center', ISSUE_PRODUCTS[i].unit));
        tr.appendChild(el('td', 'p-right', line.price ? fmt(num(line.price)) : ''));
        var q = num(line.qty), p = num(line.price);
        tr.appendChild(el('td', 'p-right', q !== null && p !== null ? fmt(q * p) : ''));
        body.appendChild(tr);
      });
      table.appendChild(body); paper.appendChild(table);

      var totals = issueTotals(d);
      var sums = el('div', 'p-totals');
      function sumRow(label, value, strong) {
        var row = el('div', 'p-total-row' + (strong ? ' p-grand' : ''));
        row.appendChild(el('div', 'p-total-label', label));
        row.appendChild(el('div', 'p-total-value', value === null ? '' : fmt(value)));
        sums.appendChild(row);
      }
      sumRow('ລວມມູນຄ່າຂາຍບໍ່ມີອາກອນ', totals.subtotal, false);
      sumRow('Total Amount W/O VAT', null, false);
      sumRow('ອາກອນມູນຄ່າເພີ່ມ VAT (' + (num(d.vatRate) === null ? '—' : fmt(num(d.vatRate)) + '%') + ')', totals.vat, false);
      sumRow('ລວມມູນຄ່າຂາຍທັງໝົດ', totals.total, true);
      sumRow('Total Amount Include VAT', null, true);
      paper.appendChild(sums);

      var foot = el('div', 'p-foot-fields');
      var words = labelValue('ຈໍານວນເງີນເປັນຕົວໜັງສື:', totals.total !== null ? d.amountWords : '');
      words.classList.add('p-wide'); foot.appendChild(words);
      foot.appendChild(labelValue('API:', d.api));
      foot.appendChild(labelValue('Seal ID:', d.sealNo));
      foot.appendChild(labelValue('ວັນທີ:', d.issueDate));
      paper.appendChild(foot);

      var signs = el('div', 'p-signatures');
      var signaturePairs = [
        ['ຜູ້ຮັບ', 'Customer'], ['ຜູ້ຂົນສົ່ງ', 'Driver'],
        ['ຜູ້ອະນຸມັດ', 'Approval'], ['ຜູ້ອອກບີນ', 'Bill Issued']
      ];
      var lineRow = el('div', 'p-sign-row');
      signaturePairs.forEach(function () { lineRow.appendChild(el('div', 'p-sign-line')); });
      signs.appendChild(lineRow);
      var laoSignRow = el('div', 'p-sign-row');
      signaturePairs.forEach(function (pair) { laoSignRow.appendChild(el('div', null, pair[0])); });
      signs.appendChild(laoSignRow);
      var enSignRow = el('div', 'p-sign-row');
      signaturePairs.forEach(function (pair) { enSignRow.appendChild(el('div', 'p-sign-en', pair[1])); });
      signs.appendChild(enSignRow);
      paper.appendChild(signs);
      return paper;
    }
    function pvoPaper(d) {
      var paper = el('div', 'tnld-paper p-pvo-paper');
      var logo = el('img', 'mi-paper-logo'); logo.src = 'assets/logos/pvoil-bol-mark.png'; logo.alt = 'PVOIL'; paper.appendChild(logo);
      var company = el('div', 'p-company-block');
      company.appendChild(el('div', 'p-company-lo', 'ບໍລິສັດເປໂຕຣຫວຽດ ນາມ ອອຍ ລາວ ຈໍາກັດ'));
      company.appendChild(el('div', 'p-company-en', 'PETROVIETNAM OIL LAO COMPANY CO.,LTD'));
      company.appendChild(el('div', 'p-company-address', "143 Sithane Road, vientiane capital, Lao People's Democratic Republic"));
      company.appendChild(el('div', 'p-company-contact', 'Tel: (+856) 21-214142 Fax: (+856) 21-215605'));
      paper.appendChild(company);
      var top = el('div', 'p-pvo-top');
      var depot = el('div', 'p-depot', 'ສາງນ້ຳມັນພີວິອອຍລາວ ປາກເຊ');
      top.appendChild(depot);
      top.appendChild(el('div', 'p-pksd', 'PKSD no.: ' + (d.pksdNo || '')));
      top.appendChild(el('div', 'p-pvo-tel', 'Tel: 031-212730'));
      var title = el('div', 'p-title-wrap'); title.appendChild(el('div', 'p-title', 'ໃບຈ່າຍນ້ຳມັນອອກສາງ')); title.appendChild(el('div', 'p-subtitle', 'Bill Of Loading'));
      top.appendChild(title);
      paper.appendChild(top);

      var fields = el('div', 'p-pvo-fields');
      var fieldRow1 = el('div', 'p-pvo-data-row');
      fieldRow1.appendChild(labelValue('ຊື່ລູກຄ້າ:', d.customer));
      fieldRow1.appendChild(labelValue('ເລກທີ່ໃບສັ່ງ:', d.poNo));
      fieldRow1.appendChild(labelValue('ວັນສົ່ງ:', d.deliveryDate || d.date));
      fields.appendChild(fieldRow1);
      var enRow1 = el('div', 'p-pvo-en-row');
      ['Customer', 'PO No:', 'Delivery date:'].forEach(function (x) { enRow1.appendChild(el('div', null, x)); });
      fields.appendChild(enRow1);
      var fieldRow2 = el('div', 'p-pvo-data-row two');
      fieldRow2.appendChild(labelValue('ຜູ້ຂົນສົ່ງ:', d.transporter || d.driver));
      fieldRow2.appendChild(labelValue('ທະບຽນລົດ:', d.plateNo || d.truck));
      fields.appendChild(fieldRow2);
      var enRow2 = el('div', 'p-pvo-en-row two');
      ['Transporter', 'Plate No'].forEach(function (x) { enRow2.appendChild(el('div', null, x)); });
      fields.appendChild(enRow2);
      paper.appendChild(fields);

      var table = el('table', 'p-grid p-pvo-table');
      table.innerHTML = '<colgroup><col style="width:8%"><col style="width:36%"><col style="width:21%"><col style="width:16%"><col style="width:19%"></colgroup>';
      var thead = el('thead'), trh = el('tr');
      ['No', 'Products', 'Quantity(Litre)', 'Unit Price', 'Amount (Kip)'].forEach(function (x) { trh.appendChild(el('th', null, x)); });
      thead.appendChild(trh); table.appendChild(thead);
      var tbody = el('tbody');
      var pvoLines = d.pvoLines.slice(0, 2);
      while (pvoLines.length < 2) pvoLines.push({ product: '', qty: '', price: '' });
      pvoLines.forEach(function (line, i) {
        var tr = el('tr');
        tr.appendChild(el('td', 'p-center', String(i + 1)));
        tr.appendChild(el('td', null, line.product || ''));
        tr.appendChild(el('td', 'p-right', line.qty ? fmt(num(line.qty)) : ''));
        tr.appendChild(el('td', 'p-right', line.price ? fmt(num(line.price)) : ''));
        var q = num(line.qty), p = num(line.price);
        tr.appendChild(el('td', 'p-right', q !== null && p !== null ? fmt(q * p) : ''));
        tbody.appendChild(tr);
      });
      var total = pvoTotals(d).total;
      table.appendChild(tbody); paper.appendChild(table);
      var grand = el('div', 'p-pvo-grand');
      grand.appendChild(el('strong', null, 'ລວມທັງມົດ (Grand Total)'));
      grand.appendChild(el('div', 'p-pvo-grand-value', total === null ? '' : fmt(total)));
      paper.appendChild(grand);

      var meterNames = el('div', 'p-meter-names');
      ['ສາງນ້ຳມັນ', 'ລູກຄ້າ', 'ຂົນສົ່ງ'].forEach(function (x) { var line = el('div'); line.appendChild(el('span', 'p-meter-check')); line.appendChild(document.createTextNode(x)); meterNames.appendChild(line); });
      paper.appendChild(meterNames);
      var received = el('div', 'p-meter-reading');
      received.appendChild(el('span', null, 'ຈຳນວນນ້ຳມັນຕົວຈີ່ງທີ່ໄດ້ຮັບ:'));
      received.appendChild(el('span', 'p-meter-value', d.meterLitres || ''));
      received.appendChild(el('span', null, 'ລິດ(Liter)'));
      paper.appendChild(received);
      paper.appendChild(el('div', null, '(Meter Readding)'));

      var signatures = el('div', 'p-pvo-sign');
      var pvoSignPairs = [
        ['ຫົວໜ້າສາງ', 'Depot Sup/Ass'], ['ຜູ້ຮັບ', 'Receiver'],
        ['ຜູ້ຂົນສົ່ງ', 'Driver'], ['ບັນຊີສາງ', 'Account of Depot']
      ];
      function pvoSignRow(values) {
        var row = el('div', 'p-pvo-sign-row');
        values.forEach(function (value) { row.appendChild(el('div', null, value)); });
        signatures.appendChild(row);
      }
      pvoSignRow(pvoSignPairs.map(function (pair) { return pair[0]; }));
      pvoSignRow(pvoSignPairs.map(function (pair) { return pair[1]; }));
      signatures.appendChild(el('div', 'p-pvo-sign-gap'));
      pvoSignRow(['ເວລາ:………..', 'ເວລາ:………..', 'ເວລາ:………..', 'ເວລາ:………..']);
      pvoSignRow(['Time:', 'Time:', 'Time:', 'Time:']);
      pvoSignRow(['ວັນທີ:………..', 'ວັນທີ:………..', 'ວັນທີ:………..', 'ວັນທີ:………..']);
      pvoSignRow(['Date:', 'Date:', 'Date:', 'Date:']);
      signatures.appendChild(el('div', 'p-pvo-sign-gap'));
      pvoSignRow(['ເຊັນ ແລະ ຂຽນຊື່ແຈ້ງ', 'ເຊັນ ແລະ ຂຽນຊື່ແຈ້ງ', 'ເຊັນ ແລະ ຂຽນຊື່ແຈ້ງ', 'ເຊັນ ແລະ ຂຽນຊື່ແຈ້ງ']);
      pvoSignRow(['Signature and name', 'Signature and name', 'Signature and name', 'Signature and name']);
      paper.appendChild(signatures);
      var note = el('div', 'p-note');
      note.appendChild(el('strong', null, 'ໝາຍເຫດ:'));
      note.appendChild(document.createTextNode(' ' + PVO_NOTE));
      paper.appendChild(note);
      return paper;
    }
    function renderPaper() {
      paperSide.textContent = '';
      var tools = el('div', 'mi-paper-tools');
      var print = el('button', 'mi-print', 'ພິມເອກະສານ');
      print.type = 'button';
      print.addEventListener('click', function () { global.print(); });
      tools.appendChild(print); paperSide.appendChild(tools);
      paperSide.appendChild(state.doc.type === 'issue' ? issuePaper(state.doc) : pvoPaper(state.doc));
      if (state.totalSummary) {
        if (state.doc.type === 'issue') {
          var t = issueTotals(state.doc);
          state.totalSummary.textContent = 'Total Amount W/O VAT: ' + (t.subtotal === null ? '—' : fmt(t.subtotal)) + ' · VAT (' + (num(state.doc.vatRate) === null ? '—' : fmt(num(state.doc.vatRate))) + '%): ' + (t.vat === null ? '—' : fmt(t.vat)) + ' · Total Amount Include VAT: ' + (t.total === null ? '—' : fmt(t.total));
        } else {
          var pt = pvoTotals(state.doc).total;
          state.totalSummary.textContent = 'Grand Total: ' + (pt === null ? '—' : fmt(pt));
        }
      }
    }
    function updateAliases() {
      var d = state.doc;
      if (d.type === 'issue') {
        d.litres30 = issueTotals(d).qty;
        d.dateISO = '';
      } else {
        var t = pvoTotals(d);
        d.docNo = d.pvoNo || '';
        d.date = d.deliveryDate || d.date || '';
        d.truck = d.plateNo || d.truck || '';
        d.driver = d.transporter || d.driver || '';
        d.product = d.pvoLines[0] ? d.pvoLines[0].product : '';
        d.qty30 = t.qty;
        d.litres30 = t.qty;
        d.dateISO = '';
      }
    }
    function drawForm() {
      form.textContent = '';
      var d = state.doc;
      form.appendChild(el('h2', null, d.type === 'issue' ? 'ໃບຈ່າຍ' : 'PVO Bill of Loading'));
      var grid = el('div', 'mi-grid');
      if (d.type === 'issue') {
        editField(grid, 'ເລກທີ/Doc No', 'docNo');
        editField(grid, 'ວັນທີ/ Date', 'date');
        editField(grid, 'Depot header', 'origin');
        editField(grid, 'Depot English header', 'destination');
        editField(grid, 'Sale Order No.:', 'saleOrderNo');
        editField(grid, 'Storage', 'storage');
        editField(grid, 'Address', 'address');
        editField(grid, 'ວັນໝົດກໍານົດ/ Expired Date:', 'expiredDate');
        editField(grid, 'ຊື່້ລູກຄ້າ/ Customer Name:', 'customer');
        editField(grid, 'ຮູບການຂົນສົ່ງ/ Transport Method:', 'transportMethod');
        editField(grid, 'ທະບຽນລົດ/ Vehicle No.', 'truck');
        editField(grid, 'ຊືື່ຄົນຂັບ/ Driver Name:', 'driver');
        editField(grid, 'VAT rate (%) — default 10', 'vatRate');
        editField(grid, 'Amount in words', 'amountWords');
        editField(grid, 'API:', 'api');
        editField(grid, 'Seal ID:', 'sealNo');
        editField(grid, 'ວັນທີ:', 'issueDate');
        field(grid, 'Product', 'product', d.lines[0].product, function (value) { d.lines[0].product=value; updateAliases(); });
      } else {
        editField(grid, 'PKSD no.:', 'pksdNo');
        editField(grid, 'ຊື່ລູກຄ້າ: / Customer', 'customer');
        editField(grid, 'ເລກທີ່ໃບສັ່ງ: / PO No:', 'poNo');
        editField(grid, 'ວັນສົ່ງ: / Delivery date:', 'deliveryDate');
        editField(grid, 'ຜູ້ຂົນສົ່ງ: / Transporter', 'transporter');
        editField(grid, 'ທະບຽນລົດ: / Plate No', 'plateNo');
        editField(grid, 'ຈຳນວນນ້ຳມັນຕົວຈີ່ງທີ່ໄດ້ຮັບ (Meter):', 'meterLitres');
      }
      form.appendChild(grid);
      recordBook(form);
      var lines = el('div', 'mi-line-editor');
      var table = el('table');
      var thead = el('thead'), trh = el('tr');
      (d.type === 'issue' ? ['Sr / Product', 'Qty', 'Unit', 'Price W/o VAT', 'Amount'] : ['No', 'Products', 'Quantity(Litre)', 'Unit Price', 'Amount (Kip)']).forEach(function (x) { trh.appendChild(el('th', null, x)); });
      thead.appendChild(trh); table.appendChild(thead);
      var tbody = el('tbody');
      var activeLines = d.type === 'issue' ? d.lines : d.pvoLines;
      activeLines.forEach(function (line, i) {
        var tr = el('tr');
        tr.appendChild(el('td', null, d.type === 'issue' ? (i + 1) + ' · ' + ISSUE_PRODUCTS[i].name : String(i + 1)));
        if (d.type === 'pvo') {
          var productCell = el('td');
          var productInput = el('input'); productInput.id='mi-field-product'; productInput.value = line.product || '';
          productInput.addEventListener('input', function () { line.product = productInput.value; updateAliases(); renderPaper(); });
          productCell.appendChild(productInput); tr.appendChild(productCell);
        }
        var qtyCell = el('td'), qtyInput = el('input'); qtyInput.inputMode = 'decimal'; qtyInput.value = line.qty || '';
        qtyInput.addEventListener('input', function () { line.qty = qtyInput.value; updateAliases(); renderPaper(); });
        qtyCell.appendChild(qtyInput); tr.appendChild(qtyCell);
        if (d.type === 'issue') tr.appendChild(el('td', null, 'ລິດ'));
        var priceCell = el('td'), priceInput = el('input'); priceInput.inputMode = 'decimal'; priceInput.value = line.price || '';
        priceInput.addEventListener('input', function () { line.price = priceInput.value; renderPaper(); });
        priceCell.appendChild(priceInput); tr.appendChild(priceCell);
        var q = num(line.qty), p = num(line.price);
        tr.appendChild(el('td', 'mi-num', q !== null && p !== null ? fmt(q * p) : '—'));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody); lines.appendChild(table); form.appendChild(lines);
      if (d.type === 'pvo') {
        var add = el('button', 'mi-action', '+ Add product line'); add.type = 'button';
        add.addEventListener('click', function () { d.pvoLines.push({ product: '', qty: '', price: '' }); drawForm(); renderPaper(); });
        form.appendChild(add);
      }
      state.totalSummary = el('p');
      form.appendChild(state.totalSummary);
      var actions = el('div', 'mi-form-actions');
      var save = el('button', 'mi-action primary', state.editingId ? 'ບັນທຶກການແກ້' : 'ບັນທຶກ');
      save.type = 'button';
      save.addEventListener('click', function () {
        updateAliases();
        var copy = JSON.parse(JSON.stringify(state.doc));
        copy.id = state.editingId || undefined;
        if (copy.type === 'issue') {
          copy.litres30 = issueTotals(copy).qty;
          copy.dateISO = '';
        } else {
          var pt = pvoTotals(copy);
          copy.docNo = copy.pvoNo || '';
          copy.litres30 = pt.qty;
          copy.qty30 = pt.qty;
          copy.product = copy.pvoLines[0] ? copy.pvoLines[0].product : '';
          copy.date = copy.deliveryDate || '';
          copy.truck = copy.plateNo || '';
          copy.driver = copy.transporter || '';
          copy.dateISO = '';
        }
        copy.lossGain = null;
        global.TNLDStore.save('invoice', copy);
        state.editingId = null;
        drawList(); drawForm(); renderPaper();
      });
      var reset = el('button', 'mi-action', 'ລ້າງຟອມ'); reset.type = 'button';
      reset.addEventListener('click', function () { state.doc = blank(state.doc.type); state.editingId = null; drawForm(); renderPaper(); });
      actions.appendChild(save); actions.appendChild(reset); form.appendChild(actions);
    }
    function drawTabs() {
      tabs.textContent = '';
      [{ id: 'issue', label: 'ໃບຈ່າຍ' }, { id: 'pvo', label: 'PVO Bill of Loading' }].forEach(function (tab) {
        var button = el('button', 'mi-tab', tab.label);
        button.type = 'button'; button.setAttribute('aria-selected', state.doc.type === tab.id ? 'true' : 'false');
        button.addEventListener('click', function () {
          if (state.doc.type === tab.id) return;
          state.doc = blank(tab.id); state.editingId = null;
          drawTabs(); drawForm(); renderPaper(); drawList();
        });
        tabs.appendChild(button);
      });
    }
    function drawList() {
      listCard.textContent = '';
      listCard.appendChild(el('h2', null, 'ເອກະສານທີ່ບັນທຶກແລ້ວ'));
      var docs = global.TNLDStore.list('invoice').slice().sort(function (a, b) {
        return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      });
      if (!docs.length) { listCard.appendChild(el('p', null, 'ຍັງບໍ່ມີເອກະສານ.')); return; }
      var ul = el('ul', 'mi-saved');
      docs.forEach(function (saved) {
        var li = el('li');
        li.appendChild(el('div', null, (saved.type === 'issue' ? 'ໃບຈ່າຍ ' + (saved.docNo || '—') : 'PVO ' + (saved.pvoNo || saved.docNo || '—')) + ' · ' + (saved.date || '')));
        var actions = el('div', 'mi-saved-actions');
        [['ເປີດ', 'open'], ['ສຳເນົາ', 'copy'], ['ລຶບ', 'delete']].forEach(function (item) {
          var b = el('button', 'mi-action', item[0]); b.type = 'button';
          b.addEventListener('click', function () {
            if (item[1] === 'delete') {
              if (!global.confirm('ລຶບເອກະສານນີ້?')) return;
              global.TNLDStore.remove('invoice', saved.id);
              if (state.editingId === saved.id) { state.doc = blank(state.doc.type); state.editingId = null; drawForm(); renderPaper(); }
              drawList(); return;
            }
            state.doc = normalize(JSON.parse(JSON.stringify(saved)));
            state.doc.type = saved.type || 'issue';
            state.editingId = item[1] === 'open' ? saved.id : null;
            if (item[1] === 'copy') { delete state.doc.id; delete state.doc.createdAt; delete state.doc.updatedAt; }
            drawTabs(); drawForm(); renderPaper();
            root.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
          actions.appendChild(b);
        });
        li.appendChild(actions); ul.appendChild(li);
      });
      listCard.appendChild(ul);
    }
    drawTabs(); drawForm(); renderPaper(); drawList();
  }

  function unmount() {}
  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({ id: 'invoice', label: 'ໃບຈ່າຍ / PVO', storeKind: 'invoice', mount: mount, unmount: unmount });
})(window);
