import { enqueueTeacherEmail } from "../services/email-queue.service.js";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { getRegistrationSettings, getNewApplicationFee } from "../services/business-settings.service.js";

import {
  prepareTeacherDocumentStorage,
  saveTeacherDocumentMetadata,
  cleanupLocalTeacherDocuments,
  cleanupCloudinaryTeacherDocuments,
} from "../services/teacher-document-storage.service.js";

import {
  query,
  transaction,
} from "../config/db.js";

import {
  validateBody,
} from "../middleware/validate.js";

import {
  teacherFiles,
} from "../middleware/uploads.js";

import {
  asyncHandler,
  HttpError,
  makeRef,
} from "../utils/http.js";

import {
  applicationToken,
} from "../utils/tokens.js";

import {
  tutorRequestSchema,
} from "../validators/tutor-request.schema.js";

import {
  freeDemoSchema,
} from "../validators/free-demo.schema.js";

import {
  teacherApplicationSchema,
} from "../validators/teacher-application.schema.js";


export const publicRoutes = Router();


// ======================================================
// BETTER RESULT HOME TUITION
// PUBLIC API ROUTES
// ======================================================


// ======================================================
// 1. CONTACT FORM VALIDATION
// ======================================================

const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address.")
  .max(191)
  .transform(
    (value) => value.toLowerCase()
  );


const contactBaseSchema = z.object({

  name: z
    .string()
    .trim()
    .min(
      2,
      "Name must contain at least 2 characters."
    )
    .max(80),

  phone: z
    .string()
    .trim()
    .regex(
      /^[6-9]\d{9}$/,
      "Please enter a valid 10-digit Indian mobile number."
    ),

  message: z
    .string()
    .trim()
    .min(
      5,
      "Message must contain at least 5 characters."
    )
    .max(2000),

});


// ======================================================
// 2. CONTACT US PAGE SCHEMA
// ======================================================

const contactPageSchema =
  contactBaseSchema.extend({

    source: z.literal("contact_page"),

    email: emailSchema,

    enquiry: z
      .string()
      .trim()
      .min(
        1,
        "Please select an enquiry type."
      )
      .max(100),

  });


// ======================================================
// 3. HOMEPAGE CONTACT SCHEMA
// ======================================================

const homepageContactSchema =
  contactBaseSchema.extend({

    source: z.literal("homepage"),

    email: z.preprocess(

      (value) => {

        if (
          value === undefined ||
          value === null ||
          (
            typeof value === "string" &&
            value.trim() === ""
          )
        ) {
          return null;
        }

        return value;

      },

      emailSchema.nullable()

    ),

    student_class: z
      .string()
      .trim()
      .min(
        1,
        "Please select a class or course."
      )
      .max(50),

    subject: z
      .string()
      .trim()
      .min(
        1,
        "Please select a subject."
      )
      .max(150),

  });


// ======================================================
// 4. COMBINED CONTACT VALIDATION
// ======================================================

const contactSchema = z.preprocess(

  (data) => {

    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data)
    ) {

      return {
        ...data,
        source: data.source ?? "contact_page",
      };

    }

    return data;

  },

  z.discriminatedUnion(
    "source",
    [
      contactPageSchema,
      homepageContactSchema,
    ]
  )

);


// ======================================================
// 5. REUSABLE FULL NAME HELPER
// ======================================================

function buildFullName(
  firstName,
  middleName,
  lastName
) {

  return [
    firstName,
    middleName,
    lastName,
  ]
    .map(
      (part) => (part || "").trim()
    )
    .filter(Boolean)
    .join(" ");

}


// ======================================================
// 6. TEACHER APPLICATION JSON PARSING
// ======================================================

function parseTeacherApplication(req) {

  const application = req.body?.application;

  if (
    typeof application !== "string" ||
    application.trim() === ""
  ) {

    throw new HttpError(
      400,
      "Teacher application details are required."
    );

  }

  let parsedApplication;

  try {

    parsedApplication = JSON.parse(application);

  } catch {

    throw new HttpError(
      400,
      "The application field must contain valid JSON."
    );

  }

  if (
    !parsedApplication ||
    typeof parsedApplication !== "object" ||
    Array.isArray(parsedApplication)
  ) {

    throw new HttpError(
      400,
      "Teacher application must be a valid object."
    );

  }

  return parsedApplication;

}


// ======================================================
// 7. TEACHER APPLICATION VALIDATION
// ======================================================

function validateTeacherApplication(data) {

  const result =
    teacherApplicationSchema.safeParse(data);

  if (!result.success) {

    const errors = result.error.issues.map(
      (issue) => ({

        field: issue.path.join("."),

        message: issue.message,

      })
    );

    throw new HttpError(
      400,
      "Please check the submitted teacher application fields.",
      errors
    );

  }

  return result.data;

}


// ======================================================
// 8. PREPARE UPLOADED TEACHER DOCUMENTS
// ======================================================

function getTeacherDocuments(files = {}) {

  return [

    ...(files.resume || []).map(
      (file) => ({
        type: "resume",
        file,
      })
    ),

    ...(files.photo || []).map(
      (file) => ({
        type: "photo",
        file,
      })
    ),

    ...(files.certificates || []).map(
      (file) => ({
        type: "certificate",
        file,
      })
    ),

  ];

}


// ======================================================
// 9. FAILED APPLICATION FILE CLEANUP
// ======================================================
//
// Only remove files uploaded by the current request.
// Never remove an entire upload directory.
//
// ======================================================

// ======================================================
// 10. CONTACT INQUIRIES API
// POST /api/contact-inquiries
// ======================================================

publicRoutes.post(

  "/contact-inquiries",

  validateBody(contactSchema),

  asyncHandler(async (req, res) => {

    const {

      name,
      email,
      phone,
      message,
      source,

    } = req.body;


    const isHomepage =
      source === "homepage";


    const enquiry = isHomepage
      ? "Homepage Enquiry"
      : req.body.enquiry;


    const studentClass = isHomepage
      ? req.body.student_class
      : null;


    const subject = isHomepage
      ? req.body.subject
      : null;


    const referenceCode =
      makeRef("CNT");


    const result = await query(

      `INSERT INTO contact_inquiries (

        reference_code,
        name,
        email,
        phone,
        enquiry,
        student_class,
        subject,
        message,
        source

      )

      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,

      [

        referenceCode,
        name,
        email ?? null,
        phone,
        enquiry,
        studentClass,
        subject,
        message,
        source,

      ]

    );


    res.status(201).json({

      success: true,

      message:
        "Your enquiry has been saved.",

      inquiry: {

        id: referenceCode,

        databaseId: result.insertId,

        source,

      },

    });

  })

);

// ======================================================
// 11. FIND A TUTOR REQUEST API
// POST /api/tutor-requests
// ======================================================

publicRoutes.post(

  "/tutor-requests",

  validateBody(tutorRequestSchema),

  asyncHandler(async (req, res) => {

    const tutorData = req.body;

    const referenceCode =
      makeRef("TUT");


    // --------------------------------------------------
    // Extract searchable fields.
    // --------------------------------------------------

    const {

      studentName,
      studentClass,
      board,
      subjects,
      tuitionType,
      preferredTutorGender,
      parentName,
      mobile,
      parentEmail,
      city,
      state,
      area,
      pincode,
      budget,

    } = tutorData;


    const subjectsJson =
      JSON.stringify(subjects);


    const payloadJson =
      JSON.stringify(tutorData);


    // --------------------------------------------------
    // Save tutor request.
    // --------------------------------------------------

    const result = await query(

      `INSERT INTO tutor_requests (

        reference_code,
        student_name,
        student_class,
        board,
        subjects_json,
        tuition_type,
        preferred_tutor_gender,
        parent_name,
        mobile,
        parent_email,
        city,
        state,
        area,
        pincode,
        budget,
        payload_json

      )

      VALUES (

        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?

      )`,

      [

        referenceCode,
        studentName,
        studentClass,
        board || null,
        subjectsJson,
        tuitionType,
        preferredTutorGender,
        parentName || null,
        mobile,
        parentEmail || null,
        city,
        state || null,
        area || null,
        pincode || null,
        budget,
        payloadJson,

      ]

    );


    // --------------------------------------------------
    // Successful response.
    // --------------------------------------------------

    res.status(201).json({

      success: true,

      message:
        "Your tutor request has been submitted.",

      request: {

        id: referenceCode,

        databaseId: result.insertId,

        status: "new",

      },

    });

  })

);

// ======================================================
// 12. FREE DEMO REQUEST API
// POST /api/free-demo
// ======================================================

publicRoutes.post(

  "/free-demo",

  validateBody(freeDemoSchema),

  asyncHandler(async (req, res) => {

    // --------------------------------------------------
    // Validated free demo request data.
    // --------------------------------------------------

    const demoData = req.body;


    const referenceCode =
      makeRef("DEM");


    // --------------------------------------------------
    // Extract validated form fields.
    // --------------------------------------------------

    const {

      studentFirstName,
      studentMiddleName,
      studentLastName,
      studentMobile,
      studentEmail,
      studentGender,
      studentCity,

      parentFirstName,
      parentMiddleName,
      parentLastName,
      parentMobile,
      parentEmail,
      relationship,
      preferredContact,

      className,
      schoolName,
      board,
      subjects,

      tuitionMode,
      tuitionType,
      city,
      area,
      pincode,
      tutorGender,
      weeklyFrequency,
      budget,

      preferredDate,
      preferredTime,
      demoMode,

    } = demoData;


    // --------------------------------------------------
    // Build searchable names.
    // --------------------------------------------------

    const studentName = buildFullName(

      studentFirstName,
      studentMiddleName,
      studentLastName

    );


    const parentName = buildFullName(

      parentFirstName,
      parentMiddleName,
      parentLastName

    );


    // --------------------------------------------------
    // Prepare JSON data.
    // --------------------------------------------------

    const subjectsJson =
      JSON.stringify(subjects);


    const payloadJson =
      JSON.stringify(demoData);


    // --------------------------------------------------
    // Save structured fields and complete payload.
    //
    // 27 SQL columns:
    // 1 reference code
    // 25 structured fields
    // 1 complete JSON payload
    // --------------------------------------------------

    const result = await query(

      `INSERT INTO free_demo_requests (

        reference_code,

        student_name,
        student_mobile,
        student_email,
        student_gender,
        student_city,

        parent_name,
        parent_mobile,
        parent_email,
        relationship,
        preferred_contact,

        student_class,
        school_name,
        board,
        subjects_json,

        tuition_mode,
        tuition_type,
        city,
        area,
        pincode,
        tutor_gender,
        weekly_frequency,
        budget,

        preferred_date,
        preferred_time,
        demo_mode,

        payload_json

      )

      VALUES (

        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?

      )`,

      [

        referenceCode,

        studentName,
        studentMobile || null,
        studentEmail || null,
        studentGender,
        studentCity,

        parentName,
        parentMobile,
        parentEmail || null,
        relationship,
        preferredContact,

        className,
        schoolName,
        board,
        subjectsJson,

        tuitionMode,
        tuitionType,
        city,
        area,
        pincode || null,
        tutorGender,
        weeklyFrequency,
        budget || null,

        preferredDate,
        preferredTime,
        demoMode,

        payloadJson,

      ]

    );


    // --------------------------------------------------
    // Return successful response.
    // Requested date and time are not confirmed bookings.
    // --------------------------------------------------

    res.status(201).json({

      success: true,

      message:
        "Your demo request has been submitted.",

      request: {

        id: referenceCode,

        databaseId: result.insertId,

        status: "new",

        preferredDate,

        preferredTime,

        demoMode,

      },

    });

  })

);

// ======================================================
// 13. TEACHER APPLICATION API
// POST /api/teacher-applications
// ======================================================

publicRoutes.post(

  "/teacher-applications",

  teacherFiles,

  asyncHandler(async (req, res) => {

    // --------------------------------------------------
    // 13.1 PREPARE CURRENT REQUEST DOCUMENTS
    // --------------------------------------------------

    const uploaded =
      getTeacherDocuments(req.files);


    let applicationSaved = false;

  let transactionStarted = false;

  let referenceCode = null;

  const trackedAssets = [];

  let storedDocuments = [];


    try {

      // ------------------------------------------------
      // 13.2 VERIFY MULTIPART REQUEST
      // ------------------------------------------------

      if (!req.is("multipart/form-data")) {

        throw new HttpError(
          415,
          "Please submit the application using multipart form data."
        );

      }


      // ------------------------------------------------
      // 13.3 PARSE APPLICATION JSON
      // ------------------------------------------------

      const parsedApplication =
        parseTeacherApplication(req);


      // ------------------------------------------------
      // 13.4 STRICT BACKEND VALIDATION
      // ------------------------------------------------

      const teacherData =
        validateTeacherApplication(
          parsedApplication
        );


      // ------------------------------------------------
      // 13.5 GENERATE APPLICATION REFERENCE
      // ------------------------------------------------

      referenceCode =
      makeRef("TCH");


      // ------------------------------------------------
      // 13.6 EXTRACT VALIDATED STRUCTURED FIELDS
      // ------------------------------------------------

      const {

        fullName,
        gender,
        mobile,
        email,
        city,
        state,
        pincode,

        qualification,
        degree,
        institution,
        passingYear,

        experienceType,
        experienceYears,

        teachingMode,
        classes,
        subjects,
        boards,
        competitiveExams,

        preferredAreas,
        availableDays,
        preferredTime,
        expectedFee,

      } = teacherData;


      // ------------------------------------------------
      // 13.7 PREPARE NUMERIC DATABASE VALUES
      // ------------------------------------------------

      const passingYearValue =
        Number(passingYear);


      const experienceYearsValue =
        experienceType === "Fresher"
          ? 0
          : Number(experienceYears);


      // ------------------------------------------------
      // 13.8 PREPARE JSON DATABASE VALUES
      // ------------------------------------------------

      const classesJson =
        JSON.stringify(classes);


      const subjectsJson =
        JSON.stringify(subjects);


      const boardsJson =
        JSON.stringify(boards);


      const competitiveExamsJson =
        JSON.stringify(competitiveExams);


      const availableDaysJson =
        JSON.stringify(availableDays);


      const payloadJson =
        JSON.stringify(teacherData);


      // ------------------------------------------------
      // 13.9 SAVE APPLICATION AND DOCUMENTS
      // ------------------------------------------------
      //
      // 27 SQL columns:
      // 1 reference code
      // 22 structured fields
      // 1 complete JSON payload
      // 1 application status
      // 1 payment status
      // 1 registration fee snapshot
      //
      // All database inserts run in one transaction.
      // ------------------------------------------------

      // Validate every document before starting
    // the database transaction.

    const registrationSettings = await getRegistrationSettings();
    if (!registrationSettings.registrationOpen) {
      throw new HttpError(403, "Teacher registration is currently closed.");
    }

    storedDocuments =
      await prepareTeacherDocumentStorage(
        uploaded,
        referenceCode,
        trackedAssets
      );

    // Remote uploads are completed before opening
    // the MySQL transaction.

    transactionStarted = true;


      const savedApplication = await transaction(

        async (connection) => {

          const registrationFeePaise = await getNewApplicationFee(connection);

          const [result] =
            await connection.execute(

              `INSERT INTO teacher_applications (

                reference_code,

                full_name,
                gender,
                mobile,
                email,
                city,
                state,
                pincode,

                qualification,
                degree,
                institution,
                passing_year,

                experience_type,
                experience_years,

                teaching_mode,
                classes_json,
                subjects_json,
                boards_json,
                competitive_exams_json,

                preferred_areas,
                available_days_json,
                preferred_time,
                expected_fee,

                payload_json,
                status,
                payment_status,
                registration_fee_paise

              )

              VALUES (

                ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?,
                ?, ?, ?

              )`,

              [

                referenceCode,

                fullName,
                gender,
                mobile,
                email,
                city,
                state,
                pincode,

                qualification,
                degree,
                institution,
                passingYearValue,

                experienceType,
                experienceYearsValue,

                teachingMode,
                classesJson,
                subjectsJson,
                boardsJson,
                competitiveExamsJson,

                preferredAreas || null,
                availableDaysJson,
                preferredTime || null,
                expectedFee || null,

                payloadJson,

                "pending",

                "unpaid",
                registrationFeePaise,

              ]

            );


          const applicationId =
            result.insertId;


          // --------------------------------------------
          // 13.10 SAVE UPLOADED DOCUMENT METADATA
          // --------------------------------------------

          await saveTeacherDocumentMetadata(
          connection,
          applicationId,
          storedDocuments
        );


// --------------------------------------------
          // 13.11 GENERATE PAYMENT ACCESS TOKEN
          //
          // Generate before transaction commit so a token
          // generation failure does not leave an incomplete
          // application transaction.
          // --------------------------------------------

          const accessToken =
            applicationToken(applicationId);
          await enqueueTeacherEmail(connection, applicationId, "application");


          return {

            id: applicationId,

            accessToken,
            registrationFeePaise,

          };

        }

      );


      // ------------------------------------------------
      // Transaction successfully committed.
      // ------------------------------------------------

      applicationSaved = true;

    // Cloudinary mode:
    // Remove temporary local files only after
    // MySQL confirms the transaction commit.

    if (
      env.documentStorageProvider === "cloudinary"
    ) {

      try {

        const cleanup =
          await cleanupLocalTeacherDocuments(
            uploaded
          );

        if (!cleanup.success) {

          console.error(
            "Teacher temporary file cleanup requires review.",
            {
              referenceCode,
              failedFiles: cleanup.failures.length
            }
          );

        }

      } catch {

        // Do not invalidate a successfully committed
        // teacher application because cleanup failed.

        console.error(
          "Teacher temporary file cleanup failed.",
          { referenceCode }
        );

      }

    }


      // ------------------------------------------------
      // 13.12 RETURN SUCCESSFUL APPLICATION RESPONSE
      // ------------------------------------------------

      return res.status(201).json({

        success: true,

        message:
          "Your teacher application has been saved. Please complete the registration payment.",

        application: {

          id: referenceCode,

          databaseId: savedApplication.id,

          status: "pending",

          paymentStatus: "unpaid",
          registrationFeePaise: savedApplication.registrationFeePaise,
          currency: "INR",

          documentsUploaded: storedDocuments.length,

        },

        payment: {

          accessToken:
            savedApplication.accessToken,
          amount: savedApplication.registrationFeePaise,
          currency: "INR",

        },

      });

    } catch (error) {

      // ------------------------------------------------
      // 13.13 CLEANUP FAILED APPLICATION UPLOADS
      //
      // Validation failures occur before the transaction,
      // so those uploaded files can safely be removed.
      //
      // For database failures, retain files if the commit
      // outcome is uncertain to avoid breaking a committed
      // document record.
      // ------------------------------------------------

      // -----------------------------------------------
    // Failure before database transaction:
    // No committed application references these assets.
    // -----------------------------------------------

    if (
      !applicationSaved &&
      !transactionStarted
    ) {

      let remoteCleanupSuccessful = true;

      try {

        const remoteCleanup =
          await cleanupCloudinaryTeacherDocuments(
            trackedAssets
          );

        remoteCleanupSuccessful =
          remoteCleanup.success;

        if (!remoteCleanup.success) {

          console.error(
            "Cloudinary assets require reconciliation.",
            {
              referenceCode,
              assets: remoteCleanup.failures
            }
          );

        }

      } catch {

        remoteCleanupSuccessful = false;

        console.error(
          "Cloudinary cleanup operation failed.",
          { referenceCode, assets: trackedAssets }
        );

      }

      // Retain temporary originals if remote cleanup
      // failed, allowing controlled manual recovery.

      if (remoteCleanupSuccessful) {

        try {

          const localCleanup =
            await cleanupLocalTeacherDocuments(
              uploaded
            );

          if (!localCleanup.success) {

            console.error(
              "Local document cleanup requires review.",
              {
                referenceCode,
                failedFiles: localCleanup.failures
              }
            );

          }

        } catch {

          console.error(
            "Local document cleanup failed.",
            { referenceCode }
          );

        }

      }

    }


    // -----------------------------------------------
    // Database transaction failure:
    // The commit outcome may be uncertain.
    //
    // Never delete potentially committed documents.
    // Retain assets for controlled reconciliation.
    // -----------------------------------------------

    if (
      !applicationSaved &&
      transactionStarted
    ) {

      console.error(
        "Teacher application transaction requires reconciliation.",
        {
          referenceCode,
          storageProvider:
            env.documentStorageProvider,
          documentCount: uploaded.length,
          assets: trackedAssets
        }
      );

    }


throw error;

    }

  })

);


// ======================================================
// END OF PUBLIC API ROUTES
// ======================================================