const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {handleStatus,handleAskRequest,sendJson}=require('./chat')
const root=path.join(__dirname,'..')
const env=path.join(root,'.env')
if(fs.existsSync(env))process.loadEnvFile(env)
function create(key,request=fetch){
 return http.createServer(async(req,res)=>{
 const reply=(code,data)=>sendJson(res,code,data)
 const files=new Map([['/','frontend/index.html'],['/app.js','frontend/app.js'],['/format.js','frontend/format.js'],['/style.css','frontend/style.css']])
 files.set('/ledger.js','frontend/ledger.js')
 for(const name of ['react','react-dom']){
  const bundle='node_modules/'+name+'/umd/'+name+'.production.min.js'
  if(fs.existsSync(path.join(root,bundle)))files.set('/'+name+'.js',bundle)
 }
 if(req.url==='/worksheet')return require('./worksheet')(req,reply)
 if(files.has(req.url)&&req.method==='GET'){
 const file=files.get(req.url)
 res.setHeader('Content-Type',({'html':'text/html',js:'text/javascript',css:'text/css'})[file.split('.').pop()]+'; charset=utf-8')
 return res.end(fs.readFileSync(path.join(root,file)))
 }
 if(req.url==='/status'){
  const result=handleStatus(key)
  return reply(result.status,result.data)
 }
 if(req.url!=='/ask')return reply(404,{})
 const result=await handleAskRequest(req,key,request)
 return reply(result.status,result.data)
 })
}
if(require.main===module)create(process.env.GROQ_API_KEY).listen(4174,'127.0.0.1',()=>console.log('http://127.0.0.1:4174'))
module.exports=create

