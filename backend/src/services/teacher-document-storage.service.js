import { recordUploadIntent } from "./document-recovery.service.js";
// ======================================================
// BETTER RESULT HOME TUITION
// TEACHER DOCUMENT STORAGE MANAGER
// ======================================================

import { unlink } from "node:fs/promises";

import { env } from "../config/env.js";

import {
  validateTeacherDocuments
} from "./document-validation.service.js";

import {
  uploadTeacherDocument,
  deleteCloudinaryDocument
} from "./cloudinary.service.js";


// ======================================================
// 01. PREPARE DOCUMENT STORAGE
// ======================================================

export async function prepareTeacherDocumentStorage(
  documents,
  referenceCode,
  trackedAssets
) {

  const validatedDocuments =
    await validateTeacherDocuments(documents);

  const storedDocuments = [];

  for (const document of validatedDocuments) {

    const baseMetadata = {

      document_type: document.type,

      original_name: document.originalName,

      stored_name: document.file.filename,

      mime_type: document.mimeType,

      size_bytes: document.sizeBytes,

      checksum_sha256: document.checksumSha256

    };

    // --------------------------------------------------
    // LOCAL STORAGE
    // --------------------------------------------------

    if (env.documentStorageProvider === "local") {

      storedDocuments.push({

        ...baseMetadata,

        storage_provider: "local",

        storage_status: "local",

        cloudinary_asset_id: null,

        cloudinary_public_id: null,

        cloudinary_resource_type: null,

        cloudinary_delivery_type: null,

        cloudinary_secure_url: null,

        cloudinary_version: null,

        cloudinary_format: null,

        cloudinary_bytes: null,

        cloudinary_uploaded_at: null,

        migrated_at: null,

        storage_error: null

      });

      continue;

    }

    // --------------------------------------------------
    // CLOUDINARY STORAGE
    // --------------------------------------------------

    try {

      const metadata = await uploadTeacherDocument({

        buffer: document.buffer,

        mimeType: document.mimeType,

        documentType: document.type,

        referenceCode,
        beforeUpload: identity => recordUploadIntent(referenceCode, identity)

      });

      trackedAssets.push({

        publicId: metadata.cloudinary_public_id,

        resourceType:
          metadata.cloudinary_resource_type,

        deliveryType:
          metadata.cloudinary_delivery_type

      });

      storedDocuments.push({

        ...baseMetadata,

        ...metadata,

        cloudinary_secure_url: null

      });

    } catch (error) {

      if (error.assetIdentity) {

        trackedAssets.push(error.assetIdentity);

      }

      throw error;

    }

  }

  return storedDocuments;

}


// ======================================================
// 02. SAVE DOCUMENT METADATA
// ======================================================

export async function saveTeacherDocumentMetadata(
  connection,
  applicationId,
  documents
) {

  for (const document of documents) {

    await connection.execute(

      `INSERT INTO teacher_documents (

        application_id,
        document_type,
        original_name,
        stored_name,
        mime_type,
        size_bytes,
        storage_provider,
        storage_status,
        cloudinary_asset_id,
        cloudinary_public_id,
        cloudinary_resource_type,
        cloudinary_delivery_type,
        cloudinary_secure_url,
        cloudinary_version,
        cloudinary_format,
        cloudinary_bytes,
        checksum_sha256,
        cloudinary_uploaded_at,
        migrated_at,
        storage_error

      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?
      )`,

      [

        applicationId,

        document.document_type,

        document.original_name,

        document.stored_name,

        document.mime_type,

        document.size_bytes,

        document.storage_provider,

        document.storage_status,

        document.cloudinary_asset_id,

        document.cloudinary_public_id,

        document.cloudinary_resource_type,

        document.cloudinary_delivery_type,

        null,

        document.cloudinary_version,

        document.cloudinary_format,

        document.cloudinary_bytes,

        document.checksum_sha256,

        document.cloudinary_uploaded_at,

        document.migrated_at,

        document.storage_error

      ]

    );

  }

}


// ======================================================
// 03. CLEANUP TEMPORARY LOCAL FILES
// ======================================================

export async function cleanupLocalTeacherDocuments(
  documents
) {

  const failures = [];

  for (const document of documents) {

    const filePath = document?.file?.path;

    if (!filePath) continue;

    try {

      await unlink(filePath);

    } catch (error) {

      if (error.code !== "ENOENT") {

        failures.push(
          document.file.filename
        );

      }

    }

  }

  return {

    success: failures.length === 0,

    failures

  };

}


// ======================================================
// 04. CONTROLLED CLOUDINARY CLEANUP
// ======================================================

export async function cleanupCloudinaryTeacherDocuments(
  trackedAssets
) {

  const failures = [];

  const uniqueAssets = new Map();

  for (const asset of trackedAssets) {

    uniqueAssets.set(
      asset.publicId,
      asset
    );

  }

  for (const asset of uniqueAssets.values()) {

    try {

      await deleteCloudinaryDocument(asset);

    } catch {

      failures.push(asset);

    }

  }

  return {

    success: failures.length === 0,

    failures

  };

}


// ======================================================
// END OF TEACHER DOCUMENT STORAGE MANAGER
// ======================================================
