const test=require('node:test')
const assert=require('node:assert/strict')
const create=require('../backend/server')
test('local server, Groq contract and privacy checks',async t=>{
 let payload
 const server=create('secret',async(url,opts)=>{
 payload=JSON.parse(opts.body)
 return Response.json({choices:[{message:{content:'Which financial year?'}}]})
 })
 server.listen(0,'127.0.0.1')
 await require('node:events').once(server,'listening')
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port
 for(const path of ['/','/app.js','/style.css'])assert.equal((await fetch(base+path)).status,200)
 assert.equal((await fetch(base+'/.env')).status,404)
 const ask=(content,summary=false)=>fetch(base+'/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content}],summary,language:'Hindi'})})
 assert.equal((await ask('ABCDE1234F')).status,400)
 assert.equal((await (await ask('ITR')).json()).answer,'Which financial year?')
 assert.match(payload.messages[0].content,/Language Hindi/)
 await ask('GST',true)
 assert.match(payload.messages[0].content,/Mode checklist/)
})
test('Markdown is silent and bold renders safely',()=>{
 const {spoken,formatted}=require('../frontend/format')
 assert.equal(spoken('**Income tax** and **GST**'),'Income tax and GST')
 assert.equal(spoken('### **कर**'),'कर')
 assert.equal(spoken('50 * 2'),'50 × 2')
 global.document={createElement:tag=>({tag})}
 const parts=[]
 formatted({replaceChildren(){},append:x=>parts.push(x)},'Try **Form 16**')
 assert.deepEqual(parts[1],{tag:'strong',textContent:'Form 16'})
 delete global.document
})
test('worksheet calls Python without a Groq key',async t=>{
 const server=create('')
 server.listen(0,'127.0.0.1')
 await require('node:events').once(server,'listening')
 t.after(()=>server.close())
 const post=tds=>fetch('http://127.0.0.1:'+server.address().port+'/worksheet',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify([{source:'Salary',gross:'30000',tds}])})
 assert.equal((await (await post('1000')).json()).tds,1000)
 assert.equal((await post('31000')).status,400)
})
test('preview uses selected voice and remembers speed by language',()=>{
 const elements={}
 const get=id=>elements[id]??={value:'',replaceChildren(){this.value=''},add(){}}
 get('#language').value='English'
 let last
 const storage=new Map()
 const synth={getVoices:()=>[{name:'Sample',lang:'en-IN',voiceURI:'sample'}],cancel(){},speak(x){last=x},addEventListener(){}}
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname,'..','frontend','app.js'),'utf8'),{
 document:{body:{classList:{toggle(){}}},querySelector:get,querySelectorAll:()=>[]},window:{speechSynthesis:synth},
 Option:class{},SpeechSynthesisUtterance:class{},spoken:x=>x,
 localStorage:{setItem:storage.set.bind(storage),getItem:storage.get.bind(storage)},
 fetch:()=>Promise.resolve({json:()=>({ready:true})})
 })
 get('#speaker').value='sample'
 get('#speaker').onchange()
 get('#rate').value='0.85'
 get('#rate').oninput()
 get('#preview').onclick()
 assert.equal(last.voice.voiceURI,'sample')
 assert.equal(last.rate,0.85)
 get('#language').value='Hindi'
 get('#language').onchange()
 get('#preview').onclick()
 assert.equal(last.lang,'hi-IN')
 assert.equal(last.rate,1)
 get('#language').value='English'
 get('#language').onchange()
 assert.equal(get('#rate').value,'0.85')
})

