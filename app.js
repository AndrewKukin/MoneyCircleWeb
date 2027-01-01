const key='moneycircle-web-v1';
const uid=()=> (globalThis.crypto&&typeof crypto.randomUUID==='function') ? crypto.randomUUID() : 'id-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const icons=['fork.knife','gift','house','cross','doc','paw','gamepad','cup','shirt','car','figure.run','banknote','cart','bolt','book','music','airplane','phone','wifi','leaf','star','heart','tag',
 'wineglass','beer','bottle','washingmachine','fridge','sofa','wardrobe','bed','lamp','vacuum','tools','paint','cleaning','beauty','haircut','medicine','dentist','baby','school','graduation','luggage','hotel','fuel','taxi','bus','bicycle','parking','subscription','streaming','internet','mobile','computer','electronics','jewelry','bakery','grocery','coffee','restaurant','ticket','concert','museum','garden','repair','insurance','tax','charity','petfood','vet','sportsgear','swimming','homegoods'];
const iconLabels={'fork.knife':'Еда и продукты','gift':'Подарки','house':'Дом','cross':'Здоровье','doc':'Счета и документы','paw':'Животные','gamepad':'Игры','cup':'Кафе','shirt':'Одежда','car':'Автомобиль','figure.run':'Спорт','banknote':'Деньги','cart':'Покупки','bolt':'Электричество','book':'Книги','music':'Музыка','airplane':'Самолёт','phone':'Телефон','wifi':'Интернет','leaf':'Сад и растения','star':'Избранное','heart':'Забота','tag':'Другое','wineglass':'Алкоголь · бокал','beer':'Пиво','bottle':'Бутылка','washingmachine':'Стиральная машина','fridge':'Холодильник','sofa':'Кресло / диван','wardrobe':'Шкаф','bed':'Кровать','lamp':'Светильник','vacuum':'Пылесос','tools':'Инструменты и ремонт','paint':'Ремонт и отделка','cleaning':'Уборка','beauty':'Косметика','haircut':'Парикмахерская','medicine':'Аптека','dentist':'Стоматолог','baby':'Дети','school':'Школа','graduation':'Образование','luggage':'Путешествия','hotel':'Отель','fuel':'Топливо','taxi':'Такси','bus':'Общественный транспорт','bicycle':'Велосипед','parking':'Парковка','subscription':'Подписки','streaming':'Кино и стриминг','internet':'Интернет и связь','mobile':'Мобильная связь','computer':'Компьютер','electronics':'Электроника','jewelry':'Украшения','bakery':'Выпечка','grocery':'Продуктовый магазин','coffee':'Кофе','restaurant':'Ресторан','ticket':'Билеты','concert':'Концерт','museum':'Музей','garden':'Дача и сад','repair':'Сервис и ремонт','insurance':'Страхование','tax':'Налоги','charity':'Благотворительность','petfood':'Корм для животных','vet':'Ветеринар','sportsgear':'Спортивный инвентарь','swimming':'Плавание','homegoods':'Товары для дома'};
const seeds=[['Еда','fork.knife','#ff8a65','expense'],['Подарки','gift','#ec6a9e','expense'],['Дом','house','#7e8ce0','expense'],['Здоровье','cross','#49b5a2','expense'],['Счета','doc','#5b8def','expense'],['Животные','paw','#b384d6','expense'],['Развлечения','gamepad','#f4b942','expense'],['Рестораны и кафе','cup','#ef6c57','expense'],['Одежда','shirt','#5ec0d2','expense'],['Транспорт','car','#7598f2','expense'],['Спорт','figure.run','#8bc34a','expense'],['Зарплата','banknote','#36b37e','income']];
let state; try { state=JSON.parse(localStorage.getItem(key)||'null'); } catch(e) { state=null; }
state=state||{transactions:[],categories:seeds.map(([name,icon,color,kind])=>({id:uid(),name,icon,color,kind})),period:'month',filter:'all'};
state.settings=Object.assign({theme:'light',backgroundColor:'#f4f7f8',backgroundImage:''},state.settings||{});
const todayISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
if(!state.anchor)state.anchor=todayISO();
let editingTransactionId=null;
let chartType='expense';
let categoryKind='expense'; const $=s=>document.querySelector(s); const $$=s=>[...document.querySelectorAll(s)];
function save(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch(e){alert('Не удалось сохранить настройки в этом браузере. Попробуйте изображение меньшего размера или удалите фоновое фото.');return false}} function rub(n){return new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(n)} function hexColor(h){return h}
function dates(){const d=state.anchor?localDate(state.anchor):new Date(), y=d.getFullYear(),m=d.getMonth(),day=d.getDate();let start,end,label;if(state.period==='day'){start=new Date(y,m,day);end=new Date(y,m,day+1);label=d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}if(state.period==='month'){start=new Date(y,m,1);end=new Date(y,m+1,1);label=d.toLocaleDateString('ru-RU',{month:'long',year:'numeric'})}if(state.period==='quarter'){let sm=Math.floor(m/3)*3;start=new Date(y,sm,1);end=new Date(y,sm+3,1);label=`${sm/3+1} квартал ${y}`}if(state.period==='half'){let sm=m<6?0:6;start=new Date(y,sm,1);end=new Date(y,sm+6,1);label=`${m<6?'1':'2'} полугодие ${y}`}if(state.period==='year'){start=new Date(y,0,1);end=new Date(y+1,0,1);label=String(y)}return {start,end,label}}
function localDate(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}
function inPeriod(t){const d=localDate(t.date);const p=dates();return d>=p.start&&d<p.end}
function render(){
 const p=dates();$('#currentPeriodLabel').textContent=p.label[0].toUpperCase()+p.label.slice(1);
 $$('#periodTabs button').forEach(b=>b.classList.toggle('active',b.dataset.p===state.period));syncPeriodControls();
 const list=state.transactions.filter(inPeriod),expenses=list.filter(t=>t.type==='expense'),incomes=list.filter(t=>t.type==='income');
 const sum=a=>a.reduce((n,t)=>n+(Number(t.amount)||0),0);
 $('#expenseTotal').textContent=rub(sum(expenses));$('#incomeTotal').textContent=rub(sum(incomes));
 $$('.balance-card').forEach(card=>card.classList.toggle('selected',card.dataset.type===chartType));
 $('#chartTitle').textContent=chartType==='expense'?'Распределение расходов':'Распределение доходов';
 renderChart(chartType==='expense'?expenses:incomes);renderOperations(list);renderMonthReminder();
}
function categoryFor(t){return state.categories.find(c=>c.id===t.categoryId)||{name:t.categoryName||'Без категории',color:'#999999',icon:'tag'};}
function renderChart(list){
 const total=list.reduce((a,t)=>a+(Number(t.amount)||0),0), groups={};
 list.forEach(t=>{const c=categoryFor(t),id=t.categoryId||c.name;groups[id]??={amount:0,cat:c};groups[id].amount+=Number(t.amount)||0});
 const arr=Object.values(groups).sort((a,b)=>b.amount-a.amount);
 if(!total){$('#chartArea').innerHTML=`<div class="empty"><b>Пока нет ${chartType==='expense'?'расходов':'доходов'}</b>Добавьте операцию — здесь появится диаграмма</div>`;return;}
 let angle=0;const stops=arr.map(g=>{const from=angle,to=angle+g.amount/total*360;angle=to;return `${g.cat.color} ${from}deg ${to}deg`}).join(',');
 $('#chartArea').innerHTML=`<div class="chart-content"><div class="donut" style="background:conic-gradient(${stops})"><div class="donut-center">${rub(total)}<small class="muted">итого</small></div></div><div class="legend">${arr.map(g=>`<div class="legend-row"><i class="dot" style="background:${g.cat.color}"></i><span>${g.cat.name}</span><small>${rub(g.amount)} · ${Math.round(g.amount/total*100)}%</small></div>`).join('')}</div></div>`;
}
function renderOperations(list){
 const shown=list.filter(t=>state.filter==='all'||t.type===state.filter),groups={};
 shown.forEach(t=>{const c=categoryFor(t),key=`${t.type}:${t.categoryId||c.name}`;groups[key]??={type:t.type,cat:c,items:[]};groups[key].items.push(t)});
 const grouped=Object.values(groups).map(g=>({...g,items:g.items.sort((a,b)=>localDate(b.date)-localDate(a.date)),total:g.items.reduce((a,t)=>a+(Number(t.amount)||0),0)})).sort((a,b)=>b.total-a.total);
 if(!grouped.length){$('#operations').innerHTML='<div class="empty"><b>Нет операций</b>Добавьте первую запись за этот период</div>';return;}
 $('#operations').innerHTML=grouped.map((g,index)=>`<details class="operation-group" ${index===0?'':''}><summary class="group-summary"><span class="op-icon" style="background:${g.cat.color}22;color:${g.cat.color}">${symbol(g.cat.icon)}</span><span class="group-info"><strong>${g.cat.name}</strong><small>${g.type==='expense'?'Расход':'Доход'} · ${g.items.length} ${g.items.length===1?'операция':g.items.length<5?'операции':'операций'}</small></span><span class="group-total" style="color:${g.type==='expense'?'var(--red)':'var(--green)'}">${g.type==='expense'?'−':'+'}${rub(g.total)}</span><span class="group-chevron">⌄</span></summary><div class="group-items">${g.items.map(t=>`<div class="operation"><div class="operation-date">${localDate(t.date).toLocaleDateString('ru-RU',{day:'2-digit',month:'short'})}</div><div class="op-info"><strong>${t.note||g.cat.name}</strong><span>${localDate(t.date).toLocaleDateString('ru-RU')}</span></div><div class="op-amount" style="color:${t.type==='expense'?'var(--red)':'var(--green)'}">${t.type==='expense'?'−':'+'}${rub(t.amount)}</div><button type="button" class="edit-operation" data-id="${t.id}" aria-label="Редактировать операцию" title="Редактировать операцию">✎</button><button type="button" class="delete-operation" data-id="${t.id}" aria-label="Удалить операцию" title="Удалить операцию">✕</button></div>`).join('')}</div></details>`).join('');
}
function monthKey(year,month){return `${year}-${String(month+1).padStart(2,'0')}`;}
function renderMonthReminder(){
 const box=$('#monthReminder');if(!box)return;const now=new Date(),year=now.getFullYear(),month=now.getMonth(),day=now.getDate(),last=new Date(year,month+1,0).getDate();let target=null;
 if(day>=last-2)target={year,month};else if(day<=7){const prev=new Date(year,month-1,1);target={year:prev.getFullYear(),month:prev.getMonth()};}
 if(!target){box.hidden=true;return;}const keyForMonth=monthKey(target.year,target.month);if(localStorage.getItem('moneycircle-reminder-dismissed')===keyForMonth){box.hidden=true;return;}
 const label=new Date(target.year,target.month,1).toLocaleDateString('ru-RU',{month:'long',year:'numeric'});$('#reminderText').textContent=`Не забудьте сохранить копию журнала за ${label}.`;box.dataset.month=keyForMonth;box.hidden=false;
}
function exportJournal(){
 const payload={app:'MoneyCircle',formatVersion:1,exportedAt:new Date().toISOString(),categories:state.categories,transactions:state.transactions,settings:state.settings};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=`MoneyCircle-journal-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importJournal(file){
 try{const data=JSON.parse(await file.text());const tx=Array.isArray(data)?data:data.transactions,cats=Array.isArray(data.categories)?data.categories:state.categories;
  if(!Array.isArray(tx)||!tx.every(t=>t&&typeof t.date==='string'&&Number.isFinite(Number(t.amount))&&['expense','income'].includes(t.type)))throw new Error('Файл не похож на журнал MoneyCircle.');
  if(!confirm(`Импортировать ${tx.length} операций? Текущий журнал и категории будут заменены данными из файла.`))return;
  const safeTx=tx.map(t=>({...t,id:t.id||uid(),amount:Number(t.amount)}));
  const safeCats=cats.filter(c=>c&&typeof c.name==='string'&&['expense','income'].includes(c.kind)).map(c=>({...c,id:c.id||uid()}));
  const next={...state,transactions:safeTx,categories:safeCats,settings:data.settings?Object.assign({},state.settings,data.settings):state.settings};localStorage.setItem(key,JSON.stringify(next));state=next;applyAppearance();render();alert('Журнал успешно загружен.');
 }catch(err){alert(err.message||'Не удалось прочитать файл. Выберите JSON-экспорт MoneyCircle.');}
}
function applyAppearance(){
 const settings=state.settings||{};document.body.dataset.theme=settings.theme==='dark'?'dark':'light';
 document.documentElement.style.setProperty('--page-bg',settings.backgroundColor||'#f4f7f8');
 document.documentElement.style.setProperty('--custom-background-image',settings.backgroundImage?`url("${settings.backgroundImage}")`:'none');
 $('#themeSelect').value=document.body.dataset.theme;$('#backgroundColor').value=settings.backgroundColor||'#f4f7f8';
 $('#appearanceStatus').textContent=settings.backgroundImage?'Пользовательское изображение установлено.':'Изображение фона не выбрано.';
}
function saveAppearance(){
 state.settings={...state.settings,theme:$('#themeSelect').value,backgroundColor:$('#backgroundColor').value};
 if(!save())return;applyAppearance();
}
function resizeAndStoreImage(file){
 if(!file||!file.type.startsWith('image/')){alert('Выберите файл изображения.');return;}
 const status=$('#appearanceStatus');status.textContent='Обрабатываю изображение…';
 const reader=new FileReader();reader.onerror=()=>{status.textContent='Не удалось прочитать файл.'};reader.onload=()=>{
  const img=new Image();img.onerror=()=>{status.textContent='Не удалось открыть изображение.'};img.onload=()=>{
   const scale=Math.min(1,1400/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);const dataURL=canvas.toDataURL('image/jpeg',0.76);
   state.settings={...state.settings,backgroundImage:dataURL};if(save()){applyAppearance();status.textContent='Изображение установлено и сохранено на этом устройстве.';}
  };img.src=reader.result;
 };reader.readAsDataURL(file);
}
function shiftAnchor(direction){
 const base=state.anchor?localDate(state.anchor):new Date(), y=base.getFullYear(),m=base.getMonth(),day=base.getDate();
 const addMonths=delta=>{const target=new Date(y,m+delta,1),last=new Date(target.getFullYear(),target.getMonth()+1,0).getDate();target.setDate(Math.min(day,last));return target};
 let next=base;
 if(state.period==='day')next=new Date(y,m,day+direction);
 else if(state.period==='month')next=addMonths(direction);
 else if(state.period==='quarter')next=addMonths(3*direction);
 else if(state.period==='half')next=addMonths(6*direction);
 else if(state.period==='year')next=addMonths(12*direction);
 state.anchor=[next.getFullYear(),String(next.getMonth()+1).padStart(2,'0'),String(next.getDate()).padStart(2,'0')].join('-');
}
function syncPeriodControls(){const input=$('#periodDate');if(input&&document.activeElement!==input)input.value=state.anchor;const next=$('#nextPeriod');if(next)next.title='Следующий период';}
function symbol(icon){const map={'fork.knife':'🍴',gift:'🎁',house:'⌂',cross:'✚',doc:'▤',paw:'🐾',gamepad:'🎮',cup:'☕',shirt:'👕',car:'🚗','figure.run':'🏃',banknote:'💵',cart:'🛒',bolt:'⚡',book:'📖',music:'🎵',airplane:'✈',phone:'☎',wifi:'⌁',leaf:'🍃',star:'★',heart:'♥',tag:'🏷',wineglass:'🍷',beer:'🍺',bottle:'🧴',washingmachine:'🧺',fridge:'🧊',sofa:'🛋️',wardrobe:'🚪',bed:'🛏️',lamp:'💡',vacuum:'🧹',tools:'🛠️',paint:'🪣',cleaning:'🧽',beauty:'💄',haircut:'💇',medicine:'💊',dentist:'🦷',baby:'🍼',school:'🏫',graduation:'🎓',luggage:'🧳',hotel:'🏨',fuel:'⛽',taxi:'🚕',bus:'🚌',bicycle:'🚲',parking:'🅿️',subscription:'🔁',streaming:'📺',internet:'🌐',mobile:'📱',computer:'💻',electronics:'🔌',jewelry:'💍',bakery:'🥐',grocery:'🛍️',coffee:'☕',restaurant:'🍽️',ticket:'🎟️',concert:'🎤',museum:'🏛️',garden:'🪴',repair:'🔧',insurance:'🛡️',tax:'🧾',charity:'🤝',petfood:'🦴',vet:'🐾',sportsgear:'🏋️',swimming:'🏊',homegoods:'🪑'};return map[icon]||'🏷'}
function fillCategories(){const type=$('input[name=type]:checked').value;$('#category').innerHTML=state.categories.filter(c=>c.kind===type).map(c=>`<option value="${c.id}">${symbol(c.icon)} ${c.name}</option>`).join('')}
function openDialog(d){d.showModal()} function closeDialogs(){$$('dialog').forEach(d=>d.close())}
function renderCategoryList(){const list=state.categories.filter(c=>c.kind===categoryKind);$('#categoryList').innerHTML=`<div class="category-list-wrap">${list.map(c=>`<div class="category-item"><span style="color:${c.color};font-size:21px">${symbol(c.icon)}</span><span>${c.name}</span><button class="category-action edit-cat" data-id="${c.id}">✎</button><button class="category-action delete-cat" data-id="${c.id}">×</button></div>`).join('')}</div>`;$$('.edit-cat').forEach(b=>b.onclick=()=>editCategory(b.dataset.id));$$('.delete-cat').forEach(b=>b.onclick=()=>{state.categories=state.categories.filter(c=>c.id!==b.dataset.id);save();renderCategoryList();render()})}
function editCategory(id){const c=state.categories.find(x=>x.id===id);$('#editingId').value=id;$('#categoryTitle').textContent='Изменить категорию';$('#categoryName').value=c.name;$('#categoryIcon').value=c.icon;$('#categoryColor').value=c.color;openDialog($('#categoryEditor'))}
$$('#periodTabs button').length||(['day','month','quarter','half','year'].forEach((p,i)=>$('#periodTabs').insertAdjacentHTML('beforeend',`<button data-p="${p}" class="${p===state.period?'active':''}">${['День','Месяц','Квартал','Полгода','Год'][i]}</button>`)));$$('#periodTabs button').forEach(b=>b.onclick=()=>{state.period=b.dataset.p;save();render()});$('#prevPeriod').onclick=()=>{shiftAnchor(-1);save();render()};$('#nextPeriod').onclick=()=>{shiftAnchor(1);save();render()};$('#periodDate').onchange=e=>{if(e.target.value){state.anchor=e.target.value;save();render()}};$('#todayPeriod').onclick=()=>{state.anchor=todayISO();save();render()};$('#filterSelect').onchange=e=>{state.filter=e.target.value;render()};$('#addBtn').onclick=()=>{ editingTransactionId=null; $('#transactionTitle').textContent='Новая запись'; $('#amount').value='';$('#note').value='';$('#date').value=todayISO();$('input[value=expense]').checked=true;fillCategories();openDialog($('#transactionDialog'))};$$('input[name=type]').forEach(i=>i.onchange=fillCategories);$('#transactionForm').onsubmit=e=>{e.preventDefault();const transaction={id:editingTransactionId||uid(),amount:Number($('#amount').value),date:$('#date').value,note:$('#note').value,type:$('input[name=type]:checked').value,categoryId:$('#category').value}; const updated=editingTransactionId?state.transactions.map(t=>t.id===editingTransactionId?transaction:t):[...state.transactions,transaction]; try{localStorage.setItem(key,JSON.stringify({...state,transactions:updated}))}catch(error){alert('Не удалось сохранить изменения. Проверьте настройки хранилища браузера.');return} state.transactions=updated;editingTransactionId=null;closeDialogs();render()};$('#categoriesBtn').onclick=()=>{categoryKind='expense';renderCategoryList();openDialog($('#categoriesDialog'))};$$('.category-tabs button').forEach(b=>b.onclick=()=>{$$('.category-tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');categoryKind=b.dataset.kind;renderCategoryList()});$('#newCategoryBtn').onclick=()=>{$('#editingId').value='';$('#categoryTitle').textContent='Новая категория';$('#categoryName').value='';$('#categoryColor').value='#36b37e';$('#categoryIcon').value='tag';openDialog($('#categoryEditor'))};$('#categoryForm').onsubmit=e=>{e.preventDefault();let id=$('#editingId').value,c={id:id||uid(),name:$('#categoryName').value,icon:$('#categoryIcon').value,color:$('#categoryColor').value,kind:categoryKind};if(id)state.categories=state.categories.map(x=>x.id===id?c:x);else state.categories.push(c);save();closeDialogs();renderCategoryList();render()};$('#categoryIcon').innerHTML=icons.map(i=>`<option value="${i}">${symbol(i)} ${iconLabels[i]||i}</option>`).join('');$$('[data-close]').forEach(b=>b.onclick=closeDialogs);
$('#settingsBtn').onclick=()=>{applyAppearance();openDialog($('#appearanceDialog'))};
$('#themeSelect').onchange=saveAppearance;$('#backgroundColor').oninput=saveAppearance;
$('#backgroundImage').onchange=e=>{const f=e.target.files[0];if(f)resizeAndStoreImage(f);e.target.value=''};
$('#removeBackgroundImage').onclick=()=>{state.settings={...state.settings,backgroundImage:''};if(save())applyAppearance()};
applyAppearance();
$$('.balance-card').forEach(card=>{card.setAttribute('role','button');card.tabIndex=0;const select=()=>{chartType=card.dataset.type;render()};card.addEventListener('click',select);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}})});
$('#exportBtn').onclick=exportJournal;$('#reminderExportBtn').onclick=exportJournal;
$('#importBtn').onclick=()=>$('#importFile').click();$('#importFile').onchange=e=>{if(e.target.files[0])importJournal(e.target.files[0]);e.target.value=''};
$('#dismissReminder').onclick=()=>{localStorage.setItem('moneycircle-reminder-dismissed',$('#monthReminder').dataset.month);renderMonthReminder()};
render();

$('#operations').addEventListener('click', e => {
  const button = e.target.closest('.delete-operation');
  if (!button || !confirm('Удалить эту операцию?')) return;
  const next = state.transactions.filter(t => t.id !== button.dataset.id);
  try { localStorage.setItem(key, JSON.stringify({...state, transactions: next})); }
  catch (error) { alert('Не удалось сохранить изменения. Проверьте настройки хранилища браузера.'); return; }
  state.transactions = next;
  render();
});

$('#operations').addEventListener('click', e => {
  const button=e.target.closest('.edit-operation'); if (!button) return;
  const t=state.transactions.find(item=>item.id===button.dataset.id); if (!t) return;
  editingTransactionId=t.id; $('#transactionTitle').textContent='Редактировать запись';
  $('#amount').value=t.amount; $('#date').value=t.date; $('#note').value=t.note || '';
  document.querySelector('input[name=type][value='+t.type+']').checked=true; fillCategories();
  if (![...$('#category').options].some(o=>o.value===t.categoryId)) { const option=document.createElement('option'); option.value=t.categoryId; option.textContent='Удалённая категория'; $('#category').append(option); }
  $('#category').value=t.categoryId; openDialog($('#transactionDialog'));
});
