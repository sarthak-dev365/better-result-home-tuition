// ======================================================
// BETTER RESULT HOME TUITION
// CLOUDINARY SDK CONFIGURATION
// ======================================================

import { v2 as cloudinary } from "cloudinary";

import { env } from "./env.js";

import { HttpError } from "../utils/http.js";

// ======================================================
// INTERNAL CONFIGURATION STATE
// ======================================================

let initialized = false;

// ======================================================
// CLOUDINARY CONFIGURATION AVAILABILITY
// ======================================================

export function isCloudinaryConfigured() {

  return Boolean(
    env.cloudinary.configured &&
    env.cloudinary.cloudName &&
    env.cloudinary.apiKey &&
    env.cloudinary.apiSecret
  );

}

// ======================================================
// INITIALIZE CLOUDINARY SDK
// ======================================================

export function initializeCloudinary() {

  if (!isCloudinaryConfigured()) {

    throw new HttpError(
      503,
      "Document storage service is unavailable."
    );

  }

  if (
    env.cloudinary.deliveryType !== "authenticated"
  ) {

    throw new Error(
      "Cloudinary must use authenticated delivery."
    );

  }

  if (!initialized) {

    cloudinary.config({

      cloud_name:
        env.cloudinary.cloudName,

      api_key:
        env.cloudinary.apiKey,

      api_secret:
        env.cloudinary.apiSecret,

      secure: true,

      timeout:
        env.cloudinary.timeoutMs

    });

    initialized = true;

  }

  return cloudinary;

}

// ======================================================
// END OF PART 1
// ======================================================

// ======================================================
// GET CONFIGURED CLOUDINARY CLIENT
// ======================================================

export function getCloudinaryClient() {

  return initializeCloudinary();

}

// ======================================================
// CHECK ACTIVE DOCUMENT STORAGE PROVIDER
// ======================================================

export function isCloudinaryStorageEnabled() {

  return (
    env.documentStorageProvider === "cloudinary"
  );

}

// ======================================================
// SAFE CLOUDINARY CONFIGURATION STATUS
// ======================================================

export function getCloudinaryStatus() {

  return {

    configured:
      isCloudinaryConfigured(),

    initialized,

    storageProvider:
      env.documentStorageProvider,

    storageEnabled:
      isCloudinaryStorageEnabled(),

    folder:
      env.cloudinary.folder,

    deliveryType:
      env.cloudinary.deliveryType,

    secure: true,

    timeoutMs:
      env.cloudinary.timeoutMs

  };

}

// ======================================================
// CLOUDINARY CONNECTION HEALTH CHECK
// ======================================================

export async function verifyCloudinaryConnection() {

  const startedAt = Date.now();

  try {

    const client = getCloudinaryClient();

    const result = await client.api.ping({

      timeout: Math.min(
        env.cloudinary.timeoutMs,
        15000
      )

    });

    const success =
      result?.status === "ok";

    return {

      success,

      status:
        success ? "ok" : "unavailable",

      responseTimeMs:
        Date.now() - startedAt

    };

  } catch (error) {

    const statusCode = Number(
      error?.http_code ||
      error?.statusCode ||
      error?.status ||
      0
    );

    return {

      success: false,

      status: "unavailable",

      statusCode:
        Number.isInteger(statusCode) &&
        statusCode >= 400 &&
        statusCode <= 599
          ? statusCode
          : null,

      responseTimeMs:
        Date.now() - startedAt

    };

  }

}

// ======================================================
// END OF PART 2
// ======================================================

// ======================================================
// SECURE CLOUDINARY STORAGE POLICY
// ======================================================

export const cloudinaryStoragePolicy = Object.freeze({

  deliveryType: "authenticated",

  overwrite: false,

  useFilename: false,

  uniqueFilename: false,

  secure: true,

  maxDocumentBytes:
    env.documentMaxSizeMb * 1024 * 1024,

  maxDocuments:
    env.documentMaxFiles,

  maxCertificates:
    env.documentMaxCertificates,

  allowedResourceTypes:
    Object.freeze([
      "image",
      "raw"
    ]),

  allowedDocumentTypes:
    Object.freeze([
      "resume",
      "photo",
      "certificate"
    ]),

  allowedMimeTypes:
    Object.freeze([
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp"
    ])

});

// ======================================================
// CLOUDINARY ASSET PATH PREFIX
// ======================================================

export function getCloudinaryAssetPrefix(
  referenceCode,
  documentType
) {

  if (
    typeof referenceCode !== "string" ||
    !/^TCH-[A-Z0-9]{1,32}-[A-Z0-9]{1,32}$/.test(
      referenceCode
    )
  ) {

    throw new HttpError(
      400,
      "Invalid teacher application reference."
    );

  }

  if (
    !cloudinaryStoragePolicy
      .allowedDocumentTypes
      .includes(documentType)
  ) {

    throw new HttpError(
      400,
      "Invalid document type."
    );

  }

  return [

    env.cloudinary.folder,

    "teacher-documents",

    referenceCode,

    documentType

  ].join("/");

}

// ======================================================
// END OF PART 3
// ======================================================

// ======================================================
// END OF CLOUDINARY SDK CONFIGURATION
// ======================================================
