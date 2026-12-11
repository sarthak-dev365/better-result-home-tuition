export function notFound(req,res){res.status(404).json({success:false,message:"API route not found."});}
export function errorHandler(err,req,res,next){
 if(res.headersSent)return next(err);
 if(err.code==="LIMIT_FILE_SIZE")return res.status(413).json({success:false,message:"File exceeds the upload size limit."});
 if(typeof err.code==="string" && err.code.startsWith("LIMIT_"))return res.status(400).json({success:false,message:"Invalid or too many uploaded files."});
 const n=Number(err.status||500), status=Number.isInteger(n)&&n>=400&&n<=599?n:500;
 if(status>=500)console.error("API failure",{status});
 const safePaymentMessage = status===503 && req.method==="POST" && /^\/api\/teacher-applications\/[^/]+\/payment\/(order|verify|status)\/?$/.test(req.originalUrl.split("?")[0]) && ["New payments are disabled.","Live payments unavailable."].includes(err.message);
 res.status(status).json({success:false,message:safePaymentMessage?err.message:status>=500?"Internal server error.":(err.message||"Invalid request."),...(status<500&&Array.isArray(err.details)?{errors:err.details}:{})});
}
