
import { Router } from "express";

import { query, transaction } from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../utils/http.js";

import {
    getBusinessSettings, validateRegistrationFee
} from "../services/business-settings.service.js";

export const adminSettingsRoutes = Router();

adminSettingsRoutes.get(
    "/settings",
    requireAdmin,
    asyncHandler(async (req, res) => {
        const settings = await getBusinessSettings();

        res.set("Cache-Control", "no-store");

        res.json({
            success: true,
            settings
        });
    })
);

adminSettingsRoutes.get(
    "/settings/registration-fee",
    requireAdmin,
    asyncHandler(async (req, res) => {
        const settings = await getBusinessSettings();

        res.set("Cache-Control", "no-store");

        res.json({
            success: true,
            settings: {
                registrationFeePaise:
                    settings.teacher_registration_fee_paise,

                registrationOpen:
                    settings.teacher_registration_open,

                currency: "INR",

                minimumFeePaise: 100,

                maximumFeePaise: 100000000,

                updatedAt: settings.updated_at,

                updatedBy: settings.updated_by
            }
        });
    })
);

adminSettingsRoutes.get(
    "/settings/registration-fee/history",
    requireAdmin,
    asyncHandler(async (req, res) => {
        const history = await query(`
            SELECT
                h.id,
                h.old_fee_paise,
                h.new_fee_paise,
                h.changed_by,
                a.name AS changed_by_name,
                h.change_reason,
                h.created_at
            FROM registration_fee_history h
            LEFT JOIN admins a
                ON a.id = h.changed_by
            ORDER BY h.id DESC
            LIMIT 100
        `);

        res.set("Cache-Control", "no-store");

        res.json({
            success: true,
            data: history
        });
    })
);

// Compare the values the administrator reviewed before accepting a change.
adminSettingsRoutes.patch("/settings/registration-fee", requireAdmin, asyncHandler(async (req, res) => {
    const b = req.body;
    const keys = ["registrationFeePaise", "registrationOpen", "expectedFeePaise", "expectedOpen", "reason"];
    if (!b || typeof b !== "object" || Array.isArray(b) || Object.keys(b).length !== keys.length || !keys.every(k => Object.hasOwn(b,k))) throw new HttpError(400,"Invalid settings request.");
    const fee = validateRegistrationFee(b.registrationFeePaise);
    validateRegistrationFee(b.expectedFeePaise);
    if (typeof b.registrationOpen !== "boolean" || typeof b.expectedOpen !== "boolean" || typeof b.reason !== "string" || !b.reason.trim() || b.reason.length > 500) throw new HttpError(400,"Valid registration status and change reason required.");
    const settings = await transaction(async c => {
        const [[admin]] = await c.execute("SELECT is_active,role,session_version FROM admins WHERE id=? FOR UPDATE", [req.admin.id]);
        if (!admin || !admin.is_active || admin.role !== "super_admin" || Number(admin.session_version) !== req.adminSessionVersion) throw new HttpError(401,"Session expired.");
        const old = await getBusinessSettings(c,{forUpdate:true});
        if (old.teacher_registration_fee_paise !== b.expectedFeePaise || old.teacher_registration_open !== b.expectedOpen) throw new HttpError(409,"Settings changed. Refresh and review again.");
        const feeChanged = old.teacher_registration_fee_paise !== fee;
        const openChanged = old.teacher_registration_open !== b.registrationOpen;
        if (!feeChanged && !openChanged) return old;
        await c.execute("UPDATE business_settings SET teacher_registration_fee_paise=?,teacher_registration_open=?,updated_by=? WHERE id=1",[fee,Number(b.registrationOpen),req.admin.id]);
        if (feeChanged) await c.execute("INSERT INTO registration_fee_history(old_fee_paise,new_fee_paise,changed_by,change_reason) VALUES(?,?,?,?)",[old.teacher_registration_fee_paise,fee,req.admin.id,b.reason.trim()]);
        if (feeChanged) await c.execute("INSERT INTO admin_audit_logs(admin_id,action,resource,record_id) VALUES(?,?,?,?)",[req.admin.id,"fee_update","business_settings",1]);
        if (openChanged) await c.execute("INSERT INTO admin_audit_logs(admin_id,action,resource,record_id) VALUES(?,?,?,?)",[req.admin.id,b.registrationOpen?"registration_open":"registration_close","business_settings",1]);
        return getBusinessSettings(c);
    });
    res.set("Cache-Control","no-store");
    res.json({success:true,settings});
}));
