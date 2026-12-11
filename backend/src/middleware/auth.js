import { env } from "../config/env.js";
import { query } from "../config/db.js";
import { decodeToken } from "../utils/tokens.js";
import { HttpError } from "../utils/http.js";
export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[env.cookieName] || (req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : null);
    if (!token) throw new HttpError(401, "Administrator login required.");
    const decoded = decodeToken(token);
    if (decoded.kind !== "admin") throw new HttpError(401, "Invalid admin session.");
    const rows = await query("SELECT id,name,email,role,is_active,session_version FROM admins WHERE id=? LIMIT 1", [decoded.sub]);
    if (!rows[0] || !rows[0].is_active || rows[0].role !== "super_admin" || decoded.sv !== Number(rows[0].session_version)) throw new HttpError(401, "Admin account is inactive.");
    req.admin = { id: rows[0].id, name: rows[0].name, email: rows[0].email, role: rows[0].role };
    req.adminSessionVersion = decoded.sv;
    next();
  } catch (e) { next(e.status ? e : new HttpError(401, "Session invalid or expired.")); }
}
