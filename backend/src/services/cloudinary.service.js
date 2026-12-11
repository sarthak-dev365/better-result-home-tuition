// ======================================================
// BETTER RESULT HOME TUITION
// SECURE CLOUDINARY DOCUMENT STORAGE SERVICE
// ======================================================

import {
  randomUUID,
  createHash
} from "node:crypto";

import { env } from "../config/env.js";

import {
  getCloudinaryClient,
  isCloudinaryStorageEnabled,
  cloudinaryStoragePolicy,
  getCloudinaryAssetPrefix
} from "../config/cloudinary.js";

import { HttpError } from "../utils/http.js";


// ======================================================
// PART 1 — CONFIGURATION, VALIDATION AND CHECKSUM
// ======================================================


// ======================================================
// DOCUMENT MIME TYPE CONFIGURATION
// ======================================================

const mimeRules = Object.freeze({

  "application/pdf": Object.freeze({
    extension: "pdf",
    resourceType: "raw"
  }),

  "image/jpeg": Object.freeze({
    extension: "jpg",
    resourceType: "image"
  }),

  "image/png": Object.freeze({
    extension: "png",
    resourceType: "image"
  }),

  "image/webp": Object.freeze({
    extension: "webp",
    resourceType: "image"
  })

});


const allowedImageFormats = Object.freeze([

  "jpg",
  "jpeg",
  "png",
  "webp"

]);


// ======================================================
// DOCUMENT INPUT VALIDATION
// ======================================================

export function validateStorageInput({

  buffer,
  mimeType,
  documentType

} = {}) {

  if (
    !Buffer.isBuffer(buffer) ||
    buffer.length === 0
  ) {

    throw new HttpError(
      400,
      "Document content is missing."
    );

  }


  if (
    buffer.length >
    cloudinaryStoragePolicy.maxDocumentBytes
  ) {

    throw new HttpError(
      413,
      "Document exceeds the maximum allowed size."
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


  if (!Object.hasOwn(mimeRules, mimeType)) {

    throw new HttpError(
      400,
      "Unsupported document format."
    );

  }


  const rule = mimeRules[mimeType];


  if (
    documentType === "resume" &&
    mimeType !== "application/pdf"
  ) {

    throw new HttpError(
      400,
      "Resume must be a PDF document."
    );

  }


  if (
    documentType === "photo" &&
    rule.resourceType !== "image"
  ) {

    throw new HttpError(
      400,
      "Profile photo must be an image."
    );

  }


  return rule;

}


// ======================================================
// DOCUMENT SHA-256 CHECKSUM
// ======================================================

export function calculateDocumentChecksum(buffer) {

  if (!Buffer.isBuffer(buffer)) {

    throw new HttpError(
      400,
      "Invalid document content."
    );

  }


  return createHash("sha256")

    .update(buffer)

    .digest("hex");

}


// ======================================================
// EXTRACT CLOUDINARY HTTP STATUS
// ======================================================

function getProviderStatus(error) {

  const possibleStatuses = [

    error?.providerStatus,

    error?.http_code,

    error?.error?.http_code,

    error?.statusCode,

    error?.error?.statusCode,

    error?.response?.status,

    error?.status

  ];


  for (const value of possibleStatuses) {

    const status = Number(value);


    if (

      Number.isInteger(status) &&

      status >= 400 &&

      status <= 599

    ) {

      return status;

    }

  }


  return null;

}


// ======================================================
// SANITIZED STORAGE ERROR
// ======================================================

function createStorageError(error) {

  const storageError = new HttpError(

    502,

    "Document storage operation failed. Please try again later."

  );


  storageError.providerStatus =

    getProviderStatus(error);


  return storageError;

}


// ======================================================
// END OF PART 1
// ======================================================



// ======================================================
// PART 2 — ASSET IDENTITY AND UPLOAD CONFIGURATION
// ======================================================


// ======================================================
// BUILD UNIQUE CLOUDINARY PUBLIC ID
// ======================================================

export function createDocumentPublicId({

  referenceCode,
  documentType,
  mimeType

} = {}) {

  if (!Object.hasOwn(mimeRules, mimeType)) {

    throw new HttpError(
      400,
      "Unsupported document format."
    );

  }


  const prefix = getCloudinaryAssetPrefix(

    referenceCode,

    documentType

  );


  const rule = mimeRules[mimeType];


  if (

    documentType === "resume" &&

    rule.resourceType !== "raw"

  ) {

    throw new HttpError(
      400,
      "Resume must be a PDF document."
    );

  }


  if (

    documentType === "photo" &&

    rule.resourceType !== "image"

  ) {

    throw new HttpError(
      400,
      "Profile photo must be an image."
    );

  }


  const uniqueName = randomUUID();


  const assetName =

    rule.resourceType === "raw"

      ? `${uniqueName}.${rule.extension}`

      : uniqueName;


  return `${prefix}/${assetName}`;

}


// ======================================================
// BUILD AUTHENTICATED UPLOAD OPTIONS
// ======================================================

export function buildDocumentUploadOptions({

  referenceCode,
  documentType,
  mimeType

} = {}) {

  const publicId = createDocumentPublicId({

    referenceCode,

    documentType,

    mimeType

  });


  const rule = mimeRules[mimeType];


  return {

    public_id: publicId,

    resource_type:
      rule.resourceType,

    type: "authenticated",

    overwrite: false,

    use_filename: false,

    unique_filename: false,

    timeout:
      env.cloudinary.timeoutMs

  };

}


// ======================================================
// VALIDATE CLOUDINARY ASSET IDENTITY
// ======================================================

function validateAssetIdentity(asset) {

  const publicId = asset?.publicId;

  const resourceType = asset?.resourceType;


  const prefix =

    `${env.cloudinary.folder}/teacher-documents/`;


  if (

    typeof publicId !== "string" ||

    publicId.length > 255 ||

    !publicId.startsWith(prefix) ||

    !/^[-a-zA-Z0-9_/.]+$/.test(publicId) ||

    publicId.includes("..") ||

    publicId.includes("//") ||

    !["image", "raw"].includes(resourceType) ||

    asset?.deliveryType !== "authenticated"

  ) {

    throw new HttpError(
      400,
      "Invalid document storage identity."
    );

  }


  // Expected structure:
  //
  // folder/teacher-documents/
  // application-reference/document-type/asset-name

  const relativePath = publicId.slice(
    prefix.length
  );


  const segments = relativePath.split("/");


  if (segments.length !== 3) {

    throw new HttpError(
      400,
      "Invalid document storage path."
    );

  }


  const [

    referenceCode,

    documentType,

    assetName

  ] = segments;


  if (

    !/^TCH-[A-Z0-9]{1,32}-[A-Z0-9]{1,32}$/
      .test(referenceCode) ||

    !cloudinaryStoragePolicy
      .allowedDocumentTypes
      .includes(documentType)

  ) {

    throw new HttpError(
      400,
      "Invalid document storage path."
    );

  }


  const uuidPattern =

    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


  const rawPdfPattern =

    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/i;


  if (

    resourceType === "raw" &&

    !rawPdfPattern.test(assetName)

  ) {

    throw new HttpError(
      400,
      "Invalid PDF storage identity."
    );

  }


  if (

    resourceType === "image" &&

    !uuidPattern.test(assetName)

  ) {

    throw new HttpError(
      400,
      "Invalid image storage identity."
    );

  }


  if (

    documentType === "resume" &&

    resourceType !== "raw"

  ) {

    throw new HttpError(
      400,
      "Invalid resume storage identity."
    );

  }


  if (

    documentType === "photo" &&

    resourceType !== "image"

  ) {

    throw new HttpError(
      400,
      "Invalid profile photo storage identity."
    );

  }


  return {

    publicId,

    resourceType,

    deliveryType: "authenticated"

  };

}


// ======================================================
// VALIDATE HTTPS STORAGE URL
// ======================================================

function isSecureStorageUrl(value) {

  if (typeof value !== "string") {

    return false;

  }


  try {

    const parsed = new URL(value);


    return (

      parsed.protocol === "https:" &&

      Boolean(parsed.hostname) &&

      !parsed.username &&

      !parsed.password

    );


  } catch {

    return false;

  }

}


// ======================================================
// END OF PART 2
// ======================================================



// ======================================================
// PART 3 — METADATA AND AUTHENTICATED UPLOAD
// ======================================================


// ======================================================
// NORMALIZE CLOUDINARY UPLOAD RESPONSE
// ======================================================

export function normalizeCloudinaryMetadata({

  result,
  options,
  buffer

} = {}) {

  if (

    !Buffer.isBuffer(buffer) ||

    buffer.length === 0 ||

    !options ||

    !result ||

    typeof result.asset_id !== "string" ||

    !result.asset_id.trim() ||

    result.asset_id.length > 255 ||

    typeof result.public_id !== "string" ||

    result.public_id.length > 255 ||

    result.public_id !== options.public_id ||

    result.resource_type !== options.resource_type ||

    !["image", "raw"].includes(
      result.resource_type
    ) ||

    result.type !== "authenticated" ||

    !isSecureStorageUrl(result.secure_url) ||

    !Number.isSafeInteger(result.bytes) ||

    result.bytes <= 0 ||

    !Number.isSafeInteger(result.version) ||

    result.version <= 0

  ) {

    throw new HttpError(
      502,
      "Invalid document storage response."
    );

  }


  // The uploaded original must have the same size
  // as the submitted document.

  if (result.bytes !== buffer.length) {

    throw new HttpError(
      502,
      "Uploaded document size verification failed."
    );

  }


  let normalizedFormat = null;


  if (result.resource_type === "image") {

    normalizedFormat =

      typeof result.format === "string"

        ? result.format.toLowerCase()

        : null;


    if (

      !allowedImageFormats.includes(
        normalizedFormat
      )

    ) {

      throw new HttpError(
        502,
        "Unexpected uploaded image format."
      );

    }

  }


  if (result.resource_type === "raw") {

    normalizedFormat =

      typeof result.format === "string"

        ? result.format.toLowerCase()

        : null;


    if (

      normalizedFormat !== null &&

      normalizedFormat !== "pdf"

    ) {

      throw new HttpError(
        502,
        "Unexpected uploaded document format."
      );

    }

  }


  return {

    storage_provider: "cloudinary",

    storage_status: "uploaded",

    cloudinary_asset_id:
      result.asset_id,

    cloudinary_public_id:
      result.public_id,

    cloudinary_resource_type:
      result.resource_type,

    cloudinary_delivery_type:
      result.type,


    // SECURITY:
    //
    // Cloudinary may return a signed delivery URL.
    // Do not persist that URL in the database.
    //
    // Authorized downloads will receive a temporary
    // signed URL generated by the backend.

    cloudinary_secure_url: null,


    cloudinary_version:
      result.version,

    cloudinary_format:
      normalizedFormat,

    cloudinary_bytes:
      result.bytes,

    checksum_sha256:
      calculateDocumentChecksum(buffer),

    cloudinary_uploaded_at:
      new Date(),

    migrated_at: null,

    storage_error: null

  };

}


// ======================================================
// AUTHENTICATED CLOUDINARY UPLOAD
// ======================================================

export async function uploadTeacherDocument({

  buffer,
  mimeType,
  documentType,
  referenceCode,
  beforeUpload

} = {}) {

  if (!isCloudinaryStorageEnabled()) {

    throw new HttpError(
      503,
      "Cloudinary document storage is not enabled."
    );

  }


  const rule = validateStorageInput({

    buffer,

    mimeType,

    documentType

  });


  const options = buildDocumentUploadOptions({

    referenceCode,

    documentType,

    mimeType

  });


  const identity = validateAssetIdentity({

    publicId:
      options.public_id,

    resourceType:
      options.resource_type,

    deliveryType:
      options.type

  });


  const client = getCloudinaryClient();

  if (beforeUpload !== undefined) {
    if (typeof beforeUpload !== "function") throw new TypeError("Invalid upload callback");
    await beforeUpload(identity);
  }



  try {

    const result = await new Promise(

      (resolve, reject) => {

        const stream = client.uploader.upload_stream(

          options,

          (error, response) => {

            if (error) {

              reject(error);

              return;

            }


            if (!response) {

              reject(

                new Error(
                  "Missing Cloudinary upload response."
                )

              );

              return;

            }


            resolve(response);

          }

        );


        stream.once("error", reject);


        stream.end(buffer);

      }

    );


    const metadata = normalizeCloudinaryMetadata({

      result,

      options,

      buffer

    });


    // Verify the uploaded image format matches
    // the expected input format.

    if (rule.resourceType === "image") {

      const actualFormat =

        metadata.cloudinary_format === "jpeg"

          ? "jpg"

          : metadata.cloudinary_format;


      if (actualFormat !== rule.extension) {

        throw new HttpError(
          502,
          "Uploaded image format verification failed."
        );

      }

    }


    return metadata;


  } catch (error) {

    const storageError = createStorageError(error);


    // An upload can succeed remotely even if the
    // application receives a timeout or error.
    //
    // Preserve the asset identity for internal
    // reconciliation and controlled cleanup.
    //
    // Never return this object in public responses.

    storageError.assetIdentity = {

      ...identity

    };


    throw storageError;

  }

}


// ======================================================
// END OF PART 3
// ======================================================



// ======================================================
// PART 4 — LOOKUP, DOWNLOAD AND CONTROLLED DELETION
// ======================================================


// ======================================================
// LOOK UP AN AUTHENTICATED DOCUMENT
// ======================================================

export async function getCloudinaryDocument(asset) {

  const identity = validateAssetIdentity(asset);


  const client = getCloudinaryClient();


  try {

    const result = await client.api.resource(

      identity.publicId,

      {

        resource_type:
          identity.resourceType,

        type:
          identity.deliveryType,

        timeout:
          env.cloudinary.timeoutMs

      }

    );


    if (

      !result ||

      result.public_id !== identity.publicId ||

      result.resource_type !== identity.resourceType ||

      result.type !== identity.deliveryType

    ) {

      throw new Error(
        "Unexpected document lookup response."
      );

    }


    return result;


  } catch (error) {

    throw createStorageError(error);

  }

}


// ======================================================
// CREATE TEMPORARY AUTHENTICATED DOWNLOAD URL
// ======================================================

export function createDocumentDownloadUrl({

  publicId,
  resourceType,
  deliveryType,
  format,
  expiresInSeconds = 60

} = {}) {

  const identity = validateAssetIdentity({

    publicId,

    resourceType,

    deliveryType

  });


  if (

    !Number.isInteger(expiresInSeconds) ||

    expiresInSeconds < 15 ||

    expiresInSeconds > 300

  ) {

    throw new HttpError(
      400,
      "Invalid download expiry."
    );

  }


  if (

    identity.resourceType === "image" &&

    !allowedImageFormats.includes(format)

  ) {

    throw new HttpError(
      400,
      "Invalid image format."
    );

  }


  const client = getCloudinaryClient();


  const expiresAt =

    Math.floor(Date.now() / 1000) +

    expiresInSeconds;


  try {

    const signedUrl =

      client.utils.private_download_url(

        identity.publicId,

        identity.resourceType === "raw"

          ? ""

          : format,

        {

          resource_type:
            identity.resourceType,

          type:
            identity.deliveryType,

          expires_at:
            expiresAt,

          attachment: true

        }

      );


    if (!isSecureStorageUrl(signedUrl)) {

      throw new Error(
        "Invalid signed download URL."
      );

    }


    return signedUrl;


  } catch (error) {

    throw createStorageError(error);

  }

}


// ======================================================
// CONTROLLED CLOUDINARY ASSET DELETION
// ======================================================

export async function deleteCloudinaryDocument(asset) {

  const identity = validateAssetIdentity(asset);


  const client = getCloudinaryClient();


  try {

    const result = await client.uploader.destroy(

      identity.publicId,

      {

        resource_type:
          identity.resourceType,

        type:
          identity.deliveryType,

        invalidate: true,

        timeout:
          env.cloudinary.timeoutMs

      }

    );


    if (

      result?.result !== "ok" &&

      result?.result !== "not found"

    ) {

      throw new Error(
        "Unexpected storage deletion response."
      );

    }


    return {

      success: true,

      deleted:
        result.result === "ok",

      alreadyMissing:
        result.result === "not found"

    };


  } catch (error) {

    throw createStorageError(error);

  }

}


// ======================================================
// END OF PART 4
// ======================================================


// ======================================================
// END OF CLOUDINARY DOCUMENT STORAGE SERVICE
// ======================================================
