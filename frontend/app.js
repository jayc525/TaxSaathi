const $=s=>document.querySelector(s)
const mic=$('#mic'),input=$('textarea'),chat=$('#chat'),statusLine=$('#status')
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
const synth=window.speechSynthesis
let voice=!!synth,rec,busy=false
const messages=[]
const locale=()=>$('#language').value==='English'?'en-IN':'hi-IN'
function update(){
 $('#preview').disabled=!synth||!!rec||busy
 mic.disabled=!Speech||busy
 $('#mic span').textContent=!Speech?'No mic':rec?'Stop':'Speak'
 document.body.classList.toggle('listening',!!rec)
 $('#voice').disabled=!synth
 $('#voice').textContent=voice?'Voice on':'Voice off'
 $('#build').disabled=busy||!!rec||!messages.length
 $('form .primary').disabled=busy||!!rec
 input.disabled=busy||!!rec
 $('#language').disabled=busy||!!rec
}
$('#voice').onclick=()=>{voice=!voice;synth.cancel();update()}
mic.onclick=()=>{
 if(rec)return rec.stop()
 synth?.cancel()
 const r=rec=new Speech()
 r.lang=locale()
 statusLine.textContent='Listening…'
 update()
 r.onresult=e=>{
 input.value=(input.value+' '+e.results[0][0].transcript).trim()
 statusLine.textContent='Check the transcript, then press Send.'
 }
 r.onerror=e=>statusLine.textContent='Mic unavailable ('+e.error+'). Retry or type.'
 r.onend=()=>{rec=null;update();if(statusLine.textContent==='Listening…')statusLine.textContent='No speech detected.'}
 try{r.start()}catch{r.onend()}
}
function add(role,content){
 document.body.classList.add("active")
 messages.push({role,content})
 const bubble=document.createElement('div')
 bubble.className=role
 if(role==='user') bubble.textContent=content
 else formatted(bubble,content)
 chat.append(bubble)
 chat.scrollTop=chat.scrollHeight
}
async function ask(summary){
 const content=input.value.trim()
 if(busy||rec||(!summary&&!content))return
 synth?.cancel()
 busy=true
 update()
 statusLine.textContent='Working…'
 try{
 const history=summary?messages:[...messages,{role:'user',content}]
 const response=await fetch('/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({language:$('#language').value,messages:history,summary})})
 const data=await response.json()
 if(!response.ok)throw Error(data.error||'Request failed.')
 statusLine.textContent=''
 if(summary){
 formatted($('#notes'),data.answer)
 $('#print').hidden=false
 $('dialog').showModal()
 }else{
 add('user',content)
 add('assistant',data.answer)
 input.value=''
 $('#notes').textContent='Build a checklist from your latest conversation.'
 $('#print').hidden=true
 if(voice){
 say(data.answer)
 }
 }
 }catch(error){statusLine.textContent=error.message}
 finally{busy=false;update()}
}
$('form').onsubmit=e=>{e.preventDefault();ask(false)}
$('#build').onclick=()=>{$('dialog').close();ask(true)}
$('#print').onclick=()=>window.print()
$('#reset').onclick=()=>{if(confirm('Clear this session?')){synth?.cancel();location.reload()}}
update()
fetch('/status').then(r=>r.json()).then(data=>{if(!data.ready)statusLine.textContent='Add GROQ_API_KEY to TaxSaathi/.env and restart Node.'}).catch(()=>statusLine.textContent='Start node backend/server.js and open localhost:4174.')

$('#open').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
for(const button of document.querySelectorAll('#examples button')){
 button.onclick=()=>{
  if(busy||rec)return
  input.value=button.textContent
  input.focus()
 }
}
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
  e.preventDefault()
  $('form').requestSubmit()
 }
}

const language=$('#language'),speaker=$('#speaker'),rate=$('#rate')
const samples={
 English:'Hi, I’m TaxSaathi. What would you like to know about your taxes?',
 Hindi:'नमस्ते, मैं टैक्स साथी हूँ। आज मैं आपकी क्या मदद कर सकती हूँ?',
 Hinglish:'हेलो, आज हम आपकी इनकम और टैक्स के बारे में बात करेंगे।'
}
function preference(name,value){
 const key='taxsaathi.'+language.value+'.'+name
 try{
  if(value!==undefined)localStorage.setItem(key,value)
  return localStorage.getItem(key)
 }catch{return null}
}
function loadVoices(){
 const lang=locale().toLowerCase()
 const rank=v=>{
  const code=v.lang.toLowerCase().replace('_','-')
  return code===lang?0:code.startsWith(lang.slice(0,2))?1:2
 }
 const voices=synth.getVoices().slice().sort((a,b)=>rank(a)-rank(b))
 speaker.replaceChildren(new Option('Automatic · '+locale(),''))
 for(const v of voices)speaker.add(new Option(v.name+' · '+v.lang,v.voiceURI))
 const saved=preference('speaker')
 if(voices.some(v=>v.voiceURI===saved))speaker.value=saved
}
function say(text){
 synth.cancel()
 const speech=new SpeechSynthesisUtterance(spoken(text))
 const selected=synth.getVoices().find(v=>v.voiceURI===speaker.value)
 if(selected)speech.voice=selected
 speech.lang=selected?.lang||locale()
 speech.rate=Number(rate.value)
 speech.onerror=e=>{
  if(!['canceled','interrupted'].includes(e.error))statusLine.textContent='Voice unavailable. Try Automatic or another voice.'
 }
 synth.speak(speech)
}
if(synth){
 function restoreAudio(){
  loadVoices()
  rate.value=preference('rate')||'1'
  $('#rateLabel').textContent=rate.value+'×'
 }
 language.onchange=()=>{synth.cancel();restoreAudio()}
 speaker.onchange=()=>{synth.cancel();preference('speaker',speaker.value)}
 rate.oninput=()=>{
  $('#rateLabel').textContent=rate.value+'×'
  preference('rate',rate.value)
 }
 $('#preview').onclick=()=>say(samples[language.value])
 $('#silence').onclick=()=>synth.cancel()
 synth.addEventListener('voiceschanged',loadVoices)
 restoreAudio()
}else $('#audio').hidden=true
