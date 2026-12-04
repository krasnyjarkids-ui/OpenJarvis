
'use strict';
const $=id=>document.getElementById(id);
const key='jarvis-mobile-v1';
const initial=()=>({tasks:[],notes:[],chat:[],speak:false});
let state=initial();
try {const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&Array.isArray(saved.tasks)&&Array.isArray(saved.notes)&&Array.isArray(saved.chat))state={...state,...saved};}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state));$('storage').textContent='Локально на устройстве';}catch{$('storage').textContent='Не удалось сохранить данные';}}
function el(tag,txt,cls){const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node;}
function id(){return globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();}
function fmt(n){return new Intl.NumberFormat('ru-RU',{maximumFractionDigits:4}).format(n);}
function calc(s){const n=s.replaceAll(',','.').trim();let m=n.match(/^(-?\d+(?:\.\d+)?)\s*%\s*(?:от|of)\s*(-?\d+(?:\.\d+)?)$/i);if(m)return Number(m[1])*Number(m[2])/100;m=n.match(/^(-?\d+(?:\.\d+)?)\s*([+\-*/×÷])\s*(-?\d+(?:\.\d+)?)$/);if(!m)return null;const a=Number(m[1]),b=Number(m[3]);switch(m[2]){case '+':return a+b;case '-':return a-b;case '*':case '×':return a*b;default:return b===0?NaN:a/b;}}
function addTask(t){state.tasks.unshift({id:id(),text:t,done:false});save();render();}
function addNote(t){state.notes.unshift({id:id(),text:t});save();render();}
function say(t){if(state.speak&&'speechSynthesis' in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';speechSynthesis.speak(u);}}
function reply(t){state.chat.push({role:'assistant',text:t});state.chat=state.chat.slice(-80);save();render();say(t);}
function command(raw){const s=raw.trim();if(!s)return;state.chat.push({role:'user',text:s});let m=s.match(/^(?:добавь задачу|задача|напомни|запланируй)[:\s]+(.+)$/i);if(m){addTask(m[1]);reply('Задача добавлена: '+m[1]+'. Напоминания вне приложения пока не поддерживаются.');return;}
m=s.match(/^(?:запомни|заметка|запиши)[:\s]+(.+)$/i);if(m){addNote(m[1]);reply('Сохранил заметку на этом устройстве.');return;}
if(/^(?:мои задачи|задачи|что запланировано)[?!. ]*$/i.test(s)){reply(state.tasks.filter(t=>!t.done).map((t,i)=>(i+1)+'. '+t.text).join('\n')||'Активных задач нет.');return;}
if(/^(?:мои заметки|заметки|память)[?!. ]*$/i.test(s)){reply(state.notes.slice(0,10).map(t=>'• '+t.text).join('\n')||'Заметок пока нет.');return;}
if(/^(?:время|который час|сколько времени|дата|какое сегодня число|сегодня)[?!. ]*$/i.test(s)){reply(new Intl.DateTimeFormat('ru-RU',{dateStyle:'full',timeStyle:'short'}).format(new Date()));return;}
const result=calc(s.replace(/^(?:посчитай|рассчитай)\s+/i,'').replace(/[?=]+$/,''));if(result!==null){reply(Number.isFinite(result)?'Результат: '+fmt(result):'Не могу разделить на ноль.');return;}
reply('Для этой команды нужен полноценный ИИ. Скопируй запрос кнопкой «В ChatGPT». Локально я умею сохранять задачи и заметки, показывать время и считать простые выражения.');}
function list(target,items,isTask){target.replaceChildren();if(!items.length){target.append(el('p',isTask?'Пока нет задач':'Пока нет заметок','muted'));return;}for(const item of items){const row=el('div',undefined,'item');if(isTask){const c=document.createElement('input');c.type='checkbox';c.checked=!!item.done;c.setAttribute('aria-label','Выполнено');c.onchange=()=>{item.done=c.checked;save();render();};row.append(c);}row.append(el('span',item.text,item.done?'done':''));const b=el('button','×','delete');b.setAttribute('aria-label','Удалить');b.onclick=()=>{if(!confirm('Удалить запись?'))return;state[isTask?'tasks':'notes']=items.filter(x=>x.id!==item.id);save();render();};row.append(b);target.append(row);}}
function render(){const chat=$('chat');chat.replaceChildren();if(!state.chat.length)chat.append(el('div','Система готова. Чем займёмся сегодня?','bubble assistant'));for(const m of state.chat)chat.append(el('div',m.text,'bubble '+(m.role==='user'?'user':'assistant')));chat.scrollTop=chat.scrollHeight;list($('tasks'),state.tasks,true);list($('notes'),state.notes,false);$('count').textContent=state.tasks.filter(x=>!x.done).length;$('sound').textContent=state.speak?'Голос: вкл.':'Голос: выкл.';}
function tab(name){for(const n of document.querySelectorAll('[data-page]'))n.hidden=n.dataset.page!==name;for(const b of document.querySelectorAll('[data-tab]')){b.classList.toggle('active',b.dataset.tab===name);b.setAttribute('aria-current',b.dataset.tab===name?'page':'false');}}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.querySelectorAll('[data-command]').forEach(b=>b.onclick=()=>command(b.dataset.command));
$('form').onsubmit=e=>{e.preventDefault();const s=$('message').value;$('message').value='';command(s);};
$('taskform').onsubmit=e=>{e.preventDefault();const t=$('tasktext').value.trim();if(t){addTask(t);$('tasktext').value='';}};
$('noteform').onsubmit=e=>{e.preventDefault();const t=$('notetext').value.trim();if(t){addNote(t);$('notetext').value='';}};
$('sound').onclick=()=>{state.speak=!state.speak;save();render();if(state.speak)say('Голос включён.');else if('speechSynthesis' in window)speechSynthesis.cancel();};
$('mic').onclick=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){$('voiceStatus').textContent='Используй микрофон на клавиатуре iPhone.';$('message').focus();return;}try{const r=new R();r.lang='ru-RU';r.interimResults=false;r.onstart=()=>{$('voiceStatus').textContent='Слушаю…';};r.onresult=e=>{$('message').value=e.results[0][0].transcript;};r.onerror=()=>{$('voiceStatus').textContent='Распознавание недоступно. Используй диктовку клавиатуры.';};r.onend=()=>{if($('voiceStatus').textContent==='Слушаю…')$('voiceStatus').textContent='Проверь текст и отправь.';};r.start();}catch{$('voiceStatus').textContent='Используй диктовку клавиатуры.';}};
$('ai').onclick=async()=>{const s=$('message').value.trim()||[...state.chat].reverse().find(x=>x.role==='user')?.text||'';if(s){try{await navigator.clipboard.writeText(s);$('voiceStatus').textContent='Запрос скопирован. Вставь его в ChatGPT.';}catch{$('voiceStatus').textContent='Скопируй запрос вручную.';}}else{$('voiceStatus').textContent='Сначала введи запрос.';}};
$('export').onclick=()=>{const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.href=url;a.download='jarvis-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
$('clear').onclick=()=>{if(confirm('Удалить все задачи, заметки и историю на этом устройстве?')){state=initial();save();render();}};
function clock(){$('clock').textContent=new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit'}).format(new Date());}clock();setInterval(clock,1000);save();render();if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
