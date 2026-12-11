import { enqueueTeacherEmail } from "../services/email-queue.service.js";
import { Router } from 'express';
import { query, transaction } from '../config/db.js';
import { asyncHandler, HttpError } from '../utils/http.js';
export const adminPaymentRoutes=Router();
adminPaymentRoutes.use((req,res,next)=>{
 res.set('Cache-Control','private, no-store');
 if(!['admin','super_admin'].includes(req.admin?.role)) return next(new HttpError(403,'Payment access denied.'));
 next();
});
const fields='p.id,p.application_id,a.reference_code,a.full_name,p.razorpay_order_id,p.razorpay_payment_id,p.amount_paise,p.currency,p.payment_mode,p.status,p.gateway_status,p.verification_status,p.refunded_amount_paise,p.paid_at,p.last_reconciled_at,p.created_at,p.payment_method,p.upi_reference,p.verification_remark,p.verified_at,p.verified_by';
const join=' FROM payments p JOIN teacher_applications a ON a.id=p.application_id';
function id(req){const v=req.params.id;if(!/^[1-9]\d{0,19}$/.test(v)||BigInt(v)>18446744073709551615n)throw new HttpError(400,'Invalid payment ID.');return v;}
adminPaymentRoutes.get('/',asyncHandler(async(req,res)=>{
 const page=Number(req.query.page??1),limit=Number(req.query.limit??20),status=req.query.status,q=req.query.search??'';
 if(!Number.isSafeInteger(page)||page<1||page>100000||!Number.isInteger(limit)||limit<1||limit>100||typeof q!=='string'||q.length>100)throw new HttpError(400,'Invalid filters.');
 const clauses=[],args=[];
 if(status!==undefined){if(!['created','paid','failed','refunded'].includes(status))throw new HttpError(400,'Invalid status.');clauses.push('p.status=?');args.push(status);}
 if(q.trim()){clauses.push('(LOCATE(?,a.full_name)>0 OR LOCATE(?,a.reference_code)>0 OR LOCATE(?,p.razorpay_order_id)>0 OR LOCATE(?,p.razorpay_payment_id)>0 OR LOCATE(?,p.upi_reference)>0 OR LOCATE(?,a.mobile)>0)');args.push(...Array(6).fill(q.trim()));}
 const where=clauses.length?' WHERE '+clauses.join(' AND '):'';
 const data=await query('SELECT '+fields+join+where+' ORDER BY p.id DESC LIMIT ? OFFSET ?',[...args,limit,(page-1)*limit]);
 const [count]=await query('SELECT COUNT(*) total'+join+where,args);
 res.json({success:true,data,pagination:{page,limit,total:count.total,pages:Math.ceil(count.total/limit)}});
}));
adminPaymentRoutes.get('/:id',asyncHandler(async(req,res)=>{const [data]=await query('SELECT '+fields+join+' WHERE p.id=?',[id(req)]);if(!data)throw new HttpError(404,'Payment not found.');res.json({success:true,data});}));
adminPaymentRoutes.post('/manual/:id',asyncHandler(async(req,res)=>{
 const applicationId=id(req);
 const {reference,amountPaise,paidDate,remark='',bankVerified,legacyChecked}=req.body||{};
 if(bankVerified!==true||typeof reference!=='string'||!/^\d{12}$/.test(reference.trim())||!Number.isSafeInteger(amountPaise)||typeof remark!=='string'||remark.length>500||typeof paidDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(paidDate))throw new HttpError(400,'Enter verified 12-digit UPI RRN, exact amount and payment date.');
 const date=new Date(paidDate+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==paidDate||paidDate>new Date(Date.now()+19800000).toISOString().slice(0,10))throw new HttpError(400,'Invalid payment date.');
 try {await transaction(async c=>{
 const [[a]]=await c.execute('SELECT id,payment_status,registration_fee_paise FROM teacher_applications WHERE id=? AND deleted_at IS NULL FOR UPDATE',[applicationId]);
 if(!a)throw new HttpError(404,'Application not found.');
 if(a.payment_status!=='unpaid'||a.registration_fee_paise!==amountPaise)throw new HttpError(409,'Already resolved or amount mismatch.');
 const [rows]=await c.execute('SELECT status,payment_method FROM payments WHERE application_id=? FOR UPDATE',[applicationId]);
 if(rows.some(p=>p.status==='paid'||p.status==='refunded'))throw new HttpError(409,'Existing financial record requires review.');
 if(rows.length&&legacyChecked!==true)throw new HttpError(409,'Check all legacy orders for actual capture before approval.');
 const [result]=await c.execute("INSERT INTO payments(application_id,razorpay_order_id,amount_paise,currency,payment_mode,status,payment_method,verification_status,upi_reference,verification_remark,verified_by,paid_at,verified_at) VALUES(?,NULL,?,'INR','live','paid','direct_upi','verified',?,?,?, ?,UTC_TIMESTAMP())",[applicationId,amountPaise,reference.trim(),remark.trim(),req.admin.id,paidDate+' 00:00:00']);
 await c.execute("UPDATE teacher_applications SET payment_status='paid' WHERE id=?",[applicationId]);
 await c.execute("INSERT INTO admin_audit_logs(admin_id,action,resource,record_id) VALUES(?,'manual_upi_verified','payments',?)",[req.admin.id,result.insertId]);
 await enqueueTeacherEmail(c,applicationId,"payment");
 });}catch(e){if(e.code==='ER_DUP_ENTRY')throw new HttpError(409,'Transaction reference already used.');throw e;}
 res.json({success:true,message:'Payment verified.'});
}));
