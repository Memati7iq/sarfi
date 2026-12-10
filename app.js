'use strict';
(() => {
  const KEY = 'sarfi-public-demo-v1:transactions';
  const THEME = 'sarfi-public-demo-v1:appearance';
  const wallets = [{id:'cash',name:'النقد',icon:'◈',base:250000},{id:'savings',name:'الادخار',icon:'▣',base:500000}];
  const categories = {expense:['طعام','نقل','تسوق','فواتير','أخرى'],income:['راتب','عمل','أخرى']};
  const seed = [{id:'sample-1',type:'income',amount:350000,wallet:'cash',category:'راتب',note:'دخل تجريبي',date:'2026-12-06'},{id:'sample-2',type:'expense',amount:45000,wallet:'cash',category:'طعام',note:'مشتريات المنزل',date:'2026-12-07'},{id:'sample-3',type:'expense',amount:20000,wallet:'cash',category:'نقل',note:'تنقلات',date:'2026-12-08'},{id:'sample-4',type:'expense',amount:30000,wallet:'savings',category:'فواتير',note:'فاتورة تجريبية',date:'2026-12-09'}];
  const $=id=>document.getElementById(id);
  const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);
  const copySeed=()=>seed.map(x=>({...x}));
  const valid=t=>t&&typeof t.id==='string'&&Object.hasOwn(categories,t.type)&&Number.isSafeInteger(t.amount)&&t.amount>0&&t.amount<=1e9&&wallets.some(w=>w.id===t.wallet)&&categories[t.type].includes(t.category)&&typeof t.note==='string'&&t.note.length<=80&&typeof t.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(t.date);
  let transactions=copySeed();
  let storageAvailable=true;
  try {const raw=localStorage.getItem(KEY);if(raw!==null){const value=JSON.parse(raw);if(Array.isArray(value)&&value.every(valid)&&new Set(value.map(t=>t.id)).size===value.length)transactions=value;}}catch{storageAvailable=false;}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(transactions));return true;}catch{storageAvailable=false;return false;}};
  function status(message,error=false){$('form-status').textContent=message;$('form-status').classList.toggle('error',error);}
  function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
  function totals(list){return list.reduce((a,t)=>{a[t.type]+=t.amount;return a;},{income:0,expense:0});}
  function render(){
    const t=totals(transactions);$('income').textContent=fmt(t.income);$('expenses').textContent=fmt(t.expense);$('balance').textContent=fmt(wallets.reduce((s,w)=>s+w.base,0)+t.income-t.expense);
    $('wallets').replaceChildren(...wallets.map(w=>{const sums=totals(transactions.filter(t=>t.wallet===w.id));const row=el('div','wallet'), info=el('div','wallet-info'), detail=el('div');info.append(el('span','coin',w.icon));detail.append(el('strong','',w.name),el('small','','رصيد تجريبي'));info.append(detail);row.append(info,el('strong','money',fmt(w.base+sums.income-sums.expense)+' IQD'));return row;}));
    const breakdown=categories.expense.map(c=>({name:c,value:transactions.filter(t=>t.type==='expense'&&t.category===c).reduce((s,t)=>s+t.amount,0)})).filter(c=>c.value>0).sort((a,b)=>b.value-a.value);
    $('breakdown').replaceChildren(...(breakdown.length?breakdown.map(c=>{const row=el('div'),label=el('div','bar-label'),track=el('div','bar-track'),bar=el('div','bar');label.append(el('span','',c.name),el('span','money',fmt(c.value)+' IQD'));bar.style.width=(c.value/t.expense*100)+'%';track.append(bar);row.append(label,track);return row;}):[el('p','empty','لا توجد مصروفات مسجلة.')]));
    const filter=$('filter').value;const list=transactions.filter(t=>filter==='all'||t.type===filter).slice().reverse();
    $('transactions').replaceChildren(...(list.length?list.map(t=>{const row=el('div','transaction'),info=el('div','transaction-info'),detail=el('div'),actions=el('div','transaction-actions');info.append(el('span','coin',t.type==='income'?'↗':'↘'));detail.append(el('strong','',t.note||t.category),el('small','',`${t.category} · ${wallets.find(w=>w.id===t.wallet).name} · ${t.date}`));info.append(detail);actions.append(el('strong','money '+(t.type==='income'?'positive':'negative'),(t.type==='income'?'+':'−')+fmt(t.amount)+' IQD'));const button=el('button','delete','حذف');button.type='button';button.setAttribute('aria-label','حذف حركة '+(t.note||t.category));button.addEventListener('click',()=>{if(!window.confirm('حذف هذه الحركة من بيانات الديمو؟'))return;transactions=transactions.filter(x=>x.id!==t.id);const ok=save();render();status(ok?'حُذفت الحركة.':'حُذفت مؤقتاً؛ التخزين غير متاح.',!ok);});actions.append(button);row.append(info,actions);return row;}):[el('p','empty','لا توجد حركات مطابقة.')]));
  }
  function updateCategories(){const type=document.querySelector('input[name=type]:checked').value;$('category').replaceChildren(...categories[type].map(c=>{const o=el('option','',c);o.value=c;return o;}));}
  function applyTheme(theme){document.documentElement.dataset.theme=theme;$('theme').textContent=theme==='dark'?'☀ الوضع المشرق':'☾ الوضع الداكن';$('theme').setAttribute('aria-pressed',String(theme==='light'));try{localStorage.setItem(THEME,theme);}catch{}}
  let theme='dark';try{const x=localStorage.getItem(THEME);if(x==='light'||x==='dark')theme=x;}catch{}applyTheme(theme);
  $('theme').addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  document.querySelectorAll('input[name=type]').forEach(r=>r.addEventListener('change',updateCategories));
  $('filter').addEventListener('change',render);
  $('quick-add').addEventListener('click',()=>{$('entry').scrollIntoView({block:'center',behavior:'smooth'});$('amount').focus({preventScroll:true});});
  $('transaction-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const t={id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),type:f.get('type'),amount:Number(f.get('amount')),wallet:f.get('wallet'),category:f.get('category'),note:String(f.get('note')).trim(),date:new Date().toLocaleDateString('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'})};if(!valid(t)){status('تحقق من المبلغ والحقول المطلوبة.',true);return;}transactions.push(t);const ok=save();e.currentTarget.reset();updateCategories();$('filter').value='all';render();status(ok?'تم حفظ الحركة في هذا المتصفح.':'تمت الإضافة مؤقتاً؛ التخزين غير متاح.',!ok);});
  $('reset').addEventListener('click',()=>{if(!window.confirm('استعادة بيانات الديمو؟ ستُحذف الحركات التي أضفتها هنا فقط.'))return;transactions=copySeed();const ok=save();$('filter').value='all';render();status(ok?'تمت استعادة البيانات التجريبية.':'استُعيدت مؤقتاً؛ التخزين غير متاح.',!ok);});
  updateCategories();render();if(!storageAvailable)status('التخزين المحلي غير متاح؛ قد لا تبقى البيانات بعد الإغلاق.',true);
})();
