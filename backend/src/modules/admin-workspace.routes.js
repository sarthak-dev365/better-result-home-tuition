import {Router} from 'express';
import {z} from 'zod';
import {query,transaction} from '../config/db.js';
import {asyncHandler,HttpError} from '../utils/http.js';
export const workspaceRoutes=Router();
workspaceRoutes.use((req,res,next)=>{res.set('Cache-Control','private, no-store');next();});
const fail=(m,s=400)=>{throw new HttpError(s,m)};
const parse=(schema,v)=>{const r=schema.safeParse(v);if(!r.success)fail(r.error.issues[0].message);return r.data;};
const id=v=>{if(!/^[1-9]\d{0,19}$/.test(String(v))||BigInt(v)>18446744073709551615n)fail('Invalid ID');return String(v);};
const txt=n=>z.string().trim().max(n);
const profile=z.object({name:txt(160).min(2),mobile:z.string().regex(/^[6-9]\d{9}$/),email:z.union([z.string().email().max(191),z.literal('')]),city:txt(100),subjects:txt(500),notes:txt(2000),status:z.enum(['active','inactive'])}).strict();
const kind=v=>{if(!['teacher','student'].includes(v))fail('Invalid directory');return v;};
const audit=(c,req,action,resource,key)=>c.execute('INSERT INTO admin_audit_logs(admin_id,action,resource,record_id) VALUES(?,?,?,?)',[req.admin.id,action,resource,key]);
const route=(method,path,fn)=>workspaceRoutes[method](path,asyncHandler(async(req,res)=>res.json({success:true,...await fn(req)})));
route('get','/summary',async()=>({data:(await query("SELECT kind,status,COUNT(*) total FROM brht_directory WHERE deleted_at IS NULL GROUP BY kind,status")),assignments:await query("SELECT status,COUNT(*) total FROM brht_assignments GROUP BY status")}));
route('get','/directory/:kind',async req=>({data:await query('SELECT * FROM brht_directory WHERE kind=? AND deleted_at IS '+(req.query.deleted==='true'?'NOT ':'')+'NULL ORDER BY id DESC LIMIT 500',[kind(req.params.kind)])}));
route('post','/directory/:kind',async req=>{const k=kind(req.params.kind),p=parse(profile,req.body);return transaction(async c=>{const [r]=await c.execute('INSERT INTO brht_directory(kind,name,mobile,email,city,subjects,notes,status) VALUES(?,?,?,?,?,?,?,?)',[k,...Object.values(p)]);await audit(c,req,'create','brht_directory',r.insertId);return {id:r.insertId};});});
route('patch','/directory/:kind/:id',async req=>{const k=kind(req.params.kind),key=id(req.params.id),p=parse(profile,req.body);return transaction(async c=>{const [[row]]=await c.execute('SELECT id FROM brht_directory WHERE id=? AND kind=? AND deleted_at IS NULL FOR UPDATE',[key,k]);if(!row)fail('Record not found',404);if(p.status==='inactive'){const [a]=await c.execute("SELECT id FROM brht_assignments WHERE status='active' AND (teacher_id=? OR student_id=?) FOR UPDATE",[key,key]);if(a.length)fail('Close active assignments first',409);}await c.execute('UPDATE brht_directory SET name=?,mobile=?,email=?,city=?,subjects=?,notes=?,status=? WHERE id=?',[...Object.values(p),key]);await audit(c,req,'edit','brht_directory',key);return {};});});
route('post','/directory/:kind/:id/:action',async req=>{const k=kind(req.params.kind),key=id(req.params.id),action=req.params.action;if(!['delete','restore'].includes(action))fail('Invalid action');return transaction(async c=>{const [[r]]=await c.execute('SELECT * FROM brht_directory WHERE id=? AND kind=? FOR UPDATE',[key,k]);if(!r||Boolean(r.deleted_at)!==(action==='restore'))fail('Record unavailable',404);if(action==='delete'){const reason=parse(txt(500).min(1),req.body?.reason);const [a]=await c.execute("SELECT id FROM brht_assignments WHERE status='active' AND (teacher_id=? OR student_id=?) FOR UPDATE",[key,key]);if(a.length)fail('Close active assignments first',409);await c.execute('UPDATE brht_directory SET deleted_at=UTC_TIMESTAMP(),delete_reason=? WHERE id=?',[reason,key]);}else await c.execute('UPDATE brht_directory SET deleted_at=NULL,delete_reason=NULL WHERE id=?',[key]);await audit(c,req,action,'brht_directory',key);return {};});});
route('post','/promote/:id',async req=>transaction(async c=>{const key=id(req.params.id);const [[a]]=await c.execute('SELECT * FROM teacher_applications WHERE id=? AND deleted_at IS NULL FOR UPDATE',[key]);if(!a||a.status!=='approved'||a.payment_status!=='paid')fail('Only approved and paid applications can be promoted',409);const [[existing]]=await c.execute('SELECT id FROM brht_directory WHERE application_id=?',[key]);if(existing)return {id:existing.id};const subjects=Array.isArray(a.subjects_json)?a.subjects_json.join(', '):String(a.subjects_json||'');const p=parse(profile,{name:a.full_name,mobile:a.mobile,email:a.email||'',city:a.city||'',subjects:subjects.slice(0,500),notes:'',status:'active'});const [r]=await c.execute("INSERT INTO brht_directory(kind,application_id,name,mobile,email,city,subjects,notes,status) VALUES('teacher',?,?,?,?,?,?,?,?)",[key,...Object.values(p)]);await audit(c,req,'promote','brht_directory',r.insertId);return {id:r.insertId};}));
const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(v);return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v;},'Invalid date');
route('get','/assignments',async()=>({data:await query('SELECT a.*,t.name teacher,s.name student FROM brht_assignments a JOIN brht_directory t ON t.id=a.teacher_id JOIN brht_directory s ON s.id=a.student_id ORDER BY a.id DESC LIMIT 500')}));
route('post','/assignments',async req=>{const p=parse(z.object({teacher_id:z.string(),student_id:z.string(),subject:txt(150).min(1),start_date:day,schedule:txt(500)}).strict(),req.body);return transaction(async c=>{const [rows]=await c.execute('SELECT * FROM brht_directory WHERE id IN (?,?) ORDER BY id FOR UPDATE',[id(p.teacher_id),id(p.student_id)]);if(!rows.some(r=>String(r.id)===p.teacher_id&&r.kind==='teacher'&&r.status==='active'&&!r.deleted_at)||!rows.some(r=>String(r.id)===p.student_id&&r.kind==='student'&&r.status==='active'&&!r.deleted_at))fail('Select active teacher and student');const [dup]=await c.execute("SELECT id FROM brht_assignments WHERE teacher_id=? AND student_id=? AND subject=? AND status='active'",[p.teacher_id,p.student_id,p.subject]);if(dup.length)fail('Assignment already exists',409);const [r]=await c.execute('INSERT INTO brht_assignments(teacher_id,student_id,subject,start_date,schedule) VALUES(?,?,?,?,?)',Object.values(p));await audit(c,req,'assign','brht_assignments',r.insertId);return {};});});
route('patch','/assignments/:id',async req=>transaction(async c=>{const key=id(req.params.id),status=parse(z.enum(['completed','cancelled']),req.body?.status);const [r]=await c.execute("UPDATE brht_assignments SET status=? WHERE id=? AND status='active'",[status,key]);if(!r.affectedRows)fail('Active assignment not found',404);await audit(c,req,status,'brht_assignments',key);return {};}));
const resources={inquiries:'contact_inquiries','tutor-requests':'tutor_requests','free-demo':'free_demo_requests','teacher-applications':'teacher_applications'};
route('get','/followups',async()=>({data:await query('SELECT * FROM brht_followups ORDER BY id DESC LIMIT 500')}));
route('post','/followups',async req=>{const p=parse(z.object({resource:z.enum(Object.keys(resources)),record_id:z.string(),note:txt(2000).min(1),due_date:z.union([day,z.literal('')])}).strict(),req.body);return transaction(async c=>{const [[r]]=await c.execute('SELECT id FROM '+resources[p.resource]+' WHERE id=? AND deleted_at IS NULL FOR UPDATE',[id(p.record_id)]);if(!r)fail('Record not found',404);const [v]=await c.execute('INSERT INTO brht_followups(resource,record_id,note,due_date,admin_id) VALUES(?,?,?,?,?)',[p.resource,p.record_id,p.note,p.due_date||null,req.admin.id]);await audit(c,req,'note','brht_followups',v.insertId);return {};});});
route('get','/emails',async()=>({data:await query('SELECT q.id,q.application_id,a.reference_code,q.event_type,q.status,q.attempts,q.next_attempt_at,q.sent_at,q.last_error FROM teacher_email_queue q JOIN teacher_applications a ON a.id=q.application_id ORDER BY q.id DESC LIMIT 500')}));

route('post', '/emails/:id/retry', async req => {
  if (process.env.MAIL_ENABLED !== 'true') {
    fail('Automatic email service is currently disabled.', 503);
  }

  return transaction(async c => {
    const key = id(req.params.id);

    const [r] = await c.execute(
      "UPDATE teacher_email_queue SET status='pending',next_attempt_at=UTC_TIMESTAMP(),claimed_at=NULL,attempts=0 WHERE id=? AND status='failed' AND last_error IN ('EAUTH','ECONNECTION','EDNS')",
      [key]
    );

    if (!r.affectedRows) {
      fail(
        'Only definite connection failures can be retried; review uncertain delivery manually',
        409
      );
    }

    await audit(c, req, 'retry', 'teacher_email_queue', key);

    return {};
  });
});

route('get','/recycle',async()=>({data:(await Promise.all(Object.entries(resources).map(async ([resource,table])=>(await query('SELECT id,reference_code,deleted_at,delete_reason FROM '+table+' WHERE deleted_at IS NOT NULL ORDER BY id DESC LIMIT 100')).map(r=>({...r,resource}))))).flat()}));
route('get','/audit',async()=>({data:await query('SELECT id,admin_id,action,resource,record_id,created_at FROM admin_audit_logs ORDER BY id DESC LIMIT 500')}));

// Read-only dashboard aggregates; existing authenticated workspace middleware applies.
route('get','/dashboard-analytics',async()=>{
 const [directory,statuses,collections,activity]=await Promise.all([
  query('SELECT kind,status,COUNT(*) total FROM brht_directory WHERE deleted_at IS NULL GROUP BY kind,status'),
  query('SELECT status,COUNT(*) total FROM teacher_applications WHERE deleted_at IS NULL GROUP BY status'),
  query("SELECT DATE_FORMAT(paid_at,'%Y-%m') month,COALESCE(SUM(amount_paise-refunded_amount_paise),0) total FROM payments WHERE status='paid' AND paid_at>=DATE_FORMAT(UTC_DATE()-INTERVAL 5 MONTH,'%Y-%m-01') AND paid_at<DATE_FORMAT(UTC_DATE()+INTERVAL 1 MONTH,'%Y-%m-01') GROUP BY DATE_FORMAT(paid_at,'%Y-%m') ORDER BY month"),
  query('SELECT action,resource,record_id,created_at FROM admin_audit_logs ORDER BY id DESC LIMIT 6')
 ]);
 const now=new Date(),monthly=Array.from({length:6},(_,i)=>{const month=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-5+i,1)).toISOString().slice(0,7);return {month,total:collections.find(r=>r.month===month)?.total??0};});
 return {data:{directory,statuses,monthly,activity}};
});
