<template>
  <main class="jarvis">
    <header><div><small>PERSONAL INTELLIGENCE</small><h1>J.A.R.V.I.S.</h1></div><small>{{ clock }}</small></header>
    <div v-if="tab==='home'">
      <div class="core"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="90" class="spin"/><circle cx="100" cy="100" r="76"/><circle cx="100" cy="100" r="51" fill="#103a4b"/><path d="M66 100h12l8-20 12 38 12-36 9 18h15" stroke-width="2.5"/></svg><small>ЛОКАЛЬНЫЕ КОМАНДЫ</small></div>
      <div class="chat" ref="chatbox" role="log"><p v-if="!chat.length">Система готова. Чем займёмся сегодня?</p><p v-for="(m,i) in chat" :key="i" :class="m.role">{{ m.text }}</p></div>
      <form class="row" @submit.prevent="send"><input v-model="input" placeholder="Команда или вопрос…" aria-label="Команда"/><button type="submit">↑</button></form>
      <div class="row"><button @click="voice=!voice">Озвучка: {{ voice?'вкл.':'выкл.' }}</button><button @click="dictate">Диктовка</button></div>
      <small>{{ status || 'Сложные вопросы: открой ChatGPT. Серверный ИИ пока отключён.' }}</small>
    </div>
    <section v-if="tab==='tasks'"><h2>Задачи</h2><form class="row" @submit.prevent="addTask(input); input=''"><input v-model="input" placeholder="Новая задача"/><button>+</button></form><div class="item" v-for="t in tasks" :key="t.id"><input type="checkbox" v-model="t.done" @change="save"/><span :class="{done:t.done}">{{t.text}}</span><button @click="removeTask(t.id)">×</button></div></section>
    <section v-if="tab==='notes'"><h2>Память</h2><form @submit.prevent="addNote(input); input=''"><textarea v-model="input" placeholder="Что запомнить?"/><button>Сохранить</button></form><div class="item" v-for="n in notes" :key="n.id"><span>{{ n.text }}</span><button @click="removeNote(n.id)">×</button></div></section>
    <section v-if="tab==='settings'"><h2>Настройки</h2><p>Доступ к странице ограничен владельцем аккаунта. Заметки, задачи и история хранятся в браузере; облачная синхронизация и ИИ не включены.</p><button @click="backup">Скачать резервную копию</button><p><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Открыть ChatGPT</a></p></section>
    <nav><button v-for="t in tabs" :key="t.id" :class="{active:tab===t.id}" @click="tab=t.id;input=''">{{t.label}}</button></nav>
  </main>
</template>
<script setup lang="ts">
import {ref,onMounted,onUnmounted,nextTick} from 'vue'
type Task={id:string;text:string;done:boolean}
type Note={id:string;text:string}
type Message={role:'user'|'assistant';text:string}
const tabs=[{id:'home',label:'Главная'},{id:'tasks',label:'Задачи'},{id:'notes',label:'Память'},{id:'settings',label:'Настройки'}]
const tab=ref('home'),input=ref(''),status=ref(''),clock=ref(''),voice=ref(false)
const tasks=ref<Task[]>([]),notes=ref<Note[]>([]),chat=ref<Message[]>([])
const chatbox=ref<HTMLElement|null>(null)
const key='jarvis-chatium-v1'
let timer:ReturnType<typeof setInterval>|undefined
function tick(){clock.value=new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}
onMounted(()=>{try{const d=JSON.parse(localStorage.getItem(key)||'{}');if(Array.isArray(d.tasks))tasks.value=d.tasks;if(Array.isArray(d.notes))notes.value=d.notes;if(Array.isArray(d.chat))chat.value=d.chat}catch{status.value='Не удалось прочитать локальные данные.'}tick();timer=setInterval(tick,1000)})
onUnmounted(()=>{if(timer!==undefined)clearInterval(timer);if('speechSynthesis' in window)window.speechSynthesis.cancel()})
function save(){try{localStorage.setItem(key,JSON.stringify({tasks:tasks.value,notes:notes.value,chat:chat.value}));status.value='Сохранено локально.'}catch{status.value='Ошибка сохранения.'}}
function uid(){return globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()}
function addTask(t:string){if(t.trim()){tasks.value.unshift({id:uid(),text:t.trim(),done:false});save()}}
function addNote(t:string){if(t.trim()){notes.value.unshift({id:uid(),text:t.trim()});save()}}
function removeTask(id:string){if(confirm('Удалить задачу?')){tasks.value=tasks.value.filter(t=>t.id!==id);save()}}
function removeNote(id:string){if(confirm('Удалить заметку?')){notes.value=notes.value.filter(t=>t.id!==id);save()}}
function speak(t:string){if(voice.value&&'speechSynthesis' in window){const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';speechSynthesis.cancel();speechSynthesis.speak(u)}}
async function send(){const s=input.value.trim();if(!s)return;input.value='';chat.value.push({role:'user',text:s});let answer='Для этого вопроса нужен подключённый ИИ. Пока доступны задачи, заметки и простые расчёты.';let m=s.match(/^(?:задача|добавь задачу|напомни)[:\s]+(.+)$/i);if(m){addTask(m[1]);answer='Задача записана. Фоновые уведомления отключены.'}else if((m=s.match(/^(?:запомни|заметка|запиши)[:\s]+(.+)$/i))){addNote(m[1]);answer='Заметка сохранена.'}else if(/^мои задачи$/i.test(s)){answer=tasks.value.filter(x=>!x.done).map(x=>x.text).join('\n')||'Активных задач нет.'}else if(/^мои заметки$/i.test(s)){answer=notes.value.map(x=>x.text).join('\n')||'Заметок нет.'}else if(/^(время|дата|сегодня)$/i.test(s)){answer=new Date().toLocaleString('ru-RU')}else{const expr=s.replace(/^посчитай\s+/i,'').replace(/,/g,'.');const p=expr.match(/^(-?\d+(?:\.\d+)?)\s*%\s*от\s*(-?\d+(?:\.\d+)?)$/i);const q=expr.match(/^(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)$/);if(p)answer='Результат: '+Number(p[1])*Number(p[2])/100;else if(q){const a=Number(q[1]),b=Number(q[3]);const n=q[2]==='+'?a+b:q[2]==='-'?a-b:q[2]==='*'?a*b:b===0?NaN:a/b;answer=Number.isFinite(n)?'Результат: '+n:'Деление на ноль невозможно.'}}chat.value.push({role:'assistant',text:answer});chat.value=chat.value.slice(-80);save();speak(answer);await nextTick();if(chatbox.value)chatbox.value.scrollTop=chatbox.value.scrollHeight}
function dictate(){status.value='Используй микрофон на клавиатуре iPhone для диктовки.'}
function backup(){const url=URL.createObjectURL(new Blob([JSON.stringify({tasks:tasks.value,notes:notes.value,chat:chat.value})],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='jarvis-backup.json';a.click();URL.revokeObjectURL(url)}
</script>
<style scoped>
.jarvis{box-sizing:border-box;min-height:100dvh;max-width:560px;margin:auto;padding:calc(20px + env(safe-area-inset-top)) 18px calc(88px + env(safe-area-inset-bottom));font-family:system-ui,sans-serif;color:#e5f8ff;background:radial-gradient(ellipse at 50% 20%,#123545,#06101a 60%)}header,.row,.item{display:flex;align-items:center;gap:8px}header{justify-content:space-between}h1{font-size:26px;letter-spacing:5px;margin:6px 0}small{color:#82cfdd;font-size:12px}.core{text-align:center;margin:15px 0}.core svg{display:block;width:180px;max-width:60vw;margin:auto;stroke:#64dcec;fill:none;filter:drop-shadow(0 0 12px #22c5dd66)}.spin{stroke-dasharray:12 6;transform-origin:center;animation:rotate 24s linear infinite}@keyframes rotate{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.spin{animation:none}}.chat{max-height:33dvh;min-height:100px;overflow:auto}.chat p,.item{padding:12px;border:1px solid #244651;border-radius:12px;background:#102633;white-space:pre-wrap;overflow-wrap:anywhere}.chat .user{background:#145367;margin-left:20%}.row{margin:8px 0}input:not([type=checkbox]),textarea{box-sizing:border-box;min-width:0;width:100%;padding:12px;border:1px solid #28505d;border-radius:12px;background:#0b1c28;color:#fff;font-size:16px}textarea{min-height:100px}button{border:1px solid #28505d;border-radius:12px;padding:12px;background:#123342;color:#d9f6fc;font-size:14px;min-height:44px}.item span{flex:1;overflow-wrap:anywhere}.done{text-decoration:line-through}nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,560px);box-sizing:border-box;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:#0b1925}nav button{padding:10px 3px;font-size:12px}nav .active{color:#82eff9;background:#194657}a{color:#82eff9}
</style>
