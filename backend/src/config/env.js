// ======================================================
// BETTER RESULT HOME TUITION
// CENTRALIZED BACKEND ENVIRONMENT CONFIGURATION
// ======================================================

import "dotenv/config";
import path from "node:path";

// ======================================================
// ENVIRONMENT VALUE HELPERS
// ======================================================

function readText(key, fallback = "") {
  const value = process.env[key];

  if (value === undefined || value === null) {
    return fallback;
  }

  return value.trim();
}

function readRequiredText(key) {
  const value = readText(key);

  if (!value) {
    throw new Error(
      `Missing ${key} in backend/.env`
    );
  }

  return value;
}

function readInteger(
  key,
  fallback,
  minimum,
  maximum
) {
  const rawValue = readText(
    key,
    String(fallback)
  );

  if (!/^\d+$/.test(rawValue)) {
    throw new Error(
      `${key} must be a valid integer.`
    );
  }

  const value = Number(rawValue);

  if (
    !Number.isSafeInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new Error(
      `${key} must be between ${minimum} and ${maximum}.`
    );
  }

  return value;
}

function readBoolean(key, fallback = false) {
  const value = readText(
    key,
    String(fallback)
  ).toLowerCase();

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw new Error(
    `${key} must be true or false.`
  );
}

function readEnum(
  key,
  fallback,
  allowedValues
) {
  const value = readText(key, fallback);

  if (!allowedValues.includes(value)) {
    throw new Error(
      `${key} must be one of: ${allowedValues.join(", ")}.`
    );
  }

  return value;
}

function isPlaceholder(value) {
  return (
    !value ||
    /^(your_|replace_|change_me|changeme|generate_|example_|placeholder)/i.test(
      value
    )
  );
}

// ======================================================
// END OF PART 1
// ======================================================

// ======================================================
// REQUIRED ENVIRONMENT VARIABLES
// ======================================================

const dbHost = readRequiredText("DB_HOST");

const dbUser = readRequiredText("DB_USER");

const dbName = readRequiredText("DB_NAME");

const jwtSecret = process.env.JWT_SECRET || "";

// ======================================================
// JWT SECURITY VALIDATION
// ======================================================

if (
  jwtSecret.trim().length < 32 ||
  isPlaceholder(jwtSecret.trim())
) {
  throw new Error(
    "JWT_SECRET must contain a valid secret of at least 32 characters."
  );
}

// ======================================================
// APPLICATION ENVIRONMENT
// ======================================================

const nodeEnv = readEnum(
  "NODE_ENV",
  "development",
  [
    "development",
    "production",
    "test"
  ]
);

const isProduction =
  nodeEnv === "production";

// ======================================================
// FRONTEND URL CONFIGURATION
// ======================================================

const frontendUrls = [
  ...new Set(
    readText(
      "FRONTEND_URL",
      "http://localhost:3000"
    )
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)
  )
];

if (frontendUrls.length === 0) {
  throw new Error(
    "At least one FRONTEND_URL is required."
  );
}

for (const origin of frontendUrls) {
  let parsedUrl;

  try {
    parsedUrl = new URL(origin);
  } catch {
    throw new Error(
      "FRONTEND_URL contains an invalid URL."
    );
  }

  if (
    !["http:", "https:"].includes(
      parsedUrl.protocol
    ) ||
    parsedUrl.origin !== origin
  ) {
    throw new Error(
      "FRONTEND_URL must contain valid HTTP or HTTPS origins without paths or trailing slashes."
    );
  }

  if (
    isProduction &&
    parsedUrl.protocol !== "https:"
  ) {
    throw new Error(
      "Production FRONTEND_URL must use HTTPS."
    );
  }
}

// ======================================================
// COOKIE SECURITY CONFIGURATION
// ======================================================

const cookieSecure = readBoolean(
  "COOKIE_SECURE",
  false
);

const cookieSameSite = readEnum(
  "COOKIE_SAME_SITE",
  "lax",
  [
    "lax",
    "strict",
    "none"
  ]
);

if (isProduction && !cookieSecure) {
  throw new Error(
    "COOKIE_SECURE must be true in production."
  );
}

if (
  cookieSameSite === "none" &&
  !cookieSecure
) {
  throw new Error(
    "COOKIE_SAME_SITE=none requires COOKIE_SECURE=true."
  );
}

// ======================================================
// DOCUMENT STORAGE PROVIDER
// ======================================================

const documentStorageProvider = readEnum(
  "DOCUMENT_STORAGE_PROVIDER",
  "local",
  [
    "local",
    "cloudinary"
  ]
);

// ======================================================
// CLOUDINARY CREDENTIALS
// ======================================================

const cloudinaryCloudName = readText(
  "CLOUDINARY_CLOUD_NAME"
);

const cloudinaryApiKey = readText(
  "CLOUDINARY_API_KEY"
);

const cloudinaryApiSecret = readText(
  "CLOUDINARY_API_SECRET"
);

const cloudinaryCredentials = [
  cloudinaryCloudName,
  cloudinaryApiKey,
  cloudinaryApiSecret
];

const hasAnyCloudinaryCredential =
  cloudinaryCredentials.some(Boolean);

const cloudinaryConfigured =
  cloudinaryCredentials.every(
    (value) => !isPlaceholder(value)
  );

if (
  hasAnyCloudinaryCredential &&
  !cloudinaryConfigured
) {
  throw new Error(
    "Cloudinary credentials are incomplete or contain placeholders."
  );
}

if (
  documentStorageProvider === "cloudinary" &&
  !cloudinaryConfigured
) {
  throw new Error(
    "Cloudinary storage requires valid Cloudinary credentials."
  );
}

// ======================================================
// CLOUDINARY STORAGE SECURITY
// ======================================================

const cloudinaryFolder = readText(
  "CLOUDINARY_FOLDER",
  "better-result-home-tuition"
);

if (
  cloudinaryFolder.length > 150 ||
  !/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(
    cloudinaryFolder
  )
) {
  throw new Error(
    "CLOUDINARY_FOLDER contains invalid characters."
  );
}

const cloudinaryDeliveryType = readEnum(
  "CLOUDINARY_DELIVERY_TYPE",
  "authenticated",
  [
    "authenticated"
  ]
);

// ======================================================
// END OF PART 2
// ======================================================

// ======================================================
// CENTRALIZED ENVIRONMENT CONFIGURATION
// ======================================================

export const env = {

  // ====================================================
  // APPLICATION CONFIGURATION
  // ====================================================

  nodeEnv,

  isProduction,

  port: readInteger(
    "PORT",
    5000,
    1,
    65535
  ),

  frontendUrls,

  // ====================================================
  // MYSQL DATABASE CONFIGURATION
  // ====================================================

  db: {

    host: dbHost,

    port: readInteger(
      "DB_PORT",
      3306,
      1,
      65535
    ),

    user: dbUser,

    password:
      process.env.DB_PASSWORD || "",

    database: dbName,

    connectionLimit: readInteger(
      "DB_CONNECTION_LIMIT",
      10,
      1,
      100
    )

  },

  // ====================================================
  // JWT AUTHENTICATION CONFIGURATION
  // ====================================================

  jwtSecret,

  jwtExpiresIn: readText(
    "JWT_EXPIRES_IN",
    "1d"
  ),

  // ====================================================
  // COOKIE CONFIGURATION
  // ====================================================

  cookieName: readText(
    "COOKIE_NAME",
    "brht_admin_token"
  ),

  cookieSecure,

  cookieSameSite,

  // ====================================================
  // LOCAL DOCUMENT UPLOAD CONFIGURATION
  // ====================================================

  uploadDir: path.resolve(
    process.cwd(),
    readText(
      "UPLOAD_DIR",
      "uploads"
    )
  ),

  maxUploadMb: readInteger(
    "MAX_UPLOAD_MB",
    8,
    1,
    50
  ),

  // ====================================================
  // DOCUMENT STORAGE CONFIGURATION
  // ====================================================

  documentStorageProvider,

  documentMaxSizeMb: 5,

  documentMaxFiles: 7,

  documentMaxCertificates: 5,

// ======================================================
// END OF PART 3
// ======================================================

  // ====================================================
  // CLOUDINARY CONFIGURATION
  // ====================================================

  cloudinary: {

    configured: cloudinaryConfigured,

    cloudName: cloudinaryCloudName,

    apiKey: cloudinaryApiKey,

    apiSecret: cloudinaryApiSecret,

    folder: cloudinaryFolder,

    deliveryType: cloudinaryDeliveryType,

    secure: true,

    timeoutMs: readInteger(
      "CLOUDINARY_TIMEOUT_MS",
      60000,
      5000,
      300000
    )

  },

  // ====================================================
  // TEACHER REGISTRATION PAYMENT
  // ====================================================

  teacherFeePaise: readInteger(
    "TEACHER_APPLICATION_FEE_PAISE",
    50000,
    1,
    100000000
  )

};

// ======================================================
// END OF PART 4
// ======================================================

// ======================================================
// END OF ENVIRONMENT CONFIGURATION
// ======================================================