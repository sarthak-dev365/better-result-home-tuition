
import { Router } from "express";

import {
    getPublicBusinessSettings,
    getRegistrationSettings
} from "../services/business-settings.service.js";

import {
    asyncHandler
} from "../utils/http.js";

export const businessSettingsRoutes = Router();

businessSettingsRoutes.get(
    "/business-settings",
    asyncHandler(async (req, res) => {
        const settings = await getPublicBusinessSettings();

        res.set("Cache-Control", "no-store");

        res.json({
            success: true,
            settings
        });
    })
);

businessSettingsRoutes.get(
    "/teacher-registration/settings",
    asyncHandler(async (req, res) => {
        const settings = await getRegistrationSettings();

        res.set("Cache-Control", "no-store");

        res.json({
            success: true,
            settings
        });
    })
);
