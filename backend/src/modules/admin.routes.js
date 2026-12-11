import {workspaceRoutes} from "./admin-workspace.routes.js";
import { adminSettingsRoutes } from "./admin-settings.routes.js";
import { accountRoutes } from "./admin-account.routes.js";
import { managementRoutes } from "./admin-management.routes.js";
import { adminPaymentRoutes } from "./admin-payment.routes.js";
import path from "node:path";
import { lstat, realpath } from "node:fs/promises";
import { createDocumentDownloadUrl } from "../services/cloudinary.service.js";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { query } from "../config/db.js";
import { env } from "../config/env.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { adminToken } from "../utils/tokens.js";
import { asyncHandler,HttpError } from "../utils/http.js";
export const adminRoutes=Router();
adminRoutes.use(accountRoutes);
adminRoutes.use(adminSettingsRoutes);
adminRoutes.use(requireAdmin);
adminRoutes.use("/workspace",workspaceRoutes, (req,res)=>res.status(404).json({success:false,message:"Workspace endpoint not found."}));
adminRoutes.use("/payments",adminPaymentRoutes);
adminRoutes.get("/dashboard",asyncHandler(async(req,res)=>{const tables=["contact_inquiries","tutor_requests","free_demo_requests","teacher_applications"];const counts=await Promise.all(tables.map(t=>query(`SELECT COUNT(*) total FROM ${t} WHERE deleted_at IS NULL`)));const paid=await query("SELECT COUNT(*) total,COALESCE(SUM(amount_paise-refunded_amount_paise),0) revenuePaise FROM payments WHERE status='paid'");res.json({success:true,stats:{contactInquiries:counts[0][0].total,tutorRequests:counts[1][0].total,freeDemoRequests:counts[2][0].total,teacherApplications:counts[3][0].total,paidPayments:paid[0].total,revenuePaise:paid[0].revenuePaise}});}));
adminRoutes.use(managementRoutes);
function documentScope(req) {
 const id=req.params.id;
 if (/^[1-9]\d{0,19}$/.test(id) && BigInt(id)<=18446744073709551615n) return ["a.id",id];
 if (/^TCH-[A-Z0-9]{1,32}-[A-Z0-9]{1,32}$/.test(id)) return ["a.reference_code",id];
 throw new HttpError(400,"Invalid application reference.");
}
function documentAdmin(req,res,next) {
 if (!["admin","super_admin"].includes(req.admin.role)) return next(new HttpError(403,"Document access denied."));
 res.set("Cache-Control","private, no-store");
 res.set("Referrer-Policy","no-referrer"); next();
}
adminRoutes.get("/teacher-applications/:id/documents",documentAdmin,asyncHandler(async(req,res)=>{
 const [column,value]=documentScope(req);
 const rows=await query(`SELECT d.id,d.document_type,d.original_name,d.mime_type,d.size_bytes,d.created_at,d.storage_provider,d.storage_status FROM teacher_documents d JOIN teacher_applications a ON a.id=d.application_id WHERE a.deleted_at IS NULL AND ${column}=? ORDER BY d.id`,[value]);
 res.json({success:true,data:rows});
}));
adminRoutes.get("/teacher-applications/:id/documents/:documentId/download",documentAdmin,asyncHandler(async(req,res,next)=>{
 const [column,value]=documentScope(req), id=req.params.documentId;
 if (!/^[1-9]\d{0,19}$/.test(id) || BigInt(id)>18446744073709551615n) throw new HttpError(400,"Invalid document ID.");
 const [doc]=await query(`SELECT d.* FROM teacher_documents d JOIN teacher_applications a ON a.id=d.application_id WHERE a.deleted_at IS NULL AND ${column}=? AND d.id=?`,[value,id]);
 if (!doc) throw new HttpError(404,"Document not found.");
 if(doc.storage_provider==="cloudinary" && doc.storage_status==="uploaded") return res.redirect(302,createDocumentDownloadUrl({publicId:doc.cloudinary_public_id,resourceType:doc.cloudinary_resource_type,deliveryType:doc.cloudinary_delivery_type,format:doc.cloudinary_format,expiresInSeconds:60}));
 if(doc.storage_provider!=="local" || doc.storage_status!=="local") throw new HttpError(409,"Document unavailable.");
 if(!/^[0-9]+-[a-f0-9-]+\.(pdf|jpg|jpeg|png|webp)$/i.test(doc.stored_name)) throw new HttpError(404,"Document unavailable.");
 const root=await realpath(env.uploadDir), file=path.join(root,doc.stored_name);
 let stat; try {stat=await lstat(file);} catch(e){if(e.code==="ENOENT") throw new HttpError(404,"Document unavailable.");throw e;}
 if(!stat.isFile() || stat.isSymbolicLink() || stat.size!==Number(doc.size_bytes)) throw new HttpError(409,"Document integrity check failed.");
 res.set("X-Content-Type-Options","nosniff");
 res.download(file,doc.original_name.replace(/[\x00-\x1f\x7f/\\]/g,"_"),{cacheControl:false},e=>{if(e)next(e);});
}));
