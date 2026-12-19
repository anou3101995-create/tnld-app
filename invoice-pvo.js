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

    // Exact A4 layouts traced field by field from the Owner originals:
    // renders/Sheet1.pdf (Invoice issue) and renders/PVO-Bill-of-Loading-Sample.pdf.
    // The paper is a real 210mm x 297mm sheet; every element is placed in PDF points
    // at the original coordinates. Nothing here invents fields or sample values.
    var exact = document.createElement('style');
    exact.id = 'mod-invoice-exact-layout';
    exact.textContent = [
      '@media(min-width:1230px){.mod-invoice .mi-layout{grid-template-columns:minmax(0,1fr) clamp(340px,30vw,460px)!important;gap:18px!important}}',
      '@media(max-width:1229px){.mod-invoice .mi-layout{display:grid!important;grid-template-columns:1fr!important}.mod-invoice .mi-paper-side{grid-row:1}.mod-invoice .mi-form{grid-row:2}}',
      '.mod-invoice .mi-paper-side{overflow-x:auto;min-width:0}',
      '.mod-invoice .tnld-paper.p-issue-paper,.mod-invoice .tnld-paper.p-pvo-paper{zoom:var(--tnld-paper-zoom,1);position:relative;display:block;box-sizing:border-box;width:210mm!important;max-width:210mm!important;height:297mm!important;min-height:297mm!important;max-height:297mm!important;padding:0!important;margin:0 auto 10px;border:0!important;border-radius:0!important;background:#fff!important;box-shadow:0 1px 5px rgba(15,23,42,.2);overflow:hidden;color:#111!important;font-family:var(--font-doc)!important;line-height:1.38!important}',
      '.mod-invoice .tnld-paper.p-issue-paper{font-size:7.8pt!important}',
      '.mod-invoice .tnld-paper.p-pvo-paper{font-size:9pt!important;color:#000!important}',
      '.mod-invoice .ix-abs,.mod-invoice .pv-abs{position:absolute;display:block;margin:0;padding:0;white-space:nowrap;line-height:1.38;color:#111;background:none;border:0;font-family:inherit;text-decoration:none}',
      '.mod-invoice .ix-abs{font-size:7.8pt}',
      '.mod-invoice .ix-title{font-size:14pt!important;font-weight:700;line-height:1.4}',
      '.mod-invoice .ix-depot{font-size:10.9pt!important;font-weight:700;line-height:1.4}',
      '.mod-invoice .ix-r{text-align:right}.mod-invoice .ix-c{text-align:center}',
      '.mod-invoice .ix-sign-la{font-weight:700}',
      '.mod-invoice .ix-box{position:absolute;display:block;box-sizing:border-box;margin:0;padding:0;background:#f2f2f2;border:0}',
      '.mod-invoice .ix-logo{position:absolute;display:block;border:0}',
      '.mod-invoice .pv-abs{font-size:9pt;line-height:1.38;color:#000}',
      '.mod-invoice .pv-lo{font-size:12.6pt!important;font-weight:700;line-height:1.4}',
      '.mod-invoice .pv-bold{font-weight:700}',
      '.mod-invoice .pv-small{font-size:7.2pt!important}',
      '.mod-invoice .pv-title{font-size:12.6pt!important;font-weight:700;line-height:1.4}',
      '.mod-invoice .pv-ul{text-decoration:underline;text-decoration-thickness:1pt;text-underline-offset:2pt}',
      '.mod-invoice .pv-logo{position:absolute;display:block;border:0}',
      '.mod-invoice .pv-input{position:absolute;display:flex;align-items:center;box-sizing:border-box;margin:0;padding:0 2pt;border:0.9pt solid #000;background:#fff;color:#000;font-family:inherit;font-size:8.6pt;font-weight:400;line-height:1.15;white-space:nowrap;overflow:hidden}',
      '.mod-invoice .pv-input.pv-num{justify-content:flex-end}',
      '.mod-invoice .pv-grid{position:absolute;border-collapse:collapse;border-spacing:0;table-layout:fixed;margin:0;padding:0;font-family:inherit;font-size:9pt;line-height:1.2;color:#000;background:#fff}',
      '.mod-invoice .pv-grid th,.mod-invoice .pv-grid td{border:0.9pt solid #000;padding:0 3pt;margin:0;vertical-align:middle;text-align:center;font-family:inherit;font-size:9pt;font-weight:400;line-height:1.2;color:#000;background:#fff;overflow:hidden}',
      '.mod-invoice .pv-grid th{height:22.1pt}',
      '.mod-invoice .pv-grid td{height:22.9pt}',
      '.mod-invoice .pv-grid .pv-r{text-align:right}.mod-invoice .pv-grid .pv-l{text-align:left}',
      '.mod-invoice .pv-grid .pv-no{font-size:10.8pt}',
      '.mod-invoice .pv-grid .pv-val{font-size:8.6pt}',
      '.mod-invoice .pv-grand-box{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:flex-end;padding:0 9pt;border:0.9pt solid #000;border-top:0;background:#fff;color:#000;font-family:inherit;font-size:10.8pt;font-weight:400;line-height:1}',
      '.mod-invoice .pv-check{position:absolute;box-sizing:border-box;border:1.5pt solid #000;background:#fff}',
      // Direct paper typing: invisible inputs drawn on the sheet at the same coordinates as the original values.
      '.mod-invoice input.ix-in{position:absolute;display:block;box-sizing:border-box;margin:0;padding:0 1pt;border:0!important;border-radius:0!important;background:transparent!important;color:#111!important;font-family:inherit!important;font-size:7.8pt!important;font-weight:400;line-height:1.38!important;height:13.6pt;outline:0!important;box-shadow:none!important;min-width:0;appearance:none;-webkit-appearance:none}',
      '.mod-invoice input.ix-in.ix-r{text-align:right}.mod-invoice input.ix-in.ix-c{text-align:center}',
      '.mod-invoice input.ix-in.ix-depot-in{font-size:10.9pt!important;font-weight:700;line-height:1.4!important;height:16pt}',
      '.mod-invoice input.pv-input{display:block;box-sizing:border-box;padding:0 3pt;font:400 8.6pt/13pt inherit;font-family:inherit!important;color:#000!important;margin:0;outline:0;border-radius:0;-webkit-appearance:none;appearance:none}',
      '.mod-invoice input.pv-input.pv-plain{border:0!important;background:transparent!important;padding:0 1pt;font-size:9pt!important;line-height:1.38!important}',
      '.mod-invoice .pv-grid input.pv-cell{display:block;width:100%;height:100%;box-sizing:border-box;border:0!important;border-radius:0!important;margin:0;padding:0;background:transparent!important;color:#000!important;font-family:inherit!important;font-size:8.6pt!important;font-weight:400;line-height:1.2!important;outline:0;min-width:0;appearance:none;-webkit-appearance:none}',
      '.mod-invoice .pv-grid input.pv-cell.pv-r{text-align:right}.mod-invoice .pv-grid input.pv-cell.pv-l{text-align:left}',
      '.mod-invoice input.ix-in:focus,.mod-invoice input.pv-input:focus,.mod-invoice .pv-grid input.pv-cell:focus{background:#fffbe6!important;box-shadow:inset 0 0 0 1.2pt #0f766e!important}',
      '@media print{.mod-invoice input.ix-in,.mod-invoice input.ix-in:focus{background:transparent!important;box-shadow:none!important;color:#111!important}.mod-invoice input.pv-input,.mod-invoice input.pv-input:focus{background:#fff!important;box-shadow:none!important;color:#000!important}.mod-invoice .pv-grid input.pv-cell,.mod-invoice .pv-grid input.pv-cell:focus{background:transparent!important;box-shadow:none!important;color:#000!important}}',
      '@media print{.mod-invoice .tnld-paper.p-issue-paper,.mod-invoice .tnld-paper.p-pvo-paper{zoom:1!important;width:210mm!important;max-width:none!important;height:297mm!important;min-height:297mm!important;max-height:297mm!important;padding:0!important;margin:0!important;box-shadow:none!important;border:0!important;border-radius:0!important;overflow:hidden!important}.mod-invoice .tnld-paper.p-issue-paper{font-size:7.8pt!important;line-height:1.38!important}.mod-invoice .tnld-paper.p-pvo-paper{font-size:9pt!important;line-height:1.38!important}}'
    ].join('\n');
    document.head.appendChild(exact);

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
    var paperRefs = {}, formRefs = {};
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
      formRefs[key] = input;
      input.addEventListener('input', function () { onChange(input.value); updateAliases(); syncPaper(key); });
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
      var items=d.type==='issue' ? [['customer','Customer','customer'],['seal','Seal ID','sealNo'],['vehicle','Vehicle','truck'],['driver','Driver','driver'],['product','Product','product']] : [['customer','Customer','customer'],['driver','Transporter','transporter'],['vehicle','Plate No','plateNo'],['product','Product','product']];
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
    function placeLine(parent, cls, text, x, y, w) {
      var n = el('div', 'ix-abs' + (cls ? ' ' + cls : ''), text === undefined || text === null ? '' : String(text));
      n.style.left = x + 'pt'; n.style.top = y + 'pt';
      if (w !== undefined && w !== null) n.style.width = w + 'pt';
      parent.appendChild(n); return n;
    }
    function fillBox(parent, x, y, w, h) {
      var n = el('div', 'ix-box');
      n.style.left = x + 'pt'; n.style.top = y + 'pt'; n.style.width = w + 'pt'; n.style.height = h + 'pt';
      parent.appendChild(n); return n;
    }
    function pvText(parent, cls, text, x, y) {
      var n = el('div', 'pv-abs' + (cls ? ' ' + cls : ''), text === undefined || text === null ? '' : String(text));
      n.style.left = x + 'pt'; n.style.top = y + 'pt';
      parent.appendChild(n); return n;
    }
    function pvInput(parent, cls, value, x, y, w, h) {
      var n = el('div', 'pv-input' + (cls ? ' ' + cls : ''), value === undefined || value === null ? '' : String(value));
      n.style.left = x + 'pt'; n.style.top = y + 'pt'; n.style.width = w + 'pt'; n.style.height = h + 'pt';
      parent.appendChild(n); return n;
    }
    // Real inputs placed at the original value positions so the Owner can type straight on the sheet.
    function ixInput(parent, cls, value, x, y, w, key) {
      var inp = document.createElement('input'); inp.type = 'text';
      inp.className = 'ix-in' + (cls ? ' ' + cls : '');
      inp.value = value === undefined || value === null ? '' : String(value);
      inp.autocomplete = 'off'; inp.spellcheck = false;
      inp.style.left = x + 'pt'; inp.style.top = y + 'pt'; inp.style.width = w + 'pt';
      inp.setAttribute('data-ix-key', key);
      inp.addEventListener('input', function () { setPaperField(key, inp.value); });
      paperRefs[key] = inp; parent.appendChild(inp); return inp;
    }
    function pvField(parent, cls, value, x, y, w, h, key, right) {
      var inp = document.createElement('input'); inp.type = 'text';
      inp.className = 'pv-input' + (cls ? ' ' + cls : '');
      inp.value = value === undefined || value === null ? '' : String(value);
      inp.autocomplete = 'off'; inp.spellcheck = false;
      inp.style.left = x + 'pt'; inp.style.top = y + 'pt'; inp.style.width = w + 'pt'; inp.style.height = h + 'pt';
      if (right) inp.style.textAlign = 'right';
      inp.setAttribute('data-ix-key', key);
      inp.addEventListener('input', function () { setPaperField(key, inp.value); });
      paperRefs[key] = inp; parent.appendChild(inp); return inp;
    }
    function pvCell(parent, tdCls, value, key) {
      var td = el('td', tdCls);
      var inp = document.createElement('input'); inp.type = 'text';
      inp.className = 'pv-cell' + (/pv-r/.test(tdCls) ? ' pv-r' : ' pv-l');
      inp.value = value === undefined || value === null ? '' : String(value);
      inp.autocomplete = 'off'; inp.spellcheck = false;
      inp.setAttribute('data-ix-key', key);
      inp.addEventListener('input', function () { setPaperField(key, inp.value); });
      paperRefs[key] = inp; td.appendChild(inp); parent.appendChild(td); return inp;
    }
    function setPaperField(key, value) {
      var d = state.doc;
      if (key.indexOf('line-') === 0) {
        var parts = key.split('-'), i = Number(parts[2]), lines = d.type === 'issue' ? d.lines : d.pvoLines;
        while (lines.length <= i) lines.push(d.type === 'issue' ? { product: '', qty: '', price: '', unit: 'ລິດ' } : { product: '', qty: '', price: '' });
        lines[i][parts[1]] = value;
      } else d[key] = value;
      updateAliases();
      syncPaper(key);
    }
    function fieldValue(key) {
      var d = state.doc;
      if (key.indexOf('line-') === 0) {
        var parts = key.split('-'), i = Number(parts[2]), lines = d.type === 'issue' ? d.lines : d.pvoLines, ln = lines[i] || {};
        return ln[parts[1]] === undefined || ln[parts[1]] === null ? '' : String(ln[parts[1]]);
      }
      if (d.type === 'pvo') {
        if (key === 'deliveryDate') return d.deliveryDate || d.date || '';
        if (key === 'transporter') return d.transporter || d.driver || '';
        if (key === 'plateNo') return d.plateNo || d.truck || '';
      }
      return d[key] === undefined || d[key] === null ? '' : String(d[key]);
    }
    function updateSummary() {
      if (!state.totalSummary) return;
      if (state.doc.type === 'issue') {
        var t = issueTotals(state.doc);
        state.totalSummary.textContent = 'Total Amount W/O VAT: ' + (t.subtotal === null ? '—' : fmt(t.subtotal)) + ' · VAT (' + (num(state.doc.vatRate) === null ? '—' : fmt(num(state.doc.vatRate))) + '%): ' + (t.vat === null ? '—' : fmt(t.vat)) + ' · Total Amount Include VAT: ' + (t.total === null ? '—' : fmt(t.total));
      } else {
        var pt = pvoTotals(state.doc).total;
        state.totalSummary.textContent = 'Grand Total: ' + (pt === null ? '—' : fmt(pt));
      }
    }
    // Two-way live sync between the paper inputs, the form fields and the computed cells.
    // It never rebuilds the paper, so the caret stays in the field the Owner is typing in.
    function syncPaper(source) {
      var d = state.doc;
      Object.keys(paperRefs).forEach(function (k) {
        var p = paperRefs[k];
        if (!p || p.tagName !== 'INPUT' || document.activeElement === p) return;
        var v = fieldValue(k);
        if (p.value !== v) p.value = v;
      });
      Object.keys(formRefs).forEach(function (k) {
        var f = formRefs[k];
        if (!f || f.tagName !== 'INPUT' || document.activeElement === f) return;
        var v = fieldValue(k);
        if (f.value !== v) f.value = v;
      });
      if (d.type === 'issue') {
        (d.lines || []).forEach(function (line, i) {
          var q = num(line.qty), p = num(line.price), amt = q !== null && p !== null ? fmt(q * p) : '';
          if (paperRefs['line-amount-' + i]) paperRefs['line-amount-' + i].textContent = amt;
          if (formRefs['line-amount-' + i]) formRefs['line-amount-' + i].textContent = amt || '—';
        });
        var t = issueTotals(d), rate = num(d.vatRate);
        if (paperRefs.vatLabel) paperRefs.vatLabel.textContent = 'ອາກອນມູນຄ່າເພີ່ມ VAT (' + (rate === null ? '—' : fmt(rate)) + '%)';
        if (paperRefs.subtotal) paperRefs.subtotal.textContent = t.subtotal === null ? '' : fmt(t.subtotal);
        if (paperRefs.vat) paperRefs.vat.textContent = t.vat === null ? '' : fmt(t.vat);
        if (paperRefs.total) paperRefs.total.textContent = t.total === null ? '' : fmt(t.total);
      } else {
        (d.pvoLines || []).slice(0, 2).forEach(function (line, i) {
          var q = num(line.qty), p = num(line.price), amt = q !== null && p !== null ? fmt(q * p) : '';
          if (paperRefs['line-amount-' + i]) paperRefs['line-amount-' + i].textContent = amt;
          if (formRefs['line-amount-' + i]) formRefs['line-amount-' + i].textContent = amt || '—';
        });
        var pt = pvoTotals(d).total;
        if (paperRefs.grandTotal) paperRefs.grandTotal.textContent = pt === null ? '-' : fmt(pt);
      }
      updateSummary();
    }
    // Invoice issue paper: absolute positions in PDF points taken from the Owner original
    // renders/Sheet1.pdf. Font sizes follow the original sheet (title 14pt, headings 10.9pt, body 7.8pt).
    function issuePaper(d) {
      var paper = el('div', 'tnld-paper p-issue-paper');
      var logo = el('img', 'ix-logo'); logo.src = 'assets/logos/pvoil-invoice-logo.png'; logo.alt = 'PVOIL';
      logo.style.left = '144.9pt'; logo.style.top = '72.7pt'; logo.style.width = '46.1pt'; logo.style.height = '52.6pt'; paper.appendChild(logo);

      placeLine(paper, 'ix-title', 'ໃບຈ່າຍນໍ້າມັນອອກສາງ', 339.0, 81.2);
      placeLine(paper, 'ix-title', 'Stock Outbound', 339.0, 104.9);
      ixInput(paper, 'ix-depot-in', d.origin || '', 91.0, 128.9, 240, 'origin');
      ixInput(paper, 'ix-depot-in', d.destination || '', 91.0, 148.7, 240, 'destination');

      // Grey entry boxes from the original worksheet (exact rectangles).
      fillBox(paper, 423.8, 129.1, 58.0, 39.8);
      placeLine(paper, null, 'ເລກທີ/Doc No', 338.0, 129.1);
      ixInput(paper, 'ix-r', d.docNo || '', 423.8, 129.1, 56.3, 'docNo');
      placeLine(paper, null, 'ວັນທີ/ Date', 338.0, 148.9);
      ixInput(paper, 'ix-r', d.date || '', 423.8, 148.9, 56.3, 'date');

      fillBox(paper, 127.0, 182.3, 76.2, 13.7);
      placeLine(paper, null, 'Sale Order No.:', 52.6, 182.3);
      ixInput(paper, 'ix-c', d.saleOrderNo || '', 127.0, 182.3, 76.2, 'saleOrderNo');
      placeLine(paper, null, 'ວັນໝົດກໍານົດ/ Expired Date:', 338.0, 182.3);
      fillBox(paper, 481.7, 182.3, 59.1, 13.7);
      ixInput(paper, 'ix-c', d.expiredDate || '', 481.7, 182.3, 59.1, 'expiredDate');

      placeLine(paper, null, 'ສາງເບີກຈ່າຍ/ Storage:', 52.6, 195.9);
      ixInput(paper, null, d.storage || '', 166.6, 195.9, 300, 'storage');
      placeLine(paper, null, 'ຊື່້ລູກຄ້າ/ Customer Name:', 52.6, 209.4);
      ixInput(paper, null, d.customer || '', 166.6, 209.4, 300, 'customer');
      placeLine(paper, null, 'ທີ່ຢູ່/ Adress:', 52.6, 223.0);
      ixInput(paper, null, d.address || '', 110.0, 223.0, 420, 'address');
      placeLine(paper, null, 'ຮູບການຂົນສົ່ງ/ Transport Method:', 52.6, 236.6);
      fillBox(paper, 203.1, 236.6, 38.1, 13.6);
      ixInput(paper, 'ix-c', d.transportMethod || '', 203.1, 236.6, 38.1, 'transportMethod');
      placeLine(paper, null, 'ທະບຽນລົດ/ Vehicle No.', 338.0, 236.6);
      fillBox(paper, 423.8, 236.6, 117.0, 13.6);
      ixInput(paper, 'ix-c', d.truck || '', 423.8, 236.6, 117.0, 'truck');
      placeLine(paper, null, 'ຊື່ຄົນຂັບ/ Driver Name:', 52.6, 250.1);
      fillBox(paper, 165.1, 250.1, 76.1, 13.7);
      ixInput(paper, 'ix-c', d.driver || '', 165.1, 250.1, 76.1, 'driver');

      // Table headings (no heavy borders on the original Stock Outbound sheet).
      placeLine(paper, null, 'ລ/ດ', 52.6, 277.2);
      placeLine(paper, null, 'ຊື່ວັດຖຸສິນຄ້າ', 128.7, 277.2);
      placeLine(paper, null, 'ຈໍານວນ', 242.8, 277.2);
      placeLine(paper, null, 'ຫົວໜ່ວຍ', 280.9, 277.2);
      placeLine(paper, null, 'ລາຄາ ບໍ່ມີ ອມພ', 338.1, 277.2);
      placeLine(paper, 'ix-c', 'ລວມເປັນເງີນ', 423.8, 277.2, 117.0);
      placeLine(paper, null, 'Sr', 52.6, 290.8);
      placeLine(paper, null, 'Description', 128.7, 290.8);
      placeLine(paper, null, 'Qty', 242.8, 290.8);
      placeLine(paper, null, 'Unit', 280.9, 290.8);
      placeLine(paper, null, 'Price W/o VAT', 338.1, 290.8);
      placeLine(paper, 'ix-c', 'Amount', 423.8, 290.8, 117.0);

      // Two product rows. Product description and unit are real document values (saved records can change them).
      var lines = d.lines;
      while (lines.length < 2) lines.push({ product: ISSUE_PRODUCTS[lines.length].name, qty: '', price: '', unit: ISSUE_PRODUCTS[lines.length].unit });
      var rows = lines.slice(0, 2);
      d.lines = rows;
      rows.forEach(function (line, i) {
        var defaults = ISSUE_PRODUCTS[i] || ISSUE_PRODUCTS[0];
        if (!line.product) line.product = defaults.name;
        if (!line.unit) line.unit = defaults.unit;
        var y = 304.4 + i * 13.5;
        fillBox(paper, 203.1, y, 76.2, 13.6);
        fillBox(paper, 336.4, y, 204.4, 13.6);
        var q = num(line.qty), p = num(line.price);
        placeLine(paper, null, String(i + 1), 68.2, y);
        ixInput(paper, null, line.product, 90.5, y, 108, 'line-product-' + i);
        placeLine(paper, null, line.unit, 280.8, y);
        ixInput(paper, 'ix-r', q === null ? '' : fmt(q), 203.1, y, 62.8, 'line-qty-' + i);
        ixInput(paper, 'ix-r', p === null ? '' : fmt(p), 338.0, y, 72.5, 'line-price-' + i);
        var amtLine = placeLine(paper, 'ix-r', q !== null && p !== null ? fmt(q * p) : '', 423.8, y, 103.6);
        paperRefs['line-amount-' + i] = amtLine;
      });

      // Totals: five caption lines, three grey value boxes, exactly as Sheet1.pdf.
      var totals = issueTotals(d);
      var rate = num(d.vatRate);
      fillBox(paper, 423.8, 345.1, 117.0, 13.6);
      placeLine(paper, null, 'ລວມມູນຄ່າຂາຍບໍ່ມີອາກອນ', 280.8, 345.1);
      paperRefs.subtotal = placeLine(paper, 'ix-r', totals.subtotal === null ? '' : fmt(totals.subtotal), 423.8, 345.1, 103.6);
      placeLine(paper, null, 'Total Amount W/O VAT', 280.8, 358.6);
      paperRefs.vatLabel = placeLine(paper, null, 'ອາກອນມູນຄ່າເພີ່ມ VAT (' + (rate === null ? '—' : fmt(rate)) + '%)', 280.8, 372.2);
      fillBox(paper, 423.8, 372.2, 117.0, 13.7);
      paperRefs.vat = placeLine(paper, 'ix-r', totals.vat === null ? '' : fmt(totals.vat), 423.8, 372.2, 103.6);
      placeLine(paper, null, 'ລວມມູນຄ່າຂາຍທັງໝົດ', 280.8, 385.7);
      placeLine(paper, null, 'Total Amount Include VAT', 280.8, 399.3);
      fillBox(paper, 423.8, 399.3, 117.0, 13.7);
      paperRefs.total = placeLine(paper, 'ix-r', totals.total === null ? '' : fmt(totals.total), 423.8, 399.3, 103.6);

      // Amount in words and lower fields.
      fillBox(paper, 165.1, 426.4, 375.7, 13.7);
      placeLine(paper, null, 'ຈໍານວນເງິນເປັນຕົວໜັງສື:', 52.6, 426.4);
      ixInput(paper, null, d.amountWords || '', 167.5, 426.4, 370, 'amountWords');
      placeLine(paper, null, 'API:', 52.5, 440.0);
      ixInput(paper, null, d.api || '', 74.0, 440.0, 200, 'api');
      placeLine(paper, null, 'Seal ID:', 52.5, 453.5);
      ixInput(paper, null, d.sealNo || '', 86.0, 453.5, 170, 'sealNo');
      placeLine(paper, null, 'ວັນທີ:', 107.4, 467.1);
      fillBox(paper, 127.0, 467.1, 76.2, 13.7);
      ixInput(paper, 'ix-c', d.issueDate || '', 127.0, 467.1, 76.2, 'issueDate');

      // Signature captions sit at the original coordinates (no drawn lines in the original).
      [['ຜູ້ຮັບ', 'Customer', 108.3], ['ຜູ້ຂົນສົ່ງ', 'Driver', 222.5], ['ຜູ້ອະນຸມັດ', 'Approval', 308.2], ['ຜູ້ອອກບີນ', 'Bill Issued', 453.1]].forEach(function (s) {
        placeLine(paper, 'ix-c ix-sign-la', s[0], s[2] - 55, 507.8, 110);
        placeLine(paper, 'ix-c', s[1], s[2] - 55, 521.4, 110);
      });
      return paper;
    }
    // PVO Bill of Loading paper: absolute positions in PDF points taken from the Owner original
    // renders/PVO-Bill-of-Loading-Sample.pdf. Signature block stays compact as in the original.
    function pvoPaper(d) {
      var paper = el('div', 'tnld-paper p-pvo-paper');
      var logo = el('img', 'pv-logo'); logo.src = 'assets/logos/pvoil-bol-logo.png'; logo.alt = 'PVOIL';
      logo.style.left = '51.9pt'; logo.style.top = '95.7pt'; logo.style.width = '45.0pt'; logo.style.height = '48.7pt'; paper.appendChild(logo);

      pvText(paper, 'pv-lo', 'ບໍລິສັດເປໂຕຣຫວຽດ ນາມ ອອຍ ລາວ ຈໍາກັດ', 176.2, 80.1);
      pvText(paper, 'pv-bold', 'PETROVIETNAM OIL LAO COMPANY CO.,LTD', 175.7, 98.3);
      pvText(paper, null, "143 Sithane Road, vientiane capital, Lao People's Democratic Republic", 175.7, 110.8);
      pvText(paper, null, 'Tel: (+856) 21-214142 Fax: (+856) 21-215605', 175.7, 123.3);

      pvText(paper, null, 'ສາງນ້ຳມັນພີວິອອຍລາວ ປາກເຊ', 51.5, 148.2);
      pvText(paper, null, 'Tel: 031-212730', 51.5, 164.0);
      pvText(paper, null, 'PKSD no.:', 402.1, 148.2);
      pvField(paper, 'pv-plain', d.pksdNo || '', 448.5, 147.8, 91.5, 13.6, 'pksdNo');

      pvText(paper, 'pv-title pv-ul', 'ໃບຈ່າຍນ້ຳມັນອອກສາງ', 251.2, 164.0);
      pvText(paper, 'pv-title', 'Bill Of Loading', 260.0, 182.3);

      // Labels of the six original boxes.
      pvText(paper, null, 'ຊື່ລູກຄ້າ:', 51.5, 212.9);
      pvText(paper, 'pv-small', 'Customer', 51.3, 228.7);
      pvText(paper, null, 'ເລກທີ່ໃບສັ່ງ:', 289.8, 212.9);
      pvText(paper, null, 'PO No:', 300.5, 228.7);
      pvText(paper, null, 'ວັນສົ່ງ:', 423.0, 212.9);
      pvText(paper, null, 'Delivery date:', 385.1, 228.7);
      pvText(paper, null, 'ຜູ້ຂົນສົ່ງ:', 51.5, 241.1);
      pvText(paper, 'pv-small', 'Transporter', 51.3, 256.9);
      pvText(paper, null, 'ທະບຽນລົດ:', 291.7, 241.1);
      pvText(paper, 'pv-small', 'Plate No', 302.8, 256.9);

      // Outlined entry boxes at the original rectangles; every box accepts typing directly on the paper.
      pvField(paper, null, d.customer || '', 105.8, 212.4, 145.5, 15.7, 'customer');
      pvField(paper, null, d.poNo || '', 332.2, 212.4, 51.1, 15.7, 'poNo');
      pvField(paper, null, d.deliveryDate || d.date || '', 446.6, 212.4, 90.8, 15.7, 'deliveryDate');
      pvField(paper, null, d.transporter || d.driver || '', 105.8, 240.6, 145.5, 15.7, 'transporter');
      pvField(paper, null, d.plateNo || d.truck || '', 332.2, 240.6, 205.2, 15.7, 'plateNo');

      // Five-column table exactly on the original grid lines (two product rows like the sample).
      var table = el('table', 'pv-grid');
      table.style.left = '25.3pt'; table.style.top = '281.7pt'; table.style.width = '512.5pt'; table.style.height = '67.9pt';
      var cg = document.createElement('colgroup');
      [24.4, 170.3, 112.2, 51.1, 154.5].forEach(function (w) { var c = document.createElement('col'); c.style.width = w + 'pt'; cg.appendChild(c); });
      table.appendChild(cg);
      var thead = el('thead'), hr = el('tr');
      ['No', 'Products', 'Quantity(Litre)', 'Unit Price', 'Amount (Kip)'].forEach(function (x) { hr.appendChild(el('th', null, x)); });
      thead.appendChild(hr); table.appendChild(thead);
      var tbody = el('tbody');
      var rows = d.pvoLines.slice(0, 2);
      while (rows.length < 2) rows.push({ product: '', qty: '', price: '' });
      rows.forEach(function (line, i) {
        var tr = el('tr');
        tr.appendChild(el('td', 'pv-no', i === 0 ? '1' : ''));
        pvCell(tr, 'pv-l pv-val', line.product || '', 'line-product-' + i);
        var q = num(line.qty), p = num(line.price);
        pvCell(tr, 'pv-r pv-val', q === null ? '' : fmt(q), 'line-qty-' + i);
        pvCell(tr, 'pv-r pv-val', p === null ? '' : fmt(p), 'line-price-' + i);
        var amtPvo = el('td', 'pv-r pv-val'); amtPvo.textContent = q !== null && p !== null ? fmt(q * p) : '';
        paperRefs['line-amount-' + i] = amtPvo; tr.appendChild(amtPvo);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody); paper.appendChild(table);
      var total = pvoTotals(d).total;
      var gb = el('div', 'pv-grand-box', total === null ? '-' : fmt(total));
      gb.style.left = '383.3pt'; gb.style.top = '349.6pt'; gb.style.width = '154.5pt'; gb.style.height = '23.1pt'; paperRefs.grandTotal = gb; paper.appendChild(gb);
      var gl = pvText(paper, null, 'ລວມທັງມົດ (Grand Total)', 100.0, 350.6);
      gl.style.width = '277.9pt'; gl.style.textAlign = 'right'; gl.style.fontSize = '10.8pt';

      // Meter check boxes and reading.
      [['ສາງນ້ຳມັນ', 372.8], ['ລູກຄ້າ', 385.3], ['ຂົນສົ່ງ', 397.8]].forEach(function (l) { pvText(paper, null, l[0], 51.5, l[1]); });
      [[32.0, 376.2, 9.5, 6.6], [32.1, 386.7, 11.4, 6.0], [32.1, 398.8, 11.4, 6.4]].forEach(function (b) {
        var c = el('div', 'pv-check'); c.style.left = b[0] + 'pt'; c.style.top = b[1] + 'pt'; c.style.width = b[2] + 'pt'; c.style.height = b[3] + 'pt'; paper.appendChild(c);
      });
      pvText(paper, null, 'ຈໍານວນນ້ຳມັນຕົວຈີ່ງທີ່ໄດ້ຮັບ:', 51.5, 410.2);
      pvField(paper, 'pv-num', d.meterLitres || '', 157.0, 409.6, 94.7, 16.3, 'meterLitres', true);
      pvText(paper, null, 'ລິດ(Liter)', 253.0, 410.2);
      pvText(paper, 'pv-small', '(Meter Readding)', 51.3, 426.0);

      // Compact signature block: headings, captions and Time/Date/Signature rows at original spacing (12.5pt rhythm).
      var cols = [51.5, 175.7, 333.9, 448.3];
      var roles = [['ຫົວໜ້າສາງ', 'Depot Sup/Ass'], ['ຜູ້ຮັບ', 'Receiver'], ['ຜູ້ຂົນສົ່ງ', 'Driver'], ['ບັນຊີສາງ', 'Account of Depot']];
      roles.forEach(function (r, i) { pvText(paper, 'pv-bold pv-ul', r[0], cols[i], 450.9); pvText(paper, 'pv-small', r[1], cols[i], 463.4); });
      cols.forEach(function (x) { pvText(paper, null, 'ເວລາ:………..', x, 475.9); });
      cols.forEach(function (x) { pvText(paper, null, 'Time:', x, 488.4); });
      cols.forEach(function (x) { pvText(paper, null, 'ວັນທີ:………..', x, 500.9); });
      cols.forEach(function (x) { pvText(paper, null, 'Date:', x, 513.4); });
      cols.forEach(function (x) { pvText(paper, 'pv-ul', 'ເຊັນ ແລະ ຂຽນຊື່ແຈ້ງ', x, 525.8); });
      cols.forEach(function (x) { pvText(paper, null, 'Signature and name', x, 538.3); });

      pvText(paper, 'pv-ul', 'ໝາຍເຫດ:', 26.7, 613.2);
      pvText(paper, null, PVO_NOTE, 107.5, 613.2);
      return paper;
    }
    // Fit the exact 210mm sheet to narrow screens by zooming the whole sheet (print forces zoom 1).
    function fitPaper() {
      var w = paperSide.clientWidth;
      if (!w) return;
      var z = w >= 794 ? 1 : Math.max(0.3, (w - 2) / 794);
      paperSide.style.setProperty('--tnld-paper-zoom', String(z));
    }
    global.addEventListener('resize', fitPaper);
    function renderPaper() {
      paperRefs = {};
      paperSide.textContent = '';
      var tools = el('div', 'mi-paper-tools');
      var print = el('button', 'mi-print', 'ພິມເອກະສານ');
      print.type = 'button';
      print.addEventListener('click', function () { global.print(); });
      tools.appendChild(print); paperSide.appendChild(tools);
      paperSide.appendChild(state.doc.type === 'issue' ? issuePaper(state.doc) : pvoPaper(state.doc));
      fitPaper();
      syncPaper();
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
      formRefs = {};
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
      (d.type === 'issue' ? ['No', 'Product', 'Qty', 'Unit', 'Price W/o VAT', 'Amount'] : ['No', 'Products', 'Quantity(Litre)', 'Unit Price', 'Amount (Kip)']).forEach(function (x) { trh.appendChild(el('th', null, x)); });
      thead.appendChild(trh); table.appendChild(thead);
      var tbody = el('tbody');
      var activeLines = d.type === 'issue' ? d.lines : d.pvoLines;
      activeLines.forEach(function (line, i) {
        var tr = el('tr');
        tr.appendChild(el('td', null, String(i + 1)));
        // Product description is an editable value on BOTH documents (saved records can also set row 1).
        var productCell = el('td');
        var productInput = el('input'); if (i === 0) productInput.id = 'mi-field-product'; productInput.value = line.product || '';
        productInput.setAttribute('aria-label', d.type === 'issue' ? 'Product ' + (i + 1) : 'Product ' + (i + 1));
        formRefs['line-product-' + i] = productInput;
        productInput.addEventListener('input', function () { line.product = productInput.value; updateAliases(); syncPaper('line-product-' + i); });
        productCell.appendChild(productInput); tr.appendChild(productCell);
        var qtyCell = el('td'), qtyInput = el('input'); qtyInput.inputMode = 'decimal'; qtyInput.value = line.qty || '';
        formRefs['line-qty-' + i] = qtyInput;
        qtyInput.addEventListener('input', function () { line.qty = qtyInput.value; updateAliases(); syncPaper('line-qty-' + i); });
        qtyCell.appendChild(qtyInput); tr.appendChild(qtyCell);
        if (d.type === 'issue') tr.appendChild(el('td', null, 'ລິດ'));
        var priceCell = el('td'), priceInput = el('input'); priceInput.inputMode = 'decimal'; priceInput.value = line.price || '';
        formRefs['line-price-' + i] = priceInput;
        priceInput.addEventListener('input', function () { line.price = priceInput.value; updateAliases(); syncPaper('line-price-' + i); });
        priceCell.appendChild(priceInput); tr.appendChild(priceCell);
        var q = num(line.qty), p = num(line.price);
        var amtTd = el('td', 'mi-num', q !== null && p !== null ? fmt(q * p) : '—');
        formRefs['line-amount-' + i] = amtTd; tr.appendChild(amtTd);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody); lines.appendChild(table); form.appendChild(lines);
      // The PVO original has exactly two product rows; only offer more lines while a blank row remains.
      if (d.type === 'pvo' && d.pvoLines.length < 2) {
        var add = el('button', 'mi-action', '+ Add product line'); add.type = 'button';
        add.addEventListener('click', function () { d.pvoLines.push({ product: '', qty: '', price: '' }); drawForm(); renderPaper(); });
        form.appendChild(add);
      }
      state.totalSummary = el('p');
      form.appendChild(state.totalSummary);
      updateSummary();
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
