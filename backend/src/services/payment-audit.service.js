import { mkdir, open } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { HttpError } from '../utils/http.js';
const directory=resolve(process.cwd(),'.payment-audit');
async function append(event){
 await mkdir(directory,{recursive:true,mode:0o700});
 const file=await open(resolve(directory,'events.jsonl'),'a',0o600);
 try {await file.appendFile(JSON.stringify({...event,timestamp:new Date().toISOString()})+'\n','utf8');await file.sync();} finally {await file.close();}
}
export async function auditPaymentAction(req,action,operation){
 const event={eventId:randomUUID(),adminId:String(req.admin.id),action,paymentId:/^[1-9]\d{0,19}$/.test(req.params.id)?req.params.id:null};
 try {await append({...event,result:'started'});} catch {throw new HttpError(503,'Audit storage unavailable.');}
 try {await operation();} catch(error){
  try {await append({...event,result:'failed',httpStatus:Number.isInteger(error.status)?error.status:500});} catch {console.error('Payment audit completion write failed',event.eventId);}
  throw error;
 }
 try {await append({...event,result:'succeeded'});} catch {console.error('Payment audit completion write failed',event.eventId);}
}
