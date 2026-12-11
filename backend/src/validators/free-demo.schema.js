
import { z } from "zod";


// ======================================================
// BETTER RESULT HOME TUITION
// FREE DEMO REQUEST VALIDATION SCHEMA
// ======================================================


// ======================================================
// 1. STUDENT & PARENT OPTIONS
// ======================================================

const genderOptions = [
  "Male",
  "Female",
  "Other",
  "Prefer not to say",
];

const nationalityOptions = [
  "Indian",
  "Other",
];

const stateOptions = [
  "Uttarakhand",
  "Uttar Pradesh",
  "Bihar",
  "Delhi",
  "Haryana",
  "Other",
];

const relationshipOptions = [
  "Father",
  "Mother",
  "Legal Guardian",
  "Other",
];

const contactMethodOptions = [
  "WhatsApp",
  "Phone Call",
  "Email",
];


// ======================================================
// 2. ACADEMIC OPTIONS
// ======================================================

const classOptions = [
  ...Array.from(
    { length: 12 },
    (_, index) => `Class ${index + 1}`
  ),

  "JEE Preparation",
  "NEET Preparation",
  "Other",
];

const boardOptions = [
  "CBSE",
  "ICSE",
  "ISC",
  "Uttarakhand State Board",
  "Bihar Board",
  "UP Board",
  "Other State Board",
  "Other",
];

const academicSessionOptions = [
  "2026-2027",
  "2027-2028",
  "2028-2029",
  "Other",
];

const mediumOptions = [
  "English",
  "Hindi",
  "English & Hindi",
  "Other",
];

const subjectOptions = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Hindi",
  "Science",
  "Social Science",
  "Accountancy",
  "Business Studies",
  "Economics",
  "Computer Science",
  "Informatics Practices",
  "History",
  "Geography",
  "Political Science",
  "Psychology",
  "Other",
];

const learningGoalOptions = [
  "Improve School Performance",
  "Board Exam Preparation",
  "Concept Clarity",
  "Homework & Practice",
  "JEE Preparation",
  "NEET Preparation",
  "Overall Academic Improvement",
  "Other",
];

const academicLevelOptions = [
  "Excellent",
  "Good",
  "Average",
  "Needs Improvement",
  "Prefer to Discuss",
];

const previousTuitionOptions = [
  "Yes",
  "No",
  "Currently Taking Tuition",
];


// ======================================================
// 3. TUITION PREFERENCE OPTIONS
// ======================================================

const tuitionModeOptions = [
  "Home Tuition",
  "Online Tuition",
  "Both - Home / Online",
];

const tuitionTypeOptions = [
  "One-to-One Individual Tuition",
  "Small Group Tuition",
  "No Preference",
];

const cityOptions = [
  "Dehradun",
  "Rishikesh",
  "Haridwar",
  "Roorkee",
  "Mussoorie",
  "Vikasnagar",
  "Doiwala",
  "Saharanpur",
  "Other",
];

const tutorGenderOptions = [
  "No Preference",
  "Male Tutor",
  "Female Tutor",
];

const teachingLanguageOptions = [
  "English",
  "Hindi",
  "English & Hindi",
  "Other",
];

const weeklyFrequencyOptions = [
  "2 Days",
  "3 Days",
  "4 Days",
  "5 Days",
  "6 Days",
  "Daily",
  "Discuss with Team",
];

const classDurationOptions = [
  "45 Minutes",
  "1 Hour",
  "1.5 Hours",
  "2 Hours",
  "Discuss with Team",
];

const budgetOptions = [
  "Below ₹2,000",
  "₹2,000 – ₹4,000",
  "₹4,000 – ₹6,000",
  "₹6,000 – ₹8,000",
  "₹8,000 – ₹10,000",
  "Above ₹10,000",
  "Discuss with Team",
];


// ======================================================
// 4. DEMO SCHEDULE OPTIONS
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

const demoModeOptions = [
  "Home Demo",
  "Online Demo",
  "Discuss with Team",
];


// ======================================================
// 5. VALIDATION PATTERNS
// ======================================================

const mobilePattern = /^[6-9]\d{9}$/;

const pincodePattern = /^[1-9]\d{5}$/;

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;


// ======================================================
// 6. REUSABLE VALIDATION HELPERS
// ======================================================

const requiredText = (
  maxLength,
  fieldName,
  minLength = 2
) =>
  z
    .string()
    .trim()
    .min(
      minLength,
      `${fieldName} is required or too short.`
    )
    .max(
      maxLength,
      `${fieldName} must not exceed ${maxLength} characters.`
    );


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
// 7. MOBILE NUMBER VALIDATION
// ======================================================

const requiredMobileSchema = z
  .string()
  .trim()
  .regex(
    mobilePattern,
    "Please enter a valid 10-digit Indian mobile number."
  );


const optionalMobileSchema = z
  .string()
  .trim()
  .refine(

    (value) =>
      value === "" ||
      mobilePattern.test(value),

    "Please enter a valid 10-digit Indian mobile number."

  )
  .optional()
  .default("");


// ======================================================
// 8. EMAIL VALIDATION
// ======================================================

const optionalEmailSchema = z
  .string()
  .trim()
  .max(191)
  .refine(

    (value) =>
      value === "" ||
      z.string().email().safeParse(value).success,

    "Please enter a valid email address."

  )
  .transform(
    (value) => value.toLowerCase()
  )
  .optional()
  .default("");


// ======================================================
// 9. PIN CODE VALIDATION
// ======================================================

const optionalPincodeSchema = z
  .string()
  .trim()
  .refine(

    (value) =>
      value === "" ||
      pincodePattern.test(value),

    "Please enter a valid 6-digit PIN code."

  )
  .optional()
  .default("");


// ======================================================
// 10. INDIA DATE & TIME HELPERS
// ======================================================

function getIndiaDateTime(now = new Date()) {

  const formatter = new Intl.DateTimeFormat(

    "en-GB",

    {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }

  );


  const parts = Object.fromEntries(

    formatter
      .formatToParts(now)
      .filter(
        (part) => part.type !== "literal"
      )
      .map(
        (part) => [
          part.type,
          part.value,
        ]
      )

  );


  return {

    date:
      `${parts.year}-${parts.month}-${parts.day}`,

    time:
      `${parts.hour}:${parts.minute}`,

  };

}


// ======================================================
// 11. CALENDAR DATE VALIDATION
// ======================================================

function isValidCalendarDate(value) {

  if (!datePattern.test(value)) {

    return false;

  }


  const year = Number(
    value.slice(0, 4)
  );

  if (year < 1000) {

    return false;

  }


  const parsedDate = new Date(
    `${value}T00:00:00.000Z`
  );


  if (
    Number.isNaN(parsedDate.getTime())
  ) {

    return false;

  }


  return (
    parsedDate
      .toISOString()
      .slice(0, 10) === value
  );

}


// ======================================================
// 12. DATE OF BIRTH VALIDATION
// ======================================================

const optionalDobSchema = z
  .string()
  .trim()
  .refine(

    (value) =>

      value === "" ||

      (
        isValidCalendarDate(value) &&
        value <= getIndiaDateTime().date
      ),

    "Please enter a valid date of birth that is not in the future."

  )
  .optional()
  .default("");


// ======================================================
// 13. DEMO DATE & TIME VALIDATION
// ======================================================

const preferredDateSchema = z
  .string()
  .trim()
  .refine(

    isValidCalendarDate,

    "Please select a valid demo date."

  );


const preferredTimeSchema = z
  .string()
  .trim()
  .regex(

    timePattern,

    "Please select a valid demo time."

  );


// ======================================================
// 14. BUDGET NORMALIZATION
// ======================================================

const optionalBudgetSchema = z
  .string()
  .trim()
  .transform(

    (value) =>
      value.replace(
        /\s*[-–—]\s*/g,
        " – "
      )

  )
  .pipe(

    z.union([
      z.literal(""),
      z.enum(budgetOptions),
    ])

  )
  .optional()
  .default("");


// ======================================================
// 15. SUBJECT VALIDATION
// ======================================================

const subjectsSchema = z
  .array(
    z.enum(subjectOptions)
  )
  .min(
    1,
    "Please select at least one subject."
  )
  .max(
    subjectOptions.length
  )
  .refine(

    (values) =>
      new Set(values).size === values.length,

    "Duplicate subjects are not allowed."

  );


// ======================================================
// 16. PREFERRED DAYS VALIDATION
// ======================================================

const preferredDaysSchema = z
  .array(
    z.enum(dayOptions)
  )
  .min(
    1,
    "Please select at least one preferred day."
  )
  .max(7)
  .refine(

    (values) =>
      new Set(values).size === values.length,

    "Duplicate preferred days are not allowed."

  );


// ======================================================
// 17. COMPLETE FREE DEMO REQUEST SCHEMA
// ======================================================

export const freeDemoSchema = z

  .object({

    // --------------------------------------------------
    // STEP 1: STUDENT DETAILS
    // --------------------------------------------------

    studentFirstName:
      requiredText(
        50,
        "Student first name",
        1
      ),

    studentMiddleName:
      optionalText(50),

    studentLastName:
      requiredText(
        50,
        "Student last name",
        1
      ),

    studentMobile:
      optionalMobileSchema,

    studentEmail:
      optionalEmailSchema,

    dob:
      optionalDobSchema,

    studentGender:
      z.enum(genderOptions),

    studentNationality:
      z.enum(nationalityOptions)
        .optional()
        .default("Indian"),

    studentAddress:
      optionalText(500),

    studentCity:
      requiredText(
        100,
        "Student city"
      ),

    studentState:
      z.enum(stateOptions)
        .optional()
        .default("Uttarakhand"),

    studentPincode:
      optionalPincodeSchema,


    // --------------------------------------------------
    // STEP 2: PARENT / GUARDIAN DETAILS
    // --------------------------------------------------

    parentFirstName:
      requiredText(
        50,
        "Parent first name",
        1
      ),

    parentMiddleName:
      optionalText(50),

    parentLastName:
      requiredText(
        50,
        "Parent last name",
        1
      ),

    relationship:
      z.enum(relationshipOptions),

    parentMobile:
      requiredMobileSchema,

    alternateMobile:
      optionalMobileSchema,

    parentEmail:
      optionalEmailSchema,

    parentOccupation:
      optionalText(100),

    preferredContact:
      z.enum(contactMethodOptions)
        .optional()
        .default("WhatsApp"),


    // --------------------------------------------------
    // STEP 3: ACADEMIC DETAILS
    // --------------------------------------------------

    className:
      z.enum(classOptions),

    schoolName:
      requiredText(
        150,
        "School or college name"
      ),

    schoolAddress:
      optionalText(500),

    board:
      z.enum(boardOptions),

    academicSession:
      z.enum(academicSessionOptions)
        .optional()
        .default("2026-2027"),

    medium:
      z.enum(mediumOptions),

    subjects:
      subjectsSchema,

    otherSubject:
      optionalText(100),

    learningGoal:
      z.enum(learningGoalOptions),

    currentAcademicLevel:
      optionalChoice(
        academicLevelOptions
      ),

    previousTuition:
      optionalChoice(
        previousTuitionOptions
      ),


    // --------------------------------------------------
    // STEP 4: TUITION PREFERENCES
    // --------------------------------------------------

    tuitionMode:
      z.enum(tuitionModeOptions),

    tuitionType:
      z.enum(tuitionTypeOptions),

    city:
      z.enum(cityOptions),

    area:
      requiredText(
        150,
        "Area or locality"
      ),

    pincode:
      optionalPincodeSchema,

    fullAddress:
      optionalText(500),

    tutorGender:
      z.enum(tutorGenderOptions)
        .optional()
        .default("No Preference"),

    teachingLanguage:
      z.enum(teachingLanguageOptions)
        .optional()
        .default("English & Hindi"),

    weeklyFrequency:
      z.enum(weeklyFrequencyOptions),

    classDuration:
      z.enum(classDurationOptions),

    budget:
      optionalBudgetSchema,

    specialRequirements:
      optionalText(1000),


    // --------------------------------------------------
    // STEP 5: DEMO SCHEDULE
    // --------------------------------------------------

    preferredDate:
      preferredDateSchema,

    preferredTime:
      preferredTimeSchema,

    preferredDays:
      preferredDaysSchema,

    demoMode:
      z.enum(demoModeOptions),

    demoMessage:
      optionalText(1000),

  })


  // ----------------------------------------------------
  // Reject unknown fields.
  // ----------------------------------------------------

  .strict()


  // ====================================================
  // 18. CONDITIONAL FIELD VALIDATION
  // ====================================================

  .superRefine((data, context) => {


    // --------------------------------------------------
    // Parent email is required for Email contact.
    // --------------------------------------------------

    if (

      data.preferredContact === "Email" &&

      !data.parentEmail

    ) {

      context.addIssue({

        code: "custom",

        path: ["parentEmail"],

        message:
          "Parent email is required when Email is your preferred contact method.",

      });

    }


    // --------------------------------------------------
    // Other subject must be specified.
    // --------------------------------------------------

    if (

      data.subjects.includes("Other") &&

      data.otherSubject.length < 2

    ) {

      context.addIssue({

        code: "custom",

        path: ["otherSubject"],

        message:
          "Please specify the other subject.",

      });

    }


    // --------------------------------------------------
    // Home tuition requires a complete address.
    // --------------------------------------------------

    if (

      data.tuitionMode !== "Online Tuition" &&

      data.fullAddress.length < 5

    ) {

      context.addIssue({

        code: "custom",

        path: ["fullAddress"],

        message:
          "Please enter the full address for Home Tuition.",

      });

    }


    // --------------------------------------------------
    // Home tuition and online demo compatibility.
    // --------------------------------------------------

    if (

      data.tuitionMode === "Home Tuition" &&

      data.demoMode === "Online Demo"

    ) {

      context.addIssue({

        code: "custom",

        path: ["demoMode"],

        message:
          "Please select Home Demo or Discuss with Team for Home Tuition.",

      });

    }


    // --------------------------------------------------
    // Online tuition and home demo compatibility.
    // --------------------------------------------------

    if (

      data.tuitionMode === "Online Tuition" &&

      data.demoMode === "Home Demo"

    ) {

      context.addIssue({

        code: "custom",

        path: ["demoMode"],

        message:
          "Please select Online Demo or Discuss with Team for Online Tuition.",

      });

    }


    // --------------------------------------------------
    // Validate demo date and time in Indian Time Zone.
    // --------------------------------------------------

    const indiaNow = getIndiaDateTime();


    if (

      isValidCalendarDate(
        data.preferredDate
      )

    ) {

      if (

        data.preferredDate < indiaNow.date

      ) {

        context.addIssue({

          code: "custom",

          path: ["preferredDate"],

          message:
            "Preferred demo date cannot be in the past.",

        });

      } else if (

        data.preferredDate === indiaNow.date &&

        timePattern.test(data.preferredTime) &&

        data.preferredTime <= indiaNow.time

      ) {

        context.addIssue({

          code: "custom",

          path: ["preferredTime"],

          message:
            "Please select a future demo time.",

        });

      }

    }

  })


  // ====================================================
  // 19. DATA NORMALIZATION
  // ====================================================

  .transform((data) => {


    // --------------------------------------------------
    // Normalize subject selection order.
    // --------------------------------------------------

    const normalizedSubjects =
      subjectOptions.filter(

        (subject) =>
          data.subjects.includes(subject)

      );


    // --------------------------------------------------
    // Normalize preferred days order.
    // --------------------------------------------------

    const normalizedDays =
      dayOptions.filter(

        (day) =>
          data.preferredDays.includes(day)

      );


    // --------------------------------------------------
    // Clear unused Other Subject information.
    // --------------------------------------------------

    const normalizedOtherSubject =

      normalizedSubjects.includes("Other")

        ? data.otherSubject

        : "";


    // --------------------------------------------------
    // Remove unnecessary home address for online tuition.
    // --------------------------------------------------

    const normalizedFullAddress =

      data.tuitionMode === "Online Tuition"

        ? ""

        : data.fullAddress;


    // --------------------------------------------------
    // Return complete normalized 49-field payload.
    // --------------------------------------------------

    return {

      ...data,

      subjects:
        normalizedSubjects,

      preferredDays:
        normalizedDays,

      otherSubject:
        normalizedOtherSubject,

      fullAddress:
        normalizedFullAddress,

    };

  });


// ======================================================
// END OF FREE DEMO REQUEST VALIDATION SCHEMA
// ======================================================
