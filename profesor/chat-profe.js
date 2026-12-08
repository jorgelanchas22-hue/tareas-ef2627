// Chat en directo del profesor: lista de conversaciones privadas con cada alumno.
// Datos en chat_ef/2026-2027/{uid}: alumno (datos y "leido" del alumno), profe ("leido" del profesor) y msgs.
(function(){
const CURSO='2026-2027',MAX=500;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hora=ts=>ts?new Date(ts).toLocaleString('es-ES',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short',timeZone:'Europe/Madrid'}):'';
const st=document.createElement('style');st.textContent=`.chW{display:grid;grid-template-columns:300px 1fr;border:3px solid #111;height:calc(100vh - 230px);min-height:480px}
.chL{border-right:3px solid #111;overflow-y:auto}.chL h3{margin:0;padding:10px 12px;border-bottom:3px solid #dc0614;font-size:14px}.chI{all:unset;display:block;box-sizing:border-box;width:100%;padding:10px 12px;border-bottom:1px solid #ddd;cursor:pointer;font-size:13px;line-height:1.35}
.chI:hover{background:#f4f4f4}.chI.on{background:#111;color:#fff}.chI.on small{color:#ccc}.chI b{display:flex;justify-content:space-between;gap:6px}.chI small{display:block;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chU{background:#dc0614;color:#fff;border-radius:10px;padding:1px 7px;font-size:11px}.chC{display:flex;flex-direction:column;min-width:0}.chH{padding:10px 14px;border-bottom:2px solid #111;font-weight:800}.chH small{font-weight:400;color:#666;display:block}
.chM{flex:1;overflow-y:auto;padding:12px;background:#f6f6f6;display:flex;flex-direction:column;gap:6px}.chB{max-width:75%;padding:8px 10px;border:1px solid #ddd;font-size:14px;white-space:pre-wrap;word-wrap:break-word;background:#fff;align-self:flex-start}
.chB.yo{align-self:flex-end;background:#e8eefc;border-color:#b9c9f0}.chB small{display:block;font-size:10px;color:#777;margin-top:3px}.chF{display:flex;border-top:2px solid #111}.chF textarea{flex:1;border:0;padding:10px;font:14px Arial;resize:none;height:60px;outline:none}
.chF button{border:0;border-left:2px solid #111;background:#174ea6;color:#fff;font-weight:800;padding:0 18px;cursor:pointer}.chF button:disabled{background:#999}.chE{color:#666;margin:auto;text-align:center;padding:20px;font-size:14px}
.chGo{all:unset;cursor:pointer;margin-left:8px;border:2px solid #111;background:#fff;padding:1px 7px;font-size:12px;font-weight:800}.chGo:hover{background:#111;color:#fff}
@media(max-width:900px){.chW{grid-template-columns:1fr;height:auto}.chL{max-height:240px;border-right:0;border-bottom:3px solid #111}.chM{min-height:320px}}`;document.head.appendChild(st);

let all={},sel=null,selInfo=null,started=false,firstLoad=true,known={};
const unread=c=>{const l=(c.profe&&c.profe.leido)||0;return Object.values(c.msgs||{}).filter(m=>m.de==='alumno'&&(m.ts||0)>l).length};
const lastMsg=c=>Object.values(c.msgs||{}).sort((a,b)=>(a.ts||0)-(b.ts||0)).pop();
const nombreDe=(uid)=>(all[uid]&&all[uid].alumno&&all[uid].alumno.nombre)||(selInfo&&selInfo.uid===uid&&selInfo.nombre)||'Alumno/a';

function setupDom(){
 const tabs=document.querySelector('.tabs'),liveSec=document.getElementById('live');
 const tab=document.createElement('button');tab.id='tabChat';tab.innerHTML='💬 Chat <span id="chatBadge"></span>';tabs.appendChild(tab);
 const sec=document.createElement('section');sec.id='chat';sec.className='view';
 sec.innerHTML=`<div class="chW"><div class="chL" id="chList"></div><div class="chC"><div class="chH" id="chHead">Elige una conversación</div><div class="chM" id="chMsgs"><div class="chE">Aquí aparecen los mensajes del alumnado. También puedes escribir a cualquiera que esté conectado desde «En línea ahora» (botón 💬).</div></div><form class="chF" id="chForm"><textarea maxlength="${MAX}" placeholder="Escribe al alumno… (Intro para enviar, Mayús+Intro para salto de línea)" disabled></textarea><button disabled>Enviar</button></form></div></div>`;
 liveSec.after(sec);
 const views=['gestion','preview','live','qe','chat'],tabIds={gestion:'tabGestion',preview:'tabPreview',live:'tabLive',qe:'tabQe',chat:'tabChat'};
 window.show=function(id){views.forEach(v=>{const el=document.getElementById(v);el&&el.classList.toggle('on',v===id);const t=document.getElementById(tabIds[v]);t&&t.classList.toggle('on',v===id)});if(id==='chat')markRead()};
 views.forEach(v=>{const t=document.getElementById(tabIds[v]);if(t)t.onclick=()=>show(v)});
 const form=document.getElementById('chForm'),ta=form.querySelector('textarea');
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
 form.onsubmit=async e=>{e.preventDefault();const t=ta.value.trim().slice(0,MAX);if(!t||!sel)return;const b=form.querySelector('button');b.disabled=true;
  try{await firebase.database().ref(`chat_ef/${CURSO}/${sel}/msgs`).push({de:'profe',texto:t,ts:firebase.database.ServerValue.TIMESTAMP});ta.value=''}
  catch(x){toast('No se pudo enviar: '+(x&&x.code||x))}finally{b.disabled=false;ta.focus()}};
 // Botón 💬 en cada alumno conectado de «En línea ahora»
 document.getElementById('liveGrid').addEventListener('click',e=>{const b=e.target.closest('.chGo');if(!b)return;openChat(b.dataset.uid,{nombre:b.dataset.nombre,grupo:b.dataset.grupo,tarea:b.dataset.tarea})});
}
function openChat(uid,info){sel=uid;selInfo=Object.assign({uid},info||{});show('chat');renderList();renderConv();markRead();const ta=document.querySelector('#chForm textarea');ta.disabled=false;document.querySelector('#chForm button').disabled=false;ta.focus()}
function markRead(){if(!sel||!document.getElementById('chat').classList.contains('on'))return;const c=all[sel];const m=c&&lastMsg(c);if(m&&m.ts&&m.ts>((c.profe&&c.profe.leido)||0))firebase.database().ref(`chat_ef/${CURSO}/${sel}/profe/leido`).set(m.ts).catch(()=>{})}
function renderList(){
 const uids=Object.keys(all).filter(u=>all[u].msgs);if(sel&&!uids.includes(sel))uids.push(sel);
 uids.sort((a,b)=>((lastMsg(all[b]||{})||{}).ts||Date.now())-((lastMsg(all[a]||{})||{}).ts||Date.now()));
 let tot=0;const html=uids.map(u=>{const c=all[u]||{},n=unread(c),m=lastMsg(c),a=c.alumno||{};tot+=n;const g=a.grupo||(u===sel&&selInfo.grupo)||'';
  return `<button class="chI${u===sel?' on':''}" data-uid="${esc(u)}"><b><span>${esc(nombreDe(u))}</span>${n?`<span class="chU">${n}</span>`:''}</b><small>${g?esc(g[0]+'.º '+g[1])+' · ':''}${m?(m.de==='profe'?'Tú: ':'')+esc(m.texto):'Sin mensajes todavía'}</small></button>`}).join('');
 const L=document.getElementById('chList');L.innerHTML='<h3>Conversaciones</h3>'+(html||'<div class="chE">Todavía no hay mensajes.</div>');
 L.querySelectorAll('.chI').forEach(b=>b.onclick=()=>openChat(b.dataset.uid));
 document.getElementById('chatBadge').textContent=tot?'('+tot+')':'';document.title=(tot?'('+tot+') 💬 ':'')+'Panel Profesor · Educación Física'}
function renderConv(){if(!sel)return;const c=all[sel]||{},a=c.alumno||{},info=Object.assign({},selInfo,a);
 document.getElementById('chHead').innerHTML=`${esc(nombreDe(sel))}<small>${info.grupo?esc(info.grupo[0]+'.º ESO '+info.grupo[1]):''}${info.tarea?' · '+esc(String(info.tarea).replace(/^\d\.º ESO · /,'')):''}${a.leido?' · leído por el alumno '+hora(a.leido):''}</small>`;
 const ms=Object.values(c.msgs||{}).sort((x,y)=>(x.ts||0)-(y.ts||0)),box=document.getElementById('chMsgs');
 box.innerHTML=ms.length?ms.map(m=>`<div class="chB ${m.de==='profe'?'yo':''}">${esc(m.texto)}<small>${m.de==='profe'?'Tú':esc(nombreDe(sel))} · ${hora(m.ts)}</small></div>`).join(''):'<div class="chE">Escribe el primer mensaje. Al alumno le aparecerá en la burbuja 💬 de su tarea.</div>';
 box.scrollTop=box.scrollHeight}
function toast(t){const d=document.createElement('div');d.className='toast';d.style.background='#174ea6';d.style.cursor='pointer';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),8000);return d}
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=660;g.gain.value=.08;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.2)}catch(e){}}
window.efChatUnread=uid=>all[uid]?unread(all[uid]):0;
window.startChatProfe=function(){if(started)return;started=true;setupDom();renderList();
 firebase.database().ref('chat_ef/'+CURSO).on('value',s=>{all=s.val()||{};
  // Aviso de mensajes nuevos del alumnado
  Object.keys(all).forEach(u=>{const m=lastMsg(all[u]);const k=m?m.ts:0;if(!firstLoad&&m&&m.de==='alumno'&&k>(known[u]||0)&&!(u===sel&&document.getElementById('chat').classList.contains('on'))){beep();toast(`💬 ${nombreDe(u)}: ${m.texto.slice(0,90)}`).onclick=()=>openChat(u)}known[u]=k});
  firstLoad=false;renderList();renderConv();markRead();if(typeof renderLive==='function')renderLive()},
  e=>{document.getElementById('chList').innerHTML='<div class="chE">No se pudo leer el chat: '+esc(e&&e.code||e)+'</div>'});
};
})();
