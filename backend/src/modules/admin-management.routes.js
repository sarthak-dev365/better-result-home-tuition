import { Router } from 'express';
import { query, transaction } from '../config/db.js';
import { asyncHandler, HttpError } from '../utils/http.js';
export const managementRoutes = Router();
const resources = {
 inquiries: ['contact_inquiries',['reference_code','name','email','phone'],['name','email','phone','enquiry','message']],
 'tutor-requests': ['tutor_requests',['reference_code','student_name','parent_name','mobile'],[]],
 'free-demo': ['free_demo_requests',['reference_code','student_name','parent_name','student_mobile','parent_mobile'],[]],
 'teacher-applications': ['teacher_applications',['reference_code','full_name','email','mobile'],[]]
};
// Never let generic CRUD routes consume another module's namespace.
managementRoutes.param('resource',(req,res,next,value)=>Object.hasOwn(resources,value)?next():next('route'));
const statuses=['new','pending','contacted','in_progress','approved','rejected','completed'];
function resource(req){const r=Object.hasOwn(resources,req.params.resource)&&resources[req.params.resource];if(!r)throw new HttpError(404,'Unknown resource.');return r;}
function access(req,res,next){res.set('Cache-Control','private, no-store');if(!['admin','super_admin'].includes(req.admin?.role))return next(new HttpError(403,'Management access denied.'));next();}
function identity(v){if(/^[1-9]\d{0,19}$/.test(v)&&BigInt(v)<=18446744073709551615n)return 'id';if(/^[A-Z]{3}-[A-Z0-9]+-[A-Z0-9]+$/.test(v)&&v.length<=40)return 'reference_code';throw new HttpError(400,'Invalid record ID.');}
function integer(v,d,max){if(v===undefined)return d;if(typeof v!=='string'||!/^\d+$/.test(v)||Number(v)<1||Number(v)>max)throw new HttpError(400,'Invalid pagination.');return Number(v);}
function date(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v||v<'1000-01-01'||v>'9999-12-30')throw new HttpError(400,'Invalid date.');return v;}
managementRoutes.get('/:resource',access,asyncHandler(async(req,res)=>{
 const [table,searchFields]=resource(req),q=req.query,page=integer(q.page,1,100000),limit=integer(q.limit,20,100);
 const deleted=q.deleted??'false';if(!['true','false'].includes(deleted))throw new HttpError(400,'Invalid deleted filter.');
 const where=[`deleted_at IS ${deleted==='true'?'NOT ':''}NULL`],args=[];
 if(q.status!==undefined){if(!statuses.includes(q.status))throw new HttpError(400,'Invalid status.');where.push('status=?');args.push(q.status);}
 if(q.search!==undefined){if(typeof q.search!=='string'||q.search.length>100)throw new HttpError(400,'Invalid search.');if(q.search.trim()){where.push('('+searchFields.map(f=>`LOCATE(?,${f})>0`).join(' OR ')+')');args.push(...searchFields.map(()=>q.search.trim()));}}
 if(q.paymentStatus!==undefined){if(table!=='teacher_applications'||!['paid','unpaid'].includes(q.paymentStatus))throw new HttpError(400,'Invalid payment filter.');where.push('payment_status=?');args.push(q.paymentStatus);}
 if(q.from!==undefined){where.push('created_at>=?');args.push(date(q.from));}if(q.to!==undefined){where.push('created_at<DATE_ADD(?, INTERVAL 1 DAY)');args.push(date(q.to));}if(q.from&&q.to&&q.from>q.to)throw new HttpError(400,'Invalid date range.');
 const clause=' WHERE '+where.join(' AND '),data=await query(`SELECT * FROM ${table}${clause} ORDER BY id DESC LIMIT ? OFFSET ?`,[...args,limit,(page-1)*limit]),[count]=await query(`SELECT COUNT(*) total FROM ${table}${clause}`,args);
 res.json({success:true,data,pagination:{page,limit,total:count.total,pages:Math.ceil(count.total/limit)}});
}));
managementRoutes.get('/:resource/:id',access,asyncHandler(async(req,res)=>{const [table]=resource(req),key=identity(req.params.id),[data]=await query(`SELECT * FROM ${table} WHERE ${key}=? AND deleted_at IS NULL`,[req.params.id]);if(!data)throw new HttpError(404,'Record not found.');res.json({success:true,data});}));
async function mutate(req,res,action){const [table]=resource(req),key=identity(req.params.id);const body=req.body??{};let status,reason;
 if(action==='status'){status=body.status;if(!statuses.includes(status))throw new HttpError(400,'Invalid status.');}
 if(action==='delete'){reason=body.reason;if(typeof reason!=='string'||!reason.trim()||reason.length>500)throw new HttpError(400,'Delete reason required (1–500 characters).');}
 await transaction(async c=>{const [[row]]=await c.execute(`SELECT *,CAST(id AS CHAR) audit_id FROM ${table} WHERE ${key}=? FOR UPDATE`,[req.params.id]);if(!row||(action==='restore'?!row.deleted_at:!!row.deleted_at))throw new HttpError(404,'Record not found.');
 if(action==='delete'&&table==='teacher_applications'){const [payments]=await c.execute('SELECT id FROM payments WHERE application_id=? FOR UPDATE',[row.audit_id]);if(payments.length||row.payment_status!=='unpaid')throw new HttpError(409,'Application has payment history or requires review.');}
 if(action==='status')await c.execute(`UPDATE ${table} SET status=? WHERE id=?`,[status,row.audit_id]);
 if(action==='delete')await c.execute(`UPDATE ${table} SET deleted_at=CURRENT_TIMESTAMP,deleted_by=?,delete_reason=? WHERE id=?`,[req.admin.id,reason.trim(),row.audit_id]);
 if(action==='restore')await c.execute(`UPDATE ${table} SET deleted_at=NULL,deleted_by=NULL,delete_reason=NULL WHERE id=?`,[row.audit_id]);
 await c.execute('INSERT INTO admin_audit_logs(admin_id,action,resource,record_id) VALUES(?,?,?,?)',[req.admin.id,action,table,row.audit_id]);});res.json({success:true,message:'Record '+action+' completed.'});}
managementRoutes.patch('/:resource/:id/status',access,asyncHandler((req,res)=>mutate(req,res,'status')));
managementRoutes.delete('/:resource/:id',access,asyncHandler((req,res)=>mutate(req,res,'delete')));
managementRoutes.post('/:resource/:id/restore',access,asyncHandler((req,res)=>mutate(req,res,'restore')));

// Limited edits deliberately exclude teacher identity, email and financial fields.
const editable = {inquiries:{name:80,enquiry:100,message:2000},'tutor-requests':{student_name:80,parent_name:100,city:100,state:100,area:150},'free-demo':{student_name:160,parent_name:160,student_city:100,school_name:150},'teacher-applications':{city:100,state:100,pincode:6}};
managementRoutes.patch('/:resource/:id/details',access,asyncHandler(async(req,res)=>{
 const [table]=resource(req),key=identity(req.params.id),allowed=editable[req.params.resource],body=req.body;
 if(!body||typeof body!=='object'||Array.isArray(body))throw new HttpError(400,'Invalid details.');
 const entries=Object.entries(body);
 if(!entries.length||entries.some(([k,v])=>!Object.hasOwn(allowed,k)||typeof v!=='string'||!v.trim()||v.trim().length>allowed[k]||(k==='pincode'&&!/^\d{6}$/.test(v.trim()))))throw new HttpError(400,'Invalid or protected field.');
 await transaction(async c=>{const [[row]]=await c.execute(`SELECT CAST(id AS CHAR) id FROM ${table} WHERE ${key}=? AND deleted_at IS NULL FOR UPDATE`,[req.params.id]);if(!row)throw new HttpError(404,'Record not found.');
 await c.execute(`UPDATE ${table} SET ${entries.map(([k])=>k+'=?').join(',')} WHERE id=?`,[...entries.map(([,v])=>v.trim()),row.id]);
 await c.execute('INSERT INTO admin_audit_logs(admin_id,action,resource,record_id) VALUES(?,?,?,?)',[req.admin.id,'edit',table,row.id]);});
 res.json({success:true,message:'Details updated.'});
}));
