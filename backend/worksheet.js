const {execFile}=require('node:child_process')
const path=require('node:path')
module.exports=async function worksheet(req,reply){
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reply(415,{})
 let body=''
 for await(const chunk of req){
  body+=chunk
  if(body.length>8192)return reply(413,{error:'Too many payments.'})
 }
 const child=execFile(process.platform==='win32'?'python':'python3',[path.join(__dirname,'worksheet.py')],
  {timeout:5000,windowsHide:true,env:{...process.env,GROQ_API_KEY:''}},(error,out)=>{
   if(error)return reply(500,{error:'Check that Python 3 is installed.'})
   try{
    const data=JSON.parse(out)
    reply(data.error?400:200,data)
   }catch{reply(500,{error:'Worksheet unavailable.'})}
  })
 child.stdin.on('error',()=>{})
 child.stdin.end(body)
}
