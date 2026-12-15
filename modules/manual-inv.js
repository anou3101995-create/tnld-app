(function (g) {
  'use strict';
  var styleDone = false;
  function e(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function blank() {
    return {
      customer: '', date: '', time: '', plate: '', issuedBy: '', driver: '', seal: '', receiver: '', comment: '',
      products: [
        { qty: '', name: '', type: 'Super 95', remark: '' },
        { qty: '', name: '', type: 'Regular 91', remark: '' },
        { qty: '', name: '', type: 'Diesel', remark: '' }
      ]
    };
  }
  function styles() {
    if (styleDone || document.getElementById('manual-inv-r19-style')) return;
    styleDone = true;
    var s = e('style'); s.id = 'manual-inv-r19-style';
    s.textContent = [
      '.manual-module .manual-paper{position:relative;display:flex;flex-direction:column;box-sizing:border-box;width:190mm;max-width:190mm;min-height:275mm;margin:0 auto;padding:8mm 10mm 7mm;font:9pt/1.28 "Times New Roman",serif;color:#111;background:#fff}',
      '.manual-module .mi-letterhead{display:grid;grid-template-columns:23mm 1fr auto;gap:3mm;align-items:center;color:#28618f;font-weight:700;min-height:24mm}',
      '.manual-module .mi-logo{width:21mm;height:22mm;object-fit:contain}.manual-module .mi-head-en{font-size:9pt;white-space:nowrap}.manual-module .mi-head-lo{font-size:10pt}.manual-module .mi-code{font-size:8pt;white-space:nowrap;font-weight:400}',
      '.manual-module .mi-rule-blue{border-top:1px dashed #28618f;margin:0 0 2mm}',
      '.manual-module .mi-title{text-align:center;font-weight:700;text-decoration:underline;font-size:12pt;margin:0 0 5mm}',
      '.manual-module .mi-depot{text-align:center;font-weight:700;margin:0 0 3mm}',
      '.manual-module .mi-details{margin:0 0 3mm;line-height:1.45}.manual-module .mi-details p{margin:1mm 0}',
      '.manual-module .mi-section{font-size:9.5pt;font-weight:700;text-decoration:underline;margin:2mm 0}',
      '.manual-module .mi-table{width:100%;border-collapse:collapse;table-layout:fixed;margin:2mm 0 4mm;font-size:8.3pt}',
      '.manual-module .mi-table col:nth-child(1){width:7%}.manual-module .mi-table col:nth-child(2){width:17%}.manual-module .mi-table col:nth-child(3){width:17%}.manual-module .mi-table col:nth-child(4){width:17%}.manual-module .mi-table col:nth-child(5){width:21%}.manual-module .mi-table col:nth-child(6){width:21%}',
      '.manual-module .mi-table th,.manual-module .mi-table td{border:1px solid #111;padding:1.5mm 1mm;vertical-align:middle;height:6mm}',
      '.manual-module .mi-table thead th{text-align:center;font-weight:400;height:8mm}.manual-module .mi-table tbody td:first-child{text-align:center}.manual-module .mi-table tbody td{text-align:center}',
      '.manual-module .mi-section-rule{height:0;border:0;border-top:2px solid #111;box-shadow:0 2px 1px #555;margin:3mm 0}',
      '.manual-module .mi-depot-sign{display:grid;grid-template-columns:1fr 1fr;gap:2mm 15mm;min-height:18mm}',
      '.manual-module .mi-depot-sign p{margin:1mm 0}.manual-module .mi-sign-line{height:6mm;border-bottom:1px dotted #333;margin:0 0 1mm}.manual-module .mi-right{text-align:right}',
      '.manual-module .mi-reasons{display:grid;grid-template-columns:1fr 1.4fr;gap:8mm;align-items:start;margin:4mm 0 2mm}.manual-module .mi-reason-heading{text-decoration:underline;font-weight:700}.manual-module .mi-reason-options{display:grid;grid-template-columns:1fr 1fr;gap:2mm 8mm}',
      '.manual-module .mi-check{display:inline-block;width:5mm;height:5mm;border:1px solid #111;vertical-align:middle;margin-right:2mm}',
      '.manual-module .mi-comments{margin:2mm 0}.manual-module .mi-explainer{color:#1474a7;font-style:italic;text-decoration:underline;font-weight:700;margin:2mm 0}',
      '.manual-module .mi-seal{color:#b42318;font-weight:700;margin:2mm 0}.manual-module .mi-customer-lines{display:grid;grid-template-columns:1fr 1fr;gap:2mm 12mm;margin-top:2mm}',
      '.manual-module .mi-customer-lines p{margin:1mm 0;white-space:nowrap}.manual-module .mi-footer{color:#b6cde0;text-align:center;font-size:7pt;margin-top:auto;padding-top:7mm}',
      '.manual-module .mi-form{max-width:210mm;margin:12px auto;background:#fff;border:1px solid #d9e0e7;border-radius:8px;padding:16px}.manual-module .manual-fields{display:grid;grid-template-columns:1fr 1fr;gap:9px 12px}',
      '@media print{.manual-module .doc-layout{display:block}.manual-module .mi-form{display:none!important}.manual-module .manual-paper{width:190mm!important;max-width:none!important;min-height:0!important;height:auto!important;zoom:.98;padding:6mm 10mm 5mm!important;margin:0 auto!important;box-shadow:none!important}.manual-module .mi-footer{margin-top:auto}}',
      '@media(max-width:700px){.manual-module .manual-paper{width:100%;min-height:0;padding:12px}.manual-module .mi-letterhead{grid-template-columns:18mm 1fr}.manual-module .mi-logo{width:17mm}.manual-module .mi-code{grid-column:2}.manual-module .mi-table{font-size:7pt}.manual-module .mi-reasons{grid-template-columns:1fr;gap:2mm}.manual-module .mi-customer-lines{grid-template-columns:1fr}.manual-module .mi-customer-lines p{white-space:normal}}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function mount(root) {
    styles();
    var s = { doc: blank(), id: null };
    root.className = 'manual-module';
    root.innerHTML = '<div class="doc-layout"><div class="manual-paper tnld-paper"></div><section class="doc-form mi-form"><h2>Manual Inv · editable fields</h2><div class="manual-fields"></div><div class="form-actions"><button class="btn primary save">Save</button><button class="btn print">Print / PDF</button><button class="btn reset">Reset</button></div><div class="saved"></div></section></div>';
    var paper = root.querySelector('.manual-paper'), form = root.querySelector('.manual-fields');
    function field(label, key) {
      var l = e('label', 'field'); l.appendChild(e('span', null, label));
      var i = e('input'); i.value = s.doc[key] || '';
      i.oninput = function () { s.doc[key] = i.value; render(); };
      l.appendChild(i); form.appendChild(l);
    }
    function render() {
      paper.innerHTML = '';
      var head = e('div', 'mi-letterhead');
      var logo = e('img', 'mi-logo'); logo.src = 'assets/logos/pvoil-invoice-mark.png'; logo.alt = 'PetroVietnam PV OIL'; head.appendChild(logo);
      var names = e('div'); names.appendChild(e('div', 'mi-head-lo', 'ບໍລິສັດ ເປໂຕຣຫວຽດນາມ ອອຍ ລາວ ຈໍາໜ່າຍພາຍໃນ ຈໍາກັດຜູ້ດຽວ'));
      names.appendChild(e('div', 'mi-head-en', 'PETROVIETNAM OIL LAO PETROLEUM DOMESTIC TRADING SOLE CO.,LTD'));
      head.appendChild(names); head.appendChild(e('div', 'mi-code', 'Code TNLD'));
      paper.appendChild(head); paper.appendChild(e('div', 'mi-rule-blue'));
      paper.appendChild(e('div', 'mi-title', 'ບົງມື / MANUAL INVOICE'));
      paper.appendChild(e('div', 'mi-depot', 'ສາງນ້ຳມັນ ເປໂຕຣຫວຽດນາມ ອອຍ ລາວ: ທ່ານາແລ້ງ / PVOIL LAO THANALENG DEPOT'));
      var details = e('div', 'mi-details');
      details.appendChild(e('p', null, 'ຊື່ລູກຄ້າ Customer’s name: ' + (s.doc.customer || '')));
      details.appendChild(e('p', null, 'ສົ່ງສິນຄ້າວັນທີ Delivered date: ' + (s.doc.date || '') + '   ເວລາເຕີມ Time Load: ' + (s.doc.time || '')));
      details.appendChild(e('p', null, 'ທະບຽນລົດຂົນສົ່ງ Truck’s License plate: ' + (s.doc.plate || '')));
      paper.appendChild(details);
      paper.appendChild(e('h3', 'mi-section', 'ລາຍລະອຽດຂອງປະເພດສິນຄ້າທີ່ຈັດສົ່ງແກ່ລູກຄ້າ / Product delivery detail'));
      var table = e('table', 'mi-table');
      table.innerHTML = '<colgroup><col><col><col><col><col><col></colgroup>';
      var thead = e('thead'), row1 = e('tr'), row2 = e('tr');
      var no = e('th', null, 'ລຳດັບ / No'); no.rowSpan = 2; row1.appendChild(no);
      var description = e('th', null, 'ລາຍລະອຽດຂອງປະເພດສິນຄ້າ / Product description'); description.colSpan = 3; row1.appendChild(description);
      var lubricant = e('th', null, 'ຊື່ປະເພດນ້ຳມັນເຄື່ອງ / Lubricant'); lubricant.rowSpan = 2; row1.appendChild(lubricant);
      var remark = e('th', null, 'ໝາຍເຫດ / Remark'); remark.rowSpan = 2; row1.appendChild(remark);
      [['ແອັດຊັງພິເສດ (Super 95)', 'Super 95'], ['ແອັດຊັງ (Regular 91)', 'Regular 91'], ['ກາຊວນ (Diesel)', 'Diesel']].forEach(function (h) { row2.appendChild(e('th', null, h[0])); });
      thead.appendChild(row1); thead.appendChild(row2); table.appendChild(thead);
      var body = e('tbody'), products = s.doc.products.slice(0, 5);
      while (products.length < 5) products.push({ qty: '', name: '', type: '', remark: '' });
      products.forEach(function (p, i) {
        var tr = e('tr'); tr.appendChild(e('td', null, String(i + 1)));
        var type = String(p.type || '').toLowerCase();
        ['super', 'regular', 'diesel'].forEach(function (key) { tr.appendChild(e('td', null, type.indexOf(key) >= 0 ? (p.qty || p.name || '') : '')); });
        tr.appendChild(e('td', null, type.indexOf('lub') >= 0 ? (p.name || p.qty || '') : ''));
        tr.appendChild(e('td', null, p.remark || ''));
        body.appendChild(tr);
      });
      table.appendChild(body); paper.appendChild(table); paper.appendChild(e('hr', 'mi-section-rule'));
      paper.appendChild(e('h3', 'mi-section', 'ສຳລັບຫ້ອງການ ທ່ານາແລ້ງ / Depot part'));
      var depot = e('div', 'mi-depot-sign'), issue = e('div');
      issue.appendChild(e('p', null, 'ອອກບົງມືໂດຍ Issued by: ' + (s.doc.issuedBy || ''))); issue.appendChild(e('div', 'mi-sign-line'));
      depot.appendChild(issue);
      var driver = e('div'); driver.appendChild(e('p', 'mi-right', 'ຊື່ພະນັກງານຂັບລົດ Driver’s name: ' + (s.doc.driver || '')));
      driver.appendChild(e('p', 'mi-right', 'ລາຍເຊັນພະນັກງານຂັບລົດ Driver’s signed: ............................'));
      depot.appendChild(driver); paper.appendChild(depot); paper.appendChild(e('hr', 'mi-section-rule'));
      var reasons = e('div', 'mi-reasons');
      var reasonTitle = e('div'); reasonTitle.appendChild(e('div', 'mi-reason-heading', 'ຫົວຂໍ້ອອກບົງມື')); reasonTitle.appendChild(e('div', null, 'Why use the MI?')); reasons.appendChild(reasonTitle);
      var options = e('div', 'mi-reason-options');
      ['ລູກຄ້າສັ່ງດ່ວນ Urgent order', 'ບັນຫາທາງ ບ/ສ Cause of company', 'ບັນຫາຈາກລະບົບຄອມພິວເຕີ Cause of Computer', 'ອື່ນໆ Other'].forEach(function (label) { var line = e('div'); line.appendChild(e('span', 'mi-check')); line.appendChild(document.createTextNode(label)); options.appendChild(line); });
      reasons.appendChild(options); paper.appendChild(reasons);
      paper.appendChild(e('p', 'mi-comments', 'ອະທິບາຍເຫດຜົນຂອງການອອກບົງມື Comments on reasons: ' + (s.doc.comment || '')));
      paper.appendChild(e('p', 'mi-explainer', 'ບົງມືນີ້ ແມ່ນໃຊ້ແທນ ໃບຢັ້ງຢືນ ການຮັບນ້ຳມັນ (This manual invoice is apply for products received)'));
      paper.appendChild(e('p', 'mi-seal', 'ໝາຍເລກຫອຍ Seal No:  ' + (s.doc.seal || '')));
      paper.appendChild(e('hr', 'mi-section-rule'));
      paper.appendChild(e('h3', 'mi-section', 'ສຳລັບລູກຄ້າ / Customer part'));
      paper.appendChild(e('p', null, 'ຢັ້ງຢືນໄດ້ຮັບສິນຄ້າຄົບຖ້ວນຕາມຈຳນວນແລ້ວ Product confirmation.'));
      var cust = e('div', 'mi-customer-lines');
      [
        'ຊື່ຜູ້ຮັບສິນຄ້າ Receiver’s name: ' + (s.doc.receiver || '') + ' ............................',
        'ຊື່ຜູ້ຂັບລົດ Driver’s name: ............................',
        'ລາຍເຊັນ Signed: ........................................',
        'ລາຍເຊັນຜູ້ຂັບລົດ Driver’s signed: ............................',
        'ວັນທີ Date: ..............................................',
        'ວັນທີ Date: ..............................................'
      ].forEach(function (x) { cust.appendChild(e('p', null, x)); });
      paper.appendChild(cust);
      paper.appendChild(e('div', 'mi-footer', '143 SITHANE ROAD VIENTIANE CAPITAL  LAO PDR, PO BOX 153  TEL: 021-214142  FAX: 021-215605'));
    }
    function drawForm() {
      form.innerHTML = '';
      [['Customers name','customer'],['Delivered date','date'],['Time Load','time'],['Trucks License plate','plate'],['Issued by','issuedBy'],['Drivers name','driver'],['Seal No','seal'],['Receivers name','receiver'],['Comments on reasons','comment']].forEach(function (x) { field(x[0], x[1]); });
      s.doc.products.forEach(function (p, i) {
        [['Product '+(i+1)+' description','name'],['Fuel type '+(i+1),'type'],['Quantity '+(i+1),'qty'],['Remark '+(i+1),'remark']].forEach(function (x) {
          var l = e('label','field'); l.appendChild(e('span',null,x[0])); var input = e('input'); input.value = p[x[1]] || '';
          input.oninput = function () { p[x[1]] = input.value; render(); }; l.appendChild(input); form.appendChild(l);
        });
      });
    }
    function saved() {
      var box = root.querySelector('.saved'); box.innerHTML = '<h3>Saved documents</h3>';
      g.TNLDStore.list('manual').forEach(function (d) { var b = e('button','btn','Open '+(d.date||'manual')); b.onclick = function () { s.doc = JSON.parse(JSON.stringify(d)); s.id = d.id; drawForm(); render(); }; box.appendChild(b); });
    }
    root.querySelector('.save').onclick = function () { var d = JSON.parse(JSON.stringify(s.doc)); if (s.id) d.id = s.id; g.TNLDStore.save('manual',d); saved(); };
    root.querySelector('.print').onclick = function () { g.print(); };
    root.querySelector('.reset').onclick = function () { s.doc = blank(); s.id = null; drawForm(); render(); };
    drawForm(); render(); saved();
  }
  g.TNLD_MODULES = g.TNLD_MODULES || [];
  g.TNLD_MODULES.push({ id: 'manual', mount: mount });
})(window);
