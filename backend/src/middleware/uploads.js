
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import { env } from "../config/env.js";
import { HttpError } from "../utils/http.js";

// ======================================================
// BETTER RESULT HOME TUITION
// SECURE DOCUMENT UPLOAD MIDDLEWARE
// ======================================================

fs.mkdirSync(env.uploadDir, {
  recursive: true,
  mode: 0o700,
});

// ======================================================
// 01. SUPPORTED DOCUMENT FORMATS
// ======================================================

const imageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const extensions = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

// ======================================================
// 02. SECURE LOCAL FILE STORAGE
// ======================================================

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, env.uploadDir);
  },

  filename: (req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const filename =
      `${Date.now()}-${crypto.randomUUID()}${extension}`;

    callback(null, filename);
  },
});

// ======================================================
// 03. FIELD-SPECIFIC FILE FILTER
// ======================================================

function fileFilter(req, file, callback) {
  const { fieldname, mimetype, originalname } = file;

  if (
    !originalname ||
    originalname.length > 255 ||
    /[\/\\\x00-\x1f\x7f]/.test(originalname)
  ) {
    return callback(
      new HttpError(400, "Invalid document filename.")
    );
  }

  let allowed = false;

  if (fieldname === "resume") {
    allowed = mimetype === "application/pdf";
  } else if (fieldname === "photo") {
    allowed = imageTypes.has(mimetype);
  } else if (fieldname === "certificates") {
    allowed =
      mimetype === "application/pdf" ||
      imageTypes.has(mimetype);
  }

  if (!allowed) {
    return callback(
      new HttpError(
        400,
        "Resume must be PDF, photo must be JPG, PNG or WEBP, and certificates must be PDF or supported images."
      )
    );
  }

  const extension = path
    .extname(originalname)
    .toLowerCase();

  if (!extensions[mimetype]?.includes(extension)) {
    return callback(
      new HttpError(
        400,
        "File extension does not match the document type."
      )
    );
  }

  return callback(null, true);
}

// ======================================================
// 04. TEACHER DOCUMENT UPLOAD CONFIGURATION
// ======================================================

export const teacherFiles = multer({
  storage,

  fileFilter,

  limits: {
    fileSize:
      env.documentMaxSizeMb * 1024 * 1024,

    files: env.documentMaxFiles,

    fields: 1,

    fieldSize: 256 * 1024,

    fieldNameSize: 100,

    parts: env.documentMaxFiles + 1,
  },
}).fields([
  {
    name: "resume",
    maxCount: 1,
  },
  {
    name: "photo",
    maxCount: 1,
  },
  {
    name: "certificates",
    maxCount: env.documentMaxCertificates,
  },
]);

// ======================================================
// END OF UPLOAD MIDDLEWARE
// ======================================================
