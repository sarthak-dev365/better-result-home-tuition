
import { query } from "../config/db.js";
import { HttpError } from "../utils/http.js";

export const MIN_REGISTRATION_FEE_PAISE = 100;
export const MAX_REGISTRATION_FEE_PAISE = 100000000;

export function validateRegistrationFee(value) {
    if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < MIN_REGISTRATION_FEE_PAISE ||
        value > MAX_REGISTRATION_FEE_PAISE
    ) {
        throw new HttpError(
            400,
            "Invalid registration fee."
        );
    }

    return value;
}

export async function getBusinessSettings(
    connection = null,
    { forUpdate = false } = {}
) {
    if (forUpdate && !connection) {
        throw new Error(
            "A transaction connection is required."
        );
    }

    const sql = `
        SELECT *
        FROM business_settings
        WHERE id = 1
        ${forUpdate ? "FOR UPDATE" : ""}
    `;

    let rows;

    if (connection) {
        [rows] = await connection.execute(sql);
    } else {
        rows = await query(sql);
    }

    if (rows.length !== 1) {
        throw new HttpError(
            503,
            "Business settings unavailable."
        );
    }

    const settings = rows[0];
    const fee = Number(
        settings.teacher_registration_fee_paise
    );

    if (
        !Number.isSafeInteger(fee) ||
        fee < MIN_REGISTRATION_FEE_PAISE ||
        fee > MAX_REGISTRATION_FEE_PAISE
    ) {
        throw new HttpError(
            503,
            "Registration fee unavailable."
        );
    }

    return {
        ...settings,
        teacher_registration_fee_paise: fee,
        teacher_registration_open:
            Number(settings.teacher_registration_open) === 1,
        offer_bar_enabled:
            Number(settings.offer_bar_enabled) === 1
    };
}

export async function getRegistrationSettings(
    connection = null,
    options = {}
) {
    const settings = await getBusinessSettings(
        connection,
        options
    );

    return {
        registrationFeePaise:
            settings.teacher_registration_fee_paise,
        currency: "INR",
        registrationOpen:
            settings.teacher_registration_open
    };
}

export async function getNewApplicationFee(connection) {
    const settings = await getRegistrationSettings(
        connection,
        { forUpdate: true }
    );

    if (!settings.registrationOpen) {
        throw new HttpError(
            403,
            "Teacher registration is currently closed."
        );
    }

    return settings.registrationFeePaise;
}

export async function getPublicBusinessSettings() {
    const s = await getBusinessSettings();

    return {
        businessName: s.business_name,
        registrationFeePaise:
            s.teacher_registration_fee_paise,
        registrationOpen:
            s.teacher_registration_open,
        currency: "INR",

        contact: {
            phone: s.contact_phone,
            whatsapp: s.whatsapp_number,
            email: s.contact_email,
            address: s.business_address,
            timings: s.business_timings
        },

        social: {
            facebook: s.facebook_url,
            instagram: s.instagram_url,
            youtube: s.youtube_url,
            linkedin: s.linkedin_url
        },

        offerBar: {
            enabled: s.offer_bar_enabled,
            message: s.offer_bar_message
        }
    };
}

