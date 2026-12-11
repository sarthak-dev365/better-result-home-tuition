
import { z } from "zod";

// ======================================================
// BETTER RESULT HOME TUITION
// TEACHER APPLICATION VALIDATION SCHEMA
// ======================================================

// ======================================================
// 01. VALIDATION CONSTANTS
// ======================================================

const mobilePattern = /^[6-9]\d{9}$/;

const pincodePattern = /^[1-9]\d{5}$/;

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const integerPattern = /^\d+$/;

const minimumTeacherAge = 18;


// ======================================================
// 02. ALLOWED FORM OPTIONS
// ======================================================

const genderOptions = [
  "Male",
  "Female",
  "Other",
  "Prefer not to say",
];

const qualificationOptions = [
  "12th",
  "Diploma",
  "Graduation",
  "Post Graduation",
  "B.Ed",
  "M.Ed",
  "PhD",
  "Other",
];

const experienceTypeOptions = [
  "Fresher",
  "Experienced",
];

const teachingModeOptions = [
  "Home Tuition",
  "Online Tuition",
  "Both",
];

const classOptions = Array.from(
  { length: 12 },
  (_, index) => `Class ${index + 1}`
);

const subjectOptions = [
  "Mathematics",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Hindi",
  "Social Science",
  "Accountancy",
  "Business Studies",
  "Economics",
  "Computer Science",
  "History",
  "Geography",
  "Political Science",
  "Other",
];

const boardOptions = [
  "CBSE",
  "ICSE",
  "ISC",
  "State Board",
  "Other",
];

const examOptions = [
  "JEE Main",
  "JEE Advanced",
  "NEET",
];

const dayOptions = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const preferredTimeOptions = [
  "Morning",
  "Afternoon",
  "Evening",
  "Flexible",
];


// ======================================================
// 03. INDIA DATE HELPERS
// ======================================================

function getIndiaDate(now = new Date()) {

  const formatter = new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  );

  const parts = formatter.formatToParts(now);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  return `${year}-${month}-${day}`;

}


function isValidCalendarDate(value) {

  if (!datePattern.test(value)) {
    return false;
  }

  const [year, month, day] = value
    .split("-")
    .map(Number);

  if (
    year < 1950 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );

}


function calculateAge(
  dateOfBirth,
  today = getIndiaDate()
) {

  const [birthYear, birthMonth, birthDay] =
    dateOfBirth.split("-").map(Number);

  const [currentYear, currentMonth, currentDay] =
    today.split("-").map(Number);

  let age = currentYear - birthYear;

  const birthdayNotReached =
    currentMonth < birthMonth ||
    (
      currentMonth === birthMonth &&
      currentDay < birthDay
    );

  if (birthdayNotReached) {
    age -= 1;
  }

  return age;

}


// ======================================================
// 04. REUSABLE STRING VALIDATORS
// ======================================================

function requiredText(
  fieldName,
  minLength,
  maxLength
) {

  return z
    .string({
      error: `${fieldName} is required.`,
    })
    .trim()
    .min(minLength, {
      message:
        `${fieldName} must contain at least ` +
        `${minLength} characters.`,
    })
    .max(maxLength, {
      message:
        `${fieldName} cannot exceed ` +
        `${maxLength} characters.`,
    });

}


function optionalText(
  fieldName,
  maxLength
) {

  return z
    .string({
      error: `${fieldName} must be text.`,
    })
    .trim()
    .max(maxLength, {
      message:
        `${fieldName} cannot exceed ` +
        `${maxLength} characters.`,
    })
    .optional()
    .default("");

}


// ======================================================
// 05. REUSABLE OPTION VALIDATORS
// ======================================================

function requiredOption(
  options,
  fieldName
) {

  return z.enum(options, {
    error: `Please select a valid ${fieldName}.`,
  });

}


function optionalOption(
  options,
  fieldName
) {

  return z
    .union([
      z.literal(""),
      z.enum(options, {
        error:
          `Please select a valid ${fieldName}.`,
      }),
    ])
    .optional()
    .default("");

}


// ======================================================
// 06. MULTIPLE SELECTION VALIDATOR
// ======================================================

function multipleOptions(
  options,
  fieldName,
  minimum = 0
) {

  return z
    .array(
      z.enum(options, {
        error: `Invalid ${fieldName} option.`,
      }),
      {
        error: `${fieldName} must be an array.`,
      }
    )
    .min(minimum, {
      message:
        `Please select at least ${minimum} ` +
        `${fieldName}.`,
    })
    .max(options.length, {
      message:
        `Too many ${fieldName} selected.`,
    })
    .refine(
      (values) =>
        new Set(values).size === values.length,
      {
        message:
          `Duplicate ${fieldName} are not allowed.`,
      }
    );

}


function sortSelectedOptions(
  values,
  options
) {

  return options.filter(
    (option) => values.includes(option)
  );

}


// ======================================================
// 07. DATE OF BIRTH VALIDATION
// ======================================================

const dateOfBirthSchema = z
  .string({
    error: "Date of birth is required.",
  })
  .trim()
  .refine(
    isValidCalendarDate,
    {
      message:
        "Please enter a valid date of birth.",
    }
  )
  .refine(
    (value) =>
      !isValidCalendarDate(value) ||
      value <= getIndiaDate(),
    {
      message:
        "Date of birth cannot be in the future.",
    }
  )
  .refine(
    (value) => {

      if (
        !isValidCalendarDate(value) ||
        value > getIndiaDate()
      ) {
        return true;
      }

      return (
        calculateAge(value) >= minimumTeacherAge
      );

    },
    {
      message:
        `You must be at least ` +
        `${minimumTeacherAge} years old to apply.`,
    }
  );


// ======================================================
// 08. MOBILE, EMAIL AND PIN CODE VALIDATION
// ======================================================

const mobileSchema = z
  .string({
    error: "Mobile number is required.",
  })
  .trim()
  .regex(mobilePattern, {
    message:
      "Please enter a valid 10-digit Indian mobile number.",
  });


const emailSchema = z
  .string({
    error: "Email address is required.",
  })
  .trim()
  .max(150, {
    message:
      "Email address cannot exceed 150 characters.",
  })
  .email({
    message:
      "Please enter a valid email address.",
  })
  .transform(
    (value) => value.toLowerCase()
  );


const pincodeSchema = z
  .string({
    error: "PIN code is required.",
  })
  .trim()
  .regex(pincodePattern, {
    message:
      "Please enter a valid 6-digit PIN code.",
  });


// ======================================================
// 09. PASSING YEAR VALIDATION
// ======================================================
//
// The existing frontend sends numeric inputs as strings.
// Keep the normalized payload compatible with that form.
//
// ======================================================

const passingYearSchema = z
  .string({
    error: "Passing year is required.",
  })
  .trim()
  .regex(/^\d{4}$/, {
    message:
      "Please enter a valid four-digit passing year.",
  })
  .refine(
    (value) => {

      if (!/^\d{4}$/.test(value)) {
        return true;
      }

      const year = Number(value);

      const currentYear = Number(
        getIndiaDate().slice(0, 4)
      );

      return (
        year >= 1950 &&
        year <= currentYear + 5
      );

    },
    {
      message:
        "Passing year is outside the allowed range.",
    }
  );


// ======================================================
// 10. EXPERIENCE YEARS VALIDATION
// ======================================================

const experienceYearsSchema = z
  .string({
    error:
      "Experience years must be provided as text.",
  })
  .trim()
  .refine(
    (value) => {

      if (value === "") {
        return true;
      }

      if (!integerPattern.test(value)) {
        return false;
      }

      const years = Number(value);

      return (
        Number.isSafeInteger(years) &&
        years >= 1 &&
        years <= 60
      );

    },
    {
      message:
        "Experience must be a whole number between 1 and 60 years.",
    }
  )
  .optional()
  .default("");


// ======================================================
// 11. MAIN TEACHER APPLICATION SCHEMA
// ======================================================

export const teacherApplicationSchema = z
  .object({

    // --------------------------------------------------
    // PERSONAL INFORMATION
    // --------------------------------------------------

    fullName: requiredText(
      "Full name",
      2,
      100
    ),

    dob: dateOfBirthSchema,

    gender: requiredOption(
      genderOptions,
      "gender"
    ),

    mobile: mobileSchema,

    email: emailSchema,

    address: requiredText(
      "Current address",
      5,
      500
    ),

    city: requiredText(
      "City",
      2,
      100
    ),

    state: requiredText(
      "State",
      2,
      100
    ),

    pincode: pincodeSchema,


    // --------------------------------------------------
    // EDUCATIONAL QUALIFICATION
    // --------------------------------------------------

    qualification: requiredOption(
      qualificationOptions,
      "qualification"
    ),

    degree: requiredText(
      "Degree or course",
      2,
      150
    ),

    institution: requiredText(
      "University or institution",
      2,
      200
    ),

    passingYear: passingYearSchema,


    // --------------------------------------------------
    // TEACHING EXPERIENCE
    // --------------------------------------------------

    experienceType: requiredOption(
      experienceTypeOptions,
      "experience type"
    ),

    experienceYears: experienceYearsSchema,

    experienceDetails: optionalText(
      "Teaching experience details",
      1500
    ),


    // --------------------------------------------------
    // TEACHING PREFERENCES
    // --------------------------------------------------

    teachingMode: requiredOption(
      teachingModeOptions,
      "teaching mode"
    ),

    classes: multipleOptions(
      classOptions,
      "classes",
      1
    ),

    subjects: multipleOptions(
      subjectOptions,
      "subjects",
      1
    ),

    boards: multipleOptions(
      boardOptions,
      "boards"
    )
      .optional()
      .default([]),

    competitiveExams: multipleOptions(
      examOptions,
      "competitive exams"
    )
      .optional()
      .default([]),


    // --------------------------------------------------
    // LOCATION AND AVAILABILITY
    // --------------------------------------------------

    preferredAreas: optionalText(
      "Preferred teaching areas",
      500
    ),

    availableDays: multipleOptions(
      dayOptions,
      "available days"
    )
      .optional()
      .default([]),

    preferredTime: optionalOption(
      preferredTimeOptions,
      "preferred timing"
    ),

    expectedFee: optionalText(
      "Expected fee",
      100
    ),


    // --------------------------------------------------
    // PROFESSIONAL BACKGROUND
    // --------------------------------------------------

    professionalProfile: optionalText(
      "Professional profile",
      2000
    ),


    // --------------------------------------------------
    // DECLARATION AND CONTACT CONSENT
    // --------------------------------------------------

    declaration: z.literal(true, {
      error:
        "You must accept the application declaration.",
    }),

    contactConsent: z.literal(true, {
      error:
        "You must accept the application contact consent.",
    }),

  })


  // ====================================================
  // 12. REJECT UNKNOWN APPLICATION FIELDS
  // ====================================================

  .strict()


  // ====================================================
  // 13. CONDITIONAL BUSINESS VALIDATION
  // ====================================================

  .superRefine((data, context) => {

    // --------------------------------------------------
    // EXPERIENCED TEACHER VALIDATION
    // --------------------------------------------------

    if (
      data.experienceType === "Experienced"
    ) {

      if (!data.experienceYears) {

        context.addIssue({
          code: "custom",
          path: ["experienceYears"],
          message:
            "Please enter your years of teaching experience.",
        });

      }

      if (!data.experienceDetails) {

        context.addIssue({
          code: "custom",
          path: ["experienceDetails"],
          message:
            "Please provide your teaching experience details.",
        });

      }

    }


    // --------------------------------------------------
    // PASSING YEAR AND DATE OF BIRTH CONSISTENCY
    // --------------------------------------------------

    if (
      isValidCalendarDate(data.dob) &&
      /^\d{4}$/.test(data.passingYear)
    ) {

      const birthYear = Number(
        data.dob.slice(0, 4)
      );

      const passingYear = Number(
        data.passingYear
      );

      if (passingYear <= birthYear) {

        context.addIssue({
          code: "custom",
          path: ["passingYear"],
          message:
            "Passing year must be after your birth year.",
        });

      }

    }

  })


  // ====================================================
  // 14. APPLICATION DATA NORMALIZATION
  // ====================================================

  .transform((data) => {

    const isFresher =
      data.experienceType === "Fresher";

    return {

      ...data,

      email: data.email.toLowerCase(),

      experienceYears: isFresher
        ? ""
        : String(Number(data.experienceYears)),

      experienceDetails: isFresher
        ? ""
        : data.experienceDetails,

      classes: sortSelectedOptions(
        data.classes,
        classOptions
      ),

      subjects: sortSelectedOptions(
        data.subjects,
        subjectOptions
      ),

      boards: sortSelectedOptions(
        data.boards,
        boardOptions
      ),

      competitiveExams: sortSelectedOptions(
        data.competitiveExams,
        examOptions
      ),

      availableDays: sortSelectedOptions(
        data.availableDays,
        dayOptions
      ),

    };

  });


// ======================================================
// END OF TEACHER APPLICATION VALIDATION SCHEMA
// ======================================================
