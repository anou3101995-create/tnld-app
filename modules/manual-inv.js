(function (g) {
  'use strict';
  /* Manual Invoice rebuilt 1:1 from the Owner's original
     "Manual Inv 30.09.19.docx" (A4 portrait, 595.44 x 841.68 pt).
     Every coordinate below is taken from the rendered original. */
  var styleDone = false;
  var SAY = '"Saysettha OT","Phetsarath OT",sans-serif';
  var BLUE = '#0070c0';
  var LBLUE = '#548dd4';
  var DATEBLUE = '#00b0f0';
  var RED = '#c00000';

  var TXT = {
    headLo: 'ບໍລິສັດ ເປໂຕຼຫວຽດນາມ ອອຍ ລາວ ຈໍາໜ່າຍພາຍໃນ ຈຳກັດຜູ້ດຽວ',
    headCode: 'ເລກລະຫັດ Code TNLD',
    headEn: 'PETROVIETNAM OIL LAO PETROLEUM DOMESTIC TRADING SOLE CO.,LTD',
    title: 'ບົງມື MANAUL INVOICE',
    depot: 'ສາງນ້ຳມັນ ເປໂຕຼຫວຽດນາມ ອອຍ ລາວ: ທ່ານາແລ້ງ PVOIL LAO THANALENG DEPOT',
    custLabel: 'ຊື່ລູກຄ້າ Customer’s name',
    dateLabel: 'ສົ່ງສິນຄ້າວັນທີ Delivered date:',
    timeLabel: '….ເວລາເຕີມ Time Load:',
    plateLabel: 'ທະບຽນລົດຂົນສົ່ງ Truck’s License plate: ບຄ',
    detailHead: 'ລາຍລະອຽດຂອງປະເພດສິນຄ້າທີ່ຈັດສົ່ງແກ່ລູກຄ້າ Product delivery detail',
    thNo: 'ລຳດັບ',
    thNoEn: 'Nol',
    thDesc: 'ລາຍລະອຽດຂອງປະເພດສິນຄ້າ Product description',
    thLub: 'ຊື່ປະເພດນ້ຳມັນເຄື່ອງ',
    thLubEn: 'Lubricant',
    thRem: 'ໝາຍເຫດ',
    thRemEn: 'Remark',
    thSuper: 'ແອັດຊັງພິເສດ',
    thSuperEn: '(Super  95)',
    thReg: 'ແອັດຊັງ (Regular 91)',
    thDie: 'ກາຊວນ (Diesel)',
    depotHead: 'ສຳລັບຫ້ອງການ ທ່ານາແລ້ງ Depot part',
    issuedLabel: 'ອອກບົງມືໂດຍ Issued by:',
    driverLabel: 'ຊື່ພະນັກງານຂັບລົດ Driver’s name:',
    issuedDots: '………………………………………………..',
    driverSignedLine: 'ລາຍເຊັນພະນັກງານຂັບລົດ Driver’s signed............................',
    reasonsHead: 'ເຫດຜົນທີ່ຕ້ອງອອກບົງມື',
    whyUse: 'Why use the MI?',
    optUrgent: 'ລູກຄ້າສັ່ງດ່ວນ Urgent order',
    optCompany: 'ບັນຫາທາງ ບ/ສCause of company',
    optComputer: 'ບັນຫາຈາກລະບົບຄອມພິວເຕີ້',
    optComputerEn: 'Cause of Computer',
    optOther: 'ອື່ນໆ Other',
    commentsLabel: 'ອະທິບາຍເຫດຜົນຂອງການອອກບົງມື Comments on reasons:',
    explainer: 'ບົງມືນີ້ ແມ່ນໃຊ້ແທນ ໃປຢັ້ງຢືນ ການຮັບນໍ້າມັນ( This manual invoice is apply for products received)',
    sealLabel: 'ໝາຍເລກຫອຍ Seal No:',
    custHead: 'ສຳລັບລູກຄ້າ Customer part',
    confirm: 'ຢັ້ງຢືນໄດ້ຮັບສິນຄ້າຄົບຖ້ວນຕາມຈຳນວນແລ້ວ Product confirmation.',
    receiverName: 'ຊື່ຜູ້ຮັບສິນຄ້າ Receiver’s name: ',
    driverCustName: 'ຊື່ຜູ້ຂັບລົດ Driver’s name:',
    receiverSign: 'ລາຍເຊັນ Signed:',
    driverCustSign: 'ລາຍເຊັນຜູ້ຂັບລົດ Driver’s signed:',
    dateWord: 'ວັນທີ Date:',
    footer: '143 SITHANE ROAD VIENTIANE CAPITAL    LAO PDR, PO BOX 153 TEL:   021-214142 FAX: 021-215605'
  };

  function defaultDoc() {
    function blankRow(reg) { return { super95: '', regular91: reg || '', diesel: '', lubricant: '', remark: '' }; }
    return {
      customer: 'SIMUANG STATION',
      date: '26/11/2026',
      time: '10H00AM',
      plate: '3039',
      rows: [blankRow('18,000'), blankRow(), blankRow(), blankRow(), blankRow()],
      issuedBy: 'ທ ອະນຸສິດ',
      driver: 'ທ ຄຳເຄື່ອງ',
      urgent: true, company: true, computer: true, other: false,
      comment: '',
      seal: '747016-020',
      receiver: '', receiverSigned: '', receiverDate: '',
      driverCust: '', driverSigned: '', driverDate: ''
    };
  }

  function e(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function getPath(o, p) { var a = p.split('.'), v = o; for (var i = 0; i < a.length; i++) { if (v == null) return ''; v = v[a[i]]; } return v == null ? '' : v; }
  function setPath(o, p, val) { var a = p.split('.'), v = o; for (var i = 0; i < a.length - 1; i++) v = v[a[i]]; v[a[a.length - 1]] = val; }

  function styles() {
    if (styleDone || document.getElementById('manual-inv-r19-style')) return;
    styleDone = true;
    var s = e('style'); s.id = 'manual-inv-r19-style';
    s.textContent = [
      '.manual-module .doc-layout{align-items:start}',
      '.manual-module .mi-paper{position:relative;box-sizing:border-box;width:210mm;height:297mm;min-height:297mm;max-height:297mm;margin:0 auto;background:#fff;color:#000;overflow:hidden;box-shadow:0 10px 28px rgba(15,23,42,.14);outline:1px solid #e2e8f0;zoom:var(--mi-zoom,1);font-family:' + SAY + ';font-size:10.1pt;line-height:1.2;text-rendering:geometricPrecision}',
      '.manual-module .mi-paper *{box-sizing:border-box}',
      '.manual-module .mi-paper div,.manual-module .mi-paper span,.manual-module .mi-paper input,.manual-module .mi-paper button,.manual-module .mi-paper table,.manual-module .mi-paper th,.manual-module .mi-paper td{font-family:' + SAY + '}',
      '.manual-module .mi-t{position:absolute;white-space:nowrap;margin:0;padding:0}',
      '.manual-module .mi-cal{font-family:Calibri,"Carlito",Arial,sans-serif!important}',
      '.manual-module .mi-times{font-family:"Times New Roman",Times,serif!important}',
      '.manual-module .mi-in{position:absolute;border:0;margin:0;padding:0 1pt;border-radius:0;background:transparent;font-family:' + SAY + ';font-weight:400;color:#000;outline:none;box-shadow:none;white-space:nowrap}',
      '.manual-module .mi-in:focus{outline:1px solid #64748b;outline-offset:1px;background:transparent}',
      '.manual-module .mi-paper img{position:absolute;display:block;pointer-events:none}',
      '.manual-module .mi-line{position:absolute;pointer-events:none}',
      '.manual-module .mi-table{position:absolute;left:50.4pt;top:203.1pt;width:525.4pt;height:134.2pt;table-layout:fixed;border-collapse:collapse;border:0.5pt solid #000;margin:0}',
      '.manual-module .mi-table th,.manual-module .mi-table td{border:0.5pt solid #000;padding:0;text-align:center;vertical-align:middle;font-weight:400;color:#000;overflow:hidden}',
      '.manual-module .mi-table th{font-size:9.1pt;line-height:11.6pt}',
      '.manual-module .mi-table td{font-size:9.1pt;line-height:1.15;height:16.3pt}',
      '.manual-module .mi-table td.mi-cell{padding:0}',
      '.manual-module .mi-table td.mi-cell input{display:block;width:100%;height:100%;min-width:0;border:0;margin:0;padding:0;text-align:center;font-family:' + SAY + ';font-size:9.1pt;line-height:1.15;color:' + BLUE + ';background:transparent;outline:none;border-radius:0}',
      '.manual-module .mi-table td.mi-cell input:focus{outline:1px solid #64748b;outline-offset:-1px;background:transparent}',
      '.manual-module .mi-slash{position:absolute;left:108.3pt;top:327.11pt;width:255.4pt;height:0;border-top:0.75pt solid #000;transform-origin:0 0;transform:rotate(-11.53deg);pointer-events:none;z-index:3}',
      '.manual-module .mi-check{position:absolute;display:flex;align-items:center;justify-content:center;padding:0;margin:0;background:#fff!important;border:0.75pt solid #000!important;border-radius:0!important;color:#000!important;font-family:Calibri,Arial,sans-serif!important;font-size:11pt!important;line-height:1!important;font-weight:400!important;cursor:pointer;box-shadow:none!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;appearance:none;-webkit-appearance:none}',
      '.manual-module .mi-check:focus{outline:1px solid #64748b;outline-offset:1px}',
      '.manual-module .mi-flex{position:absolute;display:flex;align-items:flex-end;white-space:nowrap;font-size:9.1pt;line-height:12.7pt;height:12.7pt;color:#000}',
      '.manual-module .mi-flex>span{white-space:nowrap}',
      '.manual-module .mi-flex>input{flex:1 1 auto;min-width:0;width:10pt;height:12.7pt;line-height:12.7pt;border:0;border-bottom:1pt dotted #000;border-radius:0;margin:0 0 0 1.5pt;padding:0;font-family:' + SAY + ';font-size:9.1pt;color:' + BLUE + ';background:transparent;outline:none}',
      '.manual-module .mi-flex>input:focus{outline:1px solid #64748b;outline-offset:1px;background:transparent}',
      /* side form */
      '.manual-module .mi-form{background:#fff;border:1px solid #d9e0e7;border-radius:10px;padding:16px}',
      '.manual-module .mi-form h2{margin:0 0 4px;font-size:18px}',
      '.manual-module .mi-hint{font-size:12.5px;color:#475569;margin:0 0 10px;line-height:1.45}',
      '.manual-module .mi-hint b{color:#334155}',
      '.manual-module .mi-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}',
      '.manual-module .mi-form h3{margin:14px 0 6px;font-size:13px;color:#0f172a;border-top:1px solid #e5e7eb;padding-top:10px}',
      '.manual-module .mi-fields{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}',
      '.manual-module .mi-fields>h3{grid-column:1/-1}',
      '.manual-module .mi-fields .field{font-size:12px}',
      '.manual-module .mi-fields .field input{font-size:13px;padding:6px 7px;width:100%}',
      '.manual-module .mi-fields .field.mi-wide{grid-column:1/-1}',
      '.manual-module .mi-checks{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;font-size:12.5px;color:#334155}',
      '.manual-module .mi-checks label{display:flex;gap:6px;align-items:center}',
      '.manual-module .mi-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}',
      '.manual-module .mi-btn{border:1px solid #aeb8c4;background:#fff;border-radius:8px;padding:9px 12px;font:inherit;font-size:13px;cursor:pointer;color:#18212b}',
      '.manual-module .mi-btn.primary{background:#0f766e;border-color:#0f766e;color:#fff;font-weight:700}',
      '.manual-module .mi-saved{margin-top:12px}',
      '@media print{.manual-module .mi-paper{zoom:1!important;box-shadow:none!important;outline:0!important;margin:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}.manual-module .mi-form{display:none!important}.manual-module .mi-paper .mi-in{background:transparent!important;outline:none!important;padding:0!important;border-radius:0!important}.manual-module .mi-table td.mi-cell input{background:transparent!important;outline:none!important}.manual-module .mi-flex>input{background:transparent!important;outline:none!important}.manual-module .doc-layout{display:block}}',
      '@media(max-width:980px){.manual-module .mi-form{order:2}.manual-module .mi-paper{order:1}}',
      // Print guard: plain white A4 one page, no yellow/edit highlight, original document ink colours kept.
      '@media print{html,body{background:#fff!important}.manual-module .mi-paper{zoom:1!important;width:210mm!important;height:296.6mm!important;min-height:296.6mm!important;max-height:296.6mm!important;overflow:hidden!important;background:#fff!important;box-shadow:none!important;outline:0!important;margin:0!important;break-inside:avoid;page-break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}.manual-module .doc-layout{display:block!important;overflow:visible!important}.manual-module .mi-form,.manual-module .mi-toolbar{display:none!important}.manual-module .mi-paper .mi-in,.manual-module .mi-paper .mi-in:focus,.manual-module .mi-table td.mi-cell input,.manual-module .mi-table td.mi-cell input:focus,.manual-module .mi-flex>input,.manual-module .mi-flex>input:focus{background:transparent!important;outline:0!important;box-shadow:none!important;border-radius:0!important}.manual-module .mi-check,.manual-module .mi-check:focus{background:#fff!important;outline:0!important;box-shadow:none!important}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function mount(root) {
    styles();
    root.className = 'manual-module';
    root.innerHTML = '<div class="doc-layout"><div class="mi-paper" aria-label="Manual Invoice A4"></div><section class="doc-form mi-form" aria-label="Manual Invoice editable fields"><h2>Manual Inv · ຂໍ້ມູນໃນເຈ້ຍ</h2><p class="mi-hint"><b>ຊ່ອງສີເຫຼືອງ</b> = ຂໍ້ມູນທີ່ແກ້ໄດ້ · ພິມໃສ່ໄດ້ໃນເຈ້ຍ ຫຼື ແກ້ໃນຟອມນີ້ · ພິມອອກເປັນສີ ແລະ ຂະໜາດ A4 ຕາມເອກະສານຕົ້ນສະບັບ</p><div class="mi-toolbar"><button type="button" class="mi-btn primary mi-print">Print / PDF</button><button type="button" class="mi-btn mi-save">Save</button><button type="button" class="mi-btn mi-reset">Reset ຄ່າເດີມ</button></div><div class="mi-fields"></div><div class="mi-saved"></div></section></div>';
    var paper = root.querySelector('.mi-paper');
    var fieldsBox = root.querySelector('.mi-fields');
    var savedBox = root.querySelector('.mi-saved');
    var s = { doc: defaultDoc(), id: null };
    var refs = {};
    var slashEl = null;

    function register(key, el, kind) { refs[key] = refs[key] || {}; refs[key][kind] = el; }
    function paint(el, val) {
      if (!el) return;
      if (el.tagName === 'INPUT' && el.type === 'checkbox') el.checked = !!val;
      else if (el.tagName === 'BUTTON') el.textContent = val ? '√' : '';
      else el.value = val == null ? '' : val;
    }
    function updateSlash() {
      if (!slashEl) return;
      var empty = s.doc.rows.slice(1).every(function (r) { return !String(r.super95 || '').trim() && !String(r.regular91 || '').trim() && !String(r.diesel || '').trim() && !String(r.lubricant || '').trim() && !String(r.remark || '').trim(); });
      slashEl.style.display = empty ? 'block' : 'none';
    }
    function setValue(key, val, src) {
      setPath(s.doc, key, val);
      var r = refs[key] || {};
      ['paper', 'form'].forEach(function (k) { if (r[k] && r[k] !== src) paint(r[k], val); });
      if (key.indexOf('rows.') === 0) updateSlash();
    }

    function T(x, y, size, color, text, h, opt) {
      opt = opt || {};
      var d = e('div', 'mi-t' + (opt.cls ? ' ' + opt.cls : ''), text);
      d.style.left = x + 'pt'; d.style.top = y + 'pt';
      d.style.fontSize = size + 'pt';
      d.style.height = (h || size * 1.376) + 'pt';
      d.style.lineHeight = (h || size * 1.376) + 'pt';
      d.style.color = color || '#000';
      if (opt.weight) d.style.fontWeight = opt.weight;
      if (opt.italic) d.style.fontStyle = 'italic';
      if (opt.underline) d.style.textDecoration = 'underline';
      if (opt.ls) d.style.letterSpacing = opt.ls;
      paper.appendChild(d);
      return d;
    }
    function line(x, y, w, h, color) {
      var d = e('div', 'mi-line');
      d.style.left = x + 'pt'; d.style.top = y + 'pt'; d.style.width = w + 'pt'; d.style.height = h + 'pt';
      d.style.background = color || '#000';
      paper.appendChild(d); return d;
    }
    function img(src, x, y, w, h) {
      var i = e('img'); i.src = src; i.alt = '';
      i.style.left = x + 'pt'; i.style.top = y + 'pt'; i.style.width = w + 'pt'; i.style.height = h + 'pt';
      paper.appendChild(i); return i;
    }
    function doubleRule(y, x0, x1) {
      line(x0, y - 1, x1 - x0, 2, '#000');
      line(x0 + 0.2, y + 1.15, x1 - x0 - 0.4, 1.5, 'rgba(60,60,60,.40)');
      line(x0 + 0.6, y + 2.75, x1 - x0 - 1.2, 0.9, 'rgba(110,110,110,.24)');
    }
    function inAt(key, x, y, w, h, opt) {
      opt = opt || {};
      var i = e('input', 'mi-in');
      i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('data-mi-key', key);
      i.value = getPath(s.doc, key);
      i.style.left = x + 'pt'; i.style.top = y + 'pt'; i.style.width = w + 'pt'; i.style.height = h + 'pt';
      i.style.lineHeight = h + 'pt';
      if (opt.size) i.style.fontSize = opt.size + 'pt';
      if (opt.color) i.style.color = opt.color;
      if (opt.weight) i.style.fontWeight = opt.weight;
      if (opt.pad !== undefined) i.style.padding = opt.pad;
      i.addEventListener('input', function () { setValue(key, i.value, i); });
      paper.appendChild(i); register(key, i, 'paper');
      return i;
    }
    function checkBtn(key, x, y, w, h) {
      var b = e('button', 'mi-check');
      b.type = 'button'; b.setAttribute('aria-label', key); b.setAttribute('data-mi-key', key);
      b.style.left = x + 'pt'; b.style.top = y + 'pt'; b.style.width = w + 'pt'; b.style.height = h + 'pt';
      paint(b, s.doc[key]);
      b.addEventListener('click', function () { setValue(key, !s.doc[key], null); });
      paper.appendChild(b); register(key, b, 'paper');
      return b;
    }
    function flexLine(x, y, w, label, key) {
      var row = e('div', 'mi-flex');
      row.style.left = x + 'pt'; row.style.top = y + 'pt'; row.style.width = w + 'pt';
      row.appendChild(e('span', null, label));
      var i = e('input'); i.type = 'text'; i.autocomplete = 'off'; i.value = getPath(s.doc, key); i.setAttribute('data-mi-key', key);
      i.addEventListener('input', function () { setValue(key, i.value, i); });
      row.appendChild(i); paper.appendChild(row); register(key, i, 'paper');
    }

    function buildPaper() {
      paper.innerHTML = '';
      refs = {};
      /* ---- letterhead ---- */
      img('assets/manual/pvoil-manual-orig.png', 7.4, 23.1, 39.0, 51.8);
      T(51.1, 28.2, 13.9, '#4f81bd', TXT.headLo, 19.2, { weight: 700 });
      T(435.3, 31.6, 11.0, '#4f81bd', TXT.headCode, 15.3);
      T(51.1, 56.7, 11.0, '#4f81bd', TXT.headEn, 12.2, { cls: 'mi-times', weight: 700 });
      var g1 = e('div', 'mi-line'), g2 = e('div', 'mi-line');
      var grad = 'repeating-linear-gradient(90deg,#4a7ebb 0,#4a7ebb 6pt,transparent 6pt,transparent 8.3pt,#4a7ebb 8.3pt,#4a7ebb 9pt,transparent 9pt,transparent 11.3pt)';
      [g1, g2].forEach(function (g, k) {
        g.style.left = '53.25pt'; g.style.top = (k ? 70.47 : 69.97) + 'pt'; g.style.width = '534pt'; g.style.height = '0.25pt'; g.style.background = grad; paper.appendChild(g);
      });
      T(249.7, 76.8, 12.0, '#000', TXT.title, 16.6, { weight: 700 });
      line(249.7, 92.78, 133.03, 0.24, '#000');
      /* ---- depot + details ---- */
      T(51.1, 111.0, 10.1, '#000', TXT.depot, 13.9);
      T(51.1, 128.5, 10.1, '#000', TXT.custLabel, 14.0);
      inAt('customer', 172.0, 128.5, 170.0, 14.0, { size: 10.1, color: '#000' });
      T(51.1, 145.8, 10.1, '#000', TXT.dateLabel, 13.9);
      inAt('date', 180.8, 145.8, 62.0, 13.9, { size: 10.1, color: DATEBLUE, weight: 700 });
      T(244.0, 145.8, 10.1, '#000', TXT.timeLabel, 13.9);
      inAt('time', 353.5, 145.8, 74.0, 13.9, { size: 10.1, color: BLUE, weight: 700 });
      T(51.1, 163.3, 10.1, '#000', TXT.plateLabel, 14.0);
      inAt('plate', 246.5, 163.3, 80.0, 14.0, { size: 10.1, color: BLUE });
      T(51.1, 180.6, 11.0, '#000', TXT.detailHead, 15.3, { weight: 700, underline: true });
      /* ---- product table ---- */
      var table = e('table', 'mi-table');
      table.innerHTML = '<colgroup><col style="width:36.3pt"><col style="width:95pt"><col style="width:96.3pt"><col style="width:92.2pt"><col style="width:106.4pt"><col style="width:99.2pt"></colgroup>';
      var thead = e('thead'), r1 = e('tr'), r2 = e('tr');
      r1.style.height = '20.9pt'; r2.style.height = '31.9pt';
      function th(tr, html, rowspan, colspan) {
        var c = e('th'); c.innerHTML = html;
        if (rowspan) c.rowSpan = rowspan; if (colspan) c.colSpan = colspan;
        tr.appendChild(c); return c;
      }
      th(r1, TXT.thNo + '<br>' + TXT.thNoEn, 2, 1);
      th(r1, TXT.thDesc, 1, 3);
      th(r1, TXT.thLub + '<br>' + TXT.thLubEn, 2, 1);
      th(r1, TXT.thRem + '<br>' + TXT.thRemEn, 2, 1);
      th(r2, TXT.thSuper + '<br>' + TXT.thSuperEn, 1, 1);
      th(r2, TXT.thReg, 1, 1);
      th(r2, TXT.thDie, 1, 1);
      thead.appendChild(r1); thead.appendChild(r2); table.appendChild(thead);
      var tbody = e('tbody');
      var COLS = ['super95', 'regular91', 'diesel', 'lubricant', 'remark'];
      var ROWH = [16.3, 16.1, 16.4, 16.3, 16.3];
      for (var ri = 0; ri < 5; ri++) {
        var tr = e('tr'); tr.style.height = ROWH[ri] + 'pt';
        tr.appendChild(e('td', null, String(ri + 1)));
        for (var ci = 0; ci < COLS.length; ci++) {
          (function (ri, ci) {
            var key = 'rows.' + ri + '.' + COLS[ci];
            var td = e('td', 'mi-cell'), inp = e('input');
            inp.type = 'text'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', key); inp.setAttribute('data-mi-key', key);
            inp.value = getPath(s.doc, key);
            inp.addEventListener('input', function () { setValue(key, inp.value, inp); });
            td.appendChild(inp); tr.appendChild(td); register(key, inp, 'paper');
          })(ri, ci);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody); paper.appendChild(table);
      slashEl = e('div', 'mi-slash'); paper.appendChild(slashEl); updateSlash();
      /* ---- decorative double rules (original images) ---- */
      doubleRule(353.96, 52.55, 577.55);
      /* ---- depot part ---- */
      T(51.1, 365.5, 11.0, '#000', TXT.depotHead, 15.3, { weight: 700, underline: true });
      line(51.144, 380.04, 177.43, 0.24, '#000');
      T(51.1, 387.5, 9.1, '#000', TXT.issuedLabel, 12.6);
      inAt('issuedBy', 153.2, 387.5, 104.0, 12.6, { size: 9.1, color: LBLUE });
      T(274.4, 387.5, 9.1, '#000', TXT.driverLabel, 12.6);
      inAt('driver', 415.6, 387.5, 150.0, 12.6, { size: 9.1, color: BLUE });
      T(51.1, 407.9, 9.1, '#000', TXT.issuedDots, 12.6);
      T(344.3, 407.9, 9.1, '#000', TXT.driverSignedLine, 12.6);
      doubleRule(441.15, 52.5, 572.25);
      /* ---- reasons ---- */
      T(48.7, 466.5, 10.1, '#000', TXT.reasonsHead, 14.0, { weight: 700, underline: true });
      line(48.744, 479.9, 92.18, 0.24, '#000');
      T(48.7, 499.0, 11.0, '#000', TXT.whyUse, 11.0, { cls: 'mi-cal' });
      checkBtn('urgent', 221.7, 469.65, 15, 15);
      T(241.5, 467.9, 9.1, '#000', TXT.optUrgent, 12.6);
      checkBtn('company', 425.7, 468.9, 15, 15);
      T(442.8, 467.9, 9.1, '#000', TXT.optCompany, 12.6);
      checkBtn('computer', 221.85, 493.58, 15, 22.25);
      T(241.1, 493.8, 9.1, '#000', TXT.optComputer, 12.6);
      T(344.3, 495.2, 7.9, '#000', TXT.optComputerEn, 11.0);
      checkBtn('other', 426.0, 494.1, 15, 15);
      T(444.2, 493.8, 9.1, '#000', TXT.optOther, 12.6);
      T(51.1, 519.8, 10.1, '#000', TXT.commentsLabel, 14.0);
      var dl = e('div', 'mi-line');
      dl.style.left = '308pt'; dl.style.top = '533.9pt'; dl.style.width = '253pt'; dl.style.height = '0'; dl.style.borderTop = '0.75pt dashed #000'; paper.appendChild(dl);
      inAt('comment', 311.0, 519.2, 248.0, 14.2, { size: 10.1, color: BLUE, pad: '0' });
      T(50.3, 547.1, 12.0, BLUE, TXT.explainer, 16.6, { weight: 700, italic: true });
      line(52.45, 563.9, 508.5, 0.8, BLUE);
      T(51.1, 581.6, 11.0, RED, TXT.sealLabel, 15.3);
      line(51.144, 596.09, 113.09, 0.24, RED);
      inAt('seal', 173.0, 578.2, 140.0, 19.2, { size: 13.9, color: RED, weight: 700 });
      doubleRule(609.27, 52.55, 577.55);
      /* ---- customer part ---- */
      T(51.1, 612.5, 11.0, '#000', TXT.custHead, 15.3, { weight: 700, underline: true });
      line(51.144, 627.07, 131.33, 0.24, '#000');
      T(51.1, 642.0, 10.1, '#000', TXT.confirm, 14.0);
      flexLine(51.1, 659.2, 251.4, TXT.receiverName, 'receiver');
      flexLine(356.5, 659.2, 218.5, TXT.driverCustName, 'driverCust');
      flexLine(51.1, 682.7, 248.7, TXT.receiverSign, 'receiverSigned');
      flexLine(356.8, 682.7, 218.4, TXT.driverCustSign, 'driverSigned');
      flexLine(51.1, 706.3, 248.7, TXT.dateWord, 'receiverDate');
      flexLine(354.9, 706.3, 217.1, TXT.dateWord, 'driverDate');
      /* ---- footer ---- */
      T(120.5, 821.2, 9.1, '#b8cce4', TXT.footer, 9.1, { cls: 'mi-cal' });
    }

    function buildForm() {
      fieldsBox.innerHTML = '';
      function group(title) { var h = e('h3', 'mi-wide', title); h.style.gridColumn = '1/-1'; fieldsBox.appendChild(h); }
      function field(key, label, wide) {
        var l = e('label', 'field' + (wide ? ' mi-wide' : ''));
        l.appendChild(e('span', null, label));
        var i = e('input'); i.type = 'text'; i.autocomplete = 'off'; i.value = getPath(s.doc, key); i.setAttribute('data-mi-key', key);
        i.addEventListener('input', function () { setValue(key, i.value, i); });
        l.appendChild(i); fieldsBox.appendChild(l); register(key, i, 'form');
      }
      group('ຂໍ້ມູນລູກຄ້າ ແລະ ການສົ່ງ');
      field('customer', 'ຊື່ລູກຄ້າ Customer’s name');
      field('plate', 'ທະບຽນລົດ Truck’s License plate (ບຄ …)');
      field('date', 'ວັນທີສົ່ງ Delivered date');
      field('time', 'ເວລາເຕີມ Time Load');
      group('ລາຍການສິນຄ້າ Product rows (ແຖວລະ 1 ຊະນິດ)');
      var COLS = [['super95', 'Super 95'], ['regular91', 'Regular 91'], ['diesel', 'Diesel'], ['lubricant', 'Lubricant'], ['remark', 'Remark']];
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < COLS.length; c++) {
          field('rows.' + r + '.' + COLS[c][0], 'ແຖວ ' + (r + 1) + ' · ' + COLS[c][1]);
        }
      }
      group('ສ່ວນສາງ Depot part');
      field('issuedBy', 'ອອກບົງມືໂດຍ Issued by');
      field('driver', 'ຊື່ພະນັກງານຂັບລົດ Driver’s name');
      field('seal', 'ໝາຍເລກຫອຍ Seal No', true);
      group('ເຫດຜົນທີ່ອອກບົງມື ແລະ ໝາຍເຫດ');
      var checks = e('div', 'mi-checks mi-wide'); checks.style.gridColumn = '1/-1';
      [['urgent', 'ລູກຄ້າສັ່ງດ່ວນ Urgent order'], ['company', 'ບັນຫາທາງ ບ/ສ Cause of company'], ['computer', 'ບັນຫາຈາກລະບົບຄອມພິວເຕີ້ Cause of Computer'], ['other', 'ອື່ນໆ Other']].forEach(function (x) {
        var lb = e('label'); var cb = e('input'); cb.type = 'checkbox'; cb.checked = !!s.doc[x[0]]; cb.setAttribute('data-mi-key', x[0]);
        cb.addEventListener('change', function () { setValue(x[0], cb.checked, cb); });
        lb.appendChild(cb); lb.appendChild(document.createTextNode(x[1])); checks.appendChild(lb); register(x[0], cb, 'form');
      });
      fieldsBox.appendChild(checks);
      field('comment', 'ອະທິບາຍເຫດຜົນ Comments on reasons', true);
      group('ສ່ວນລູກຄ້າ Customer part');
      field('receiver', 'ຊື່ຜູ້ຮັບສິນຄ້າ Receiver’s name');
      field('driverCust', 'ຊື່ຜູ້ຂັບລົດ Driver’s name');
      field('receiverSigned', 'ລາຍເຊັນ Signed');
      field('driverSigned', 'ລາຍເຊັນຜູ້ຂັບລົດ Driver’s signed');
      field('receiverDate', 'ວັນທີ Date (ຜູ້ຮັບສິນຄ້າ Receiver)');
      field('driverDate', 'ວັນທີ Date (ຜູ້ຂັບລົດ Driver)');
    }

    function fitPaper() {
      var lay = root.querySelector('.doc-layout'); var w = lay.clientWidth; if (!w) return;
      paper.style.setProperty('--mi-zoom', String(w >= 796 ? 1 : Math.max(0.3, (w - 4) / 794)));
    }
    function renderSaved() {
      savedBox.innerHTML = '';
      if (!g.TNLDStore || !g.TNLDStore.list) return;
      var list = g.TNLDStore.list('manual');
      if (!list.length) return;
      savedBox.appendChild(e('h3', null, 'Saved documents'));
      list.forEach(function (d, i) {
        var b = e('button', 'mi-btn', 'Open ' + (d.date || ('manual ' + (i + 1))));
        b.type = 'button';
        b.onclick = function () { s.doc = JSON.parse(JSON.stringify(d)); s.id = d.id || null; buildPaper(); buildForm(); fitPaper(); };
        savedBox.appendChild(b);
      });
    }
    root.querySelector('.mi-print').addEventListener('click', function () { if (g.print) g.print(); else g.print(); });
    root.querySelector('.mi-save').addEventListener('click', function () {
      if (!g.TNLDStore || !g.TNLDStore.save) return;
      var d = JSON.parse(JSON.stringify(s.doc)); if (s.id) d.id = s.id;
      var saved = g.TNLDStore.save('manual', d); if (saved && saved.id) s.id = saved.id; renderSaved();
    });
    root.querySelector('.mi-reset').addEventListener('click', function () { s.doc = defaultDoc(); s.id = null; buildPaper(); buildForm(); fitPaper(); });
    g.addEventListener('resize', fitPaper);
    buildPaper(); buildForm(); renderSaved();
    fitPaper();
    // fonts may arrive a tick later; re-fit once loaded
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPaper);
  }

  g.TNLD_MODULES = g.TNLD_MODULES || [];
  g.TNLD_MODULES.push({ id: 'manual', mount: mount });
})(window);
