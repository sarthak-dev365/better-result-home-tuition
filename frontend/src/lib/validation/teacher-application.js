// ======================================================
// BETTER RESULT HOME TUITION
// TEACHER APPLICATION FRONTEND VALIDATION UTILITY
// ======================================================


// ======================================================
// PART 1
// FORM OPTIONS, CONSTANTS AND INITIAL STATE
// ======================================================


// ======================================================
// 01. VALIDATION CONSTANTS
// ======================================================

export const mobilePattern = /^[6-9]\d{9}$/;

export const pincodePattern = /^[1-9]\d{5}$/;

export const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const integerPattern = /^\d+$/;

export const minimumTeacherAge = 18;

export const minimumBirthYear = 1950;

export const minimumPassingYear = 1950;

export const maximumFuturePassingYears = 5;

export const minimumExperienceYears = 1;

export const maximumExperienceYears = 60;


// ======================================================
// 02. PERSONAL INFORMATION OPTIONS
// ======================================================

export const genderOptions = [

  "Male",

  "Female",

  "Other",

  "Prefer not to say",

];


// ======================================================
// 03. EDUCATIONAL QUALIFICATION OPTIONS
// ======================================================

export const qualificationOptions = [

  "12th",

  "Diploma",

  "Graduation",

  "Post Graduation",

  "B.Ed",

  "M.Ed",

  "PhD",

  "Other",

];


// ======================================================
// 04. TEACHING EXPERIENCE OPTIONS
// ======================================================

export const experienceTypeOptions = [

  "Fresher",

  "Experienced",

];


// ======================================================
// 05. TEACHING MODE OPTIONS
// ======================================================

export const teachingModeOptions = [

  "Home Tuition",

  "Online Tuition",

  "Both",

];


// ======================================================
// 06. CLASS OPTIONS
// ======================================================

export const classOptions = Array.from(

  { length: 12 },

  (_, index) => `Class ${index + 1}`

);


// ======================================================
// 07. SUBJECT OPTIONS
// ======================================================

export const subjectOptions = [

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


// ======================================================
// 08. EDUCATIONAL BOARD OPTIONS
// ======================================================

export const boardOptions = [

  "CBSE",

  "ICSE",

  "ISC",

  "State Board",

  "Other",

];


// ======================================================
// 09. COMPETITIVE EXAM OPTIONS
// ======================================================

export const examOptions = [

  "JEE Main",

  "JEE Advanced",

  "NEET",

];


// ======================================================
// 10. AVAILABLE DAY OPTIONS
// ======================================================

export const dayOptions = [

  "Monday",

  "Tuesday",

  "Wednesday",

  "Thursday",

  "Friday",

  "Saturday",

  "Sunday",

];


// ======================================================
// 11. PREFERRED TEACHING TIME OPTIONS
// ======================================================

export const preferredTimeOptions = [

  "Morning",

  "Afternoon",

  "Evening",

  "Flexible",

];


// ======================================================
// 12. FIELD LENGTH CONFIGURATION
// ======================================================

export const fieldLimits = {

  fullName: {
    min: 2,
    max: 100,
  },

  email: {
    max: 150,
  },

  address: {
    min: 5,
    max: 500,
  },

  city: {
    min: 2,
    max: 100,
  },

  state: {
    min: 2,
    max: 100,
  },

  degree: {
    min: 2,
    max: 150,
  },

  institution: {
    min: 2,
    max: 200,
  },

  experienceDetails: {
    max: 1500,
  },

  preferredAreas: {
    max: 500,
  },

  expectedFee: {
    max: 100,
  },

  professionalProfile: {
    max: 2000,
  },

};


// ======================================================
// 13. INITIAL TEACHER APPLICATION FORM
// ======================================================
//
// A new object and new arrays are created whenever
// the application form is initialized or reset.
//
// ======================================================

export function createInitialTeacherApplicationForm() {

  return {

    // Personal information

    fullName: "",

    dob: "",

    gender: "",

    mobile: "",

    email: "",

    address: "",

    city: "",

    state: "",

    pincode: "",


    // Educational qualification

    qualification: "",

    degree: "",

    institution: "",

    passingYear: "",


    // Teaching experience

    experienceType: "",

    experienceYears: "",

    experienceDetails: "",


    // Teaching preferences

    teachingMode: "",

    classes: [],

    subjects: [],

    boards: [],

    competitiveExams: [],


    // Location and availability

    preferredAreas: "",

    availableDays: [],

    preferredTime: "",

    expectedFee: "",


    // Professional profile and consent

    professionalProfile: "",

    declaration: false,

    contactConsent: false,

  };

}


// ======================================================
// 14. APPLICATION FIELD ORDER
// ======================================================

export const teacherApplicationFields = Object.freeze(

  Object.keys(
    createInitialTeacherApplicationForm()
  )

);


// ======================================================
// 15. APPLICATION FIELD GROUPS
// ======================================================

export const teacherFieldGroups = {

  personalInformation: [

    "fullName",

    "dob",

    "gender",

    "mobile",

    "email",

    "address",

    "city",

    "state",

    "pincode",

  ],


  educationalQualification: [

    "qualification",

    "degree",

    "institution",

    "passingYear",

  ],


  teachingExperience: [

    "experienceType",

    "experienceYears",

    "experienceDetails",

  ],


  teachingPreferences: [

    "teachingMode",

    "classes",

    "subjects",

    "boards",

    "competitiveExams",

  ],


  availability: [

    "preferredAreas",

    "availableDays",

    "preferredTime",

    "expectedFee",

  ],


  professionalProfile: [

    "professionalProfile",

  ],


  consent: [

    "declaration",

    "contactConsent",

  ],

};


// ======================================================
// 16. HUMAN-READABLE FIELD LABELS
// ======================================================

export const teacherFieldLabels = {

  fullName: "Full Name",

  dob: "Date of Birth",

  gender: "Gender",

  mobile: "Mobile Number",

  email: "Email Address",

  address: "Residential Address",

  city: "City",

  state: "State",

  pincode: "PIN Code",

  qualification: "Highest Qualification",

  degree: "Degree / Course",

  institution: "School / College / University",

  passingYear: "Passing Year",

  experienceType: "Teaching Experience Type",

  experienceYears: "Years of Experience",

  experienceDetails: "Teaching Experience Details",

  teachingMode: "Teaching Mode",

  classes: "Preferred Classes",

  subjects: "Preferred Subjects",

  boards: "Educational Boards",

  competitiveExams: "Competitive Exams",

  preferredAreas: "Preferred Teaching Areas",

  availableDays: "Available Days",

  preferredTime: "Preferred Teaching Time",

  expectedFee: "Expected Tuition Fee",

  professionalProfile: "Professional Profile",

  declaration: "Declaration",

  contactConsent: "Contact Consent",

};


// ======================================================
// 17. MULTIPLE SELECTION CONFIGURATION
// ======================================================

export const teacherSelectionRules = {

  classes: {

    required: true,

    options: classOptions,

    max: classOptions.length,

  },


  subjects: {

    required: true,

    options: subjectOptions,

    max: subjectOptions.length,

  },


  boards: {

    required: false,

    options: boardOptions,

    max: boardOptions.length,

  },


  competitiveExams: {

    required: false,

    options: examOptions,

    max: examOptions.length,

  },


  availableDays: {

    required: false,

    options: dayOptions,

    max: dayOptions.length,

  },

};


// ======================================================
// 18. SINGLE SELECTION CONFIGURATION
// ======================================================

export const teacherOptionRules = {

  gender: {

    required: true,

    options: genderOptions,

  },


  qualification: {

    required: true,

    options: qualificationOptions,

  },


  experienceType: {

    required: true,

    options: experienceTypeOptions,

  },


  teachingMode: {

    required: true,

    options: teachingModeOptions,

  },


  preferredTime: {

    required: false,

    options: preferredTimeOptions,

  },

};


// ======================================================
// END OF PART 1
// ======================================================

// ======================================================
// PART 2
// DATE, AGE AND REUSABLE VALIDATION HELPERS
// ======================================================


// ======================================================
// 19. INDIA DATE AND TIME HELPERS
// ======================================================

export function getIndiaDateTime(now = new Date()) {

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const parts = Object.fromEntries(
    formatter
      .formatToParts(now)
      .map(({ type, value }) => [type, value])
  );

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),

    date: `${parts.year}-${parts.month}-${parts.day}`,

    time: `${parts.hour}:${parts.minute}:${parts.second}`,
  };

}


export function getIndiaDate(now = new Date()) {

  return getIndiaDateTime(now).date;

}


export function getCurrentIndiaYear() {

  return getIndiaDateTime().year;

}


// ======================================================
// 20. CALENDAR DATE VALIDATION
// ======================================================

export function isValidCalendarDate(value) {

  if (
    typeof value !== "string" ||
    !datePattern.test(value)
  ) {
    return false;
  }

  const [year, month, day] = value
    .split("-")
    .map(Number);

  if (
    year < minimumBirthYear ||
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


// ======================================================
// 21. AGE CALCULATION
// ======================================================

export function calculateAge(
  dateOfBirth,
  today = getIndiaDate()
) {

  if (
    !isValidCalendarDate(dateOfBirth) ||
    !isValidCalendarDate(today) ||
    dateOfBirth > today
  ) {
    return null;
  }

  const [birthYear, birthMonth, birthDay] =
    dateOfBirth.split("-").map(Number);

  const [currentYear, currentMonth, currentDay] =
    today.split("-").map(Number);

  let age = currentYear - birthYear;

  if (
    currentMonth < birthMonth ||
    (
      currentMonth === birthMonth &&
      currentDay < birthDay
    )
  ) {
    age -= 1;
  }

  return age;

}


// ======================================================
// 22. DATE OF BIRTH INPUT LIMITS
// ======================================================

export function getMinimumDateOfBirth() {

  return `${minimumBirthYear}-01-01`;

}


export function getMaximumDateOfBirth(
  now = new Date()
) {

  const { year, month, day } =
    getIndiaDateTime(now);

  const allowedYear =
    year - minimumTeacherAge;

  const lastDayOfMonth = new Date(
    Date.UTC(allowedYear, month, 0)
  ).getUTCDate();

  const allowedDay = Math.min(
    day,
    lastDayOfMonth
  );

  return [
    allowedYear,
    String(month).padStart(2, "0"),
    String(allowedDay).padStart(2, "0"),
  ].join("-");

}


// ======================================================
// 23. PASSING YEAR LIMITS
// ======================================================

export function getMaximumPassingYear() {

  return (
    getCurrentIndiaYear() +
    maximumFuturePassingYears
  );

}


// ======================================================
// 24. SAFE TEXT HELPERS
// ======================================================

export function trimText(value) {

  return typeof value === "string"
    ? value.trim()
    : "";

}


function getFieldLabel(field) {

  return Object.hasOwn(
    teacherFieldLabels,
    field
  )
    ? teacherFieldLabels[field]
    : field;

}


// ======================================================
// 25. REQUIRED TEXT VALIDATION
// ======================================================

function validateRequiredText(
  value,
  field,
  min,
  max
) {

  const label = getFieldLabel(field);

  if (typeof value !== "string") {

    return `${label} is required.`;

  }

  const text = value.trim();

  if (!text) {

    return `${label} is required.`;

  }

  if (text.length < min) {

    return `${label} must contain at least ${min} characters.`;

  }

  if (text.length > max) {

    return `${label} cannot exceed ${max} characters.`;

  }

  return "";

}


// ======================================================
// 26. OPTIONAL TEXT VALIDATION
// ======================================================

function validateOptionalText(
  value,
  field,
  max
) {

  const label = getFieldLabel(field);

  if (value === undefined) {

    return "";

  }

  if (typeof value !== "string") {

    return `${label} must be text.`;

  }

  if (value.trim().length > max) {

    return `${label} cannot exceed ${max} characters.`;

  }

  return "";

}


// ======================================================
// 27. EMAIL VALIDATION
// ======================================================

// Pattern aligned with the standard Zod email format.
// Backend remains the final validation authority.

const teacherEmailPattern =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;


export function isValidTeacherEmail(value) {

  if (typeof value !== "string") {

    return false;

  }

  const email = value.trim();

  return (
    email.length > 0 &&
    email.length <= fieldLimits.email.max &&
    teacherEmailPattern.test(email)
  );

}


// ======================================================
// 28. SINGLE OPTION VALIDATION
// ======================================================

function validateSingleOption(
  value,
  field
) {

  const rule = teacherOptionRules[field];

  const label = getFieldLabel(field);

  if (
    !rule.required &&
    (
      value === undefined ||
      value === ""
    )
  ) {

    return "";

  }

  if (!rule.options.includes(value)) {

    return `Please select a valid ${label}.`;

  }

  return "";

}


// ======================================================
// 29. MULTIPLE SELECTION VALIDATION
// ======================================================

function validateMultipleOptions(
  value,
  field
) {

  const rule = teacherSelectionRules[field];

  const label = getFieldLabel(field);

  if (
    value === undefined &&
    !rule.required
  ) {

    return "";

  }

  if (!Array.isArray(value)) {

    return `${label} must be an array.`;

  }

  if (
    rule.required &&
    value.length === 0
  ) {

    return `Please select at least one option for ${label}.`;

  }

  if (value.length > rule.max) {

    return `Too many options selected for ${label}.`;

  }

  if (
    value.some(
      (option) => !rule.options.includes(option)
    )
  ) {

    return `Invalid option selected for ${label}.`;

  }

  if (
    new Set(value).size !== value.length
  ) {

    return `Duplicate options are not allowed for ${label}.`;

  }

  return "";

}


// ======================================================
// 30. SORT SELECTED OPTIONS
// ======================================================

export function sortSelectedOptions(
  values,
  options
) {

  if (!Array.isArray(values)) {

    return [];

  }

  return options.filter(
    (option) => values.includes(option)
  );

}


// ======================================================
// 31. EXPERIENCE YEAR HELPER
// ======================================================

export function isValidExperienceYears(value) {

  if (typeof value !== "string") {

    return false;

  }

  const text = value.trim();

  if (!integerPattern.test(text)) {

    return false;

  }

  const years = Number(text);

  return (
    Number.isSafeInteger(years) &&
    years >= minimumExperienceYears &&
    years <= maximumExperienceYears
  );

}


// ======================================================
// 32. DISPLAY DATE HELPER
// ======================================================

export function formatDisplayDate(value) {

  if (!isValidCalendarDate(value)) {

    return "";

  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(
    new Date(`${value}T00:00:00Z`)
  );

}


// ======================================================
// END OF PART 2
// ======================================================

// ======================================================
// PART 3
// COMPLETE TEACHER APPLICATION FIELD VALIDATION
// ======================================================


// ======================================================
// 33. INDIVIDUAL FIELD VALIDATION
// ======================================================

export function validateTeacherApplicationField(
  field,
  form = {}
) {

  const value = form[field];

  const label = getFieldLabel(field);


  // ----------------------------------------------------
  // REQUIRED TEXT FIELDS
  // ----------------------------------------------------

  if (
    [
      "fullName",
      "address",
      "city",
      "state",
      "degree",
      "institution",
    ].includes(field)
  ) {

    const limits = fieldLimits[field];

    return validateRequiredText(
      value,
      field,
      limits.min,
      limits.max
    );

  }


  // ----------------------------------------------------
  // SINGLE SELECTION FIELDS
  // ----------------------------------------------------

  if (
    Object.hasOwn(
      teacherOptionRules,
      field
    )
  ) {

    return validateSingleOption(
      value,
      field
    );

  }


  // ----------------------------------------------------
  // MULTIPLE SELECTION FIELDS
  // ----------------------------------------------------

  if (
    Object.hasOwn(
      teacherSelectionRules,
      field
    )
  ) {

    return validateMultipleOptions(
      value,
      field
    );

  }


  // ----------------------------------------------------
  // OPTIONAL TEXT FIELDS
  // ----------------------------------------------------

  if (
    [
      "preferredAreas",
      "expectedFee",
      "professionalProfile",
    ].includes(field)
  ) {

    return validateOptionalText(
      value,
      field,
      fieldLimits[field].max
    );

  }


  // ----------------------------------------------------
  // SPECIAL AND CONDITIONAL FIELDS
  // ----------------------------------------------------

  switch (field) {


    // ==================================================
    // DATE OF BIRTH
    // ==================================================

    case "dob": {

      if (typeof value !== "string") {

        return "Date of birth is required.";

      }

      const dob = value.trim();

      if (!dob) {

        return "Date of birth is required.";

      }

      if (!isValidCalendarDate(dob)) {

        return "Please enter a valid date of birth.";

      }

      const today = getIndiaDate();

      if (dob > today) {

        return "Date of birth cannot be in the future.";

      }

      const age = calculateAge(
        dob,
        today
      );

      if (
        age === null ||
        age < minimumTeacherAge
      ) {

        return `You must be at least ${minimumTeacherAge} years old to apply.`;

      }

      return "";

    }


    // ==================================================
    // MOBILE NUMBER
    // ==================================================

    case "mobile": {

      if (
        typeof value !== "string" ||
        !mobilePattern.test(value.trim())
      ) {

        return "Please enter a valid 10-digit Indian mobile number.";

      }

      return "";

    }


    // ==================================================
    // EMAIL ADDRESS
    // ==================================================

    case "email": {

      if (
        typeof value !== "string" ||
        !value.trim()
      ) {

        return "Email address is required.";

      }

      if (
        value.trim().length >
        fieldLimits.email.max
      ) {

        return `Email address cannot exceed ${fieldLimits.email.max} characters.`;

      }

      if (!isValidTeacherEmail(value)) {

        return "Please enter a valid email address.";

      }

      return "";

    }


    // ==================================================
    // PIN CODE
    // ==================================================

    case "pincode": {

      if (
        typeof value !== "string" ||
        !pincodePattern.test(value.trim())
      ) {

        return "Please enter a valid 6-digit PIN code.";

      }

      return "";

    }


    // ==================================================
    // PASSING YEAR
    // ==================================================

    case "passingYear": {

      if (typeof value !== "string") {

        return "Passing year is required.";

      }

      const text = value.trim();

      if (!/^\d{4}$/.test(text)) {

        return "Please enter a valid four-digit passing year.";

      }

      const year = Number(text);

      const maximumYear =
        getMaximumPassingYear();

      if (
        year < minimumPassingYear ||
        year > maximumYear
      ) {

        return `Passing year must be between ${minimumPassingYear} and ${maximumYear}.`;

      }

      const dob = trimText(form.dob);

      if (isValidCalendarDate(dob)) {

        const birthYear = Number(
          dob.slice(0, 4)
        );

        if (year <= birthYear) {

          return "Passing year must be after the birth year.";

        }

      }

      return "";

    }


    // ==================================================
    // EXPERIENCE YEARS
    // ==================================================

    case "experienceYears": {

      if (
        value !== undefined &&
        typeof value !== "string"
      ) {

        return "Experience years must be provided as text.";

      }

      const text = trimText(value);

      if (
        text &&
        !isValidExperienceYears(text)
      ) {

        return `Experience must be a whole number between ${minimumExperienceYears} and ${maximumExperienceYears} years.`;

      }

      if (
        form.experienceType === "Experienced" &&
        !text
      ) {

        return "Please enter your years of teaching experience.";

      }

      return "";

    }


    // ==================================================
    // EXPERIENCE DETAILS
    // ==================================================

    case "experienceDetails": {

      const error = validateOptionalText(
        value,
        field,
        fieldLimits.experienceDetails.max
      );

      if (error) {

        return error;

      }

      if (
        form.experienceType === "Experienced" &&
        !trimText(value)
      ) {

        return "Please provide your teaching experience details.";

      }

      return "";

    }


    // ==================================================
    // DECLARATION
    // ==================================================

    case "declaration": {

      return value === true
        ? ""
        : "Please accept the declaration.";

    }


    // ==================================================
    // CONTACT CONSENT
    // ==================================================

    case "contactConsent": {

      return value === true
        ? ""
        : "Please provide your contact consent.";

    }


    // ==================================================
    // UNKNOWN FIELD
    // ==================================================

    default: {

      return `Unknown application field: ${label}.`;

    }

  }

}


// ======================================================
// 34. COMPLETE APPLICATION VALIDATION
// ======================================================

export function validateCompleteTeacherApplication(
  form
) {

  const errors = {};

  if (
    !form ||
    typeof form !== "object" ||
    Array.isArray(form)
  ) {

    return {
      _form: "Invalid teacher application data.",
    };

  }


  // Validate every known application field.

  for (const field of teacherApplicationFields) {

    const error =
      validateTeacherApplicationField(
        field,
        form
      );

    if (error) {

      errors[field] = error;

    }

  }


  // Reject unknown application fields.

  const unknownFields = Object.keys(form).filter(
    (field) =>
      !teacherApplicationFields.includes(field)
  );

  if (unknownFields.length > 0) {

    errors._form =
      "The application contains unsupported fields.";

  }

  return errors;

}


// ======================================================
// 35. FIELD GROUP VALIDATION
// ======================================================

export function validateTeacherFieldGroup(
  groupName,
  form
) {

  if (
    !Object.hasOwn(
      teacherFieldGroups,
      groupName
    )
  ) {

    return {
      _form: "Invalid application section.",
    };

  }

  const errors = {};

  const fields =
    teacherFieldGroups[groupName];

  for (const field of fields) {

    const error =
      validateTeacherApplicationField(
        field,
        form
      );

    if (error) {

      errors[field] = error;

    }

  }

  return errors;

}


// ======================================================
// 36. FIRST INVALID FIELD
// ======================================================

export function getFirstInvalidTeacherField(
  errors = {}
) {

  const field =
    teacherApplicationFields.find(
      (name) => Boolean(errors[name])
    );

  if (field) {

    return field;

  }

  return [
    "resume",
    "photo",
    "certificates",
  ].find(
    (name) => Boolean(errors[name])
  ) || null;

}


// ======================================================
// 37. FIELD GROUP LOOKUP
// ======================================================

export function getTeacherFieldGroup(field) {

  for (
    const [group, fields]
    of Object.entries(teacherFieldGroups)
  ) {

    if (fields.includes(field)) {

      return group;

    }

  }

  if (
    [
      "resume",
      "photo",
      "certificates",
    ].includes(field)
  ) {

    return "documents";

  }

  return null;

}


// ======================================================
// 38. VALIDATION STATUS HELPER
// ======================================================

export function hasTeacherValidationErrors(
  errors = {}
) {

  return Object.values(errors).some(Boolean);

}


// ======================================================
// END OF PART 3
// ======================================================

// ======================================================
// PART 4
// TEACHER DOCUMENT VALIDATION
// ======================================================


// ======================================================
// 39. DOCUMENT CONSTANTS
// ======================================================

export const maximumDocumentSizeMB = 5;

export const maximumDocumentSizeBytes =
  maximumDocumentSizeMB * 1024 * 1024;

export const maximumCertificates = 5;


// ======================================================
// 40. DOCUMENT MIME TYPE CONFIGURATION
// ======================================================

const pdfMimeTypes = [
  "application/pdf",
];

const imageMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const pdfExtensions = [
  "pdf",
];

const imageExtensions = [
  "jpg",
  "jpeg",
  "png",
  "webp",
];


// ======================================================
// 41. DOCUMENT VALIDATION RULES
// ======================================================

export const teacherDocumentRules = {

  resume: {

    label: "Resume / CV",

    required: false,

    maxFiles: 1,

    maxSize: maximumDocumentSizeBytes,

    extensions: [...pdfExtensions],

    mimeTypes: [...pdfMimeTypes],

    accept: ".pdf,application/pdf",

  },


  photo: {

    label: "Profile Photo",

    required: false,

    maxFiles: 1,

    maxSize: maximumDocumentSizeBytes,

    extensions: [...imageExtensions],

    mimeTypes: [...imageMimeTypes],

    accept:
      ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",

  },


  certificates: {

    label: "Certificates",

    required: false,

    maxFiles: maximumCertificates,

    maxSize: maximumDocumentSizeBytes,

    extensions: [
      ...pdfExtensions,
      ...imageExtensions,
    ],

    mimeTypes: [
      ...pdfMimeTypes,
      ...imageMimeTypes,
    ],

    accept:
      ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp",

  },

};


// ======================================================
// 42. FILE EXTENSION AND MIME MATCHING
// ======================================================

const extensionMimeTypes = {

  pdf: "application/pdf",

  jpg: "image/jpeg",

  jpeg: "image/jpeg",

  png: "image/png",

  webp: "image/webp",

};


export function getFileExtension(fileName) {

  if (typeof fileName !== "string") {

    return "";

  }

  const lastDot =
    fileName.lastIndexOf(".");

  if (
    lastDot <= 0 ||
    lastDot === fileName.length - 1
  ) {

    return "";

  }

  return fileName
    .slice(lastDot + 1)
    .toLowerCase();

}


// ======================================================
// 43. FILE SIZE DISPLAY
// ======================================================

export function formatTeacherFileSize(bytes) {

  if (
    !Number.isFinite(bytes) ||
    bytes < 0
  ) {

    return "";

  }

  if (bytes < 1024) {

    return `${bytes} B`;

  }

  if (bytes < 1024 * 1024) {

    return `${(bytes / 1024).toFixed(1)} KB`;

  }

  return `${(
    bytes / (1024 * 1024)
  ).toFixed(2)} MB`;

}


// ======================================================
// 44. SINGLE DOCUMENT VALIDATION
// ======================================================

export function validateTeacherDocument(
  field,
  file
) {

  if (
    !Object.hasOwn(
      teacherDocumentRules,
      field
    )
  ) {

    return "Invalid document category.";

  }

  const rule =
    teacherDocumentRules[field];

  if (
    file === null ||
    file === undefined
  ) {

    return rule.required
      ? `${rule.label} is required.`
      : "";

  }


  // Validate file metadata.

  if (
    typeof file !== "object" ||
    typeof file.name !== "string" ||
    !file.name.trim() ||
    typeof file.type !== "string" ||
    !Number.isSafeInteger(file.size)
  ) {

    return `Invalid ${rule.label} file.`;

  }


  // Reject empty files.

  if (file.size <= 0) {

    return `${rule.label} cannot be an empty file.`;

  }


  // Validate file size.

  if (file.size > rule.maxSize) {

    return `${rule.label} must not exceed ${maximumDocumentSizeMB} MB.`;

  }


  // Validate file extension.

  const extension =
    getFileExtension(file.name);

  if (
    !rule.extensions.includes(extension)
  ) {

    return `${rule.label} must use one of these formats: ${rule.extensions.join(", ").toUpperCase()}.`;

  }


  // Validate MIME type.

  const mimeType =
    file.type.toLowerCase();

  if (
    !rule.mimeTypes.includes(mimeType)
  ) {

    return `${rule.label} has an unsupported file type.`;

  }


  // Extension and MIME type must match.

  if (
    extensionMimeTypes[extension] !== mimeType
  ) {

    return `${rule.label} file extension does not match its file type.`;

  }

  return "";

}


// ======================================================
// 45. MULTIPLE CERTIFICATE VALIDATION
// ======================================================

export function validateTeacherCertificates(
  certificates = []
) {

  if (!Array.isArray(certificates)) {

    return "Invalid certificate selection.";

  }

  if (
    certificates.length >
    maximumCertificates
  ) {

    return `You can upload a maximum of ${maximumCertificates} certificates.`;

  }

  const selectedFiles = new Set();

  for (
    let index = 0;
    index < certificates.length;
    index++
  ) {

    const file = certificates[index];

    if (!file) {

      return `Certificate ${index + 1}: Invalid file.`;

    }

    const error =
      validateTeacherDocument(
        "certificates",
        file
      );

    if (error) {

      return `Certificate ${index + 1}: ${error}`;

    }

    const identity = JSON.stringify([
      file.name,
      file.size,
      file.type,
      file.lastModified ?? null,
    ]);

    if (selectedFiles.has(identity)) {

      return "The same certificate appears to have been selected more than once.";

    }

    selectedFiles.add(identity);

  }

  return "";

}


// ======================================================
// 46. COMPLETE DOCUMENT VALIDATION
// ======================================================

export function validateTeacherDocuments(
  documents = {}
) {

  if (
    !documents ||
    typeof documents !== "object" ||
    Array.isArray(documents)
  ) {

    return {
      _form: "Invalid document selection.",
    };

  }

  const errors = {};

  const resumeError =
    validateTeacherDocument(
      "resume",
      documents.resume
    );

  const photoError =
    validateTeacherDocument(
      "photo",
      documents.photo
    );

  const certificateError =
    validateTeacherCertificates(
      documents.certificates === undefined
        ? []
        : documents.certificates
    );

  if (resumeError) {

    errors.resume = resumeError;

  }

  if (photoError) {

    errors.photo = photoError;

  }

  if (certificateError) {

    errors.certificates = certificateError;

  }

  return errors;

}


// ======================================================
// 47. COMBINED APPLICATION AND DOCUMENT VALIDATION
// ======================================================

export function validateTeacherApplication(
  form,
  documents = {}
) {

  const applicationErrors =
    validateCompleteTeacherApplication(form);

  const documentErrors =
    validateTeacherDocuments(documents);

  return {
    ...applicationErrors,
    ...documentErrors,
  };

}


// ======================================================
// 48. TOTAL DOCUMENT COUNT
// ======================================================

export function getTeacherDocumentCount(
  documents = {}
) {

  let count = 0;

  if (documents.resume) {

    count++;

  }

  if (documents.photo) {

    count++;

  }

  if (Array.isArray(documents.certificates)) {

    count += documents.certificates.length;

  }

  return count;

}


// ======================================================
// END OF PART 4
// ======================================================

// ======================================================
// PART 5
// PAYLOAD NORMALIZATION AND BACKEND ERROR MAPPING
// ======================================================


// ======================================================
// 49. TEACHER APPLICATION PAYLOAD NORMALIZATION
// ======================================================

export function normalizeTeacherApplicationPayload(
  form
) {

  // Validate before normalizing.
  // Never silently convert invalid input into valid data.

  const errors =
    validateCompleteTeacherApplication(form);

  if (hasTeacherValidationErrors(errors)) {

    const error = new Error(
      "Please correct the teacher application fields."
    );

    error.fieldErrors = errors;

    throw error;

  }

  const isExperienced =
    form.experienceType === "Experienced";


  // Return only the expected 28 application fields.

  return {

    // Personal information

    fullName:
      trimText(form.fullName),

    dob:
      trimText(form.dob),

    gender:
      form.gender,

    mobile:
      trimText(form.mobile),

    email:
      trimText(form.email).toLowerCase(),

    address:
      trimText(form.address),

    city:
      trimText(form.city),

    state:
      trimText(form.state),

    pincode:
      trimText(form.pincode),


    // Educational qualification

    qualification:
      form.qualification,

    degree:
      trimText(form.degree),

    institution:
      trimText(form.institution),

    passingYear:
      trimText(form.passingYear),


    // Teaching experience

    experienceType:
      form.experienceType,

    experienceYears:
      isExperienced
        ? String(Number(form.experienceYears))
        : "",

    experienceDetails:
      isExperienced
        ? trimText(form.experienceDetails)
        : "",


    // Teaching preferences

    teachingMode:
      form.teachingMode,

    classes:
      sortSelectedOptions(
        form.classes,
        classOptions
      ),

    subjects:
      sortSelectedOptions(
        form.subjects,
        subjectOptions
      ),

    boards:
      sortSelectedOptions(
        form.boards,
        boardOptions
      ),

    competitiveExams:
      sortSelectedOptions(
        form.competitiveExams,
        examOptions
      ),


    // Location and availability

    preferredAreas:
      trimText(form.preferredAreas),

    availableDays:
      sortSelectedOptions(
        form.availableDays,
        dayOptions
      ),

    preferredTime:
      form.preferredTime ?? "",

    expectedFee:
      trimText(form.expectedFee),


    // Professional profile

    professionalProfile:
      trimText(form.professionalProfile),


    // Consent

    declaration:
      form.declaration === true,

    contactConsent:
      form.contactConsent === true,

  };

}


// ======================================================
// 50. MULTIPART FORM DATA BUILDER
// ======================================================

export function buildTeacherApplicationFormData(
  form,
  documents = {}
) {

  const errors =
    validateTeacherApplication(
      form,
      documents
    );

  if (hasTeacherValidationErrors(errors)) {

    const error = new Error(
      "Please correct the application and document fields."
    );

    error.fieldErrors = errors;

    throw error;

  }

  const payload =
    normalizeTeacherApplicationPayload(form);

  const formData = new FormData();


  // Application JSON payload.

  formData.append(
    "application",
    JSON.stringify(payload)
  );


  // Resume upload.

  if (documents.resume) {

    formData.append(
      "resume",
      documents.resume,
      documents.resume.name
    );

  }


  // Profile photo upload.

  if (documents.photo) {

    formData.append(
      "photo",
      documents.photo,
      documents.photo.name
    );

  }


  // Certificate uploads.

  if (Array.isArray(documents.certificates)) {

    for (const certificate of documents.certificates) {

      formData.append(
        "certificates",
        certificate,
        certificate.name
      );

    }

  }

  return formData;

}


// ======================================================
// 51. BACKEND FIELD NAME MAPPING
// ======================================================

const backendTeacherFieldAliases = {

  full_name: "fullName",

  date_of_birth: "dob",

  passing_year: "passingYear",

  experience_type: "experienceType",

  experience_years: "experienceYears",

  experience_details: "experienceDetails",

  teaching_mode: "teachingMode",

  classes_json: "classes",

  subjects_json: "subjects",

  boards_json: "boards",

  competitive_exams: "competitiveExams",

  competitive_exams_json: "competitiveExams",

  preferred_areas: "preferredAreas",

  available_days: "availableDays",

  available_days_json: "availableDays",

  preferred_time: "preferredTime",

  expected_fee: "expectedFee",

  professional_profile: "professionalProfile",

  contact_consent: "contactConsent",

};


// ======================================================
// 52. BACKEND ERROR FIELD RESOLUTION
// ======================================================

function resolveTeacherBackendField(path) {

  let fieldPath = "";

  if (Array.isArray(path)) {

    fieldPath = path.join(".");

  } else if (typeof path === "string") {

    fieldPath = path;

  }

  const parts = fieldPath
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean);

  if (parts[0] === "application") {

    parts.shift();

  }

  const field = parts[0];

  if (!field) {

    return "_form";

  }

  if (
    Object.hasOwn(
      backendTeacherFieldAliases,
      field
    )
  ) {

    return backendTeacherFieldAliases[field];

  }

  if (
    teacherApplicationFields.includes(field) ||
    [
      "resume",
      "photo",
      "certificates",
    ].includes(field)
  ) {

    return field;

  }

  return "_form";

}


// ======================================================
// 53. BACKEND VALIDATION ERROR MAPPING
// ======================================================

export function mapTeacherBackendValidationErrors(
  response
) {

  const errors = {};

  const details = Array.isArray(response)
    ? response
    : Array.isArray(response?.errors)
      ? response.errors
      : [];


  for (const issue of details) {

    if (
      !issue ||
      typeof issue !== "object"
    ) {

      continue;

    }

    const field =
      resolveTeacherBackendField(
        issue.field ?? issue.path
      );

    const message =
      typeof issue.message === "string" &&
      issue.message.trim()
        ? issue.message.trim()
        : "Please check the submitted value.";


    // Keep the first error for each field.

    if (!Object.hasOwn(errors, field)) {

      errors[field] = message;

    }

  }


  // Preserve general backend error if no field errors.

  if (
    Object.keys(errors).length === 0 &&
    typeof response?.message === "string" &&
    response.message.trim()
  ) {

    errors._form = response.message.trim();

  }

  return errors;

}


// ======================================================
// 54. APPLICATION SUMMARY BUILDER
// ======================================================

export function buildTeacherApplicationSummary(
  form
) {

  const payload =
    normalizeTeacherApplicationPayload(form);

  return {

    fullName:
      payload.fullName,

    qualification:
      payload.qualification,

    degree:
      payload.degree,

    experienceType:
      payload.experienceType,

    experienceYears:
      payload.experienceYears,

    teachingMode:
      payload.teachingMode,

    classes:
      [...payload.classes],

    subjects:
      [...payload.subjects],

    city:
      payload.city,

    state:
      payload.state,

  };

}


// ======================================================
// 55. APPLICATION COMPLETION PERCENTAGE
// ======================================================

export function getTeacherApplicationProgress(
  form
) {

  const requiredFields = [

    "fullName",
    "dob",
    "gender",
    "mobile",
    "email",
    "address",
    "city",
    "state",
    "pincode",

    "qualification",
    "degree",
    "institution",
    "passingYear",

    "experienceType",

    "teachingMode",
    "classes",
    "subjects",

    "declaration",
    "contactConsent",

  ];

  if (
    form?.experienceType === "Experienced"
  ) {

    requiredFields.push(
      "experienceYears",
      "experienceDetails"
    );

  }

  const completedFields =
    requiredFields.filter(
      (field) =>
        !validateTeacherApplicationField(
          field,
          form || {}
        )
    ).length;

  return {

    completed: completedFields,

    total: requiredFields.length,

    percentage: Math.round(
      (
        completedFields /
        requiredFields.length
      ) * 100
    ),

  };

}


// ======================================================
// END OF PART 5
// ======================================================

// ======================================================
// PART 6
// FINAL UTILITY CONFIGURATION AND SUBMISSION HELPERS
// ======================================================


// ======================================================
// 56. COMPLETE TEACHER SUBMISSION PREPARATION
// ======================================================

export function prepareTeacherApplicationSubmission(
  form,
  documents = {}
) {

  const errors =
    validateTeacherApplication(
      form,
      documents
    );

  if (hasTeacherValidationErrors(errors)) {

    return {

      success: false,

      errors,

      firstInvalidField:
        getFirstInvalidTeacherField(errors),

      payload: null,

      formData: null,

    };

  }

  const payload =
    normalizeTeacherApplicationPayload(form);

  const formData =
    buildTeacherApplicationFormData(
      payload,
      documents
    );

  return {

    success: true,

    errors: {},

    firstInvalidField: null,

    payload,

    formData,

    summary:
      buildTeacherApplicationSummary(payload),

    documentCount:
      getTeacherDocumentCount(documents),

  };

}


// ======================================================
// 57. TEACHER APPLICATION FIELD RESET
// ======================================================

export function resetTeacherApplicationField(
  form,
  field
) {

  if (
    !teacherApplicationFields.includes(field)
  ) {

    return { ...form };

  }

  const initialForm =
    createInitialTeacherApplicationForm();

  const updatedForm = {

    ...form,

    [field]: initialForm[field],

  };

  if (field === "experienceType") {

    updatedForm.experienceYears = "";

    updatedForm.experienceDetails = "";

  }

  return updatedForm;

}


// ======================================================
// 58. TEACHER EXPERIENCE TYPE UPDATE
// ======================================================

export function updateTeacherExperienceType(
  form,
  experienceType
) {

  const updatedForm = {

    ...form,

    experienceType,

  };

  if (experienceType === "Fresher") {

    updatedForm.experienceYears = "";

    updatedForm.experienceDetails = "";

  }

  return updatedForm;

}


// ======================================================
// 59. TEACHER MULTIPLE SELECTION UPDATE
// ======================================================

export function toggleTeacherSelection(
  form,
  field,
  option
) {

  if (
    !Object.hasOwn(
      teacherSelectionRules,
      field
    )
  ) {

    return { ...form };

  }

  const rule =
    teacherSelectionRules[field];

  if (!rule.options.includes(option)) {

    return { ...form };

  }

  const currentValues =
    Array.isArray(form[field])
      ? form[field]
      : [];

  const nextValues =
    currentValues.includes(option)
      ? currentValues.filter(
          (value) => value !== option
        )
      : [...currentValues, option];

  return {

    ...form,

    [field]:
      sortSelectedOptions(
        nextValues,
        rule.options
      ),

  };

}


// ======================================================
// 60. TEACHER APPLICATION UTILITY INFORMATION
// ======================================================

export const teacherValidationUtilityInfo =
  Object.freeze({

    name:
      "BRHT Teacher Application Validation Utility",

    version:
      "1.0.0",

    totalFields:
      teacherApplicationFields.length,

    minimumAge:
      minimumTeacherAge,

    maximumDocumentSizeMB:
      maximumDocumentSizeMB,

    maximumCertificates:
      maximumCertificates,

    timeZone:
      "Asia/Kolkata",

  });


// ======================================================
// END OF PART 6
// ======================================================


// ======================================================
// END OF TEACHER APPLICATION FRONTEND VALIDATION UTILITY
// ======================================================