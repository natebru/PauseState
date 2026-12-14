import {landscape,render} from './scene.js'
import {practices} from './practices.js'
const $=s=>document.querySelector(s)
const paths={
 headphones:'M3 15v-3a9 9 0 0 1 18 0v3 M3 14a2 2 0 0 1 2-2h2v9H5a2 2 0 0 1-2-2z M21 14a2 2 0 0 0-2-2h-2v9h2a2 2 0 0 0 2-2z',
 history:'M3 4v6h6 M3.6 9A9 9 0 1 1 4 16 M12 7v5l3 2',
 full:'M3 9V4h5 M16 4h5v5 M3 15v5h5 M16 20h5v-5',
 mountain:'M2 20l8-15 8 15H2 M14 12l3-5 6 13h-5 M7 11l3 2 3-2',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2',
 sound:'M2 10v4 M7 6v12 M12 2v20 M17 7v10 M22 10v4',
 up:'M5 15l7-7 7 7', close:'M6 6l12 12 M18 6L6 18',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 pause:'M5 4h4v16H5z M15 4h4v16h-4z',stop:'M6 6h12v12H6z'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const options={scene:['Twilight Lake','Northern Mist','Amber Dawn'],duration:[1,3,5,10,15,20,30,45,60],sound:['Ocean Waves','Soft Rain','Deep Tones','Silence']}
const pref={scene:0,duration:2,sound:0,volume:35,log:[],practice:0,voice:90,captions:true}
try{Object.assign(pref,JSON.parse(localStorage.pauseStateGuided))}catch{}
function save(){try{localStorage.pauseStateGuided=JSON.stringify(pref)}catch{}}
const dialog=$('dialog'),panel=$('section'),start=$('#start'),cue=$('#cue')
let state='idle',elapsed=0,since=0
const teacher=new Audio(),preview=new Audio('/preview.mp3')
const selected=()=>practices[pref.practice]
const total=()=>(selected()?.minutes??options.duration[pref.duration])*60
const seconds=()=>selected()?teacher.currentTime:elapsed+(state==='running'?(Date.now()-since)/1000:0)
function loadPractice(){
 teacher.pause()
 if(selected())teacher.src='/practice-'+selected().minutes+'.mp3'
 teacher.volume=preview.volume=pref.voice/100
}
loadPractice()
function label(k,i){return options[k][i]+(k==='duration'?(i?' minutes':' minute'):'')}
function controls(){
 for(const k in options)$('#'+k+' strong').textContent=label(k,pref[k])
 $('#practice span').textContent=selected()?.title??'Guided sessions'
 if(selected())$('#duration strong').textContent=selected().minutes+' minutes'
 cue.classList.toggle('guidance',!!selected()&&state==='running')
 start.innerHTML=state==='running'?icon('pause')+'Pause':icon('play')+(state==='paused'?'Resume':state==='done'?'Begin again':'Begin session')
 $('#stop').hidden=!['running','paused'].includes(state)
}
function openMenu(title){
 $('#heading').textContent=title;panel.replaceChildren();dialog.showModal()
}
function row(txt,action,selected){
 const b=document.createElement('button');b.textContent=txt;b.onclick=action
 if(selected!==undefined){
   b.setAttribute('aria-pressed',selected)
   if(selected)b.append(' ✓')
 }
 panel.append(b)
 return b
}
function note(txt){const p=document.createElement('p');p.textContent=txt;panel.append(p)}
function teacherSettings(){
 panel.insertAdjacentHTML('beforeend','<label>Teacher volume<input id="voice" type="range"></label><label>Show captions<input id="captions" type="checkbox"></label>')
 $('#voice').value=pref.voice
 $('#voice').oninput=e=>{
   pref.voice=+e.target.value;teacher.volume=preview.volume=pref.voice/100;save()
 }
 $('#captions').checked=pref.captions
 $('#captions').onchange=e=>{pref.captions=e.target.checked;save()}
}
dialog.onclose=()=>{preview.pause();preview.currentTime=0}
function practiceMenu(){
 openMenu('Guided sessions')
 const active=state==='running'||state==='paused'
 note(active?'Choosing a different practice ends your current session.':'Choose a practice, then begin when you’re ready.')
 function choose(i){
   if(pref.practice!==i){
     reset();pref.practice=i;loadPractice();save();controls();tick()
   }
   dialog.close()
 }
 practices.forEach((p,i)=>{
   if(!p)return
   const b=row('',()=>choose(i),pref.practice===i)
   b.className='course'
   b.innerHTML='<strong>'+p.title+'</strong><small>'+(pref.practice===i?'✓ ':'')+p.minutes+' min</small><span>'+p.description+'</span>'
 })
 row('Unguided timer',()=>choose(0),!selected())
 if(state!=='running'){
   const b=row('',async()=>{
     if(!preview.paused){preview.pause();preview.currentTime=0;return}
     try{await preview.play()}catch{b.textContent='Preview unavailable'}
   })
   b.className='preview'
   preview.onpause=()=>b.innerHTML=icon('play')+'Preview teacher voice'
   preview.onplay=()=>b.innerHTML=icon('pause')+'Stop preview'
   preview.onpause()
 }
 teacherSettings()
 note('Original guided practices with a synthesized voice and a soft opening and closing bell.')
}
$('#practice').onclick=practiceMenu
for(const k in options){
 const btn=$('#'+k)
 btn.insertAdjacentHTML('beforeend','<i>'+icon('up')+'</i>')
 btn.onclick=()=>{
   if(k==='duration'&&selected())return practiceMenu()
   openMenu({scene:'Scene',duration:'Duration',sound:'Soundscape'}[k])
   if(k==='duration'&&['paused','running'].includes(state))note('Changing the duration restarts your timer.')
   options[k].forEach((_,i)=>row(label(k,i),()=>{
     if(i!==pref[k]){
       pref[k]=i
       if(k==='scene')landscape(i)
       if(k==='duration'){elapsed=0;since=Date.now();if(state==='done')state='idle'}
       if(k==='sound')audio()
       save();controls()
     }
     dialog.close()
   },pref[k]===i))
   if(k==='sound'){
     panel.insertAdjacentHTML('beforeend','<label>Volume<input type="range" value="'+pref.volume+'"></label>')
     $('section input').oninput=e=>{pref.volume=+e.target.value;volume();save()}
     if(selected())teacherSettings()
     if(state!=='running')note('Audio plays during your session.')
   }
 }
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&& !dialog.matches(':hover'))dialog.close()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#historyBtn').onclick=()=>{
 openMenu('Session history')
 panel.insertAdjacentHTML('beforeend','<a href="/v1/">Open PauseState v1 for previous sessions and goals ↗</a>')
 if(!pref.log.length)return note('Completed sessions will appear here on this device.')
 for(const [date,min,title] of pref.log)note((title?title+' · ':'')+new Date(date).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})+' · '+min+' min')
 row('Clear history',()=>{panel.replaceChildren();note('Remove all completed sessions?');row('Clear all',()=>{pref.log=[];save();dialog.close()})})
}
let ac,gain,nodes=[]
function volume(){
 if(gain)gain.gain.setTargetAtTime(pref.volume/100*(selected()?.32:1),ac.currentTime,.3)
}
function audio(){
 if(gain){
   gain.gain.setTargetAtTime(0,ac.currentTime,.08)
   nodes.forEach(n=>n.stop(ac.currentTime+.45));nodes=[];gain=null
 }
 if(state!=='running'||pref.sound===3||!window.AudioContext)return
 ac??=new AudioContext();ac.resume()
 gain=ac.createGain();gain.connect(ac.destination);gain.gain.value=0;volume()
 const osc=(f,v,out)=>{
   const o=ac.createOscillator(),a=ac.createGain()
   o.frequency.value=f;a.gain.value=v;o.connect(a).connect(out);o.start();nodes.push(o)
 }
 if(pref.sound===2){
   for(const f of [110,110.14,164.81,220,329.63])osc(f,.055,gain)
 }else{
   const rain=pref.sound===1
   const b=ac.createBuffer(1,ac.sampleRate*8,ac.sampleRate),data=b.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),a=ac.createGain()
   src.buffer=b;src.loop=true;filter.frequency.value=rain?3600:540
   a.gain.value=rain?.24:.55
   if(!rain){osc(.09,.35,a.gain);osc(.09,245,filter.frequency)}
   src.connect(filter).connect(a).connect(gain);src.start();nodes.push(src)
 }
}
function reset(){
 state='idle';elapsed=0;teacher.pause()
 if(teacher.src)teacher.currentTime=0
 audio();controls();tick()
}
function playbackError(){
 if(state!=='running'||!selected())return
 reset();openMenu('Playback unavailable')
 note('The teacher audio could not play. Check that the local server is running and try again.')
}
teacher.onerror=playbackError
start.onclick=()=>{
 if(state==='running'){
   elapsed=seconds();state='paused';teacher.pause()
 }else{
   if(state==='done'&&selected())teacher.currentTime=0
   since=Date.now();state='running'
   if(selected())teacher.play().catch(e=>{if(e.name!=='AbortError')playbackError()})
 }
 controls();audio();tick()
}
$('#stop').onclick=reset
function caption(s){
 if(!pref.captions)return ''
 const line=selected().lines.findLast(([at])=>at<=s)
 if(!line||s>line[0]+line[2]+1.2)return ''
 return line[1]
}
teacher.onended=()=>tick()
function tick(){
 const s=seconds()
 if(state==='running'&&(s>=total()||(selected()&&teacher.ended))){
   teacher.pause()
   pref.log.unshift([Date.now(),total()/60,selected()?.title]);save()
   state='done';elapsed=0;controls();audio()
 }
 const left=state==='done'?0:Math.ceil(total()-seconds())
 const pad=x=>String(x).padStart(2,'0')
 $('#time').textContent=pad(Math.floor(left/60))+':'+pad(left%60)
 const msg={idle:'',running:selected()?caption(s):s%10<4?'Breathe in':'Breathe out',paused:'Paused',done:'Session complete'}[state]
 if(cue.textContent!==msg)cue.textContent=msg
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let last=-Infinity
function frame(ms){
 if(ms-last>=(reduced.matches?500:1000/32)){
   const s=seconds()%10
   const breath=selected()||state==='idle'?.25*Math.sin(ms/2000):-Math.cos(Math.PI*(s<4?s/4:1+(s-4)/6))
   render(reduced.matches?0:ms/1000,reduced.matches?0:breath)
   last=ms
 }
 requestAnimationFrame(frame)
}
controls();landscape(pref.scene);tick();setInterval(tick,100);requestAnimationFrame(frame)
