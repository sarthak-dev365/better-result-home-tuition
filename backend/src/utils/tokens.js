import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
export const adminToken = admin => jwt.sign({ sub: String(admin.id), role: admin.role, sv: Number(admin.session_version), kind: "admin" }, env.jwtSecret, { expiresIn: env.jwtExpiresIn, issuer: "brht-api" });
export const applicationToken = id => jwt.sign({ sub: String(id), kind: "teacher-payment" }, env.jwtSecret, { expiresIn: "48h", issuer: "brht-api" });
export const decodeToken = token => jwt.verify(token, env.jwtSecret, { issuer: "brht-api" });
