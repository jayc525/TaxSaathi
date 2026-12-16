const {handleAskRequest,sendJson}=require('../backend/chat')

module.exports=async(req,res)=>{
 const result=await handleAskRequest(req,process.env.GROQ_API_KEY)
 sendJson(res,result.status,result.data)
}
