/* Combined, read-only document and delivery report. */
(function (global) {
  'use strict';
  var kinds = ['cargo', 'invoice', 'manual', 'ho'];
  var labels = {cargo: 'Cargo Receipt', invoice: 'ໃບຈ່າຍ / PVO', manual: 'Manual Inv', ho: 'HO ລາຍເດືອນ', delivery: 'Delivery rows'};
  var numeric = ['litres30', 'litres15', 'lossGain'];
  function value(obj, keys) { for (var i=0;i<keys.length;i++) if(obj&&obj[keys[i]]!==undefined&&obj[keys[i]]!==null&&obj[keys[i]]!=='') return obj[keys[i]]; return null; }
  function number(obj, keys) { var v=value(obj,keys); if(v===null)return null; var n=Number(v);return isFinite(n)?n:null; }
  function missing(obj, keys) { return keys.filter(function(k){return value(obj,[k])===null;}); }
  function month(obj) { var d=value(obj,['dateISO','date','loadedDate','invoiceDate']); if(!d)return 'Unknown'; var m=String(d).match(/^(\d{4})[-./](\d{1,2})/); if(m)return m[1]+'-'+('0'+m[2]).slice(-2); var lao=String(d).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);return lao?lao[3]+'-'+('0'+lao[2]).slice(-2):'Unknown'; }
  function records() {
    var out=[]; var store=global.TNLDStore;
    if(store) kinds.forEach(function(k){store.list(k).forEach(function(d){out.push({type:labels[k], kind:k, doc:d});});});
    if(store) store.deliveryRows().forEach(function(d){out.push({type:labels.delivery,kind:'delivery',doc:d});});
    return out;
  }
  function calc() {
    var recs=records(), totals={}, depots={}, months={}, gaps=[];
    function agg(bucket,r){bucket.count=(bucket.count||0)+1;['litres30','litres15','lossGain'].forEach(function(k){var n=r[k];bucket[k]=(bucket[k]||0)+(n===null?0:n);});}
    recs.forEach(function(r){var d=r.doc, vals={litres30:number(d,['litres30','lrt30','volume30','received30','loaded30']),litres15:number(d,['litres15','volume15','received15','loaded15']),lossGain:number(d,['lossGain','loss','gain','loss30'])};
      if(r.kind==='delivery'&&vals.litres15===null){var v30=vals.litres30,t=number(d,['tempOrigin','temperature']),p=String(value(d,['product'])||'').toUpperCase(),a=p==='REGULAR'?0.00119:(p==='DIESEL'?0.00083:(p==='GASOIL'?0.00084:null));if(v30!==null&&t!==null&&a!==null)vals.litres15=v30*(1-a*(t-15));}
      if(r.kind==='delivery'&&vals.lossGain===null){var q=number(d,['qty']);if(vals.litres30!==null&&q!==null)vals.lossGain=vals.litres30-q;}
      var item={type:r.type,kind:r.kind,doc:d,values:vals};agg(totals[r.type]||(totals[r.type]={}),vals);
      var depot=value(d,['depot','refinery','remark','location'])||'Unknown';agg(depots[depot]||(depots[depot]={}),vals);
      var mon=month(d);agg(months[mon]||(months[mon]={}),vals);
      var miss=missing(d,['date','dateISO','depot','refinery','remark','litres30','lrt30','litres15','invoiceNo','docNo']);if(miss.length)gaps.push({type:r.type,id:value(d,['id','invoiceNo','docNo'])||'—',missing:miss.join(', ')});
    });
    return {records:recs,totals:totals,depots:depots,months:months,gaps:gaps};
  }
  function fmt(n){return n===null?'—':new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);}
  function cell(tag,text){var el=document.createElement(tag);el.textContent=text;return el;}
  function table(headers, rows){var wrap=document.createElement('div');wrap.className='table-wrap';var t=document.createElement('table');t.className='table table-tight';var th=document.createElement('thead'),tr=document.createElement('tr');headers.forEach(function(x){tr.appendChild(cell('th',x));});th.appendChild(tr);t.appendChild(th);var tb=document.createElement('tbody');rows.forEach(function(row){var r=document.createElement('tr');row.forEach(function(x){r.appendChild(cell('td',String(x)));});tb.appendChild(r);});t.appendChild(tb);wrap.appendChild(t);return wrap;}
  function mount(root){if(!root)return;root.textContent='';var result=calc();var h=document.createElement('div');h.className='card';h.appendChild(cell('h2','ລາຍງານເອກະສານລວມ'));var exp=document.createElement('button');exp.type='button';exp.className='btn btn-primary';exp.textContent='ສົ່ງອອກ Excel (.xlsx)';exp.addEventListener('click',exportXlsx);h.appendChild(exp);root.appendChild(h);
    root.appendChild(section('ລວມຕາມປະເພດ',table(['ປະເພດ','ຈຳນວນ','ລິດ 30°C','ລິດ 15°C','ສູນເສຍ / ເພີ່ມ'],Object.keys(result.totals).map(function(k){var x=result.totals[k];return[k,x.count,fmt(x.litres30||0),fmt(x.litres15||0),fmt(x.lossGain||0)];}))));
    root.appendChild(section('ລວມຕາມຄັງ / ຈຸດ',summaryTable(result.depots)));root.appendChild(section('ລວມຕາມເດືອນ',summaryTable(result.months)));root.appendChild(section('ເອກະສານຂາດຄ່າ',table(['ປະເພດ','ເອກະສານ','ຄ່າທີ່ຂາດ'],result.gaps.map(function(x){return[x.type,x.id,x.missing];}))));
  }
  function section(title,content){var c=document.createElement('div');c.className='card';c.appendChild(cell('h3',title));c.appendChild(content);return c;}
  function summaryTable(obj){return table(['ລາຍການ','ຈຳນວນ','ລິດ 30°C','ລິດ 15°C','ສູນເສຍ / ເພີ່ມ'],Object.keys(obj).sort().map(function(k){var x=obj[k];return[k,x.count,fmt(x.litres30||0),fmt(x.litres15||0),fmt(x.lossGain||0)];}));}
  function exportXlsx(){var XLSX=global.XLSX;if(!XLSX){global.alert('Excel export is unavailable');return;}var r=calc(),wb=XLSX.utils.book_new();
    kinds.concat(['delivery']).forEach(function(k){var kindLabel=labels[k], rows=r.records.filter(function(x){return x.kind===k;}).map(function(x){var d=x.doc;return Object.assign({DocumentType:kindLabel},d);});XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),({cargo:'Cargo',invoice:'Invoice PVO',manual:'Manual Inv',ho:'HO',delivery:'Delivery'})[k]);});
    var summary=[['Type','Count','Litres 30C','Litres 15C','Loss/Gain']];Object.keys(r.totals).forEach(function(k){var x=r.totals[k];summary.push([k,x.count,x.litres30||0,x.litres15||0,x.lossGain||0]);});summary.push([]);summary.push(['Depot','Count','Litres 30C','Litres 15C','Loss/Gain']);Object.keys(r.depots).sort().forEach(function(k){var x=r.depots[k];summary.push([k,x.count,x.litres30||0,x.litres15||0,x.lossGain||0]);});summary.push([]);summary.push(['Month','Count','Litres 30C','Litres 15C','Loss/Gain']);Object.keys(r.months).sort().forEach(function(k){var x=r.months[k];summary.push([k,x.count,x.litres30||0,x.litres15||0,x.lossGain||0]);});summary.push([]);summary.push(['Missing value documents']);summary.push(['Type','Document','Missing']);r.gaps.forEach(function(x){summary.push([x.type,x.id,x.missing]);});XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(summary),'Summary');XLSX.writeFile(wb,'tnld-combined-report.xlsx');}
  global.TNLD_MODULES = global.TNLD_MODULES || [];
  global.TNLD_MODULES.push({id:'report',label:'ພາບລວມເອກະສານ',storeKind:null,mount:mount,unmount:function(){}});
})(window);
