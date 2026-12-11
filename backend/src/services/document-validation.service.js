
import path from "node:path";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

import { env } from "../config/env.js";
import { HttpError } from "../utils/http.js";

// ======================================================
// BETTER RESULT HOME TUITION
// SECURE TEACHER DOCUMENT VALIDATION
// ======================================================

const formats = {
  "application/pdf": {
    extensions: [".pdf"],
    types: ["resume", "certificate"],
  },

  "image/jpeg": {
    extensions: [".jpg", ".jpeg"],
    types: ["photo", "certificate"],
  },

  "image/png": {
    extensions: [".png"],
    types: ["photo", "certificate"],
  },

  "image/webp": {
    extensions: [".webp"],
    types: ["photo", "certificate"],
  },
};

// ======================================================
// 01. FILE CONTENT SIGNATURE
// ======================================================

export function detectDocumentMime(buffer) {
  if (!Buffer.isBuffer(buffer)) {
    return null;
  }

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 5).toString("ascii") === "%PDF-"
  ) {
    return "application/pdf";
  }

  if (
    buffer.length >= 4 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  const pngSignature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47,
    0x0d, 0x0a, 0x1a, 0x0a,
  ]);

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(pngSignature)
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

// ======================================================
// 02. DOCUMENT METADATA VALIDATION
// ======================================================

export function validateDocumentMetadata(type, file) {
  if (!["resume", "photo", "certificate"].includes(type)) {
    throw new HttpError(400, "Invalid document type.");
  }

  if (!file || typeof file.originalname !== "string") {
    throw new HttpError(400, "Invalid document.");
  }

  const originalName = file.originalname;

  if (
    !originalName.trim() ||
    originalName.length > 255 ||
    /[\/\\\x00-\x1f\x7f]/.test(originalName)
  ) {
    throw new HttpError(400, "Invalid document filename.");
  }

  if (!Number.isSafeInteger(file.size) || file.size <= 0) {
    throw new HttpError(400, "Empty or invalid document.");
  }

  const maximumBytes =
    env.documentMaxSizeMb * 1024 * 1024;

  if (file.size > maximumBytes) {
    throw new HttpError(
      413,
      `Each document must not exceed ${env.documentMaxSizeMb} MB.`
    );
  }

  const format = formats[file.mimetype];

  if (!format || !format.types.includes(type)) {
    throw new HttpError(
      400,
      `Unsupported file format for ${type}.`
    );
  }

  const extension = path
    .extname(originalName)
    .toLowerCase();

  if (!format.extensions.includes(extension)) {
    throw new HttpError(
      400,
      "Document extension does not match its file type."
    );
  }

  return {
    originalName,
    mimeType: file.mimetype,
    extension,
    sizeBytes: file.size,
  };
}

// ======================================================
// 03. VALIDATE ACTUAL DOCUMENT CONTENT
// ======================================================

export async function validateTeacherDocument(type, file) {
  const metadata = validateDocumentMetadata(type, file);

  let buffer;

  if (Buffer.isBuffer(file.buffer)) {
    buffer = file.buffer;
  } else if (file.path) {
    buffer = await readFile(file.path);
  } else {
    throw new HttpError(400, "Document content is missing.");
  }

  if (buffer.length !== metadata.sizeBytes) {
    throw new HttpError(400, "Document size mismatch.");
  }

  const detectedMime = detectDocumentMime(buffer);

  if (!detectedMime || detectedMime !== metadata.mimeType) {
    throw new HttpError(
      400,
      `Invalid or mismatched ${type} file content.`
    );
  }

  const checksumSha256 = createHash("sha256")
    .update(buffer)
    .digest("hex");

  return {
    documentType: type,
    ...metadata,
    checksumSha256,
    buffer,
  };
}

// ======================================================
// 04. VALIDATE COMPLETE DOCUMENT COLLECTION
// ======================================================

export async function validateTeacherDocuments(documents) {
  if (!Array.isArray(documents)) {
    throw new HttpError(400, "Invalid document collection.");
  }

  if (documents.length > env.documentMaxFiles) {
    throw new HttpError(400, "Too many uploaded documents.");
  }

  const counts = {
    resume: 0,
    photo: 0,
    certificate: 0,
  };

  const validated = [];
  const checksums = new Set();

  let totalBytes = 0;

  const maximumTotalBytes =
    env.documentMaxFiles *
    env.documentMaxSizeMb *
    1024 *
    1024;

  for (const item of documents) {
    if (
      !item ||
      !Object.hasOwn(counts, item.type)
    ) {
      throw new HttpError(400, "Invalid document type.");
    }

    counts[item.type]++;

    if (
      counts.resume > 1 ||
      counts.photo > 1 ||
      counts.certificate > env.documentMaxCertificates
    ) {
      throw new HttpError(
        400,
        "Document upload count exceeded."
      );
    }

    const document = await validateTeacherDocument(
      item.type,
      item.file
    );

    totalBytes += document.sizeBytes;

    if (totalBytes > maximumTotalBytes) {
      throw new HttpError(
        413,
        "Combined document size exceeds the limit."
      );
    }

    const duplicateKey =
      `${item.type}:${document.checksumSha256}`;

    if (checksums.has(duplicateKey)) {
      throw new HttpError(
        400,
        "Duplicate document detected."
      );
    }

    checksums.add(duplicateKey);

    validated.push({
      ...item,
      ...document,
    });
  }

  return validated;
}

// ======================================================
// END OF DOCUMENT VALIDATION SERVICE
// ======================================================

