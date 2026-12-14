/* ລະບົບຕິດຕາມເອກະສານຂົນສົ່ງ — ໜ້າດຽວ, ບໍ່ມີ server
   ຮອງຮັບຫຼາຍເອກະສານ (TNLD ລາຍວັນ, Cargo Receipt, HO, Manual Invoice)
   ແລະ ຫຼາຍໄລຍະເວລາ (ເດືອນ/ປີ ໃດກໍໄດ້).
   ຂໍ້ມູນທັງໝົດຢູ່ໃນ browser ຂອງເຄື່ອງນີ້ (localStorage + IndexedDB) */
(function () {
  'use strict';

  /* ================= ຄ່າຄົງທີ່ ================= */
  var POINTS = ['NP', 'PTP', 'PWP', 'PRW', 'UCS', 'DSW', 'PAKSAN', 'PTTKm28'];
  var PRODUCTS = ['REGULAR', 'DIESEL', 'GASOIL'];
  var ALPHA = { REGULAR: 0.00119, DIESEL: 0.00083, GASOIL: 0.00084 };
  var ALPHA_DEFAULT = 0.0009;
  var STORE_ROWS = 'tnld.rows.v1';
  var STORE_META = 'tnld.meta.v1';
  var STORE_ROLE = 'tnld.role.v1';
  var STORE_CHECKS = 'tnld.checks.v1';
  var STORE_REVIEWER = 'tnld.reviewer.v1';
  var YEAR = '2026';
  /* ປະເພດເອກະສານ — ແຍກຊຸດຂໍ້ມູນ ແລະ ໄຟສົ່ງອອກຕາມເອກະສານ
     (ຊື່ຕາມໄຟໃນ Drive ຂອງເຈົ້າຂອງຂໍ້ມູນ) */
  var DEFAULT_DOCS = [
    'TNLD ລາຍວັນ',
    'Cargo Receipt IRPC',
    'Cargo Receipt BSRC',
    'Cargo Receipt PTT',
    'Cargo Receipt SPRC',
    'HO ລາຍເດືອນ',
    'Manual Invoice'
  ];

  /* ຖັນຕາມແຜ່ນລາຍວັນ: A..S */
  var FIELDS = [
    { key: 'no', label: 'ເລກທີ', col: 'A', type: 'text' },
    { key: 'vehicleCode', label: 'ລະຫັດລົດ', col: 'B', type: 'text' },
    { key: 'truckNo', label: 'ທະບຽນລົດ', col: 'C', type: 'text', req: true },
    { key: 'refinery', label: 'ຄັງນ້ຳມັນ', col: 'D', type: 'text' },
    { key: 'deliveryNo', label: 'ເລກສົ່ງ', col: 'E', type: 'text', req: true },
    { key: 'invoiceNo', label: 'ເລກໃບບິນ', col: 'F', type: 'text', req: true },
    { key: 'product', label: 'ສິນຄ້າ', col: 'G', type: 'select', req: true, options: PRODUCTS },
    { key: 'qty', label: 'ປະລິມານ (ລິດ)', col: 'H', type: 'number', req: true },
    { key: 'lrt30', label: 'ລິດ 30°C', col: 'I', type: 'number', req: true },
    { key: 'tempOrigin', label: 'ອຸນຫະພູມຕົ້ນທາງ', col: 'J', type: 'number' },
    { key: 'denLoad', label: 'ຄວາມໜາແໜ້ນ (ໂຫຼດ)', col: 'K', type: 'number' },
    { key: 'loadedDate', label: 'ວັນໂຫຼດ', col: 'L', type: 'date', req: true },
    { key: 'receivedDate', label: 'ວັນຮັບ', col: 'M', type: 'date' },
    { key: 'tempRecv', label: 'ອຸນຫະພູມຕອນຮັບ', col: 'N', type: 'number' },
    { key: 'denRecv', label: 'ຄວາມໜາແໜ້ນ (ຮັບ)', col: 'O', type: 'number' },
    { key: 'remark', label: 'ໝາຍເຫດ / ຈຸດຂົນສົ່ງ', col: 'P', type: 'select', req: true, options: POINTS },
    { key: 'po', label: 'PO', col: 'Q', type: 'text' },
    { key: 'im4', label: 'IM4', col: 'R', type: 'text' },
    { key: 'date', label: 'ວັນທີ', col: 'S', type: 'date', req: true }
  ];
  var QUICK_KEYS = ['date', 'remark', 'product'];
  var GRID_FIELDS = FIELDS.filter(function (f) { return QUICK_KEYS.indexOf(f.key) === -1; });

  /* ຫົວຕາຕະລາງ Excel -> ຊື່ຖັນໃນ app
     ລຳດັບສຳຄັນ: ຫົວທີ່ຈຳເພາະກວ່າຕ້ອງກວດກ່ອນ (invoice ກ່ອນ no, den/temp ຈຳເພາະກ່ອນ) */
  var HEADER_MAP = [
    [/vehicle|ລະຫັດລົດ/i, 'vehicleCode'],
    [/truck/i, 'truckNo'],
    [/refinery|ຄັງ/i, 'refinery'],
    [/delivery/i, 'deliveryNo'],
    [/invoice/i, 'invoiceNo'],
    [/product|ສິນຄ້າ/i, 'product'],
    [/quantity|vol(ume)?|ປະລິມານ/i, 'qty'],
    [/lrt.*30|30.*c/i, 'lrt30'],
    [/temp.*origin|origin.*temp/i, 'tempOrigin'],
    [/den.*obs.*(load|ໂຫຼດ)/i, 'denLoad'],
    [/den.*obs.*(recv|receive|ຮັບ)/i, 'denRecv'],
    [/loaded|ວັນໂຫຼດ/i, 'loadedDate'],
    [/received.*date|ວັນຮັບ/i, 'receivedDate'],
    [/temp.*(recv|receive|ຮັບ)/i, 'tempRecv'],
    [/remark|ໝາຍເຫດ/i, 'remark'],
    [/^po$|^po\b|mark|\bpo\b/i, 'po'],
    [/im4/i, 'im4'],
    [/^date$|^ວັນທີ$/i, 'date'],
    [/^no\.?$|^a no|^ລຳດັບ|^ເລກທີ$/i, 'no']
  ];

  /* ================= ສະຖານະ ================= */
  var state = {
    rows: [],
    docs: DEFAULT_DOCS.slice(),
    editingId: null,
    screen: 'dashboard',
    period: '',
    year: YEAR,
    filters: { from: '', to: '', point: '', product: '', state: '', search: '', doc: '' },
    import: null,
    noticeDismissed: false,
    role: 'worker',
    checks: {}
  };

  /* --- ໄລຍະເວລາ (ເດືອນ) --- */
  function pickPeriod() {
    var now = new Date();
    var cur = now.getFullYear() + '-' + pad2(now.getMonth() + 1);
    if (state.rows.some(function (r) { return (r.date || '').slice(0, 7) === cur; })) return cur;
    var months = state.rows.map(function (r) { return (r.date || '').slice(0, 7); })
      .filter(function (m) { return /^\d{4}-\d{2}$/.test(m); }).sort();
    return months.length ? months[months.length - 1] : cur;
  }
  function periodLabel() {
    if (!state.period) return 'ທຸກໄລຍະ';
    var p = state.period.split('-');
    return 'ເດືອນ ' + p[1] + '/' + p[0];
  }
  function inPeriod(iso) {
    if (!state.period) return true;
    return String(iso || '').slice(0, 7) === state.period;
  }
  function buildPeriods() {
    var inp = $('periodInput'), all = $('periodAll');
    if (inp) inp.value = state.period || '';
    if (all) all.checked = !state.period;
  }
  function applyPeriod(p) {
    state.period = p || '';
    state.year = state.period ? state.period.slice(0, 4) : '';
    if (state.period) {
      var fd = $('f_date'), fl = $('f_loadedDate');
      if (fd && fd.value.slice(0, 7) !== state.period) {
        fd.value = state.period + '-01';
        if (fl) fl.value = state.period + '-01';
      }
    }
    buildPeriods();
    renderAll();
  }

  /* ================= ເຄື່ອງມື ================= */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() {
    return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function toNum(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[\s,]/g, ''));
    return isFinite(n) ? n : null;
  }
  function fmt(n, d) {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    var o = { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 };
    return Number(n).toLocaleString('en-US', o);
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function isoFromDate(d) {
    if (!(d instanceof Date) || isNaN(d)) return '';
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function normDate(v) {
    if (v === null || v === undefined || v === '') return '';
    if (v instanceof Date) return isoFromDate(v);
    if (typeof v === 'number' && v > 20000 && v < 90000) {
      // Excel serial (1900 system)
      var ms = Math.round((v - 25569) * 86400 * 1000);
      return isoFromDate(new Date(ms));
    }
    var s = String(v).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/);
    if (m) {
      var y = m[3].length === 2 ? '20' + m[3] : m[3];
      return y + '-' + pad2(+m[2]) + '-' + pad2(+m[1]);
    }
    return '';
  }
  function isoToLao(iso) {
    if (!iso) return '—';
    var p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function yearOf(iso) { return iso ? iso.slice(0, 4) : ''; }
  function isBadYear(iso) { return !!iso && !!state.year && yearOf(iso) !== state.year; }

  function alphaFor(product) {
    var a = ALPHA[String(product || '').toUpperCase()];
    return a === undefined ? ALPHA_DEFAULT : a;
  }
  /* ລິດ 15°C ຈາກ ລິດ 30°C: V15 = V30 x (1 - a x (T - 15)) */
  function litres15(row) {
    var v30 = toNum(row.lrt30);
    var t = toNum(row.tempOrigin);
    if (v30 === null || t === null) return null;
    return v30 * (1 - alphaFor(row.product) * (t - 15));
  }
  function lossAmb(row) {
    var v30 = toNum(row.lrt30), q = toNum(row.qty);
    if (v30 === null || q === null) return null;
    return v30 - q;
  }

  /* ================= ເກັບຂໍ້ມູນ ================= */
  function loadRows() {
    try {
      var raw = localStorage.getItem(STORE_ROWS);
      if (!raw) return null;
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : null;
    } catch (e) { return null; }
  }
  function saveRows() {
    try {
      localStorage.setItem(STORE_ROWS, JSON.stringify(state.rows));
      return true;
    } catch (e) {
      alert('ບັນທຶກບໍ່ໄດ້: ພື້ນທີ່ເກັບຂໍ້ມູນເຕັມ. ໃຫ້ສົ່ງອອກ JSON ແລ້ວລຶບແຖວເກົ່າ.');
      return false;
    }
  }

  /* --- ປະເພດເອກະສານ --- */
  function loadMeta() {
    try {
      var m = JSON.parse(localStorage.getItem(STORE_META) || '{}');
      if (Array.isArray(m.docs) && m.docs.length) state.docs = m.docs;
    } catch (e) { /* ໃຊ້ຄ່າເລີ່ມຕົ້ນ */ }
  }
  function saveMeta() {
    try { localStorage.setItem(STORE_META, JSON.stringify({ docs: state.docs })); } catch (e) { }
  }
  function docOf(row) { return row.docType || DEFAULT_DOCS[0]; }
  function fillDocSelect(sel, withAll, allLabel) {
    if (!sel) return;
    sel.innerHTML = (withAll ? '<option value="">' + esc(allLabel || 'ທຸກປະເພດ') + '</option>' : '') +
      state.docs.map(function (d) {
        return '<option value="' + esc(d) + '">' + esc(d) + '</option>';
      }).join('');
  }
  function detectDoc(text) {
    var t = String(text || '').toUpperCase();
    var hit = null;
    state.docs.forEach(function (d) {
      if (d === DEFAULT_DOCS[0]) return;
      var key = d.toUpperCase().replace(/^CARGO RECEIPT\s*/, '').replace(/^HO\s.*$/, 'HO');
      if (!key) return;
      if (t.indexOf(key) > -1) hit = d;
    });
    return hit;
  }

  /* ຕົວຢ່າງ 20 ແຖວ (ບາງແຖວຕັ້ງໃຈໃຫ້ຂາດ ເພື່ອໃຫ້ເຫັນໜ້າ "ຂໍ້ມູນຂາດ") */
  var SAMPLE = [
    ['2026-12-01', 'NP', '74-9788', '7016183581', '8804240823', 'REGULAR', 34000, 34120, 31.5, 0.7452, '2026-12-02', 29.8, 0.7445, 'PO-1201', 'IM4-4411'],
    ['2026-12-01', 'NP', '74-9630', '7016183582', '8804240824', 'GASOIL', 32000, 32080, 30.2, 0.8361, '2026-12-02', 30.0, 0.8352, 'PO-1202', 'IM4-4412'],
    ['2026-12-01', 'PTP', '74-8123', '7016183590', '8804240830', 'DIESEL', 28000, 28090, 29.4, 0.8421, '2026-12-02', 29.1, 0.8418, 'PO-1203', 'IM4-4413'],
    ['2026-12-02', 'PTP', '74-8124', '7016183591', '8804240831', 'REGULAR', 30000, 30070, 30.8, 0.7448, '2026-12-03', 30.2, 0.7441, 'PO-1204', 'IM4-4414'],
    ['2026-12-02', 'PWP', '74-9001', '7016183600', '8804240840', 'GASOIL', 36000, 36110, 28.9, 0.8358, '2026-12-03', 29.4, 0.8350, 'PO-1205', 'IM4-4415'],
    ['2026-12-03', 'PRW', '74-9002', '7016183601', '8804240841', 'DIESEL', 24000, 24060, 27.6, 0.8419, '2026-12-04', 28.1, 0.8412, 'PO-1206', 'IM4-4416'],
    ['2026-12-03', 'UCS', '74-9777', '7016183610', '8804240850', 'REGULAR', 22000, 22050, 32.1, 0.7440, '2026-12-04', 31.4, 0.7433, 'PO-1207', 'IM4-4417'],
    ['2026-12-04', 'DSW', '74-9778', '7016183611', '8804240851', 'GASOIL', 18000, 18040, 33.0, 0.8349, '2026-12-05', 32.2, 0.8341, 'PO-1208', 'IM4-4418'],
    ['2026-12-05', 'NP', '74-9788', '7016183620', '8804240860', 'REGULAR', 34000, 34090, 30.4, 0.7456, '2026-12-06', 29.9, 0.7448, 'PO-1209', 'IM4-4419'],
    ['2026-12-05', 'PTP', '74-8125', '7016183621', '8804240861', 'DIESEL', 30000, 30080, 29.9, 0.8423, '2026-12-06', 29.3, 0.8416, 'PO-1210', 'IM4-4420'],
    ['2026-12-06', 'PWP', '74-9003', '7016183630', '', 'GASOIL', 36000, 36100, 28.4, 0.8360, '2026-12-07', 28.9, 0.8353, 'PO-1211', 'IM4-4421'],
    ['2026-12-06', 'PRW', '74-9004', '7016183631', '8804240870', 'REGULAR', 24000, 24050, 31.2, '', '2026-12-07', 30.6, 0.7439, 'PO-1212', 'IM4-4422'],
    ['2026-12-07', 'UCS', '74-9779', '7016183640', '8804240880', 'DIESEL', 22000, 22060, 30.0, 0.8420, '', null, null, 'PO-1213', 'IM4-4423'],
    ['2026-12-07', 'DSW', '74-9780', '7016183641', '8804240881', 'GASOIL', 18000, 18030, 32.5, 0.8347, '2026-12-08', 31.8, 0.8340, 'PO-1214', 'IM4-4424'],
    ['2026-12-08', 'NP', '74-9789', '7016183650', '8804240890', 'REGULAR', 34000, 34110, 31.0, 0.7450, '2026-12-09', 30.4, 0.7442, '', ''],
    ['2026-12-09', 'PTP', '74-8126', '7016183651', '8804240891', 'GASOIL', 32000, 32070, 29.6, 0.8364, '2026-12-10', 29.0, 0.8357, 'PO-1216', 'IM4-4426'],
    ['2026-12-10', 'PWP', '74-9005', '7016183660', '8804240900', 'DIESEL', 36000, 36120, 28.1, 0.8425, '2026-12-11', 28.6, 0.8419, 'PO-1217', 'IM4-4427'],
    ['2026-12-10', 'UCS', '74-9781', '7016183661', '8804240901', 'REGULAR', 22000, null, 30.7, 0.7446, '2026-12-11', 30.0, 0.7438, 'PO-1218', 'IM4-4428'],
    ['2026-12-11', 'PRW', '74-9006', '7016183670', '8804240910', 'GASOIL', 24000, 24070, 27.9, 0.8359, '2026-12-12', 28.3, 0.8351, 'PO-1219', 'IM4-4429'],
    ['2026-12-12', 'DSW', '74-9782', '7016183671', '8804240911', 'DIESEL', 18000, 18050, 33.2, 0.8348, '2026-12-13', 32.4, 0.8342, 'PO-1220', 'IM4-4430']
  ];

  function sampleRows() {
    return SAMPLE.map(function (a, i) {
      return {
        id: uid() + '-' + i,
        no: String(i + 1),
        vehicleCode: '',
        truckNo: a[2],
        refinery: 'TTL ນ້ຳທົ່ງ',
        deliveryNo: a[3],
        invoiceNo: a[4],
        product: a[5],
        qty: a[6],
        lrt30: a[7],
        tempOrigin: a[8],
        denLoad: a[9],
        loadedDate: a[0],
        receivedDate: a[10],
        tempRecv: a[11],
        denRecv: a[12],
        remark: a[1],
        po: a[13],
        im4: a[14],
        date: a[0],
        docType: 'TNLD ລາຍວັນ',
        source: 'sample'
      };
    });
  }

  /* ================= ກວດຂໍ້ມູນ ================= */
  function missingOf(row) {
    var miss = [];
    FIELDS.forEach(function (f) {
      if (!f.req) return;
      var v = row[f.key];
      if (v === null || v === undefined || String(v).trim() === '') miss.push(f);
    });
    return miss;
  }
  function softGapsOf(row) {
    var gaps = [];
    ['tempOrigin', 'denLoad', 'receivedDate', 'tempRecv', 'denRecv', 'refinery', 'po', 'im4'].forEach(function (k) {
      var v = row[k];
      if (v === null || v === undefined || String(v).trim() === '') {
        var f = FIELDS.filter(function (x) { return x.key === k; })[0];
        if (f) gaps.push(f);
      }
    });
    return gaps;
  }
  function badDatesOf(row) {
    var bad = [];
    ['date', 'loadedDate', 'receivedDate'].forEach(function (k) {
      if (isBadYear(row[k])) bad.push(k);
    });
    return bad;
  }
  function dupKeys() {
    var seen = {}, dup = {};
    state.rows.forEach(function (r) {
      var k = String(r.deliveryNo || '').trim() + '|' + String(r.invoiceNo || '').trim();
      if (!String(r.deliveryNo || '').trim() && !String(r.invoiceNo || '').trim()) return;
      if (seen[k]) { dup[seen[k]] = true; dup[r.id] = true; }
      else seen[k] = r.id;
    });
    return dup;
  }

  /* ================= ພາບລວມ ================= */
  function renderDashboard() {
    var all = state.rows;
    var rows = all.filter(function (r) { return inPeriod(r.date); });
    var totals = { rows: rows.length, l30: 0, l15: 0, gaps: 0, loss: 0, lossRows: 0 };
    rows.forEach(function (r) {
      var a = toNum(r.lrt30), b = litres15(r), c = lossAmb(r);
      if (a !== null) totals.l30 += a;
      if (b !== null) totals.l15 += b;
      if (c !== null) { totals.loss += c; totals.lossRows++; }
      totals.gaps += missingOf(r).length + badDatesOf(r).length;
    });

    var kpis = [
      { label: 'ແຖວໃນໄລຍະ', value: fmt(totals.rows), unit: 'ແຖວ', foot: periodLabel() },
      { label: 'ລິດ 30°C ລວມ', value: fmt(totals.l30), unit: 'ລິດ', foot: 'ຈາກແຖວທີ່ມີເລກ' },
      { label: 'ລິດ 15°C ລວມ', value: fmt(totals.l15), unit: 'ລິດ', foot: 'ຄຳນວນຈາກ 30°C + ອຸນຫະພູມ' },
      { label: 'ເຊລຂາດ', value: fmt(totals.gaps), unit: 'ເຊລ', foot: 'ຕ້ອງເຕີມ', alert: totals.gaps > 0 },
      { label: 'ສ່ວນຕ່າງ 30°C ກັບ amb', value: fmt(totals.loss, 0), unit: 'ລິດ', foot: totals.lossRows + ' ແຖວທີ່ຄຳນວນໄດ້' }
    ];
    $('kpiGrid').innerHTML = kpis.map(function (k) {
      return '<div class="kpi' + (k.alert ? ' is-alert' : '') + '">' +
        '<span class="k-label">' + esc(k.label) + '</span>' +
        '<span class="k-value">' + esc(k.value) + '<span class="k-unit">' + esc(k.unit) + '</span></span>' +
        '<div class="k-foot">' + esc(k.foot) + '</div></div>';
    }).join('');

    /* ຕາມຈຸດຂົນສົ່ງ */
    var byPoint = POINTS.map(function (p) {
      var set = rows.filter(function (r) { return r.remark === p; });
      var sum = set.reduce(function (s, r) { return s + (toNum(r.lrt30) || 0); }, 0);
      var gaps = set.reduce(function (s, r) { return s + missingOf(r).length; }, 0);
      return { point: p, count: set.length, sum: sum, gaps: gaps };
    });
    $('barHint').textContent = rows.length ? 'ສູງສຸດ ' + fmt(Math.max.apply(null, byPoint.map(function (x) { return x.sum; }))) + ' ລິດ' : 'ຍັງບໍ່ມີຂໍ້ມູນ';
    drawBars($('chartPoints'), byPoint);
    renderPointStatus(byPoint);

    /* ຕາມວັນ */
    var days = [];
    for (var d = 1; d <= 31; d++) days.push({ label: String(d), value: null });
    rows.forEach(function (r) {
      var iso = r.date || '';
      if (state.period && iso.slice(0, 7) !== state.period) return;
      var day = parseInt(iso.slice(8, 10), 10);
      if (!isFinite(day) || day < 1 || day > 31) return;
      days[day - 1].value = (days[day - 1].value || 0) + (toNum(r.lrt30) || 0);
    });
    if ($('chartDaysHint')) $('chartDaysHint').textContent = periodLabel();
    drawLine($('chartDays'), days);

    /* ແຖວທີ່ຕ້ອງເຕີມ */    var worst = rows.map(function (r) {
      return { row: r, n: missingOf(r).length + badDatesOf(r).length };
    }).filter(function (x) { return x.n > 0; })
      .sort(function (a, b) { return b.n - a.n; })
      .slice(0, 8);
    $('gapTopList').innerHTML = worst.length ? worst.map(function (x) {
      var names = missingOf(x.row).map(function (f) { return f.label; })
        .concat(badDatesOf(x.row).map(function (k) { return 'ປີວັນທີ ' + k; }));
      return '<li><div class="g-main"><strong>' + esc(x.row.truckNo || 'ບໍ່ມີທະບຽນ') + '</strong> ' +
        '<span class="chip chip-neutral">' + esc(x.row.remark || '—') + '</span>' +
        '<div class="g-sub">' + esc(names.join(' · ')) + '</div></div>' +
        '<span class="chip chip-warn">' + x.n + '</span></li>';
    }).join('') : '<li class="muted">ບໍ່ມີແຖວຂາດ.</li>';

    /* ສະຖານະຕາມເອກະສານ */
    var docBody = $('docStatusBody');
    if (docBody) {
      docBody.innerHTML = state.docs.map(function (d) {
        var set = rows.filter(function (r) { return docOf(r) === d; });
        var l30 = set.reduce(function (s, r) { return s + (toNum(r.lrt30) || 0); }, 0);
        var gaps = set.reduce(function (s, r) { return s + missingOf(r).length + badDatesOf(r).length; }, 0);
        var chip = !set.length
          ? '<span class="chip chip-neutral">ຍັງບໍ່ມີຂໍ້ມູນ</span>'
          : (gaps ? '<span class="chip chip-warn">ຂາດ ' + gaps + '</span>' : '<span class="chip chip-ok">ຄົບ</span>');
        return '<tr><td><strong>' + esc(d) + '</strong></td><td class="num">' + set.length +
          '</td><td class="num">' + fmt(l30) + '</td><td class="num">' + gaps + '</td><td>' + chip + '</td></tr>';
      }).join('');
    }
  }

  function renderPointStatus(byPoint) {
    $('pointStatusBody').innerHTML = byPoint.map(function (x) {
      var chip = x.count === 0
        ? '<span class="chip chip-neutral">ຍັງບໍ່ມີ</span>'
        : (x.gaps === 0 ? '<span class="chip chip-ok">ຄົບ</span>' : '<span class="chip chip-warn">ຂາດ ' + x.gaps + '</span>');
      return '<tr><td><strong>' + esc(x.point) + '</strong></td><td class="num">' + x.count +
        '</td><td class="num">' + fmt(x.sum) + '</td><td class="num">' + x.gaps + '</td><td>' + chip + '</td></tr>';
    }).join('');
  }

  function canvasSetup(cv, cssHeight) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || cv.parentNode.clientWidth || 320;
    var h = cssHeight || 240;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.height = h + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }

  function drawBars(cv, items) {
    if (!cv) return;
    var c = canvasSetup(cv, 240), ctx = c.ctx, w = c.w, h = c.h;
    var pad = { l: 44, r: 10, t: 14, b: 26 };
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var max = Math.max.apply(null, items.map(function (x) { return x.sum; }).concat([1]));
    ctx.font = '11px system-ui, sans-serif';
    ctx.strokeStyle = '#eef2f7';
    ctx.fillStyle = '#667085';
    for (var g = 0; g <= 4; g++) {
      var y = pad.t + ih - (ih * g / 4);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(shortNum(max * g / 4), pad.l - 6, y);
    }
    var bw = iw / items.length;
    var barW = Math.min(34, bw * 0.55);
    items.forEach(function (x, i) {
      var bx = pad.l + bw * i + (bw - barW) / 2;
      var bh = max ? (ih * (x.sum / max)) : 0;
      ctx.fillStyle = x.sum ? '#0f766e' : '#e4e9f0';
      roundRect(ctx, bx, pad.t + ih - Math.max(bh, 2), barW, Math.max(bh, 2), 4);
      ctx.fill();
      ctx.fillStyle = '#667085';
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(x.point, pad.l + bw * i + bw / 2, pad.t + ih + 6);
    });
  }

  function drawLine(cv, days) {
    if (!cv) return;
    var c = canvasSetup(cv, 240), ctx = c.ctx, w = c.w, h = c.h;
    var pad = { l: 44, r: 10, t: 14, b: 26 };
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    var vals = days.map(function (d) { return d.value || 0; });
    var max = Math.max.apply(null, vals.concat([1]));
    ctx.font = '11px system-ui, sans-serif';
    ctx.strokeStyle = '#eef2f7';
    ctx.fillStyle = '#667085';
    for (var g = 0; g <= 4; g++) {
      var y = pad.t + ih - (ih * g / 4);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(shortNum(max * g / 4), pad.l - 6, y);
    }
    var step = iw / (days.length - 1);
    ctx.beginPath();
    days.forEach(function (d, i) {
      var x = pad.l + step * i;
      var y = pad.t + ih - (ih * ((d.value || 0) / max));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineTo(pad.l + iw, pad.t + ih);
    ctx.lineTo(pad.l, pad.t + ih);
    ctx.closePath();
    ctx.fillStyle = 'rgba(15,118,110,.10)';
    ctx.fill();
    ctx.fillStyle = '#667085';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    [1, 5, 10, 15, 20, 25, 31].forEach(function (d) {
      ctx.fillText(String(d), pad.l + step * (d - 1), pad.t + ih + 6);
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function shortNum(n) {
    if (!isFinite(n) || n === 0) return '0';
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(0) + 'k';
    return String(Math.round(n));
  }

  /* ================= ກອກຂໍ້ມູນ ================= */
  function buildForm() {
    var grid = $('formGrid');
    grid.innerHTML = GRID_FIELDS.map(function (f) {
      var req = f.req ? '<span class="req">*</span>' : '';
      var input;
      if (f.type === 'select') {
        input = '<select id="f_' + f.key + '">' +
          f.options.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') +
          '</select>';
      } else if (f.type === 'date') {
        input = '<input type="date" id="f_' + f.key + '">';
      } else if (f.type === 'number') {
        input = '<input type="number" step="any" inputmode="decimal" id="f_' + f.key + '">';
      } else {
        input = '<input type="text" id="f_' + f.key + '">';
      }
      return '<label class="field" data-key="' + f.key + '"><span>' + esc(f.label) + req +
        ' <em class="muted" style="font-style:normal">(' + f.col + ')</em></span>' + input +
        '<small class="err"></small></label>';
    }).join('');

    $('f_remark').innerHTML = POINTS.map(function (p) { return '<option value="' + p + '">' + p + '</option>'; }).join('');
    $('f_product').innerHTML = PRODUCTS.map(function (p) { return '<option value="' + p + '">' + p + '</option>'; }).join('');
    $('p_point').innerHTML = POINTS.map(function (p) { return '<option value="' + p + '">' + p + '</option>'; }).join('');
    fillDocSelect($('f_docType'), false);
    fillDocSelect($('fltDoc'), true);
    fillDocSelect($('importDoc'), false);
    fillDocSelect($('exportDoc'), true, 'ແຍກທຸກປະເພດ (ຄົນລະແຜ່ນ)');

    grid.addEventListener('input', updateCalc);
    ['f_lrt30', 'f_tempOrigin', 'f_qty', 'f_product'].forEach(function (id) {
      $(id).addEventListener('input', updateCalc);
      $(id).addEventListener('change', updateCalc);
    });
  }

  function readForm() {
    var row = {};
    FIELDS.forEach(function (f) {
      var el = $('f_' + f.key);
      var v = el ? el.value : '';
      if (f.type === 'number') row[f.key] = v === '' ? null : toNum(v);
      else if (f.type === 'date') row[f.key] = v || '';
      else row[f.key] = v;
    });
    row.docType = $('f_docType') && $('f_docType').value ? $('f_docType').value : DEFAULT_DOCS[0];
    return row;
  }

  function fillForm(row) {
    FIELDS.forEach(function (f) {
      var el = $('f_' + f.key);
      if (!el) return;
      var v = row[f.key];
      el.value = v === null || v === undefined ? '' : v;
    });
    if ($('f_docType')) $('f_docType').value = docOf(row);
    clearFieldErrors();
    updateCalc();
  }

  function updateCalc() {
    var row = readForm();
    var v15 = litres15(row);
    $('calcV15').textContent = v15 === null ? '—' : fmt(v15, 0) + ' ລິດ';
    var l = lossAmb(row);
    $('calcLoss').textContent = l === null ? '—' : fmt(l, 0) + ' ລິດ';
    var a = alphaFor(row.product);
    $('calcNote').textContent = 'ສູດ: ລິດ 15°C = ລິດ 30°C × (1 − α × (ອຸນຫະພູມ − 15)), α ຂອງ ' +
      (row.product || '—') + ' = ' + a + '. ຕ້ອງມີ ລິດ 30°C ແລະ ອຸນຫະພູມຕົ້ນທາງ ຈຶ່ງຄຳນວນໄດ້.';
  }

  function clearFieldErrors() {
    Array.prototype.forEach.call(document.querySelectorAll('.field'), function (f) {
      f.classList.remove('has-error');
      var e = f.querySelector('.err');
      if (e) e.textContent = '';
    });
    $('formError').hidden = true;
  }

  function validateRow(row) {
    var errs = {};
    GRID_FIELDS.concat(FIELDS.filter(function (f) { return QUICK_KEYS.indexOf(f.key) > -1; }))
      .forEach(function (f) {
        if (errs[f.key]) return;
        var v = row[f.key];
        if (f.req && (v === null || v === undefined || String(v).trim() === '')) {
          errs[f.key] = 'ຕ້ອງມີ';
          return;
        }
        if (f.type === 'number' && v !== null && v !== '') {
          var n = toNum(v);
          if (n === null) { errs[f.key] = 'ຕ້ອງເປັນເລກ'; return; }
          if (n < 0) { errs[f.key] = 'ຕ້ອງບໍ່ຕິດລົບ'; return; }
          if (f.key === 'denLoad' || f.key === 'denRecv') {
            if (n < 0.7 || n > 0.9) errs[f.key] = 'ຄວາມໜາແໜ້ນຄວນຢູ່ 0.7000–0.9000';
            return;
          }
          if (f.key === 'tempOrigin' || f.key === 'tempRecv') {
            if (n < 0 || n > 60) errs[f.key] = 'ອຸນຫະພູມຄວນຢູ່ 0–60';
          }
        }
        if (f.type === 'date' && row[f.key]) {
          var iso = normDate(row[f.key]);
          if (!iso) { errs[f.key] = 'ຮູບແບບວັນທີບໍ່ຖືກ'; return; }
          if (state.year && yearOf(iso) !== state.year) errs[f.key] = 'ປີຕ້ອງເປັນ ' + state.year + ' (ໄດ້ ' + yearOf(iso) + ')';
        }
      });
    return errs;
  }

  function showErrors(errs) {
    clearFieldErrors();
    var keys = Object.keys(errs);
    keys.forEach(function (k) {
      var field = document.querySelector('.field[data-key="' + k + '"]');
      if (!field) {
        // quick-row fields
        var el = $('f_' + k);
        if (el) field = el.closest('.field');
      }
      if (!field) return;
      field.classList.add('has-error');
      var e = field.querySelector('.err');
      if (e) e.textContent = errs[k];
    });
    if (keys.length) {
      var fe = $('formError');
      fe.hidden = false;
      fe.textContent = 'ຍັງມີ ' + keys.length + ' ຈຸດທີ່ຕ້ອງແກ້ (ເບິ່ງຂໍ້ຄວາມໃຕ້ຊ່ອງ).';
    }
    return keys.length === 0;
  }

  function saveEntry(ev) {
    ev.preventDefault();
    var row = readForm();
    var errs = validateRow(row);
    if (!showErrors(errs)) return;

    row.date = normDate(row.date);
    row.loadedDate = normDate(row.loadedDate);
    row.receivedDate = normDate(row.receivedDate);
    FIELDS.forEach(function (f) {
      if (f.type === 'number') row[f.key] = toNum(row[f.key]);
      else if (typeof row[f.key] === 'string') row[f.key] = row[f.key].trim();
    });

    if (state.editingId) {
      var i = state.rows.findIndex(function (r) { return r.id === state.editingId; });
      if (i > -1) {
        row.id = state.editingId;
        row.source = state.rows[i].source || 'manual';
        state.rows[i] = row;
      }
      state.editingId = null;
    } else {
      row.id = uid();
      row.source = 'manual';
      if (!row.no) row.no = String(state.rows.length + 1);
      state.rows.push(row);
    }
    if (!saveRows()) return;
    clearFieldErrors();
    resetForm(false);
    renderAll();
    $('formError').hidden = false;
    $('formError').textContent = 'ບັນທຶກແລ້ວ: ' + (row.truckNo || 'ແຖວໃໝ່') + ' · ' + isoToLao(row.date) + ' · ' + row.remark;
    $('formError').className = 'form-error';
    $('formError').hidden = false;
    $('formError').setAttribute('style', 'background:#e9f7ef;border-color:#bfe3cd;color:#0f7a4f');
    setTimeout(function () { $('formError').hidden = true; $('formError').removeAttribute('style'); }, 4000);

    var dup = dupKeys();
    var same = state.rows.filter(function (r) { return r.id === row.id; })[0];
    if (same && dup[same.id]) {
      alert('ລະວັງ: ເລກສົ່ງ ຫຼື ເລກໃບບິນນີ້ ຊ້ຳກັບແຖວອື່ນ. ແຖວດັ່ງກ່າວຈະມີປ້າຍ "ເລກຊ້ຳ" ໃນໜ້າຕາຕະລາງ.');
    }
  }

  function resetForm(keepContext) {
    var d = $('f_date').value, p = $('f_remark').value, pr = $('f_product').value, dc = $('f_docType').value;
    state.editingId = null;
    $('entryForm').reset();
    if (keepContext) {
      $('f_date').value = d;
      $('f_remark').value = p;
      $('f_product').value = pr;
      $('f_docType').value = dc;
    } else {
      var today = new Date();
      $('f_date').value = isoFromDate(today);
      $('f_loadedDate').value = isoFromDate(today);
    }
    $('entryModeChip').textContent = 'ແຖວໃໝ່';
    $('entryModeChip').className = 'chip chip-info';
    $('entryTitle').textContent = 'ເພີ່ມແຖວໃໝ່';
    $('btnCancelEdit').hidden = true;
    $('btnSave').textContent = 'ບັນທຶກແຖວ';
    clearFieldErrors();
    updateCalc();
    renderRecent();
  }

  function startEdit(id) {
    var row = state.rows.filter(function (r) { return r.id === id; })[0];
    if (!row) return;
    state.editingId = id;
    fillForm(row);
    $('entryModeChip').textContent = 'ກຳລັງແກ້';
    $('entryModeChip').className = 'chip chip-warn';
    $('entryTitle').textContent = 'ແກ້ແຖວ: ' + (row.truckNo || '') + ' · ' + isoToLao(row.date);
    $('btnCancelEdit').hidden = false;
    $('btnSave').textContent = 'ບັນທຶກການແກ້';
    switchScreen('entry');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderRecent() {
    var d = $('f_date').value || '';
    var set = state.rows.filter(function (r) { return r.date === d; });
    $('todayHint').textContent = d ? isoToLao(d) + ' · ' + set.length + ' ແຖວ' : 'ເລືອກວັນທີ';
    if (!set.length) {
      $('recentBody').innerHTML = '<tr><td colspan="5" class="empty">ຍັງບໍ່ມີແຖວຂອງວັນນີ້</td></tr>';
      return;
    }
    var dup = dupKeys();
    $('recentBody').innerHTML = set.slice(-8).reverse().map(function (r) {
      var miss = missingOf(r).length;
      var chip = miss ? '<span class="chip chip-warn">ຂາດ ' + miss + '</span>' : '<span class="chip chip-ok">ຄົບ</span>';
      if (dup[r.id]) chip = '<span class="chip chip-bad">ເລກຊ້ຳ</span>';
      return '<tr><td>' + esc(r.truckNo || '—') + '</td><td>' + esc(r.remark || '—') + '</td><td>' +
        esc(r.product || '—') + '</td><td class="num">' + fmt(toNum(r.lrt30)) + '</td><td>' + chip + '</td></tr>';
    }).join('');
  }

  /* ================= ຕາຕະລາງ ================= */
  function filteredRows() {
    var f = state.filters;
    var dup = dupKeys();
    var q = f.search.trim().toLowerCase();
    return state.rows.filter(function (r) {
      if (f.doc && docOf(r) !== f.doc) return false;
      if (f.from && (!r.date || r.date < f.from)) return false;
      if (f.to && (!r.date || r.date > f.to)) return false;
      if (f.point && r.remark !== f.point) return false;
      if (f.product && r.product !== f.product) return false;
      var miss = missingOf(r).length + badDatesOf(r).length;
      if (f.state === 'gap' && miss === 0) return false;
      if (f.state === 'ok' && miss > 0) return false;
      if (f.state === 'dup' && !dup[r.id]) return false;
      if (q) {
        var hay = [r.truckNo, r.deliveryNo, r.invoiceNo, r.po, r.im4, r.refinery, r.remark, r.product]
          .join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) {
      if (a.date !== b.date) return (a.date || '') < (b.date || '') ? -1 : 1;
      return String(a.truckNo || '') < String(b.truckNo || '') ? -1 : 1;
    });
  }

  function renderTable() {
    var rows = filteredRows();
    var dup = dupKeys();
    $('tableCount').textContent = rows.length + ' / ' + state.rows.length + ' ແຖວ';
    var lockNote = $('lockNote');
    if (lockNote) {
      var locked = lockedDocs();
      lockNote.hidden = !locked.length;
      lockNote.innerHTML = locked.length
        ? '<strong>ລັອກຢູ່ ' + locked.length + ' ເອກະສານ</strong><p>' + esc(locked.join(' · ')) +
          ' — ກວດແລ້ວ. ຜູ້ດູແລປົດລັອກໄດ້ຢູ່ໜ້າ ຜູ້ດູແລ.</p>'
        : '';
    }
    if (!rows.length) {
      $('dataBody').innerHTML = '<tr><td colspan="13" class="empty">ບໍ່ພົບແຖວຕາມຕົວກັ່ນ</td></tr>';
      return;
    }
    $('dataBody').innerHTML = rows.map(function (r) {
      var locked = isLocked(r);
      var miss = missingOf(r).length + badDatesOf(r).length;
      var chip = miss ? '<span class="chip chip-warn">ຂາດ ' + miss + '</span>' : '<span class="chip chip-ok">ຄົບ</span>';
      if (dup[r.id]) chip = '<span class="chip chip-bad">ເລກຊ້ຳ</span>';
      if (locked) chip = '<span class="chip chip-info">ລັອກ</span>';
      var badCls = isBadYear(r.date) ? ' style="color:#b42318;font-weight:700"' : '';
      var actions = locked
        ? '<span class="muted small">ກວດແລ້ວ</span>'
        : '<button class="btn btn-sm" data-edit="' + esc(r.id) + '">ແກ້</button>' +
          '<button class="btn btn-sm btn-danger" data-del="' + esc(r.id) + '">ລຶບ</button>';
      return '<tr>' +
        '<td class="col-sticky"' + badCls + '>' + isoToLao(r.date) + '</td>' +
        '<td>' + esc(docOf(r)) + '</td>' +
        '<td><span class="chip chip-neutral">' + esc(r.remark || '—') + '</span></td>' +
        '<td><strong>' + esc(r.truckNo || '—') + '</strong></td>' +
        '<td>' + esc(r.deliveryNo || '—') + '</td>' +
        '<td>' + esc(r.invoiceNo || '—') + '</td>' +
        '<td>' + esc(r.product || '—') + '</td>' +
        '<td class="num">' + fmt(toNum(r.lrt30)) + '</td>' +
        '<td class="num">' + (litres15(r) === null ? '—' : fmt(litres15(r))) + '</td>' +
        '<td>' + isoToLao(r.loadedDate) + '</td>' +
        '<td>' + isoToLao(r.receivedDate) + '</td>' +
        '<td>' + chip + '</td>' +
        '<td class="col-actions"><div class="row-actions">' + actions + '</div></td></tr>';
    }).join('');
  }

  /* ================= ຂໍ້ມູນຂາດ ================= */
  function renderGaps() {
    var groups = {};
    var total = 0;
    state.rows.forEach(function (r) {
      var miss = missingOf(r);
      var soft = softGapsOf(r);
      var bad = badDatesOf(r);
      if (!miss.length && !bad.length) return;
      total++;
      var key = r.date || 'ບໍ່ມີວັນທີ';
      (groups[key] = groups[key] || []).push({ row: r, miss: miss, soft: soft, bad: bad });
    });
    $('gapCountChip').textContent = total + ' ແຖວ';

    var keys = Object.keys(groups).sort();
    if (!keys.length) {
      $('gapGroups').innerHTML = '<p class="empty">ບໍ່ມີແຖວຂາດຂໍ້ມູນບັງຄັບ.</p>';
      return;
    }
    $('gapGroups').innerHTML = keys.map(function (k) {
      var list = groups[k];
      return '<div class="gap-group">' +
        '<div class="card-head" style="margin-top:14px"><h2>' + isoToLao(k === 'ບໍ່ມີວັນທີ' ? '' : k) +
        ' <span class="chip chip-warn">' + list.length + ' ແຖວ</span></h2></div>' +
        '<div class="table-wrap"><table class="table table-tight"><thead><tr><th>ລົດ</th><th>ເອກະສານ</th><th>ຈຸດ</th><th>ສິນຄ້າ</th><th>ຂາດ</th><th>ຍັງວ່າງ (ບໍ່ບັງຄັບ)</th><th></th></tr></thead><tbody>' +
        list.map(function (x) {
          var need = x.miss.map(function (f) { return '<span class="chip chip-warn">' + esc(f.label) + '</span>'; })
            .concat(x.bad.map(function (kk) { return '<span class="chip chip-bad">ປີ ' + esc(kk) + '</span>'; }));
          var soft = x.soft.slice(0, 4).map(function (f) { return esc(f.label); }).join(' · ');
          return '<tr><td><strong>' + esc(x.row.truckNo || '—') + '</strong></td><td>' + esc(docOf(x.row)) +
            '</td><td>' + esc(x.row.remark || '—') +
            '</td><td>' + esc(x.row.product || '—') + '</td><td>' + need.join(' ') +
            '</td><td class="muted">' + (soft || '—') + '</td>' +
            '<td class="col-actions"><button class="btn btn-sm" data-edit="' + esc(x.row.id) + '">ເຕີມ</button></td></tr>';
        }).join('') +
        '</tbody></table></div></div>';
    }).join('');
  }

  /* ================= ນຳເຂົ້າ / ສົ່ງອອກ ================= */
  function normHeader(h) { return String(h == null ? '' : h).replace(/\s+/g, ' ').trim(); }

  function mapHeaders(headerRow) {
    var map = {};
    var used = {};
    var generic = { den: [], temp: [] };
    headerRow.forEach(function (h, idx) {
      var t = normHeader(h);
      if (!t) return;
      for (var i = 0; i < HEADER_MAP.length; i++) {
        if (!HEADER_MAP[i][0].test(t)) continue;
        var key = HEADER_MAP[i][1];
        if (used[key]) continue;      // ຖັນຊ້ຳ: ອັນທຳອິດທີ່ຈັບໄດ້ກ່ອນ
        map[key] = idx;
        used[key] = true;
        return;
      }
      if (/den.*(obs|sity)|ຄວາມໜາ/i.test(t)) generic.den.push(idx);
      else if (/^temp/i.test(t)) generic.temp.push(idx);
    });

    /* ຖັນຊ້ຳແບບ "Den.obs" ຫຼື "Temp." ສອງອັນ:
       ອັນທຳອິດ = ຕອນໂຫຼດ/ຕົ້ນທາງ, ອັນທີສອງ = ຕອນຮັບ (ຢູ່ຫຼັງວັນຮັບ) */
    var recvIdx = map.receivedDate === undefined ? Infinity : map.receivedDate;
    generic.den.forEach(function (idx) {
      if (map.denLoad === undefined) map.denLoad = idx;
      else if (map.denRecv === undefined) map.denRecv = idx;
    });
    generic.temp.forEach(function (idx) {
      if (map.tempOrigin === undefined && idx < recvIdx) { map.tempOrigin = idx; return; }
      if (map.tempRecv === undefined) map.tempRecv = idx;
      else if (map.tempOrigin === undefined) map.tempOrigin = idx;
    });
    return map;
  }

  function detectHeaderRow(aoa) {
    for (var i = 0; i < Math.min(aoa.length, 12); i++) {
      var row = aoa[i] || [];
      var hits = 0;
      row.forEach(function (c) {
        var t = normHeader(c);
        HEADER_MAP.forEach(function (m) { if (m[0].test(t)) hits++; });
      });
      if (hits >= 3) return i;
    }
    return 0;
  }

  function rowsFromSheet(aoa) {
    if (!aoa || !aoa.length) return { rows: [], map: {}, headerIndex: 0 };
    var hi = detectHeaderRow(aoa);
    var map = mapHeaders(aoa[hi] || []);
    var out = [];
    for (var i = hi + 1; i < aoa.length; i++) {
      var src = aoa[i] || [];
      var obj = {};
      var any = false;
      Object.keys(map).forEach(function (key) {
        var v = src[map[key]];
        if (v === undefined || v === null || String(v).trim() === '') return;
        any = true;
        var fdef = FIELDS.filter(function (f) { return f.key === key; })[0];
        if (fdef && fdef.type === 'date') obj[key] = normDate(v);
        else if (fdef && fdef.type === 'number') obj[key] = toNum(v);
        else obj[key] = String(v).trim();
      });
      if (!any) continue;
      var truck = obj.truckNo || '';
      if (!truck && !obj.deliveryNo && !obj.invoiceNo) continue; // ແຖວຫວ່າງ/ແຖວເລກລຳດັບລ້ວນ
      if (!obj.date && obj.loadedDate) obj.date = obj.loadedDate;
      obj.id = uid() + '-' + i;
      obj.source = 'import';
      out.push(obj);
    }
    return { rows: out, map: map, headerIndex: hi };
  }

  function parseCsv(text) {
    var rows = [], row = [], cur = '', q = false;
    text = text.replace(/^\uFEFF/, '');
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cur += '"'; i++; }
          else q = false;
        } else cur += ch;
      } else {
        if (ch === '"') q = true;
        else if (ch === ',') { row.push(cur); cur = ''; }
        else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
        else if (ch === '\r') { /* skip */ }
        else cur += ch;
      }
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  function handleFile(file) {
    if (!file) return;
    var name = file.name || '';
    if (/\.csv$/i.test(name)) {
      var fr = new FileReader();
      fr.onload = function () {
        var aoa = parseCsv(String(fr.result || ''));
        state.import = { sheets: { 'CSV': aoa }, sheet: 'CSV', fileName: name };
        $('sheetSelect').innerHTML = '<option value="CSV">CSV</option>';
        applyDetectedDoc(name);
        preparePreview();
      };
      fr.readAsText(file, 'utf-8');
      return;
    }
    var rb = new FileReader();
    rb.onload = function () {
      try {
        var wb = XLSX.read(new Uint8Array(rb.result), { type: 'array', cellDates: true });
        var sheets = {};
        wb.SheetNames.forEach(function (sn) {
          sheets[sn] = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' });
        });
        state.import = { sheets: sheets, sheet: wb.SheetNames[0], fileName: name };
        $('sheetSelect').innerHTML = wb.SheetNames.map(function (sn) {
          return '<option value="' + esc(sn) + '">' + esc(sn) + '</option>';
        }).join('');
        applyDetectedDoc(name + ' ' + wb.SheetNames.join(' '));
        preparePreview();
      } catch (e) {
        alert('ອ່ານໄຟບໍ່ໄດ້: ' + e.message);
      }
    };
    rb.readAsArrayBuffer(file);
  }

  function applyDetectedDoc(text) {
    var hit = detectDoc(text);
    if (hit && $('importDoc')) $('importDoc').value = hit;
  }

  function preparePreview() {
    var imp = state.import;
    if (!imp) return;
    var aoa = imp.sheets[imp.sheet] || [];
    var res = rowsFromSheet(aoa);
    var doc = $('importDoc').value || DEFAULT_DOCS[0];
    res.rows.forEach(function (r) { r.docType = doc; });
    imp.parsed = res.rows;
    imp.doc = doc;
    imp.map = res.map;

    var keys = Object.keys(res.map);
    var mapped = keys.map(function (k) {
      var f = FIELDS.filter(function (x) { return x.key === k; })[0];
      return f ? f.label : k;
    });
    $('importSummary').innerHTML =
      'ໄຟ: <b>' + esc(imp.fileName) + '</b><br>' +
      'ແຜ່ນ: <b>' + esc(imp.sheet) + '</b> · ເອກະສານ: <b>' + esc(doc) + '</b> · ແຖວຂໍ້ມູນທີ່ອ່ານໄດ້: <b>' + res.rows.length + '</b><br>' +
      'ຖັນທີ່ຈັບຄູ່ໄດ້ (' + keys.length + '): ' + esc(mapped.join(', ')) + '<br>' +
      'ຖັນທີ່ບໍ່ພົບ: ' + esc(FIELDS.filter(function (f) { return res.map[f.key] === undefined; })
        .map(function (f) { return f.label; }).join(', ') || 'ບໍ່ມີ');

    var head = ['ວັນທີ', 'ລົດ', 'ຈຸດ', 'ໃບບິນ', 'ສິນຄ້າ', 'ລິດ 30°C'];
    $('previewTable').querySelector('thead').innerHTML =
      '<tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>';
    $('previewTable').querySelector('tbody').innerHTML = res.rows.slice(0, 5).map(function (r) {
      return '<tr><td>' + isoToLao(r.date) + '</td><td>' + esc(r.truckNo || '—') + '</td><td>' +
        esc(r.remark || '—') + '</td><td>' + esc(r.invoiceNo || '—') + '</td><td>' +
        esc(r.product || '—') + '</td><td class="num">' + fmt(toNum(r.lrt30)) + '</td></tr>';
    }).join('') || '<tr><td colspan="6" class="empty">ບໍ່ພົບແຖວຂໍ້ມູນ</td></tr>';

    $('importPanel').hidden = false;
  }

  function confirmImport() {
    var imp = state.import;
    if (!imp || !imp.parsed) return;
    var mode = $('importMode').value;
    var doc = $('importDoc').value || DEFAULT_DOCS[0];
    if (!imp.parsed.length) { alert('ບໍ່ມີແຖວໃຫ້ນຳເຂົ້າ.'); return; }
    imp.parsed.forEach(function (r) { r.docType = doc; });
    if (mode === 'replace') {
      var keep = state.rows.filter(function (r) { return docOf(r) !== doc; });
      if (!confirm('ແທນຂໍ້ມູນຂອງ "' + doc + '" ທັງໝົດ (' + (state.rows.length - keep.length) +
        ' ແຖວ) ດ້ວຍ ' + imp.parsed.length + ' ແຖວນີ້? ເອກະສານອື່ນບໍ່ຖືກກະທົບ.')) return;
      state.rows = keep.concat(imp.parsed);
    } else {
      state.rows = state.rows.concat(imp.parsed);
    }
    if (!saveRows()) return;
    var n = imp.parsed.length;
    state.import = null;
    $('importPanel').hidden = true;
    $('fileInput').value = '';
    renderAll();
    $('formError').hidden = true;
    switchScreen('table');
    alert('ນຳເຂົ້າແລ້ວ ' + n + ' ແຖວ ເຂົ້າເອກະສານ "' + doc + '". ກວດໜ້າ "ຂໍ້ມູນຂາດ" ເພື່ອເຫັນຈຸດທີ່ຍັງຫວ່າງ.');
  }

  function exportAoa(docFilter) {
    var header = ['ເອກະສານ'].concat(FIELDS.map(function (f) { return f.label; }));
    var body = state.rows
      .filter(function (r) { return !docFilter || docOf(r) === docFilter; })
      .slice()
      .sort(function (a, b) { return (a.date || '') < (b.date || '') ? -1 : 1; })
      .map(function (r) {
        return [docOf(r)].concat(FIELDS.map(function (f) {
          var v = r[f.key];
          if (f.type === 'number') return toNum(v);
          return v === null || v === undefined ? '' : v;
        }));
      });
    return [header].concat(body);
  }

  function summaryAoa(docFilter) {
    var head = ['ຈຸດຂົນສົ່ງ', 'ຈຳນວນແຖວ', 'ລິດ 30°C', 'ລິດ 15°C', 'ເຊລຂາດ'];
    var base = state.rows.filter(function (r) { return !docFilter || docOf(r) === docFilter; });
    var rows = POINTS.map(function (p) {
      var set = base.filter(function (r) { return r.remark === p; });
      var l30 = set.reduce(function (s, r) { return s + (toNum(r.lrt30) || 0); }, 0);
      var l15 = set.reduce(function (s, r) { var v = litres15(r); return s + (v || 0); }, 0);
      var gaps = set.reduce(function (s, r) { return s + missingOf(r).length + badDatesOf(r).length; }, 0);
      return [p, set.length, Math.round(l30), Math.round(l15), gaps];
    });
    var l30 = base.reduce(function (s, r) { return s + (toNum(r.lrt30) || 0); }, 0);
    var l15 = base.reduce(function (s, r) { var v = litres15(r); return s + (v || 0); }, 0);
    rows.push(['ລວມ', base.length, Math.round(l30), Math.round(l15),
      base.reduce(function (s, r) { return s + missingOf(r).length + badDatesOf(r).length; }, 0)]);
    return [head].concat(rows);
  }

  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1200);
  }

  function safeSheetName(s) {
    return String(s).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31);
  }

  function exportXlsx() {
    var sel = $('exportDoc').value;   // '' = ແຍກທຸກປະເພດ
    try {
      var wb = XLSX.utils.book_new();
      var docs = sel ? [sel] : state.docs.filter(function (d) {
        return state.rows.some(function (r) { return docOf(r) === d; });
      });
      if (!docs.length) { alert('ຍັງບໍ່ມີແຖວຂໍ້ມູນ.'); return; }

      docs.forEach(function (d) {
        var ws = XLSX.utils.aoa_to_sheet(exportAoa(d));
        ws['!cols'] = [{ wch: 20 }].concat(FIELDS.map(function (f) {
          return { wch: f.type === 'date' ? 12 : Math.max(10, Math.min(22, f.label.length + 4)) };
        }));
        XLSX.utils.book_append_sheet(wb, ws, safeSheetName(d));
      });

      var wsSum = XLSX.utils.aoa_to_sheet(summaryAoa(sel));
      wsSum['!cols'] = [{ wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 10 }];
      XLSX.utils.book_append_sheet(wb, wsSum, safeSheetName('ສະຫຼຸບ' + (sel ? ' ' + sel : '')));

      var out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      var fname = 'DOCS-' + (state.period || 'all') + (sel ? '-' + sel.replace(/\s+/g, '-') : '-all-documents') + '-' + stamp() + '.xlsx';
      download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fname);
    } catch (e) {
      alert('ສ້າງໄຟ Excel ບໍ່ໄດ້: ' + e.message + ' — ໃຫ້ໃຊ້ "ດາວໂຫຼດ CSV" ແທນ.');
    }
  }

  function csvText(aoa) {
    return aoa.map(function (r) {
      return r.map(function (c) {
        var s = c === null || c === undefined ? '' : String(c);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
  }

  function exportCsv() {
    var sel = $('exportDoc').value;
    var docs = sel ? [sel] : state.docs.filter(function (d) {
      return state.rows.some(function (r) { return docOf(r) === d; });
    });
    if (!docs.length) { alert('ຍັງບໍ່ມີແຖວຂໍ້ມູນ.'); return; }
    docs.forEach(function (d) {
      var csv = '\uFEFF' + csvText(exportAoa(d));
      download(new Blob([csv], { type: 'text/csv;charset=utf-8' }),
        'DOCS-' + (state.period || 'all') + '-' + d.replace(/\s+/g, '-') + '-' + stamp() + '.csv');
    });
  }

  function stamp() {
    var d = new Date();
    return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }

  function exportJson() {
    var payload = {
      app: 'tnld-tracking', version: 1,
      exportedAt: new Date().toISOString(),
      rows: state.rows
    };
    download(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      'DOCS-backup-' + stamp() + '.json');
  }

  function restoreJson(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var data = JSON.parse(String(fr.result || '{}'));
        var rows = Array.isArray(data) ? data : data.rows;
        if (!Array.isArray(rows)) throw new Error('ບໍ່ພົບລາຍການແຖວ');
        if (!confirm('ກູ້ຄືນ ' + rows.length + ' ແຖວ ແລະ ແທນຂໍ້ມູນປັດຈຸບັນ (' + state.rows.length + ' ແຖວ)?')) return;
        state.rows = rows.map(function (r) {
          if (!r.id) r.id = uid();
          return r;
        });
        saveRows();
        renderAll();
        alert('ກູ້ຄືນແລ້ວ ' + rows.length + ' ແຖວ.');
      } catch (e) {
        alert('ໄຟ JSON ບໍ່ຖືກ: ' + e.message);
      }
    };
    fr.readAsText(file, 'utf-8');
  }

  /* ================= ຮູບ (IndexedDB) ================= */
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var req = indexedDB.open('tnld-photos', 1);
      req.onupgradeneeded = function () {
        var d = req.result;
        if (!d.objectStoreNames.contains('photos')) {
          var s = d.createObjectStore('photos', { keyPath: 'id' });
          s.createIndex('date', 'date');
        }
      };
      req.onsuccess = function () { res(req.result); };
      req.onerror = function () { rej(req.error); };
    });
    return dbp;
  }
  function photoAdd(rec) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction('photos', 'readwrite');
        tx.objectStore('photos').put(rec);
        tx.oncomplete = res;
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function photoAll() {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction('photos', 'readonly');
        var rq = tx.objectStore('photos').getAll();
        rq.onsuccess = function () { res(rq.result || []); };
        rq.onerror = function () { rej(rq.error); };
      });
    }).catch(function () { return []; });
  }
  function photoDel(id) {
    return db().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction('photos', 'readwrite');
        tx.objectStore('photos').delete(id);
        tx.oncomplete = res;
        tx.onerror = res;
      });
    });
  }

  function renderPhotos() {
    photoAll().then(function (list) {
      list.sort(function (a, b) { return (a.date || '') < (b.date || '') ? 1 : -1; });
      if (!list.length) {
        $('photoGrid').innerHTML = '<p class="empty">ຍັງບໍ່ມີຮູບ. ເລືອກວັນທີ ແລະ ຈຸດ ແລ້ວເພີ່ມຮູບ.</p>';
        return;
      }
      $('photoGrid').innerHTML = list.map(function (p) {
        var url = URL.createObjectURL(p.blob);
        return '<figure class="photo">' +
          '<span class="p-tag">' + esc(p.point || '—') + '</span>' +
          '<img src="' + url + '" alt="' + esc(p.name || '') + '" loading="lazy">' +
          '<figcaption class="p-meta"><span>' + isoToLao(p.date) + '</span>' +
          '<button class="p-del" data-photo="' + esc(p.id) + '">ລຶບ</button></figcaption></figure>';
      }).join('');
    });
  }

  function addPhotos() {
    var files = $('p_files').files;
    var date = $('p_date').value;
    var point = $('p_point').value;
    if (!files || !files.length) { alert('ຍັງບໍ່ໄດ້ເລືອກຮູບ.'); return; }
    if (!date) { alert('ເລືອກວັນທີກ່ອນ.'); return; }
    var jobs = Array.prototype.map.call(files, function (f) {
      return photoAdd({
        id: uid(), date: date, point: point, name: f.name,
        type: f.type, size: f.size, blob: f
      });
    });
    Promise.all(jobs).then(function () {
      $('p_files').value = '';
      renderPhotos();
    }).catch(function (e) { alert('ເກັບຮູບບໍ່ໄດ້: ' + e.message); });
  }

  /* ================= ປະເພດເອກະສານ ================= */
  function renderDocs() {
    var ul = $('docList');
    if (!ul) return;
    if (!state.docs.length) {
      ul.innerHTML = '<li class="muted">ຍັງບໍ່ມີປະເພດ</li>';
      return;
    }
    ul.innerHTML = state.docs.map(function (d) {
      var n = state.rows.filter(function (r) { return docOf(r) === d; }).length;
      var canDel = n === 0 && state.docs.length > 1;
      return '<li><span>' + esc(d) + ' <span class="d-count">· ' + n + ' ແຖວ</span></span>' +
        (canDel ? '<button class="p-del" data-deldoc="' + esc(d) + '">ລຶບປະເພດ</button>' : '') + '</li>';
    }).join('');
  }

  function addDocType() {
    var v = ($('newDocName').value || '').trim();
    if (!v) { alert('ພິມຊື່ເອກະສານກ່ອນ.'); return; }
    if (state.docs.indexOf(v) > -1) { alert('ມີປະເພດນີ້ແລ້ວ.'); return; }
    state.docs.push(v);
    saveMeta();
    $('newDocName').value = '';
    refreshDocSelects();
    renderDocs();
  }

  function refreshDocSelects() {
    var keep1 = $('f_docType').value, keep2 = $('fltDoc').value;
    var keep3 = $('importDoc').value, keep4 = $('exportDoc').value;
    fillDocSelect($('f_docType'), false);
    fillDocSelect($('fltDoc'), true);
    fillDocSelect($('importDoc'), false);
    fillDocSelect($('exportDoc'), true, 'ແຍກທຸກປະເພດ (ຄົນລະແຜ່ນ)');
    if (keep1) $('f_docType').value = keep1;
    $('fltDoc').value = keep2;
    $('importDoc').value = keep3;
    $('exportDoc').value = keep4;
  }

  function removeDocType(name) {
    var n = state.rows.filter(function (r) { return docOf(r) === name; }).length;
    if (n > 0) { alert('ລຶບບໍ່ໄດ້: ຍັງມີ ' + n + ' ແຖວຢູ່ໃນເອກະສານນີ້.'); return; }
    if (!confirm('ລຶບປະເພດ "' + name + '"?')) return;
    state.docs = state.docs.filter(function (d) { return d !== name; });
    saveMeta();
    refreshDocSelects();
    renderDocs();
  }

  /* ================= ຜູ້ດູແລ ================= */
  function loadRole() {
    try {
      var r = localStorage.getItem(STORE_ROLE);
      if (r === 'supervisor' || r === 'worker') state.role = r;
    } catch (e) { }
  }
  function saveRole() {
    try { localStorage.setItem(STORE_ROLE, state.role); } catch (e) { }
  }
  function loadChecks() {
    try {
      var c = JSON.parse(localStorage.getItem(STORE_CHECKS) || '{}');
      if (c && typeof c === 'object' && !Array.isArray(c)) state.checks = c;
    } catch (e) { state.checks = {}; }
  }
  function saveChecks() {
    try { localStorage.setItem(STORE_CHECKS, JSON.stringify(state.checks)); } catch (e) { }
  }
  function checkKey() { return state.period || 'all'; }
  function getCheck(doc) {
    var per = state.checks[checkKey()];
    return per && per[doc] ? per[doc] : null;
  }
  function isLocked(row) { return !!getCheck(docOf(row)); }
  function setCheck(doc, rec) {
    var k = checkKey();
    if (!state.checks[k]) state.checks[k] = {};
    if (rec) state.checks[k][doc] = rec;
    else delete state.checks[k][doc];
    if (!Object.keys(state.checks[k]).length) delete state.checks[k];
    saveChecks();
  }
  function rowById(id) {
    return state.rows.filter(function (r) { return r.id === id; })[0] || null;
  }
  function lockedDocs() {
    return state.docs.filter(function (d) { return !!getCheck(d); });
  }
  function stampLao() {
    var d = new Date();
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function docStats() {
    var out = {};
    state.docs.forEach(function (d) { out[d] = { n: 0, ok: 0, gap: 0 }; });
    state.rows.forEach(function (r) {
      if (!inPeriod(r.date)) return;
      var d = docOf(r);
      if (!out[d]) out[d] = { n: 0, ok: 0, gap: 0 };
      var miss = missingOf(r).length + badDatesOf(r).length;
      out[d].n++;
      if (miss) out[d].gap++; else out[d].ok++;
    });
    return out;
  }

  function renderSupervisor() {
    var isSup = state.role === 'supervisor';
    Array.prototype.forEach.call(document.querySelectorAll('.role-switch button'), function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-role') === state.role);
    });
    var note = $('roleNote');
    if (note) {
      note.textContent = isSup
        ? 'ສິດຜູ້ດູແລ: ກວດແລ້ວ ລັອກເອກະສານ ແລະ ອອກໃບສັ່ງງານ ບໍ່ສົ່ງອອກທາງໃດ.'
        : 'ສິດຜູ້ກອກ: ເພີ່ມ ແກ້ ລຶບແຖວໄດ້ ຍົກເວັ້ນເອກະສານທີ່ຜູ້ດູແລລັອກແລ້ວ.';
    }
    if ($('supervisorPeriod')) $('supervisorPeriod').textContent = periodLabel();
    var rf = $('reviewerField');
    if (rf) rf.hidden = !isSup;

    var stats = docStats();
    var head = $('checkHead'), body = $('checkBody');
    if (head) {
      head.innerHTML = '<tr><th>ເອກະສານ</th><th class="num">ແຖວ</th><th class="num">ຄົບ</th>' +
        '<th class="num">ຂາດ</th><th>ສະຖານະ</th>' + (isSup ? '<th>ຜູ້ດູແລ</th>' : '') + '</tr>';
    }
    if (body) {
      body.innerHTML = state.docs.map(function (d) {
        var s = stats[d] || { n: 0, ok: 0, gap: 0 };
        var chk = getCheck(d);
        var chip = chk
          ? '<span class="chip chip-ok">ກວດແລ້ວ</span>'
          : (s.gap ? '<span class="chip chip-warn">ມີຂໍ້ມູນຂາດ</span>' : '<span class="chip chip-neutral">ຍັງບໍ່ກວດ</span>');
        var act = '';
        if (isSup) {
          act = chk
            ? '<button class="btn btn-sm btn-ghost" data-uncheck="' + esc(d) + '">ປົດລັອກ</button>'
            : '<button class="btn btn-sm" data-check="' + esc(d) + '">ກວດແລ້ວ</button>';
        }
        return '<tr><td><strong>' + esc(d) + '</strong></td>' +
          '<td class="num">' + s.n + '</td>' +
          '<td class="num">' + s.ok + '</td>' +
          '<td class="num">' + s.gap + '</td>' +
          '<td>' + chip + '</td>' +
          (isSup ? '<td><div class="row-actions">' + act + '</div></td>' : '') +
          '</tr>';
      }).join('');
    }

    var log = $('checkLog');
    if (log) {
      var per = state.checks[checkKey()] || {};
      var names = Object.keys(per).sort();
      log.hidden = !names.length;
      log.innerHTML = names.length
        ? '<strong>ບັນທຶກການກວດ · ' + esc(periodLabel()) + '</strong>' +
          names.map(function (d) {
            return '<p>' + esc(d) + ' · ' + esc(per[d].reviewer || '—') + ' · ' + esc(per[d].at || '') + '</p>';
          }).join('')
        : '';
    }

    var woCard = $('workOrderCard');
    if (woCard) woCard.hidden = !isSup;
  }

  function workOrderText() {
    var rows = state.rows.filter(function (r) { return inPeriod(r.date); });
    var lines = [];
    lines.push('ໃບສັ່ງງານ · ' + periodLabel());
    lines.push('ອອກໂດຍ ຜູ້ດູແລ · ' + stampLao());
    lines.push('ຂອບເຂດ: ກອກສະເພາະແຖວທີ່ຂາດ, ບໍ່ຕ້ອງສົ່ງໄຟທັງໝົດ.');
    lines.push('');

    var byPoint = {};
    rows.forEach(function (r) {
      var p = r.remark || 'ບໍ່ລະບຸຈຸດ';
      var g = byPoint[p] || (byPoint[p] = { n: 0, gap: 0, cols: {} });
      g.n++;
      var miss = missingOf(r);
      var bad = badDatesOf(r);
      if (miss.length || bad.length) {
        g.gap++;
        miss.forEach(function (f) { g.cols[f.label] = (g.cols[f.label] || 0) + 1; });
        bad.forEach(function (k) {
          var f = FIELDS.filter(function (x) { return x.key === k; })[0];
          var label = 'ວັນທີ ' + (f ? f.label : k);
          g.cols[label] = (g.cols[label] || 0) + 1;
        });
      }
    });
    var points = Object.keys(byPoint).sort();
    if (!points.length) {
      lines.push('ຍັງບໍ່ມີແຖວໃນໄລຍະນີ້.');
    } else {
      lines.push('ຈຸດຂົນສົ່ງທີ່ມີແຖວ:');
      points.forEach(function (p) {
        var g = byPoint[p];
        var cols = Object.keys(g.cols).map(function (c) { return c + ' ×' + g.cols[c]; }).join(', ');
        lines.push('· ' + p + ': ' + g.n + ' ແຖວ · ຂາດ ' + g.gap + ' ແຖວ' + (cols ? ' (' + cols + ')' : ''));
      });
    }
    lines.push('');

    var locked = lockedDocs();
    if (locked.length) lines.push('ເອກະສານກວດແລ້ວ ລັອກ: ' + locked.join(', '));
    lines.push('ສົ່ງກັບ: ແຖວ + ຜົນກວດ (ແຖວໃດຄົບ, ແຖວໃດຂາດ, ຖັນໃດຂາດ)');
    return lines.join('\n');
  }

  function issueWorkOrder() {
    var ta = $('workOrderText');
    if (!ta) return;
    ta.value = workOrderText();
    ta.hidden = false;
    if ($('btnCopyWorkOrder')) $('btnCopyWorkOrder').hidden = false;
  }

  function copyWorkOrder() {
    var ta = $('workOrderText');
    if (!ta || !ta.value) return;
    var btn = $('btnCopyWorkOrder');
    function done() {
      if (!btn) return;
      btn.textContent = 'ຄັດລອກແລ້ວ';
      setTimeout(function () { btn.textContent = 'ຄັດລອກ'; }, 1500);
    }
    function fallback() {
      ta.hidden = false;
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(done, fallback);
    } else fallback();
  }

  function markChecked(doc) {
    if (state.role !== 'supervisor') return;
    var inp = $('reviewerName');
    var who = inp ? String(inp.value).trim() : '';
    who = who || 'ຜູ້ດູແລ';
    try { localStorage.setItem(STORE_REVIEWER, who); } catch (e) { }
    setCheck(doc, { reviewer: who, at: stampLao() });
    renderSupervisor();
    renderTable();
  }

  function unmarkChecked(doc) {
    if (state.role !== 'supervisor') return;
    if (!confirm('ປົດລັອກ "' + doc + '" ໃຫ້ແກ້ໄດ້ອີກ?')) return;
    setCheck(doc, null);
    renderSupervisor();
    renderTable();
  }

  /* ================= ໜ້າຈໍ ================= */
  function switchScreen(name) {
    var valid = ['dashboard', 'entry', 'table', 'gaps', 'export', 'photos', 'guide', 'supervisor'];
    if (valid.indexOf(name) === -1) name = 'dashboard';
    state.screen = name;
    valid.forEach(function (n) {
      var el = $('screen-' + n);
      if (el) el.hidden = n !== name;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-screen') === name);
    });
    if (name === 'dashboard') renderDashboard();
    if (name === 'table') renderTable();
    if (name === 'gaps') renderGaps();
    if (name === 'photos') renderPhotos();
    if (name === 'entry') renderRecent();
    if (name === 'supervisor') renderSupervisor();
    try { history.replaceState(null, '', '#' + name); } catch (e) { /* file:// */ }
    window.scrollTo(0, 0);
  }

  function renderAll() {
    $('rowCountChip').textContent = state.rows.length + ' ແຖວ';
    var hasSample = state.rows.some(function (r) { return r.source === 'sample'; });
    $('sampleNotice').hidden = !(hasSample && !state.noticeDismissed);
    var bytes = 0;
    try { bytes = (localStorage.getItem(STORE_ROWS) || '').length * 2; } catch (e) { }
    $('storageInfo').textContent = 'ຂໍ້ມູນໃນເຄື່ອງ: ' + (bytes / 1024).toFixed(1) + ' KB';
    buildPeriods();
    renderDashboard();
    renderTable();
    renderGaps();
    renderRecent();
    renderDocs();
    if (state.screen === 'photos') renderPhotos();
    if (state.screen === 'supervisor') renderSupervisor();
  }

  /* ================= ເລີ່ມຕົ້ນ ================= */
  function bind() {
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-edit]');
      if (t) {
        var er = rowById(t.getAttribute('data-edit'));
        if (er && isLocked(er)) { alert('ເອກະສານນີ້ກວດແລ້ວ ແລະ ລັອກ. ໃຫ້ຜູ້ດູແລປົດລັອກກ່ອນ.'); return; }
        startEdit(t.getAttribute('data-edit')); return;
      }
      var d = ev.target.closest('[data-del]');
      if (d) {
        var id = d.getAttribute('data-del');
        var row = state.rows.filter(function (r) { return r.id === id; })[0];
        if (!row) return;
        if (isLocked(row)) { alert('ເອກະສານນີ້ກວດແລ້ວ ແລະ ລັອກ. ໃຫ້ຜູ້ດູແລປົດລັອກກ່ອນ.'); return; }
        if (!confirm('ລຶບແຖວ ' + (row.truckNo || '') + ' · ' + isoToLao(row.date) + '?')) return;
        state.rows = state.rows.filter(function (r) { return r.id !== id; });
        saveRows(); renderAll();
        return;
      }
      var ck = ev.target.closest('[data-check]');
      if (ck) { markChecked(ck.getAttribute('data-check')); return; }
      var un = ev.target.closest('[data-uncheck]');
      if (un) { unmarkChecked(un.getAttribute('data-uncheck')); return; }
      var rb = ev.target.closest('.role-switch [data-role]');
      if (rb) { state.role = rb.getAttribute('data-role'); saveRole(); renderSupervisor(); renderTable(); return; }
      var p = ev.target.closest('[data-photo]');
      if (p) {
        if (!confirm('ລຶບຮູບນີ້?')) return;
        photoDel(p.getAttribute('data-photo')).then(renderPhotos);
        return;
      }
      var dd = ev.target.closest('[data-deldoc]');
      if (dd) { removeDocType(dd.getAttribute('data-deldoc')); return; }
    });

    $('tabs').addEventListener('click', function (ev) {
      var b = ev.target.closest('.tab');
      if (b) switchScreen(b.getAttribute('data-screen'));
    });

    $('periodInput').addEventListener('change', function () {
      applyPeriod(this.value);
    });
    $('periodAll').addEventListener('change', function () {
      applyPeriod(this.checked ? '' : pickPeriod());
    });

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        switchScreen(a.getAttribute('href').slice(1));
      });
    });

    $('entryForm').addEventListener('submit', saveEntry);
    $('btnReset').addEventListener('click', function () { resetForm(false); });
    $('btnCancelEdit').addEventListener('click', function () { resetForm(true); });
    $('f_date').addEventListener('change', renderRecent);

    ['fltFrom', 'fltTo', 'fltPoint', 'fltProduct', 'fltState', 'fltDoc'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        state.filters.from = $('fltFrom').value;
        state.filters.to = $('fltTo').value;
        state.filters.point = $('fltPoint').value;
        state.filters.product = $('fltProduct').value;
        state.filters.state = $('fltState').value;
        state.filters.doc = $('fltDoc').value;
        renderTable();
      });
    });
    $('fltSearch').addEventListener('input', function () {
      state.filters.search = $('fltSearch').value;
      renderTable();
    });
    $('btnClearFilters').addEventListener('click', function () {
      state.filters = { from: '', to: '', point: '', product: '', state: '', search: '', doc: '' };
      ['fltFrom', 'fltTo', 'fltPoint', 'fltProduct', 'fltState', 'fltSearch', 'fltDoc'].forEach(function (id) { $(id).value = ''; });
      renderTable();
    });

    /* ນຳເຂົ້າ */
    $('btnPickFile').addEventListener('click', function () { $('fileInput').click(); });
    $('fileInput').addEventListener('change', function () { handleFile(this.files[0]); });
    var dz = $('dropZone');
    ['dragenter', 'dragover'].forEach(function (e) {
      dz.addEventListener(e, function (ev) { ev.preventDefault(); dz.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (e) {
      dz.addEventListener(e, function (ev) { ev.preventDefault(); dz.classList.remove('is-over'); });
    });
    dz.addEventListener('drop', function (ev) {
      if (ev.dataTransfer && ev.dataTransfer.files.length) handleFile(ev.dataTransfer.files[0]);
    });
    $('sheetSelect').addEventListener('change', function () {
      if (!state.import) return;
      state.import.sheet = this.value;
      preparePreview();
    });
    $('importDoc').addEventListener('change', function () {
      if (state.import) preparePreview();
    });
    $('btnAddDoc').addEventListener('click', addDocType);
    $('newDocName').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addDocType(); }
    });
    $('btnConfirmImport').addEventListener('click', confirmImport);
    $('btnCancelImport').addEventListener('click', function () {
      state.import = null;
      $('importPanel').hidden = true;
      $('fileInput').value = '';
    });

    /* ສົ່ງອອກ */
    $('btnExportXlsx').addEventListener('click', exportXlsx);
    $('btnExportCsv').addEventListener('click', exportCsv);
    $('btnBackupJson').addEventListener('click', exportJson);
    $('restoreInput').addEventListener('change', function () {
      if (this.files[0]) restoreJson(this.files[0]);
      this.value = '';
    });

    /* ຮູບ */
    $('btnAddPhotos').addEventListener('click', addPhotos);

    /* ຜູ້ດູແລ */
    if ($('btnWorkOrder')) $('btnWorkOrder').addEventListener('click', issueWorkOrder);
    if ($('btnCopyWorkOrder')) $('btnCopyWorkOrder').addEventListener('click', copyWorkOrder);

    /* ຕົວຢ່າງ */
    $('btnClearSample').addEventListener('click', function () {
      if (!confirm('ລຶບແຖວຕົວຢ່າງທັງໝົດ?')) return;
      state.rows = state.rows.filter(function (r) { return r.source !== 'sample'; });
      saveRows(); renderAll();
    });
    $('btnDismissNotice').addEventListener('click', function () {
      state.noticeDismissed = true;
      $('sampleNotice').hidden = true;
    });

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (state.screen === 'dashboard') renderDashboard();
      }, 150);
    });
  }

  function init() {
    loadMeta();
    loadRole();
    loadChecks();
    try {
      var rv = localStorage.getItem(STORE_REVIEWER);
      if (rv && $('reviewerName')) $('reviewerName').value = rv;
    } catch (e) { }
    buildForm();

    var stored = loadRows();
    if (stored === null) {
      state.rows = sampleRows();
      saveRows();
    } else {
      state.rows = stored;
      state.rows.forEach(function (r) { if (!r.docType) r.docType = DEFAULT_DOCS[0]; });
    }

    // ຕົວກັ່ນ
    POINTS.forEach(function (p) {
      var o = document.createElement('option');
      o.value = p; o.textContent = p;
      $('fltPoint').appendChild(o);
    });
    PRODUCTS.forEach(function (p) {
      var o = document.createElement('option');
      o.value = p; o.textContent = p;
      $('fltProduct').appendChild(o);
    });

    var today = new Date();
    $('f_date').value = isoFromDate(today);
    $('f_loadedDate').value = isoFromDate(today);
    $('p_date').value = isoFromDate(today);

    state.period = pickPeriod();
    state.year = state.period ? state.period.slice(0, 4) : '';
    var curMonth = today.getFullYear() + '-' + pad2(today.getMonth() + 1);
    if (state.period && state.period !== curMonth) {
      // ເຮັດວຽກເດືອນອື່ນ: ຟອມເລີ່ມຕົ້ນຢູ່ວັນທີ 1 ຂອງເດືອນນັ້ນ
      $('f_date').value = state.period + '-01';
      $('f_loadedDate').value = state.period + '-01';
      $('p_date').value = state.period + '-01';
    }
    buildPeriods();

    bind();
    renderAll();
    $('f_remark').addEventListener('change', renderRecent);
    $('f_product').addEventListener('change', updateCalc);

    var hash = (location.hash || '').replace('#', '');
    switchScreen(hash || 'dashboard');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
