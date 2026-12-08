// Chat en directo alumno <-> profesor (tareas-ef2627).
// Cada alumno tiene una sola conversación privada con el profesor, guardada en
// chat_ef/2026-2027/{uid de su cuenta de Google}. Solo la lee él y el profesor.
(function(){
const CURSO='2026-2027',MAX=500;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hora=ts=>ts?new Date(ts).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}):'';
const dia=ts=>ts?new Date(ts).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'Europe/Madrid'}):'';
const CSS=`.efc-btn{position:fixed;right:18px;bottom:18px;z-index:9999;width:58px;height:58px;border-radius:50%;border:3px solid #111;background:#dc0614;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.efc-btn .n{position:absolute;top:-6px;right:-6px;background:#111;color:#fff;border-radius:12px;font:800 12px Arial;padding:3px 7px}
.efc-btn.pulse{animation:efcp 1s ease-in-out 4}@keyframes efcp{50%{transform:scale(1.15)}}
.efc-box{position:fixed;right:18px;bottom:88px;z-index:9999;width:min(360px,calc(100vw - 36px));height:min(470px,calc(100vh - 120px));background:#fff;border:3px solid #111;display:flex;flex-direction:column;font-family:Arial,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.25)}
.efc-box.hidden{display:none}.efc-h{background:#111;color:#fff;padding:10px 12px;font-weight:800;display:flex;justify-content:space-between;align-items:center}.efc-h small{display:block;font-weight:400;font-size:11px;color:#ccc}
.efc-h button{all:unset;cursor:pointer;font-size:20px;padding:0 4px}.efc-l{flex:1;overflow-y:auto;padding:10px;background:#f6f6f6;display:flex;flex-direction:column;gap:6px}
.efc-m{max-width:82%;padding:8px 10px;font-size:14px;line-height:1.35;white-space:pre-wrap;word-wrap:break-word;border:1px solid #ddd}.efc-m small{display:block;font-size:10px;color:#777;margin-top:3px}
.efc-m.yo{align-self:flex-end;background:#fde8e9;border-color:#f3b4b8}.efc-m.otro{align-self:flex-start;background:#fff}.efc-d{align-self:center;font-size:11px;color:#777;margin:4px 0}
.efc-e{color:#777;font-size:13px;text-align:center;margin:auto 10px}.efc-f{display:flex;border-top:2px solid #111}.efc-f textarea{flex:1;border:0;padding:10px;font:14px Arial;resize:none;height:56px;outline:none}
.efc-f button{border:0;border-left:2px solid #111;background:#dc0614;color:#fff;font-weight:800;padding:0 14px;cursor:pointer}.efc-f button:disabled{background:#999}.efc-err{color:#a11;font-size:12px;padding:4px 10px}`;

const beep=()=>{try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.18)}catch(e){}};
window.EF_BEEP=beep;
window.startEFChat=async function(identity,task,title){
 if(window.__efChat)return window.__efChat;
 const user=await efAccountReady();if(!efVerifiedAccount(user)||!identity||!identity.name)return null;
 const db=efAccountApp().database(),base=db.ref('chat_ef/'+CURSO+'/'+user.uid),TS=firebase.database.ServerValue.TIMESTAMP;
 base.child('alumno').update({nombre:identity.name.trim(),grupo:identity.group,curso:identity.course,email:user.email,tarea:title||task||'',visto:TS}).catch(()=>{});
 const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 const btn=document.createElement('button');btn.className='efc-btn';btn.title='Chat con el profesor';btn.innerHTML='💬<span class="n" hidden></span>';
 const box=document.createElement('div');box.className='efc-box hidden';
 box.innerHTML=`<div class="efc-h"><div>Chat con el profesor<small>Solo lo leéis tú y Jorge (profesor de EF)</small></div><button aria-label="Cerrar">×</button></div><div class="efc-l"></div><div class="efc-err" hidden></div><form class="efc-f"><textarea maxlength="${MAX}" placeholder="Escribe tu duda… (Intro para enviar)"></textarea><button>Enviar</button></form>`;
 document.body.append(btn,box);
 const list=box.querySelector('.efc-l'),form=box.querySelector('form'),ta=form.querySelector('textarea'),send=form.querySelector('button'),err=box.querySelector('.efc-err'),badge=btn.querySelector('.n');
 let msgs=[],leido=0,open=false,first=true;
 const markRead=()=>{if(!open||!msgs.length)return;const last=msgs[msgs.length-1].ts||0;if(last>leido){leido=last;base.child('alumno/leido').set(last).catch(()=>{})}};
 const render=()=>{let prev='';list.innerHTML=msgs.length?msgs.map(m=>{const d=dia(m.ts),sep=d!==prev?`<div class="efc-d">${d}</div>`:'';prev=d;return sep+`<div class="efc-m ${m.de==='alumno'?'yo':'otro'}">${esc(m.texto)}<small>${m.de==='alumno'?'Tú':'Profesor'} · ${hora(m.ts)}</small></div>`}).join(''):'<div class="efc-e">¿Tienes una duda con la tarea? Escríbele aquí al profesor.</div>';list.scrollTop=list.scrollHeight;
  const n=msgs.filter(m=>m.de==='profe'&&(m.ts||0)>leido).length;badge.hidden=!n||open;badge.textContent=n};
 base.child('alumno/leido').once('value').then(s=>{leido=s.val()||0;render()}).catch(()=>{});
 base.child('msgs').orderByChild('ts').limitToLast(200).on('value',s=>{const arr=[];s.forEach(c=>{arr.push(c.val())});const before=msgs.length;msgs=arr;
  const nuevo=!first&&arr.length>before&&arr[arr.length-1].de==='profe';first=false;render();
  if(nuevo){if(open)markRead();else{btn.classList.remove('pulse');void btn.offsetWidth;btn.classList.add('pulse');beep()}}
  else if(open)markRead()},e=>{err.hidden=false;err.textContent='No se pudo conectar con el chat.'});
 const toggle=v=>{open=v;box.classList.toggle('hidden',!open);render();if(open){markRead();setTimeout(()=>ta.focus(),50)}};
 btn.onclick=()=>toggle(!open);box.querySelector('.efc-h button').onclick=()=>toggle(false);
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
 form.onsubmit=async e=>{e.preventDefault();const t=ta.value.trim().slice(0,MAX);if(!t)return;send.disabled=true;err.hidden=true;
  try{await base.child('msgs').push({de:'alumno',texto:t,ts:TS});ta.value='';base.child('alumno').update({tarea:title||task||'',visto:TS}).catch(()=>{})}
  catch(x){err.hidden=false;err.textContent='No se pudo enviar. Comprueba la conexión.'}finally{send.disabled=false;ta.focus()}};
 return window.__efChat={open:()=>toggle(true)};
};
})();
