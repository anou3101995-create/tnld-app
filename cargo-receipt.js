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
      ], po: 'No: 4275/ PVOIL   Date: 07/11/2026',
      filled: 'Regular 91', remark: 'Remark: Cargo Receipt for PVO-TNLD',
      sample: [['', ''], ['96,000', '0.6248'], ['210,000', '0.8671'], ['', '']]
    },
    BSRC: {
      label: 'BSRC', no: '1538/ PVO-Depot TNL', date: '04/10/2026',
      supplier: [
        'Bangchak Sriracha Public Company Limited',
        'Head Office: 3195/21-29 Rama IV Road, Klong Ton, Klong Toey District, Bangkok 10110.',
        'Bangkok Office, VTT FL.22nd',
        'Tel.: +66(0)203358888 FAX: 02-335-8000'
      ], po: 'No: 4061/ PVOIL   Date: 01/10/2026',
      filled: 'Gasoil', remark: 'Remark: Cargo Receipt for PVO-TNLD',
      sample: [['', ''], ['', ''], ['126,000', '0.9500'], ['', '']]
    },
    PTT: {
      // The PTT paper opens with the filled template shown by the Owner (red values, editable):
      // No 1620/ PVO-Depot TNL, 19/12/2026, 48,000 x 0.6588, 240,000 x 0.6248, 630,000 x 0.8823,
      // PO 4295/4296/4297 PVOIL dated 10/12/2026. Every value can be typed over or cleared.
      label: 'PTT', no: '1620/ PVO-Depot TNL', date: '19/12/2026',
      supplier: [
        'The PTT oil and Retail Business Public Company Limited.',
        '555/2 Energy Complex Bldg. B, 12th FL., Vibhavadi Rangsit Rd., Chatuchak, Bangkok 10900.',
        '             Tel: +66(0) 2196 5959 Public Company Registration No. / Tax ID. 0107561000013'
      ], po: 'No: 4295/4296/4297 PVOIL   Date: 10/12/2026',
      filled: 'Gasoil', remark: 'Remark: Cargo Receipt for PVOTNLD',
      sample: [['48,000', '0.6588'], ['240,000', '0.6248'], ['630,000', '0.8823'], ['', '']]
    },
    SPRC: {
      label: 'SPRC', no: '1618/ PVO-Depot TNL', date: '12.12.2026',
      supplier: [
        'STAR FULE MARKETING LIMITED',
        'Head office: 19 TOWER 3, SCB Park, 7th floor Ratchapisek Road, Chatuchak, BANGKOK Thailand 10900.',
        'Tel.: +66(0)20783500'
      ], po: 'No: 4274 / PVOIL   Date: 07/12/2026',
      filled: 'Gasoil', remark: 'Remark: Cargo Receipt for PVO-TNLD',
      sample: [['', ''], ['', ''], ['210,000', '0.8800'], ['', '']]
    }
  };
  var ORDER = ['PTT', 'IRPC', 'SPRC', 'BSRC'];
  var PRODUCTS = ['Premium', 'Regular', 'Gasoil', 'Fuel Oil C'];
  var styleDone = false;
  var printHooksDone = false;
  var formRefs = {};
  var sumEls = [];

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
      id: id, no: meta.no, date: meta.date, location: 'Thanaleng',
      poNo: poMatch ? poMatch[1] : '', poDate: poMatch ? poMatch[2] : '',
      supplier: meta.supplier.slice(), remark: meta.remark || 'Remark: Cargo Receipt for PVO-TNLD',
      products: PRODUCTS.map(function (name, i) {
        var s = meta.sample && meta.sample[i];
        return { name: name, litres: s ? s[0] : '', price: s ? s[1] : '' };
      })
    };
  }
  function addField(parent, label, value, onInput, multiline, key) {
    var wrap = el('label', 'cr-field');
    wrap.appendChild(el('span', null, label));
    var input = multiline ? el('textarea') : el('input');
    input.value = value || '';
    if (key) { input.setAttribute('data-cr-key', key); formRefs[key] = input; }
    input.addEventListener('input', function () {
      onInput(input.value);
      if (key && global.__crSync) global.__crSync(key);
    });
    wrap.appendChild(input);
    parent.appendChild(wrap);
    return input;
  }
  function recordBook(parent, state, applyRecord, refreshForm) {
    if (!global.TNLDStore || !global.TNLDStore.listRecords) return;
    var box=el('section','cr-record-book cr-records'); box.appendChild(el('h3',null,'Saved records'));
    [['product','Product','product'],['supplier','Supplier','supplier']].forEach(function(item){
      var row=el('div','cr-record-row'), select=document.createElement('select'); select.setAttribute('aria-label',item[1]+' saved records');
      var empty=el('option',null,'Select '+item[1]); empty.value=''; select.appendChild(empty);
      global.TNLDStore.listRecords(item[0]).forEach(function(r){var o=el('option',null,r.value);o.value=r.id;select.appendChild(o)});
      var input=document.createElement('input'); input.placeholder='Add or edit '+item[1]; input.setAttribute('aria-label',item[1]+' record value');
      var add=el('button','cr-action','Save'), del=el('button','cr-action','Delete'); add.type='button';del.type='button';
      function apply(value) { if(item[2]==='supplier') state.supplier[0]=value; else state.products[0].name=value; if(applyRecord)applyRecord(item[2],value); }
      select.onchange=function(){var r=global.TNLDStore.listRecords(item[0]).find(function(x){return x.id===select.value});if(!r)return;input.value=r.value;apply(r.value)};
      add.onclick=function(){var r=global.TNLDStore.saveRecord(item[0],input.value,select.value||undefined);if(!r)return;apply(r.value);if(refreshForm)refreshForm()};
      del.onclick=function(){if(select.value){global.TNLDStore.removeRecord(item[0],select.value);if(refreshForm)refreshForm()}};
      row.append(select,input,add,del);box.appendChild(row);
    }); parent.appendChild(box);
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
      '.cargo-receipt .cr-record-row{display:grid;grid-template-columns:1fr 1fr auto auto;gap:4px;margin:5px 0}.cargo-receipt .cr-record-row select,.cargo-receipt .cr-record-row input{min-width:0;padding:5px;border:1px solid #9ca3af;border-radius:4px;font:inherit}.cargo-receipt .cr-record-row .cr-action{padding:5px 7px;font-size:11px}',
      '.cargo-receipt .cr-saved,.cargo-receipt .cr-record-book{margin-top:16px;padding-top:12px;border-top:1px solid #d1d5db}.cargo-receipt .cr-saved h3{margin:0 0 8px;font-size:14px}.cargo-receipt .cr-saved-item{display:flex;justify-content:space-between;gap:8px;align-items:center;border-top:1px solid #e5e7eb;padding:8px 0;font-size:12px}.cargo-receipt .cr-saved-actions{display:flex;gap:5px;flex-wrap:wrap}.cargo-receipt .cr-saved .cr-action{padding:5px 8px;font-size:12px}',
      '.cargo-receipt .cr-paper-head{position:relative;text-align:center;line-height:1.3;padding-left:22mm}',
      '.cargo-receipt .cr-logo{position:absolute;left:0;top:0;width:18mm;height:24mm;object-fit:contain}',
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
      '.cargo-receipt .cr-paper{box-sizing:border-box;width:190mm;max-width:190mm;min-height:252mm;padding:0;font:11pt/1.3 "Times New Roman",serif}',
      '.cargo-receipt .cr-paper-head{padding:0 0 0 17mm;min-height:25mm;text-align:center;font-size:10pt}',
      '.cargo-receipt .cr-logo{width:14mm;height:19mm;left:0;top:2mm}',
      '.cargo-receipt .cr-meta{white-space:pre-line;text-align:right;line-height:1.25;margin:5mm 0 3mm}',
      '.cargo-receipt .cr-title{text-decoration:underline;font-family:"Times New Roman",serif;font-size:14pt;margin:4mm 0 4mm}',
      '.cargo-receipt .cr-intro{text-align:center;text-indent:10mm;margin:0 5mm 2mm}',
      '.cargo-receipt .cr-buyer{text-align:center;font-weight:700;text-indent:8mm;margin:0 0 1mm}',
      '.cargo-receipt .cr-address{text-align:center;white-space:pre-wrap;margin:0 0 3mm}',
      '.cargo-receipt .cr-lead{text-indent:8mm;margin:0 0 2mm}',
      '.cargo-receipt .cr-paper table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:2mm}',
      '.cargo-receipt .cr-paper th,.cargo-receipt .cr-paper td{border:0.45pt solid #aaa;padding:1.4mm 1.5mm;height:9mm;vertical-align:middle}',
      '.cargo-receipt .cr-paper th{height:17mm;text-align:left;vertical-align:middle;font-weight:700}',
      '.cargo-receipt .cr-paper th:nth-child(1){width:17%}.cargo-receipt .cr-paper th:nth-child(2){width:35%}.cargo-receipt .cr-paper th:nth-child(3){width:23%}.cargo-receipt .cr-paper th:nth-child(4){width:12%}.cargo-receipt .cr-paper th:nth-child(5){width:13%}',
      '.cargo-receipt .cr-currency{display:block;font-weight:400}',
      '.cargo-receipt .cr-product-name{display:inline-block;padding:0 .7mm}.cargo-receipt .cr-product-premium{background:#fff2a8}.cargo-receipt .cr-product-regular{background:#f4b0b0}.cargo-receipt .cr-product-gasoil{background:#d5d5d5}',
      '.cargo-receipt .cr-paper tbody tr:nth-child(even){background:#f1f1f1}',
      '.cargo-receipt .cr-paper .cr-total-label{text-align:right;font-weight:700}.cargo-receipt .cr-paper .cr-num{text-align:right}',
      '.cargo-receipt .cr-remark{margin:5mm 0 0 23mm;white-space:pre-wrap}.cargo-receipt .cr-remark-label{text-decoration:underline}',
      '.cargo-receipt .cr-po{margin:2mm 0 0 23mm;white-space:pre-wrap}.cargo-receipt .cr-closing{margin:3mm 0 0 23mm}.cargo-receipt .cr-depot{text-align:right;margin:5mm 0 0;text-decoration:underline}',
      '@media print{.cargo-receipt .cr-paper{width:190mm;max-width:190mm;min-height:252mm;margin:0 auto}.cargo-receipt .cr-layout{display:block}.cargo-receipt .cr-form{display:none}.cargo-receipt .tnld-paper{display:block}}',
      '@media(max-width:860px){.cargo-receipt .cr-layout{grid-template-columns:1fr}.cargo-receipt .cr-form{order:2}.cargo-receipt .tnld-paper{order:1}}',
      '@media print{.cargo-receipt .cr-toolbar{display:none!important}.cargo-receipt .cr-layout{display:block}.cargo-receipt .cr-form{display:none}.cargo-receipt .tnld-paper{display:block}.cargo-receipt .cr-paper{display:flex;flex-direction:column;width:190mm;min-height:252mm;height:auto}.cargo-receipt .cr-logo{left:40mm!important}.cargo-receipt .cr-paper table{width:79%!important;margin:2mm auto 0!important}.cargo-receipt .cr-paper th:nth-child(1){width:23%!important}.cargo-receipt .cr-paper th:nth-child(2){width:25%!important}.cargo-receipt .cr-paper th:nth-child(3){width:24%!important}.cargo-receipt .cr-paper th:nth-child(4){width:14%!important}.cargo-receipt .cr-paper th:nth-child(5){width:14%!important}.cargo-receipt .cr-depot{margin-top:auto!important}}'
      ,'.cargo-receipt .cr-paper{zoom:var(--cr-zoom,1)}'
      ,'@media(max-width:1140px){.cargo-receipt .cr-layout{grid-template-columns:1fr}.cargo-receipt .cr-form{order:2}.cargo-receipt .tnld-paper{order:1}}'
      ,'.cargo-receipt .cr-in{font:inherit;color:inherit;background:transparent;border:0!important;border-radius:0!important;outline:0;padding:0!important;margin:0!important;box-shadow:none!important;min-width:0;width:auto;height:auto;line-height:inherit;appearance:none;-webkit-appearance:none;text-align:inherit}'
      ,'.cargo-receipt .cr-in:focus{background:transparent;box-shadow:0 0 0 1px #64748b!important}'
      ,'.cargo-receipt .cr-meta-row{display:block}.cargo-receipt .cr-meta .cr-in{width:auto;min-width:22mm;max-width:80mm;text-align:left;field-sizing:content}'
      ,'.cargo-receipt .cr-paper .cr-num .cr-in{width:100%;text-align:right}'
      ,'.cargo-receipt .cr-po .cr-in{width:auto;min-width:30mm;max-width:80mm;field-sizing:content}.cargo-receipt .cr-po .cr-in.cr-in-date{min-width:18mm;max-width:60mm}'
      ,'.cargo-receipt .cr-remark{display:flex;align-items:baseline}.cargo-receipt .cr-remark .cr-in{flex:1 1 auto;width:auto}'
      ,'.cargo-receipt .cr-intro .cr-in{width:auto;text-align:center;field-sizing:content;min-width:14mm;max-width:60mm}'
      ,'.cargo-receipt input.cr-in.cr-buyer{display:block;width:100%;box-sizing:border-box;text-align:center;text-indent:8mm;font-weight:700}'
      ,'.cargo-receipt textarea.cr-in.cr-address{display:block;width:100%;box-sizing:border-box;text-align:center;resize:none;overflow:hidden;margin:0 0 3mm;line-height:1.3}'
      ,'.cargo-receipt .cr-product-name .cr-in{width:auto;field-sizing:content;min-width:6mm}'
      ,'.cargo-receipt .cr-product .cr-field:first-child{grid-column:1/-1}'
      ,'.cargo-receipt .cr-hint{font-size:12px;color:#475569;align-self:center;margin-left:6px}'
      ,'@media print{.cargo-receipt .cr-paper{zoom:1!important}.cargo-receipt .cr-in,.cargo-receipt .cr-in:focus{background:transparent!important;box-shadow:none!important;color:inherit!important}}'
      ,'.cargo-receipt .cr-paper{padding-top:0!important}'
      ,'@media print{.cargo-receipt .cr-paper table{width:88%!important;position:relative;left:3.9mm}.cargo-receipt .cr-paper th{height:18.4mm!important;vertical-align:top!important;padding-top:.3mm!important}.cargo-receipt .cr-paper td{height:9.45mm!important}.cargo-receipt .cr-paper .cr-remark,.cargo-receipt .cr-paper .cr-po,.cargo-receipt .cr-paper .cr-closing{margin-left:23mm!important}.cargo-receipt .cr-paper .cr-depot{margin-right:9.1mm!important}.cargo-receipt[data-cargo-variant="PTT"] .cr-paper{padding-top:22mm!important;min-height:262.8mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-paper{padding-top:11.5mm!important;min-height:235mm!important}.cargo-receipt[data-cargo-variant="SPRC"] .cr-paper{padding-top:11.5mm!important;min-height:252mm!important}.cargo-receipt[data-cargo-variant="BSRC"] .cr-paper{padding-top:11.5mm!important;min-height:255mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-paper table{width:88%!important;left:6.9mm;margin-top:8.2mm!important}.cargo-receipt[data-cargo-variant="PTT"] .cr-title{margin-top:5.65mm!important}.cargo-receipt[data-cargo-variant="PTT"] .cr-paper table{margin-top:3.95mm!important}.cargo-receipt[data-cargo-variant="SPRC"] .cr-paper table{margin-top:4mm!important}.cargo-receipt[data-cargo-variant="BSRC"] .cr-paper table{margin-top:4.8mm!important}.cargo-receipt[data-cargo-variant="PTT"] .cr-remark{margin-top:1.4mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-remark{margin-top:5.3mm!important}.cargo-receipt[data-cargo-variant="SPRC"] .cr-remark{margin-top:0mm!important}.cargo-receipt[data-cargo-variant="BSRC"] .cr-remark{margin-top:1.4mm!important}.cargo-receipt[data-cargo-variant="PTT"] .cr-po{margin-top:4mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-po{margin-top:2mm!important;margin-left:32.8mm!important}.cargo-receipt[data-cargo-variant="SPRC"] .cr-po{margin-top:4mm!important;margin-left:35.7mm!important}.cargo-receipt[data-cargo-variant="BSRC"] .cr-po{margin-top:4.3mm!important;margin-left:35.7mm!important}.cargo-receipt[data-cargo-variant="PTT"] .cr-closing{margin-top:13.3mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-closing{margin-top:2.5mm!important;margin-left:20mm!important}.cargo-receipt[data-cargo-variant="SPRC"] .cr-closing{margin-top:4.3mm!important}.cargo-receipt[data-cargo-variant="BSRC"] .cr-closing{margin-top:3.9mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-remark{margin-left:20mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-paper .cr-depot{margin-right:7.3mm!important;margin-top:4mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-sign-space,.cargo-receipt[data-cargo-variant="BSRC"] .cr-sign-space{height:0!important;min-height:0!important}.cargo-receipt[data-cargo-variant="BSRC"] .cr-paper .cr-depot{margin-top:4mm!important}.cargo-receipt .cr-logo{width:11mm!important;height:16.5mm!important;object-fit:contain!important}.cargo-receipt[data-cargo-variant="PTT"] .cr-logo{left:49.7mm!important;top:7.8mm!important}.cargo-receipt[data-cargo-variant="IRPC"] .cr-logo{left:49.7mm!important;top:19.3mm!important}.cargo-receipt[data-cargo-variant="SPRC"] .cr-logo,.cargo-receipt[data-cargo-variant="BSRC"] .cr-logo{left:49.7mm!important;top:19.3mm!important}}'
      // ---- Owner template look for PTT (same geometry on screen and in print, like the original paper) ----
      ,'.cargo-receipt[data-cargo-variant] .cr-paper{display:flex;flex-direction:column;padding-top:12.8mm!important;min-height:277mm!important;height:auto;font-size:12pt!important;line-height:16.1pt!important;font-family:"Times New Roman",serif!important;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper p,.cargo-receipt[data-cargo-variant] .cr-paper td,.cargo-receipt[data-cargo-variant] .cr-paper th,.cargo-receipt[data-cargo-variant] .cr-paper span,.cargo-receipt[data-cargo-variant] .cr-paper input,.cargo-receipt[data-cargo-variant] .cr-paper textarea,.cargo-receipt[data-cargo-variant] .cr-paper .cr-meta-row{font-family:"Times New Roman",serif!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper-head{font-family:"Phetsarath OT","Saysettha OT",sans-serif!important;font-size:12pt!important;line-height:16.2pt!important;min-height:0!important;padding:0 0 0 12.4mm}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper-head p{margin:0!important;line-height:16.2pt!important;font-family:"Phetsarath OT","Saysettha OT",sans-serif!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper-head p:nth-of-type(-n+5){line-height:20.6pt!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper-head p:nth-of-type(1),.cargo-receipt[data-cargo-variant] .cr-paper-head p:nth-of-type(2),.cargo-receipt[data-cargo-variant] .cr-paper-head p:nth-of-type(4){letter-spacing:0.23mm}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper-head p:nth-of-type(3){font-size:8.5pt!important;line-height:20.6pt!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper-head .cr-company{font-size:12pt!important;font-weight:400!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper-head p:nth-of-type(4){font-weight:700!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-logo{left:49.7mm!important;top:19.3mm!important;width:11mm!important;height:16.5mm!important;object-fit:contain!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-meta{font-size:12pt!important;line-height:16pt!important;margin:5.3mm 0 0!important;padding:0 10.55mm 0 0!important;white-space:pre-line;text-align:right}'
      ,'.cargo-receipt[data-cargo-variant] .cr-meta .cr-in{min-width:0!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-meta-row{display:block}'
      ,'.cargo-receipt[data-cargo-variant] .cr-title{font-size:12pt!important;line-height:14pt!important;margin:5mm 0 2.25mm!important;font-weight:700!important;box-sizing:border-box;padding-left:13.6mm!important;text-underline-offset:4px!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-intro{font-size:12pt!important;line-height:19.2pt!important;margin:0 0 2mm 23mm!important;width:156mm;max-width:100%;padding:0!important;text-indent:12.3mm!important;text-align:left!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-lead{font-size:12pt!important;line-height:16.1pt!important;text-indent:22.4mm!important;margin:-.45mm 0 1mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-in{color:#000!important;caret-color:#000;background-color:transparent!important;border-radius:0!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-in:focus{background-color:transparent!important;box-shadow:0 0 0 1px #64748b!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-product-name .cr-in{background-color:transparent!important;border-radius:0!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror-wrap{position:relative;display:inline-block}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror{position:absolute;left:0;top:0;white-space:pre;pointer-events:none;z-index:1}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror .cr-mir-po-rest{text-decoration:underline double #000!important;text-decoration-thickness:1px;text-underline-offset:1.5px}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror.cr-mirror-po .cr-mir-strong{font-weight:700}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror .cr-mir-strong{color:#000}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror.cr-mirror-no .cr-mir-strong{font-weight:700}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror .cr-mir-rest{color:#000}'
      ,'.cargo-receipt[data-cargo-variant] .cr-mirror-wrap .cr-in{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:#000!important}'
      ,'@media print{.cargo-receipt[data-cargo-variant] .cr-in,.cargo-receipt[data-cargo-variant] .cr-in:focus{background-color:transparent!important;box-shadow:none!important}.cargo-receipt[data-cargo-variant] .cr-mirror-wrap .cr-in{visibility:hidden!important}.cargo-receipt[data-cargo-variant] .cr-mirror{visibility:visible!important}}'
      ,'.cargo-receipt[data-cargo-variant] .cr-intro .cr-in{color:#000!important;text-decoration:none!important}'
      ,'.cargo-receipt[data-cargo-variant] input.cr-in.cr-buyer{color:#000!important;font-weight:700!important;font-size:12pt!important;text-indent:-14.7mm!important;line-height:16.1pt!important;margin-top:.4mm!important}'
      ,'.cargo-receipt[data-cargo-variant] textarea.cr-in.cr-address{color:#000!important;font-weight:700!important;font-size:11.3pt!important;text-align:left!important;text-indent:0!important;margin:-1.2mm 0 -0.8mm 23mm!important;width:155mm!important;line-height:15.4pt!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-product-name{font-weight:400!important;padding:0!important;line-height:13pt!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-product-name.cr-product-premium{background:#ffff00!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-product-name.cr-product-regular{background:#ff0000!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-product-name.cr-product-gasoil{background:#808080!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper .cr-product-name .cr-in{color:#000!important;font-weight:400!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper .cr-remark .cr-in{color:#000!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper .cr-num{color:#000!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper .cr-num,.cargo-receipt[data-cargo-variant] .cr-paper .cr-num .cr-in{text-align:center!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper .cr-total-label{font-weight:700!important;color:#000!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper table{width:88%!important;position:relative;left:3.9mm;margin:2.75mm auto 0!important;border-collapse:collapse;table-layout:fixed}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper th,.cargo-receipt[data-cargo-variant] .cr-paper td{border:1px solid #bfbfbf!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper th:nth-child(1){width:23.1%!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper th:nth-child(2){width:25.1%!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper th:nth-child(3){width:23.5%!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper th:nth-child(4){width:13.8%!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper th:nth-child(5){width:14.5%!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper th{height:18.45mm!important;vertical-align:top!important;padding:0 1.5mm!important;font-weight:700!important;font-size:12pt!important;line-height:14.2pt!important;text-align:left;background:#fff!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper td{height:9.8mm!important;vertical-align:top!important;padding:0 1.5mm!important;font-size:12pt!important;line-height:12pt!important;font-weight:400!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(1) td{height:10.18mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(2) td{height:10.18mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(3) td{height:10.18mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(4) td{height:9.8mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(5) td{height:9.42mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(6) td{height:9.05mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr{background:#ffffff!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody td{background-color:#ffffff}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(odd) td{background-color:#f2f2f2}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody tr:nth-child(even) td:first-child{background-color:#f2f2f2}'
      ,'.cargo-receipt[data-cargo-variant] .cr-paper tbody td[rowspan]{background-color:#f2f2f2!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-sign-space{height:0!important;min-height:0!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-remark{margin:0 0 0 23mm!important;line-height:16.1pt!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-po{margin:3mm 0 0 23mm!important;line-height:16.1pt!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-po .cr-po-date-label{display:inline-block;margin-left:18.1mm}'
      ,'.cargo-receipt[data-cargo-variant] .cr-closing{font-size:11pt!important;line-height:14pt!important;margin:12.9mm 0 0 23mm!important}'
      ,'.cargo-receipt[data-cargo-variant] .cr-depot{font-size:11pt!important;line-height:14pt!important;margin:4mm 9.1mm 0 0!important;text-align:right}'
      // ---- per-depot geometry (same on screen and in print); each depot keeps its own original rhythm ----
      ,'.cargo-receipt[data-cargo-variant="PTT"] .cr-paper{padding-top:12.8mm!important;min-height:277mm!important}'
      ,'.cargo-receipt[data-cargo-variant="PTT"] .cr-logo{left:49.7mm!important;top:19.3mm!important}'
      ,'.cargo-receipt[data-cargo-variant="PTT"] .cr-closing{margin-top:8mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] .cr-paper{padding-top:11.5mm!important;min-height:277mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] .cr-logo{left:49.7mm!important;top:19.3mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] .cr-paper table{left:6.9mm!important;margin-top:3mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] textarea.cr-in.cr-address{width:166mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] .cr-remark{margin-top:1.4mm!important;margin-left:20mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] .cr-po{margin-top:2mm!important;margin-left:32.8mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] .cr-closing{margin-top:2.5mm!important;margin-left:20mm!important}'
      ,'.cargo-receipt[data-cargo-variant="IRPC"] .cr-paper .cr-depot{margin-right:7.3mm!important;margin-top:4mm!important}'
      ,'.cargo-receipt[data-cargo-variant="SPRC"] .cr-paper{padding-top:11.5mm!important;min-height:277mm!important}'
      ,'.cargo-receipt[data-cargo-variant="SPRC"] .cr-logo{left:49.7mm!important;top:19.3mm!important}'
      ,'.cargo-receipt[data-cargo-variant="SPRC"] .cr-paper table{margin-top:4mm!important}'
      ,'.cargo-receipt[data-cargo-variant="SPRC"] .cr-remark{margin-top:0mm!important}'
      ,'.cargo-receipt[data-cargo-variant="SPRC"] .cr-po{margin-top:4mm!important;margin-left:35.7mm!important}'
      ,'.cargo-receipt[data-cargo-variant="SPRC"] .cr-closing{margin-top:4.3mm!important}'
      ,'.cargo-receipt[data-cargo-variant="SPRC"] .cr-paper .cr-depot{margin-top:5mm!important}'
      ,'.cargo-receipt[data-cargo-variant="BSRC"] .cr-paper{padding-top:11.5mm!important;min-height:277mm!important}'
      ,'.cargo-receipt[data-cargo-variant="BSRC"] .cr-logo{left:49.7mm!important;top:19.3mm!important}'
      ,'.cargo-receipt[data-cargo-variant="BSRC"] .cr-paper table{margin-top:4.8mm!important}'
      ,'.cargo-receipt[data-cargo-variant="BSRC"] .cr-remark{margin-top:1.4mm!important}'
      ,'.cargo-receipt[data-cargo-variant="BSRC"] .cr-po{margin-top:4.3mm!important;margin-left:35.7mm!important}'
      ,'.cargo-receipt[data-cargo-variant="BSRC"] .cr-closing{margin-top:3.9mm!important}'
      ,'.cargo-receipt[data-cargo-variant="BSRC"] .cr-paper .cr-depot{margin-top:4mm!important}'
      // Print guard: plain paper, no highlight, one A4 portrait sheet; values print solid black once.
      ,'@media print{html,body{background:#fff!important}.cargo-receipt[data-cargo-variant] .cr-paper{min-height:276.2mm!important;height:auto!important;max-height:none!important;overflow:visible!important;background:#fff!important;break-inside:avoid;page-break-inside:avoid}.cargo-receipt[data-cargo-variant] .cr-layout,.cargo-receipt[data-cargo-variant] .tnld-paper{display:block!important;overflow:visible!important}.cargo-receipt[data-cargo-variant] .cr-form,.cargo-receipt[data-cargo-variant] .cr-toolbar{display:none!important}.cargo-receipt[data-cargo-variant] .cr-in,.cargo-receipt[data-cargo-variant] .cr-in:focus{background:transparent!important;background-color:transparent!important;box-shadow:none!important;outline:0!important;color:#000!important;-webkit-text-fill-color:#000!important;caret-color:transparent!important}.cargo-receipt[data-cargo-variant] .cr-mirror-wrap .cr-in{visibility:hidden!important}.cargo-receipt[data-cargo-variant] .cr-mirror{display:inline!important;visibility:visible!important;color:#000!important}}'
    ].join('\n');
    document.head.appendChild(css);
    if (!printHooksDone) {
      printHooksDone = true;
      global.addEventListener('beforeprint', function () {
        var host = document.querySelector('.cargo-receipt');
        var sec = document.getElementById('screen-cargo');
        if (!host || (sec && sec.hidden)) { var stale = document.getElementById('cargo-a4-page'); if (stale) stale.remove(); return; }
        var page = document.getElementById('cargo-a4-page');
        if (!page) { page = el('style'); page.id = 'cargo-a4-page'; document.head.appendChild(page); }
        page.textContent = '@page{size:A4 portrait;margin:10mm}';
      });
      global.addEventListener('afterprint', function () {
        var page = document.getElementById('cargo-a4-page'); if (page) page.remove();
      });
    }
  }

  function mount(root) {
    style();
    root.classList.add('cargo-receipt');
    root.textContent = '';
    var requested = new URLSearchParams(global.location.search).get('variant');
    var initialId = ORDER.indexOf(requested) >= 0 ? requested : 'PTT';
    var state = { id: initialId, doc: blankState(initialId), editingId: null };
    var toolbar = el('div', 'cr-toolbar');
    root.appendChild(toolbar);
    var layout = el('div', 'cr-layout');
    root.appendChild(layout);
    var paper = el('div', 'tnld-paper cr-paper');
    layout.appendChild(paper);
    var form = el('div', 'cr-form');
    layout.appendChild(form);

    var paperRefs = {};
    function text(parent, cls, value) { parent.appendChild(el('p', cls, value)); }
    function fitPaper() {
      var w = layout.clientWidth;
      if (!w) return;
      paper.style.setProperty('--cr-zoom', String(w >= 718 ? 1 : Math.max(0.3, (w - 2) / 718)));
    }
    global.addEventListener('resize', fitPaper);
    // Overlay mirror: the real input stays editable (value/state/form/tests untouched) while coloured spans paint it.
    function paintMirror(inp) {
      var m = inp && inp.__mirror; if (!m) return;
      var kind = inp.__mirrorKind || 'no', v = inp.value || '', red = v, rest = '', i;
      if (kind === 'no') { i = v.indexOf('/'); if (i >= 0) { red = v.slice(0, i + 1); rest = v.slice(i + 1); } }
      else if (kind === 'po') { i = v.indexOf(' '); if (i >= 0) { red = v.slice(0, i); rest = v.slice(i); } }
      m.textContent = '';
      if (red) m.appendChild(el('span', 'cr-mir-strong', red));
      if (rest) {
        if (kind === 'po') {
          var lead = /^\s+/.exec(rest); if (lead) { m.appendChild(document.createTextNode(lead[0])); rest = rest.slice(lead[0].length); }
          if (rest) m.appendChild(el('span', 'cr-mir-rest cr-mir-po-rest', rest));
        } else m.appendChild(el('span', 'cr-mir-rest', rest));
      }
    }
    function paperMirror(parent, cls, value, key, kind) {
      var wrap = el('span', 'cr-mirror-wrap');
      parent.appendChild(wrap);
      var m = el('span', 'cr-mirror cr-mirror-' + kind); m.setAttribute('aria-hidden', 'true');
      wrap.appendChild(m);
      var inp = paperInput(wrap, cls, value, key);
      inp.__mirror = m; inp.__mirrorKind = kind; paintMirror(inp);
      return inp;
    }
    // Inputs drawn straight on the paper: same font, no box, so the sheet still looks like the original.
    function paperInput(parent, cls, value, key) {
      var inp = el('input', 'cr-in' + (cls ? ' ' + cls : ''));
      inp.type = 'text'; inp.value = value === undefined || value === null ? '' : String(value);
      inp.autocomplete = 'off'; inp.spellcheck = false;
      if (key) { inp.setAttribute('data-cr-key', key); paperRefs[key] = inp; }
      inp.addEventListener('input', function () {
        if (key && key.indexOf('pname-') === 0) inp.size = Math.max(4, inp.value.length + 2);
        if (key === 'location') inp.size = Math.max(6, inp.value.length + 1);
        if (key === 'no' || key === 'date') inp.size = Math.max(10, inp.value.length + 1);
        if (key === 'poNo') inp.size = Math.max(14, inp.value.length + 1);
        if (key === 'poDate') inp.size = Math.max(8, inp.value.length + 1);
        if (key === 'remark') {
          var prefix = inp.getAttribute('data-cr-prefix') || '';
          state.doc.remark = prefix + inp.value;
          if (formRefs.remark && document.activeElement !== formRefs.remark) formRefs.remark.value = state.doc.remark;
          syncPaper('remark');
        } else { paintMirror(inp); setPaperValue(key, inp.value); }
      });
      parent.appendChild(inp); return inp;
    }
    function autoSize(area) {
      if (!area || area.tagName !== 'TEXTAREA') return;
      area.style.height = 'auto';
      var h = area.scrollHeight;
      if (h) area.style.height = h + 'px';
    }
    function setPaperValue(key, value) {
      var d = state.doc;
      if (key.indexOf('litres-') === 0) d.products[Number(key.split('-')[1])].litres = value;
      else if (key.indexOf('price-') === 0) d.products[Number(key.split('-')[1])].price = value;
      else if (key.indexOf('pname-') === 0) d.products[Number(key.split('-')[1])].name = value;
      else if (key === 'buyer') d.supplier[0] = value;
      else d[key] = value;
      syncPaper(key);
    }
    function qtyText(n) {
      return n === null ? '' : n.toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
    function refreshTotals() {
      var d = state.doc, totals = docTotals(d.products);
      d.products.forEach(function (product, i) {
        var q = number(product.litres), p = number(product.price), cell = paperRefs['amount-' + i];
        if (cell) cell.textContent = q === null || p === null ? '' : money(Math.round(q * p * 100) / 100);
      });
      var lit = totals.litres === null ? '' : qtyText(totals.litres);
      var amt = totals.counted ? money(totals.cents / 100) : '';
      if (paperRefs.totalProduct) paperRefs.totalProduct.textContent = amt;
      if (paperRefs.totalGrand) paperRefs.totalGrand.textContent = amt;
      if (paperRefs.totalProductLitres) paperRefs.totalProductLitres.textContent = lit;
      if (paperRefs.totalGrandLitres) paperRefs.totalGrandLitres.textContent = lit;
      if (sumEls.length) { sumEls[0].textContent = 'Total Product = ' + amt + (lit ? '  (' + lit + ' L)' : ''); sumEls[1].textContent = 'Grand Total = ' + amt + (lit ? '  (' + lit + ' L)' : ''); }
    }
    // Two-way live sync: typing on the paper or in the form updates both without rebuilding the paper (keeps focus/caret).
    function syncPaper() {
      var d = state.doc;
      ['no', 'date', 'poNo', 'poDate'].forEach(function (k) {
        var p = paperRefs[k]; if (!p || document.activeElement === p) return;
        var v = d[k] || ''; if (p.value !== v) { p.value = v; var base = k === 'poNo' ? 14 : (k === 'poDate' ? 8 : 10); p.size = Math.max(base, String(v).length + 1); }
        paintMirror(p);
      });
      if (paperRefs.location && document.activeElement !== paperRefs.location) { var lv = d.location || 'Thanaleng'; if (paperRefs.location.value !== lv) { paperRefs.location.value = lv; paperRefs.location.size = Math.max(6, lv.length + 1); } }
      if (paperRefs.buyer && document.activeElement !== paperRefs.buyer) paperRefs.buyer.value = d.supplier[0] || '';
      if (paperRefs.address && document.activeElement !== paperRefs.address) { var av = d.supplier.slice(1).join('\n'); if (paperRefs.address.value !== av) { paperRefs.address.value = av; autoSize(paperRefs.address); } }
      var ri = paperRefs.remark;
      if (ri && document.activeElement !== ri) { var prefix = ri.getAttribute('data-cr-prefix') || ''; var s = d.remark || ''; ri.value = prefix && s.indexOf(prefix) === 0 ? s.slice(prefix.length) : s; }
      d.products.forEach(function (prod, i) {
        ['litres', 'price'].forEach(function (k) { var p = paperRefs[k + '-' + i]; if (p && document.activeElement !== p) p.value = prod[k] || ''; });
      });
      Object.keys(formRefs).forEach(function (k) {
        var f = formRefs[k]; if (!f || document.activeElement === f) return;
        var v;
        if (k.indexOf('litres-') === 0) v = d.products[Number(k.split('-')[1])].litres || '';
        else if (k.indexOf('price-') === 0) v = d.products[Number(k.split('-')[1])].price || '';
        else if (k.indexOf('pname-') === 0) { var fn = d.products[Number(k.split('-')[1])].name || ''; v = fn === 'Regular' && state.id === 'IRPC' ? 'Regular 91' : fn; }
        else if (k.indexOf('supplier-') === 0) v = d.supplier[Number(k.split('-')[1])] || '';
        else if (k === 'location') v = d.location || 'Thanaleng';
        else v = d[k] || '';
        if (f.value !== v) f.value = v;
      });
      d.products.forEach(function (prod, i) {
        var pn = paperRefs['pname-' + i];
        if (pn && document.activeElement !== pn) {
          var nm = prod.name === 'Regular' && state.id === 'IRPC' ? 'Regular 91' : (prod.name || '');
          if (pn.value !== nm) { pn.value = nm; pn.size = Math.max(4, nm.length + 2); }
        }
      });
      refreshTotals();
    }
    global.__crSync = syncPaper;

    function renderPaper() {
      var d = state.doc;
      paperRefs = {};
      root.setAttribute('data-cargo-variant', state.id);
      paper.textContent = '';
      var head = el('div', 'cr-paper-head');
      var logo = el('img', 'cr-logo'); logo.src = 'assets/logos/pvoil-cargo.jpg'; logo.alt = 'PVOIL'; head.appendChild(logo);
      text(head, null, 'ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ');
      text(head, null, 'ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະພາບ ວັດທະນາຖາວອນ');
      text(head, null, '****************');
      text(head, 'cr-company', 'ບໍລິສັດ ເປໂຕຣຫວຽດນາມ ອອຍ ລາວ ຈໍາກັດ');
      text(head, 'cr-company', 'PETROVIETNAM OIL LAO CO.,LTD.');
      text(head, null, 'Member of Petrovietnam Oil Coperation');
      text(head, null, '143 Sithan Road, P.O Box 153, Vientiane, Lao P.D.R');
      text(head, null, 'Tel: (856 021)-214142, 212842, Fax: (856 021)-215605');
      paper.appendChild(head);
      // No:/Date: can be typed directly on the paper (and mirrored in the side form).
      var metaEl = el('div', 'cr-meta');
      var noRow = el('div', 'cr-meta-row'); noRow.appendChild(document.createTextNode('No: '));
      var noIn = paperMirror(noRow, null, d.no, 'no', 'no'); noIn.size = Math.max(10, (d.no || '').length + 1); noIn.setAttribute('aria-label', 'Cargo document number'); metaEl.appendChild(noRow);
      var dateRow = el('div', 'cr-meta-row'); dateRow.appendChild(document.createTextNode('Date: '));
      var dateIn = paperInput(dateRow, null, d.date, 'date'); dateIn.size = Math.max(10, (d.date || '').length + 1); dateIn.setAttribute('aria-label', 'Cargo document date'); metaEl.appendChild(dateRow);
      paper.appendChild(metaEl);
      text(paper, 'cr-title', 'CARGO RECEIPT CERTIFICATE');
      var intro = el('p', 'cr-intro');
      intro.appendChild(document.createTextNode('We, the undersigned, acting on behalf of PETROVIETNAM OIL LAO declare having received the goods ordered in good condition in '));
      var locIn = paperInput(intro, null, d.location || 'Thanaleng', 'location'); locIn.size = Math.max(6, (d.location || 'Thanaleng').length + 1); locIn.setAttribute('aria-label', 'Depot location');
      intro.appendChild(document.createTextNode(' Depot, LAO P.D.R from'));
      paper.appendChild(intro);
      // Supplier block: name + address/contact lines are typed straight on the paper (or in the form).
      var buyer = paperInput(paper, 'cr-buyer', d.supplier[0] || '', 'buyer'); buyer.setAttribute('aria-label', 'Supplier name'); paperRefs.buyer = buyer;
      var addr = document.createElement('textarea');
      addr.className = 'cr-in cr-address'; addr.rows = Math.max(1, d.supplier.length - 1); addr.value = d.supplier.slice(1).join('\n'); addr.spellcheck = false;
      addr.setAttribute('data-cr-key', 'address'); addr.setAttribute('aria-label', 'Supplier address and contact');
      addr.addEventListener('input', function () {
        state.doc.supplier = [state.doc.supplier[0] || ''].concat(addr.value.split('\n'));
        autoSize(addr);
        var formCount = Object.keys(formRefs).filter(function (k) { return k.indexOf('supplier-') === 0; }).length;
        if (formCount !== state.doc.supplier.length) renderForm();
        syncPaper('address');
      });
      paperRefs.address = addr; paper.appendChild(addr); autoSize(addr);
      text(paper, 'cr-lead', 'The Description of goods is as follow:');

      var table = el('table', 'p-grid');
      var thead = el('thead'), hrow = el('tr');
      ['LOCATION', 'DESCRIPTION', 'QUANTITIES IN LITRS', 'Unit Price| (USD)', 'Amount| (USD)'].forEach(function (label) {
        var th = el('th'); label.split('|').forEach(function (part, i) { if (i) th.appendChild(el('br')); th.appendChild(document.createTextNode(part)); }); hrow.appendChild(th);
      });
      thead.appendChild(hrow); table.appendChild(thead);
      var body = el('tbody');
      d.products.forEach(function (product, index) {
        var row = el('tr');
        if (index === 0) row.appendChild(el('td', null, 'PVO-TNLD')).rowSpan = d.products.length + 2;
        var desc = el('td');
        var productName = product.name === 'Regular' && state.id === 'IRPC' ? 'Regular 91' : product.name;
        var chip = el('span', 'cr-product-name cr-product-' + String(product.name || '').toLowerCase().replace(/[^a-z]+/g, '-'));
        var pn = paperInput(chip, 'cr-pname', productName, 'pname-' + index); pn.size = Math.max(4, productName.length + 2); pn.setAttribute('aria-label', 'Product description ' + (index + 1));
        desc.appendChild(chip); row.appendChild(desc);
        var litresCell = el('td', 'cr-num'); var litresIn = paperInput(litresCell, null, product.litres, 'litres-' + index);
        litresIn.inputMode = 'decimal'; litresIn.setAttribute('aria-label', productName + ' litres'); row.appendChild(litresCell);
        var priceCell = el('td', 'cr-num'); var priceIn = paperInput(priceCell, null, product.price, 'price-' + index);
        priceIn.inputMode = 'decimal'; priceIn.setAttribute('aria-label', productName + ' unit price USD'); row.appendChild(priceCell);
        var amtCell = el('td', 'cr-num'); paperRefs['amount-' + index] = amtCell; row.appendChild(amtCell);
        body.appendChild(row);
      });
      function totalRow(label, refKey) {
        var row = el('tr', 'p-total');
        row.appendChild(el('td', 'cr-total-label', label));
        var qCell = el('td', 'cr-num'); paperRefs[refKey + 'Litres'] = qCell; row.appendChild(qCell);
        row.appendChild(el('td', null, ''));
        var val = el('td', 'cr-num'); paperRefs[refKey] = val; row.appendChild(val);
        return row;
      }
      body.appendChild(totalRow('Total Product =', 'totalProduct'));
      body.appendChild(totalRow('Grand Total =', 'totalGrand'));
      table.appendChild(body); paper.appendChild(table);
      var remark = el('p', 'cr-remark');
      var remarkText = d.remark || 'Remark: Cargo Receipt for PVO-TNLD';
      var colon = remarkText.indexOf(':');
      if (colon >= 0) {
        var prefix = remarkText.slice(0, colon + 1);
        remark.appendChild(el('span', 'cr-remark-label', prefix));
        var remarkIn = paperInput(remark, null, remarkText.slice(colon + 1), 'remark');
        remarkIn.setAttribute('data-cr-prefix', prefix); remarkIn.setAttribute('aria-label', 'Remark');
      } else {
        var remarkIn2 = paperInput(remark, null, remarkText, 'remark'); remarkIn2.setAttribute('aria-label', 'Remark');
      }
      paper.appendChild(remark);
      var po = el('p', 'cr-po');
      po.appendChild(document.createTextNode(state.id === 'PTT' ? 'As per Purchase orders No: ' : 'As per Purchase order No: '));
      var poIn = paperMirror(po, null, d.poNo, 'poNo', 'po'); poIn.size = Math.max(14, (d.poNo || '').length + 1); poIn.setAttribute('aria-label', 'Purchase order no');
      if (state.id === 'PTT') po.appendChild(el('span', 'cr-po-date-label', 'Date: ')); else po.appendChild(document.createTextNode('   Date: '));
      var poDateIn = paperInput(po, 'cr-in-date', d.poDate, 'poDate'); poDateIn.size = Math.max(8, (d.poDate || '').length + 1); poDateIn.setAttribute('aria-label', 'PO date');
      paper.appendChild(po);
      text(paper, 'cr-closing', 'We acknowledge receipt and confirmation on PVOIL’s good receipt.');
      var signSpace = el('div', 'cr-sign-space');
      signSpace.setAttribute('aria-hidden', 'true');
      paper.appendChild(signSpace);
      text(paper, 'cr-depot', 'THANALENG DEPOT');
      refreshTotals();
      fitPaper();
    }

    function renderForm() {
      formRefs = {}; sumEls = [];
      form.textContent = '';
      form.appendChild(el('h2', null, 'Cargo Receipt · ' + state.id));
      var grid = el('div', 'cr-grid');
      addField(grid, 'Doc no', state.doc.no, function (v) { state.doc.no = v; }, false, 'no');
      addField(grid, 'Date', state.doc.date, function (v) { state.doc.date = v; }, false, 'date');
      addField(grid, 'Purchase order no', state.doc.poNo, function (v) { state.doc.poNo = v; }, false, 'poNo');
      addField(grid, 'PO date', state.doc.poDate, function (v) { state.doc.poDate = v; }, false, 'poDate');
      addField(grid, 'Depot location', state.doc.location || 'Thanaleng', function (v) { state.doc.location = v; }, false, 'location');
      form.appendChild(grid);
      form.appendChild(el('h3', null, 'Supplier block'));
      state.doc.supplier.forEach(function (value, index) {
        addField(form, 'Supplier line ' + (index + 1), value, function (v) { state.doc.supplier[index] = v; }, false, 'supplier-' + index);
      });
      form.appendChild(el('h3', null, 'Products'));
      state.doc.products.forEach(function (product, index) {
        var row = el('div', 'cr-product');
        addField(row, 'Description', product.name === 'Regular' && state.id === 'IRPC' ? 'Regular 91' : product.name, function (v) { product.name = v; }, false, 'pname-' + index);
        addField(row, 'Litres', product.litres, function (v) { product.litres = v; }, false, 'litres-' + index);
        addField(row, 'Unit price USD', product.price, function (v) { product.price = v; }, false, 'price-' + index);
        form.appendChild(row);
      });
      addField(form, 'Remark', state.doc.remark, function (v) { state.doc.remark = v; }, true, 'remark');
      recordBook(form, state.doc, function () { renderForm(); renderPaper(); }, function () { renderForm(); renderPaper(); });
      var totals = docTotals(state.doc.products), sumAmt = totals.counted ? money(totals.cents / 100) : '', sumLit = totals.litres === null ? '' : qtyText(totals.litres);
      var summary = el('div', 'cr-sum');
      summary.appendChild(el('span', null, 'Total Product / Grand Total = sum of QUANTITIES IN LITRS (' + sumLit + ') and sum of Amount (USD) (' + sumAmt + ')'));
      var b1 = el('b', null, 'Total Product = ' + sumAmt + (sumLit ? '  (' + sumLit + ' L)' : ''));
      var b2 = el('b', null, 'Grand Total = ' + sumAmt + (sumLit ? '  (' + sumLit + ' L)' : ''));
      summary.appendChild(b1); summary.appendChild(b2); sumEls = [b1, b2];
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
            if (!state.doc.location) state.doc.location = 'Thanaleng';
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
    function docTotals(products) {
      var litres = null, cents = 0, counted = 0;
      products.forEach(function (product) {
        var q = number(product.litres), price = number(product.price);
        if (q !== null) litres = (litres || 0) + q;
        if (q !== null && price !== null) { cents += Math.round(q * price * 100); counted++; }
      });
      return { litres: litres, cents: cents, counted: counted };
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
    var hint = el('span', 'cr-hint', 'ຂໍ້ຄວາມສີແດງ = ຂໍ້ມູນທີ່ພິມແກ້ໄດ້ · ພິມໃສ່ໃນເຈ້ຍໄດ້ເລີຍ ຫຼື ແກ້ໃນຟອມທາງລຸ່ມ');
    toolbar.appendChild(hint);
    renderForm(); renderPaper();
  }

  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({ id: 'cargo', label: 'Cargo Receipt', storeKind: 'cargo', mount: mount, unmount: function () {} });
})(window);
