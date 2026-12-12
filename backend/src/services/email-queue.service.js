import nodemailer from 'nodemailer';
import { query } from '../config/db.js';
export async function enqueueTeacherEmail(connection, id, event) {
  // Automatic email is disabled until future integration.
  if (process.env.MAIL_ENABLED !== 'true') {
    return;
  }

  await connection.execute(
    `INSERT INTO teacher_email_queue
      (application_id, event_type, next_attempt_at)
     VALUES (?, ?, UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE id=id`,
    [id, event]
  );
}
export function startEmailQueue(){
 if(process.env.MAIL_ENABLED!=='true') return ()=>{};
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||465),secure:process.env.SMTP_SECURE==='true',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS},connectionTimeout:15000,greetingTimeout:15000,socketTimeout:30000});
 let busy=false;
 async function tick(){
 if(busy)return; busy=true;
 try{
 // Ambiguous SMTP outcomes require human review rather than automatic resend.
 await query("UPDATE teacher_email_queue SET status='failed',last_error='DELIVERY_UNCERTAIN' WHERE status='sending' AND (claimed_at IS NULL OR claimed_at < DATE_SUB(UTC_TIMESTAMP(),INTERVAL 10 MINUTE))");
 const rows=await query("SELECT id,application_id,event_type,attempts FROM teacher_email_queue WHERE status='pending' AND next_attempt_at<=UTC_TIMESTAMP() ORDER BY id LIMIT 5");
 for(const job of rows){
 const claim=await query("UPDATE teacher_email_queue SET status='sending',claimed_at=UTC_TIMESTAMP(),last_error=NULL,attempts=attempts+1 WHERE id=? AND status='pending'",[job.id]);
 if(!claim.affectedRows)continue;
 try{
 const [a]=await query('SELECT full_name,email,reference_code,registration_fee_paise,payment_status FROM teacher_applications WHERE id=? AND deleted_at IS NULL',[job.application_id]);
 if(!a || (job.event_type==='payment' && a.payment_status!=='paid')){await query("UPDATE teacher_email_queue SET status='failed',last_error='APPLICATION_UNAVAILABLE' WHERE id=?",[job.id]);continue;}
 const paid=job.event_type==='payment';
 const [payment]=paid?await query("SELECT upi_reference,paid_at,amount_paise FROM payments WHERE application_id=? AND status='paid' ORDER BY id DESC LIMIT 1",[job.application_id]):[];
 const details=payment?`\nPayment reference: ${payment.upi_reference||'Not available'}\nPayment date: ${payment.paid_at?new Date(payment.paid_at).toISOString().slice(0,10):'Not available'}\nVerified amount: INR ${(payment.amount_paise/100).toFixed(2)}`:'';
 const subject=paid?'Payment verified':'Application received';
 const text=`Dear ${a.full_name},\n\n${paid?'Your teacher registration payment has been verified.':'Your teacher application has been received.'}\nApplication reference: ${a.reference_code}\nRegistration fee: INR ${(a.registration_fee_paise/100).toFixed(2)}${details}\n${paid?'Our team will review your application. Payment does not guarantee approval.':'Please complete payment through the official teacher portal.'}\n\nBetter Result Home Tuition`;
 const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const result=await transport.sendMail({from:{name:process.env.MAIL_FROM_NAME||'Better Result Home Tuition',address:process.env.MAIL_FROM_EMAIL||process.env.SMTP_USER},to:a.email,subject:`${subject} | Better Result Home Tuition`,text,html:`<div style="font-family:Arial;max-width:600px;margin:auto"><h2 style="background:#102744;color:#e6c47c;padding:24px">Better Result Home Tuition</h2><div style="padding:24px;white-space:pre-line">${esc(text)}</div></div>`});
 if(!result.accepted?.length)throw new Error('Not accepted');
 await query("UPDATE teacher_email_queue SET status='sent',sent_at=UTC_TIMESTAMP(),message_id=?,last_error=NULL WHERE id=?",[String(result.messageId||'').slice(0,255),job.id]);
 }catch(e){console.error('Email job failed:',job.id,e.code||'UNKNOWN');const safeRetry=['EAUTH','ECONNECTION','EDNS'].includes(e.code); await query("UPDATE teacher_email_queue SET status=IF(? AND attempts<5,'pending','failed'),last_error=?,next_attempt_at=DATE_ADD(UTC_TIMESTAMP(),INTERVAL 5 MINUTE) WHERE id=? AND status='sending'",[safeRetry?1:0,safeRetry?String(e.code):'DELIVERY_UNCERTAIN',job.id]);}
 }
 }catch(e){console.error('Email queue error:',e.code||'UNKNOWN');}finally{busy=false;}
 }
 const timer=setInterval(tick,15000);timer.unref();void tick();return ()=>clearInterval(timer);
}
