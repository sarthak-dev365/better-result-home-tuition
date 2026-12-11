
// ======================================================
// BETTER RESULT HOME TUITION
// FREE DEMO FRONTEND VALIDATION UTILITY
// ======================================================


// ======================================================
// 1. FORM OPTIONS
// ======================================================

export const genderOptions = [
  "Male",
  "Female",
  "Other",
  "Prefer not to say",
];

export const nationalityOptions = [
  "Indian",
  "Other",
];

export const stateOptions = [
  "Uttarakhand",
  "Uttar Pradesh",
  "Bihar",
  "Delhi",
  "Haryana",
  "Other",
];

export const relationshipOptions = [
  "Father",
  "Mother",
  "Legal Guardian",
  "Other",
];

export const contactMethodOptions = [
  "WhatsApp",
  "Phone Call",
  "Email",
];

export const classOptions = [
  ...Array.from(
    { length: 12 },
    (_, index) => `Class ${index + 1}`
  ),
  "JEE Preparation",
  "NEET Preparation",
  "Other",
];

export const boardOptions = [
  "CBSE",
  "ICSE",
  "ISC",
  "Uttarakhand State Board",
  "Bihar Board",
  "UP Board",
  "Other State Board",
  "Other",
];

export const academicSessionOptions = [
  "2026-2027",
  "2027-2028",
  "2028-2029",
  "Other",
];

export const mediumOptions = [
  "English",
  "Hindi",
  "English & Hindi",
  "Other",
];

export const subjectOptions = [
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

export const learningGoalOptions = [
  "Improve School Performance",
  "Board Exam Preparation",
  "Concept Clarity",
  "Homework & Practice",
  "JEE Preparation",
  "NEET Preparation",
  "Overall Academic Improvement",
  "Other",
];

export const academicLevelOptions = [
  "Excellent",
  "Good",
  "Average",
  "Needs Improvement",
  "Prefer to Discuss",
];

export const previousTuitionOptions = [
  "Yes",
  "No",
  "Currently Taking Tuition",
];

export const tuitionModeOptions = [
  "Home Tuition",
  "Online Tuition",
  "Both - Home / Online",
];

export const tuitionTypeOptions = [
  "One-to-One Individual Tuition",
  "Small Group Tuition",
  "No Preference",
];

export const cityOptions = [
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

export const tutorGenderOptions = [
  "No Preference",
  "Male Tutor",
  "Female Tutor",
];

export const teachingLanguageOptions = [
  "English",
  "Hindi",
  "English & Hindi",
  "Other",
];

export const weeklyFrequencyOptions = [
  "2 Days",
  "3 Days",
  "4 Days",
  "5 Days",
  "6 Days",
  "Daily",
  "Discuss with Team",
];

export const classDurationOptions = [
  "45 Minutes",
  "1 Hour",
  "1.5 Hours",
  "2 Hours",
  "Discuss with Team",
];

export const budgetOptions = [
  "Below \u20B92,000",
  "\u20B92,000 \u2013 \u20B94,000",
  "\u20B94,000 \u2013 \u20B96,000",
  "\u20B96,000 \u2013 \u20B98,000",
  "\u20B98,000 \u2013 \u20B910,000",
  "Above \u20B910,000",
  "Discuss with Team",
];

export const dayOptions = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const demoModeOptions = [
  "Home Demo",
  "Online Demo",
  "Discuss with Team",
];


// ======================================================
// 2. INITIAL FORM STATE - ALL 49 FIELDS
// ======================================================

export function createInitialFreeDemoForm() {

  return {

    // STEP 1: Student Details

    studentFirstName: "",
    studentMiddleName: "",
    studentLastName: "",
    studentMobile: "",
    studentEmail: "",
    dob: "",
    studentGender: "",
    studentNationality: "Indian",
    studentAddress: "",
    studentCity: "",
    studentState: "Uttarakhand",
    studentPincode: "",

    // STEP 2: Parent Details

    parentFirstName: "",
    parentMiddleName: "",
    parentLastName: "",
    relationship: "",
    parentMobile: "",
    alternateMobile: "",
    parentEmail: "",
    parentOccupation: "",
    preferredContact: "WhatsApp",

    // STEP 3: Academic Details

    className: "",
    schoolName: "",
    schoolAddress: "",
    board: "",
    academicSession: "2026-2027",
    medium: "",
    subjects: [],
    otherSubject: "",
    learningGoal: "",
    currentAcademicLevel: "",
    previousTuition: "",

    // STEP 4: Tuition Preferences

    tuitionMode: "",
    tuitionType: "",
    city: "",
    area: "",
    pincode: "",
    fullAddress: "",
    tutorGender: "No Preference",
    teachingLanguage: "English & Hindi",
    weeklyFrequency: "",
    classDuration: "",
    budget: "",
    specialRequirements: "",

    // STEP 5: Demo Schedule

    preferredDate: "",
    preferredTime: "",
    preferredDays: [],
    demoMode: "",
    demoMessage: "",

  };

}


// ======================================================
// 3. WIZARD STEP CONFIGURATION
// ======================================================

export const wizardSteps = [

  {
    id: 1,
    title: "Student Details",
    shortTitle: "Student",
    description: "Enter student information.",
  },

  {
    id: 2,
    title: "Parent / Guardian Details",
    shortTitle: "Parent",
    description: "Enter parent and contact information.",
  },

  {
    id: 3,
    title: "Academic Details",
    shortTitle: "Academic",
    description: "Tell us about academic requirements.",
  },

  {
    id: 4,
    title: "Tuition Preferences",
    shortTitle: "Tuition",
    description: "Choose your tuition preferences.",
  },

  {
    id: 5,
    title: "Demo Scheduling",
    shortTitle: "Schedule",
    description: "Select your preferred demo schedule.",
  },

  {
    id: 6,
    title: "Review & Submit",
    shortTitle: "Review",
    description: "Review and submit your request.",
  },

];


// ======================================================
// 4. FIELD-TO-STEP MAPPING
// ======================================================

export const stepFields = {

  1: [
    "studentFirstName",
    "studentMiddleName",
    "studentLastName",
    "studentMobile",
    "studentEmail",
    "dob",
    "studentGender",
    "studentNationality",
    "studentAddress",
    "studentCity",
    "studentState",
    "studentPincode",
  ],

  2: [
    "parentFirstName",
    "parentMiddleName",
    "parentLastName",
    "relationship",
    "parentMobile",
    "alternateMobile",
    "parentEmail",
    "parentOccupation",
    "preferredContact",
  ],

  3: [
    "className",
    "schoolName",
    "schoolAddress",
    "board",
    "academicSession",
    "medium",
    "subjects",
    "otherSubject",
    "learningGoal",
    "currentAcademicLevel",
    "previousTuition",
  ],

  4: [
    "tuitionMode",
    "tuitionType",
    "city",
    "area",
    "pincode",
    "fullAddress",
    "tutorGender",
    "teachingLanguage",
    "weeklyFrequency",
    "classDuration",
    "budget",
    "specialRequirements",
  ],

  5: [
    "preferredDate",
    "preferredTime",
    "preferredDays",
    "demoMode",
    "demoMessage",
  ],

  6: [],

};


// ======================================================
// 5. VALIDATION PATTERNS
// ======================================================

export const mobilePattern = /^[6-9]\d{9}$/;

export const pincodePattern = /^[1-9]\d{5}$/;

export const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const timePattern =
  /^([01]\d|2[0-3]):[0-5]\d$/;

export const emailPattern =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// ======================================================
// 6. INDIA DATE & TIME HELPERS
// ======================================================

export function getIndiaDateTime(now = new Date()) {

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
        (part) => [part.type, part.value]
      )

  );

  return {

    date:
      `${parts.year}-${parts.month}-${parts.day}`,

    time:
      `${parts.hour}:${parts.minute}`,

  };

}


export function todayString() {

  return getIndiaDateTime().date;

}


export function isValidCalendarDate(value) {

  if (
    typeof value !== "string" ||
    !datePattern.test(value)
  ) {
    return false;
  }

  if (Number(value.slice(0, 4)) < 1000) {
    return false;
  }

  const parsed = new Date(
    `${value}T00:00:00.000Z`
  );

  return (

    !Number.isNaN(parsed.getTime()) &&

    parsed.toISOString().slice(0, 10) === value

  );

}


// ======================================================
// 7. DISPLAY HELPERS
// ======================================================

export function buildFullName(
  firstName,
  middleName,
  lastName
) {

  return [
    firstName,
    middleName,
    lastName,
  ]
    .map((value) =>
      typeof value === "string"
        ? value.trim()
        : ""
    )
    .filter(Boolean)
    .join(" ");

}


export function formatDisplayDate(value) {

  if (!isValidCalendarDate(value)) {
    return "Not specified";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(
    new Date(`${value}T00:00:00.000Z`)
  );

}


export function formatDisplayTime(value) {

  if (
    typeof value !== "string" ||
    !timePattern.test(value)
  ) {
    return "Not specified";
  }

  const [hour, minute] =
    value.split(":").map(Number);

  const period = hour >= 12 ? "PM" : "AM";

  const displayHour = hour % 12 || 12;

  return (
    `${displayHour}:` +
    `${String(minute).padStart(2, "0")} ${period}`
  );

}


// ======================================================
// 8. CONDITIONAL DEMO MODE OPTIONS
// ======================================================

export function getAllowedDemoModes(tuitionMode) {

  if (tuitionMode === "Home Tuition") {

    return [
      "Home Demo",
      "Discuss with Team",
    ];

  }

  if (tuitionMode === "Online Tuition") {

    return [
      "Online Demo",
      "Discuss with Team",
    ];

  }

  if (tuitionMode === "Both - Home / Online") {

    return [...demoModeOptions];

  }

  return [];

}


// ======================================================
// 9. INTERNAL VALIDATION HELPERS
// ======================================================

function cleanText(value) {

  return typeof value === "string"
    ? value.trim()
    : "";

}


function validateText(
  value,
  label,
  maxLength,
  minLength = 0
) {

  if (typeof value !== "string") {

    return `${label} must be valid text.`;

  }

  const text = value.trim();

  if (text.length < minLength) {

    return `${label} is required or too short.`;

  }

  if (text.length > maxLength) {

    return (
      `${label} must not exceed ` +
      `${maxLength} characters.`
    );

  }

  return "";

}


function validateChoice(
  value,
  options,
  label,
  required = true
) {

  if (!required && value === "") {
    return "";
  }

  if (!options.includes(value)) {

    return `Please select a valid ${label}.`;

  }

  return "";

}


function validateMobile(value, required = false) {

  if (typeof value !== "string") {

    return "Please enter a valid mobile number.";

  }

  const text = value.trim();

  if (!required && text === "") {
    return "";
  }

  if (!mobilePattern.test(text)) {

    return (
      "Please enter a valid " +
      "10-digit Indian mobile number."
    );

  }

  return "";

}


function validateEmail(value, required = false) {

  if (typeof value !== "string") {

    return "Please enter a valid email address.";

  }

  const text = value.trim();

  if (!text) {

    return required
      ? "Parent email is required for Email contact."
      : "";

  }

  if (
    text.length > 191 ||
    !emailPattern.test(text)
  ) {

    return "Please enter a valid email address.";

  }

  return "";

}


function validatePincode(value) {

  if (typeof value !== "string") {

    return "Please enter a valid PIN code.";

  }

  const text = value.trim();

  if (
    text !== "" &&
    !pincodePattern.test(text)
  ) {

    return "Please enter a valid 6-digit PIN code.";

  }

  return "";

}


function validateSelection(
  values,
  options,
  label
) {

  if (
    !Array.isArray(values) ||
    values.length === 0
  ) {

    return `Please select at least one ${label}.`;

  }

  if (
    values.length > options.length ||
    values.some(
      (value) => !options.includes(value)
    )
  ) {

    return `Please select valid ${label} options.`;

  }

  if (
    new Set(values).size !== values.length
  ) {

    return `Duplicate ${label} selections are not allowed.`;

  }

  return "";

}


export function normalizeBudget(value) {

  return cleanText(value).replace(
    /\s*[-\u2013\u2014]\s*/g,
    " \u2013 "
  );

}


// ======================================================
// 10. INDIVIDUAL FIELD VALIDATION
// ======================================================

export function validateFreeDemoField(
  field,
  form,
  now = new Date()
) {

  const value = form[field];

  const indiaNow = getIndiaDateTime(now);

  switch (field) {

    // --------------------------------------------------
    // STEP 1: STUDENT DETAILS
    // --------------------------------------------------

    case "studentFirstName":
      return validateText(
        value, "Student first name", 50, 1
      );

    case "studentMiddleName":
      return validateText(
        value, "Student middle name", 50
      );

    case "studentLastName":
      return validateText(
        value, "Student last name", 50, 1
      );

    case "studentMobile":
      return validateMobile(value);

    case "studentEmail":
      return validateEmail(value);

    case "dob": {

      if (typeof value !== "string") {

        return "Please enter a valid date of birth.";

      }

      const dob = value.trim();

      if (!dob) return "";

      if (
        !isValidCalendarDate(dob) ||
        dob > indiaNow.date
      ) {

        return (
          "Please enter a valid date of birth " +
          "that is not in the future."
        );

      }

      return "";

    }

    case "studentGender":
      return validateChoice(
        value, genderOptions, "gender"
      );

    case "studentNationality":
      return validateChoice(
        value, nationalityOptions, "nationality"
      );

    case "studentAddress":
      return validateText(
        value, "Student address", 500
      );

    case "studentCity":
      return validateText(
        value, "Student city", 100, 2
      );

    case "studentState":
      return validateChoice(
        value, stateOptions, "state"
      );

    case "studentPincode":
      return validatePincode(value);


    // --------------------------------------------------
    // STEP 2: PARENT DETAILS
    // --------------------------------------------------

    case "parentFirstName":
      return validateText(
        value, "Parent first name", 50, 1
      );

    case "parentMiddleName":
      return validateText(
        value, "Parent middle name", 50
      );

    case "parentLastName":
      return validateText(
        value, "Parent last name", 50, 1
      );

    case "relationship":
      return validateChoice(
        value, relationshipOptions, "relationship"
      );

    case "parentMobile":
      return validateMobile(value, true);

    case "alternateMobile":
      return validateMobile(value);

    case "parentEmail":
      return validateEmail(
        value,
        form.preferredContact === "Email"
      );

    case "parentOccupation":
      return validateText(
        value, "Parent occupation", 100
      );

    case "preferredContact":
      return validateChoice(
        value,
        contactMethodOptions,
        "contact method"
      );


    // --------------------------------------------------
    // STEP 3: ACADEMIC DETAILS
    // --------------------------------------------------

    case "className":
      return validateChoice(
        value, classOptions, "class"
      );

    case "schoolName":
      return validateText(
        value, "School or college name", 150, 2
      );

    case "schoolAddress":
      return validateText(
        value, "School address", 500
      );

    case "board":
      return validateChoice(
        value, boardOptions, "board"
      );

    case "academicSession":
      return validateChoice(
        value,
        academicSessionOptions,
        "academic session"
      );

    case "medium":
      return validateChoice(
        value, mediumOptions, "medium"
      );

    case "subjects":
      return validateSelection(
        value, subjectOptions, "subject"
      );

    case "otherSubject":
      return validateText(
        value,
        "Other subject",
        100,
        Array.isArray(form.subjects) &&
        form.subjects.includes("Other")
          ? 2
          : 0
      );

    case "learningGoal":
      return validateChoice(
        value,
        learningGoalOptions,
        "learning goal"
      );

    case "currentAcademicLevel":
      return validateChoice(
        value,
        academicLevelOptions,
        "academic level",
        false
      );

    case "previousTuition":
      return validateChoice(
        value,
        previousTuitionOptions,
        "previous tuition option",
        false
      );


    // --------------------------------------------------
    // STEP 4: TUITION PREFERENCES
    // --------------------------------------------------

    case "tuitionMode":
      return validateChoice(
        value, tuitionModeOptions, "tuition mode"
      );

    case "tuitionType":
      return validateChoice(
        value, tuitionTypeOptions, "tuition type"
      );

    case "city":
      return validateChoice(
        value, cityOptions, "city"
      );

    case "area":
      return validateText(
        value, "Area or locality", 150, 2
      );

    case "pincode":
      return validatePincode(value);

    case "fullAddress":
      return validateText(
        value,
        "Full address",
        500,
        form.tuitionMode === "Online Tuition"
          ? 0
          : 5
      );

    case "tutorGender":
      return validateChoice(
        value,
        tutorGenderOptions,
        "tutor gender preference"
      );

    case "teachingLanguage":
      return validateChoice(
        value,
        teachingLanguageOptions,
        "teaching language"
      );

    case "weeklyFrequency":
      return validateChoice(
        value,
        weeklyFrequencyOptions,
        "weekly frequency"
      );

    case "classDuration":
      return validateChoice(
        value,
        classDurationOptions,
        "class duration"
      );

    case "budget":

      if (typeof value !== "string") {

        return "Please select a valid budget.";

      }

      return validateChoice(
        normalizeBudget(value),
        budgetOptions,
        "budget",
        false
      );

    case "specialRequirements":
      return validateText(
        value, "Special requirements", 1000
      );


    // --------------------------------------------------
    // STEP 5: DEMO SCHEDULING
    // --------------------------------------------------

    case "preferredDate": {

      const date = cleanText(value);

      if (!isValidCalendarDate(date)) {

        return "Please select a valid demo date.";

      }

      if (date < indiaNow.date) {

        return "Preferred demo date cannot be in the past.";

      }

      return "";

    }

    case "preferredTime": {

      const time = cleanText(value);

      if (!timePattern.test(time)) {

        return "Please select a valid demo time.";

      }

      if (
        cleanText(form.preferredDate) === indiaNow.date &&
        time <= indiaNow.time
      ) {

        return "Please select a future demo time.";

      }

      return "";

    }

    case "preferredDays":
      return validateSelection(
        value,
        dayOptions,
        "preferred day"
      );

    case "demoMode":
      return validateChoice(
        value,
        getAllowedDemoModes(form.tuitionMode),
        "demo mode"
      );

    case "demoMessage":
      return validateText(
        value, "Demo message", 1000
      );

    default:
      return "";

  }

}


// ======================================================
// 11. STEP-WISE VALIDATION
// ======================================================

export function validateFreeDemoStep(
  step,
  form,
  now = new Date()
) {

  const errors = {};

  const fields = stepFields[step] || [];

  for (const field of fields) {

    const message = validateFreeDemoField(
      field,
      form,
      now
    );

    if (message) {

      errors[field] = message;

    }

  }

  return errors;

}


// ======================================================
// 12. COMPLETE FORM VALIDATION
// ======================================================

export function validateCompleteFreeDemoForm(
  form,
  now = new Date()
) {

  const errors = {};

  for (let step = 1; step <= 5; step++) {

    Object.assign(

      errors,

      validateFreeDemoStep(
        step,
        form,
        now
      )

    );

  }

  return errors;

}


// ======================================================
// 13. FIND STEP FOR INVALID FIELD
// ======================================================

export function getStepForField(field) {

  const rootField =
    String(field || "").split(".")[0];

  for (let step = 1; step <= 5; step++) {

    if (stepFields[step].includes(rootField)) {

      return step;

    }

  }

  return null;

}


export function getFirstInvalidField(errors) {

  for (let step = 1; step <= 5; step++) {

    for (const field of stepFields[step]) {

      if (errors[field]) {

        return field;

      }

    }

  }

  return null;

}


export function getFirstInvalidStep(errors) {

  const field = getFirstInvalidField(errors);

  return field
    ? getStepForField(field)
    : null;

}


// ======================================================
// 14. BACKEND VALIDATION ERROR MAPPING
// ======================================================

export function mapBackendValidationErrors(
  serverErrors
) {

  const fieldErrors = {};

  const generalErrors = [];

  if (!Array.isArray(serverErrors)) {

    return {
      fieldErrors,
      generalErrors,
    };

  }

  for (const issue of serverErrors) {

    const field =
      typeof issue?.field === "string"
        ? issue.field.split(".")[0]
        : "";

    const message =
      typeof issue?.message === "string"
        ? issue.message
        : "Please check the submitted information.";

    if (getStepForField(field) !== null) {

      if (!fieldErrors[field]) {

        fieldErrors[field] = message;

      }

    } else {

      generalErrors.push(message);

    }

  }

  return {
    fieldErrors,
    generalErrors,
  };

}


// ======================================================
// 15. NORMALIZE API PAYLOAD
// ======================================================

export function normalizeFreeDemoPayload(form) {

  const payload = createInitialFreeDemoForm();

  // Only known 49 fields are included.

  for (const field of Object.keys(payload)) {

    if (Array.isArray(payload[field])) {

      payload[field] = Array.isArray(form[field])
        ? [...form[field]]
        : [];

    } else if (typeof form[field] === "string") {

      payload[field] = form[field].trim();

    }

  }

  // Normalize email addresses.

  payload.studentEmail =
    payload.studentEmail.toLowerCase();

  payload.parentEmail =
    payload.parentEmail.toLowerCase();

  // Normalize budget dash.

  payload.budget =
    normalizeBudget(payload.budget);

  // Normalize subject order.

  payload.subjects = subjectOptions.filter(
    (subject) => payload.subjects.includes(subject)
  );

  // Normalize preferred days order.

  payload.preferredDays = dayOptions.filter(
    (day) => payload.preferredDays.includes(day)
  );

  // Clear unused other subject.

  if (!payload.subjects.includes("Other")) {

    payload.otherSubject = "";

  }

  // Online tuition does not require home address.

  if (payload.tuitionMode === "Online Tuition") {

    payload.fullAddress = "";

  }

  return payload;

}


// ======================================================
// END OF FREE DEMO FRONTEND VALIDATION UTILITY
// ======================================================
