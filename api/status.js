const {handleStatus,sendJson}=require('../backend/chat')

module.exports=(req,res)=>{
 const result=handleStatus(process.env.GROQ_API_KEY)
 sendJson(res,result.status,result.data)
}
