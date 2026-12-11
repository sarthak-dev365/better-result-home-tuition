
import { z } from "zod";

// ======================================================
// BETTER RESULT HOME TUITION
// MODULE: FIND A TUTOR
// STRICT TUTOR REQUEST VALIDATION
// ======================================================


// ======================================================
// 1. CLASS OPTIONS
// ======================================================

const classOptions = Array.from(
  { length: 12 },
  (_, index) => `Class ${index + 1}`
);


// ======================================================
// 2. EDUCATION BOARD OPTIONS
// ======================================================

const boardOptions = [
  "CBSE",
  "ICSE",
  "State Board",
  "IB",
  "IGCSE",
  "Other",
];


// ======================================================
// 3. MEDIUM OPTIONS
// ======================================================

const mediumOptions = [
  "English",
  "Hindi",
  "English & Hindi",
  "Other",
];


// ======================================================
// 4. SUBJECT OPTIONS
// ======================================================

const subjectOptions = [
  "All Subjects",
  "Mathematics",
  "Science",
  "English",
  "Physics",
  "Chemistry",
  "Biology",
  "Accountancy",
  "Business Studies",
  "Economics",
  "Computer Science",
  "Hindi",
  "Social Science",
  "History",
  "Geography",
  "Other",
];


// ======================================================
// 5. TUITION TYPE OPTIONS
// ======================================================

const tuitionTypeOptions = [
  "Home Tuition",
  "Online Tuition",
  "Both",
];


// ======================================================
// 6. TUTOR GENDER OPTIONS
// ======================================================

const tutorGenderOptions = [
  "No Preference",
  "Male",
  "Female",
];


// ======================================================
// 7. TEACHING LANGUAGE OPTIONS
// ======================================================

const teachingLanguageOptions = [
  "English & Hindi",
  "English",
  "Hindi",
  "Other",
];


// ======================================================
// 8. PREFERRED DAYS
// ======================================================

const dayOptions = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];


// ======================================================
// 9. PREFERRED TIME OPTIONS
// ======================================================

const timeOptions = [
  "Flexible",
  "Morning",
  "Afternoon",
  "Evening",
];


// ======================================================
// 10. CLASS DURATION OPTIONS
// ======================================================

const durationOptions = [
  "1 Hour",
  "1.5 Hours",
  "2 Hours",
  "Discuss with us",
];


// ======================================================
// 11. CONTACT METHOD OPTIONS
// ======================================================

const contactMethodOptions = [
  "WhatsApp",
  "Phone",
  "Email",
];


// ======================================================
// 12. MONTHLY BUDGET OPTIONS
// ======================================================

const budgetOptions = [
  "Discuss with us",
  "Under ₹2,000",
  "₹2,000 – ₹4,000",
  "₹4,000 – ₹6,000",
  "₹6,000 – ₹10,000",
  "Above ₹10,000",
];


// ======================================================
// 13. REUSABLE VALIDATION HELPERS
// ======================================================

const mobilePattern = /^[6-9]\d{9}$/;

const pincodePattern = /^[1-9]\d{5}$/;


const optionalText = (maxLength) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .default("");


const optionalChoice = (options) =>
  z
    .union([
      z.literal(""),
      z.enum(options),
    ])
    .optional()
    .default("");


// ======================================================
// 14. MOBILE NUMBER VALIDATION
// ======================================================

const mobileSchema = z
  .string()
  .trim()
  .regex(
    mobilePattern,
    "Please enter a valid 10-digit Indian mobile number."
  );


// ======================================================
// 15. OPTIONAL WHATSAPP VALIDATION
// ======================================================

const whatsappSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" || mobilePattern.test(value),

    "Please enter a valid 10-digit WhatsApp number."
  )
  .optional()
  .default("");


// ======================================================
// 16. OPTIONAL EMAIL VALIDATION
// ======================================================

const emailSchema = z
  .string()
  .trim()
  .max(191)
  .refine(
    (value) =>
      value === "" ||
      z.string().email().safeParse(value).success,

    "Please enter a valid email address."
  )
  .transform((value) => value.toLowerCase())
  .optional()
  .default("");


// ======================================================
// 17. OPTIONAL PIN CODE VALIDATION
// ======================================================

const pincodeSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" || pincodePattern.test(value),

    "Please enter a valid 6-digit PIN code."
  )
  .optional()
  .default("");


// ======================================================
// 18. BUDGET VALIDATION
// ======================================================

const budgetSchema = z
  .string()
  .trim()
  .transform((value) =>
    value.replace(/\s*[-–—]\s*/g, " – ")
  )
  .pipe(z.enum(budgetOptions))
  .optional()
  .default("Discuss with us");


// ======================================================
// 19. COMPLETE TUTOR REQUEST SCHEMA
// ======================================================

export const tutorRequestSchema = z
  .object({

    // --------------------------------------------------
    // SECTION 01: STUDENT DETAILS
    // --------------------------------------------------

    studentName: z
      .string()
      .trim()
      .min(
        2,
        "Student name must contain at least 2 characters."
      )
      .max(80),

    studentClass: z.enum(classOptions),

    board: optionalChoice(boardOptions),

    medium: optionalChoice(mediumOptions),


    // --------------------------------------------------
    // SECTION 02: SUBJECTS AND LEARNING NEEDS
    // --------------------------------------------------

    subjects: z
      .array(z.enum(subjectOptions))
      .min(
        1,
        "Please select at least one subject."
      )
      .max(subjectOptions.length)
      .refine(
        (values) =>
          new Set(values).size === values.length,

        "Duplicate subjects are not allowed."
      ),

    otherSubject: optionalText(100),

    learningGoal: optionalText(500),


    // --------------------------------------------------
    // SECTION 03: TUITION PREFERENCES
    // --------------------------------------------------

    tuitionType: z.enum(tuitionTypeOptions),

    preferredTutorGender: z
      .enum(tutorGenderOptions)
      .optional()
      .default("No Preference"),

    teachingLanguage: z
      .enum(teachingLanguageOptions)
      .optional()
      .default("English & Hindi"),


    // --------------------------------------------------
    // SECTION 04: PREFERRED SCHEDULE
    // --------------------------------------------------

    preferredDays: z
      .array(z.enum(dayOptions))
      .max(7)
      .refine(
        (values) =>
          new Set(values).size === values.length,

        "Duplicate preferred days are not allowed."
      )
      .optional()
      .default([]),

    preferredTime: z
      .enum(timeOptions)
      .optional()
      .default("Flexible"),

    classDuration: z
      .enum(durationOptions)
      .optional()
      .default("1 Hour"),


    // --------------------------------------------------
    // SECTION 05: PARENT AND CONTACT DETAILS
    // --------------------------------------------------

    parentName: optionalText(100),

    mobile: mobileSchema,

    whatsappNumber: whatsappSchema,

    parentEmail: emailSchema,

    preferredContact: z
      .enum(contactMethodOptions)
      .optional()
      .default("WhatsApp"),


    // --------------------------------------------------
    // SECTION 06: LOCATION DETAILS
    // --------------------------------------------------

    city: z
      .string()
      .trim()
      .min(
        2,
        "Please enter a valid city name."
      )
      .max(100),

    state: optionalText(100),

    area: optionalText(150),

    pincode: pincodeSchema,

    fullAddress: optionalText(500),


    // --------------------------------------------------
    // SECTION 07: BUDGET AND REQUIREMENTS
    // --------------------------------------------------

    budget: budgetSchema,

    specialRequirements: optionalText(1000),


    // --------------------------------------------------
    // EXISTING FRONTEND DERIVED FIELDS
    // Accepted for backward compatibility.
    // Recalculated by the backend before saving.
    // --------------------------------------------------

    subject: optionalText(100),

    location: optionalText(100),

  })

  // Reject fields not defined in the schema.

  .strict()


  // ====================================================
  // 20. CONDITIONAL FIELD VALIDATION
  // ====================================================

  .superRefine((data, context) => {

    // Other subject must be specified.

    if (
      data.subjects.includes("Other") &&
      data.otherSubject.length < 2
    ) {
      context.addIssue({
        code: "custom",
        path: ["otherSubject"],
        message: "Please specify the other subject.",
      });
    }


    // Email is required when email contact is selected.

    if (
      data.preferredContact === "Email" &&
      !data.parentEmail
    ) {
      context.addIssue({
        code: "custom",
        path: ["parentEmail"],
        message:
          "Email address is required when Email is your preferred contact method.",
      });
    }

  })


  // ====================================================
  // 21. FINAL DATA NORMALIZATION
  // ====================================================

  .transform((data) => {

    const subjects = data.subjects.includes("All Subjects")
      ? [
          "All Subjects",
          ...(data.subjects.includes("Other")
            ? ["Other"]
            : []),
        ]
      : data.subjects;


    const preferredDays = dayOptions.filter(
      (day) => data.preferredDays.includes(day)
    );


    const otherSubject = subjects.includes("Other")
      ? data.otherSubject
      : "";


    const location = [
      data.city,
      data.area,
    ]
      .filter(Boolean)
      .join(", ")
      .slice(0, 100);


    return {
      ...data,

      subjects,

      otherSubject,

      preferredDays,

      // Use parent mobile when WhatsApp is blank.

      whatsappNumber:
        data.whatsappNumber || data.mobile,

      // Recalculate derived fields on the server.

      subject: subjects[0],

      location,
    };

  });


// ======================================================
// END OF TUTOR REQUEST VALIDATION SCHEMA
// ======================================================
