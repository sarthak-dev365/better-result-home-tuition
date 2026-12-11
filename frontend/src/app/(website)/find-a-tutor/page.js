
"use client";

import { useEffect, useRef, useState } from "react";

import {
  BookOpen,
  GraduationCap,
  UserRound,
  Phone,
  Mail,
  MapPin,
  House,
  Laptop,
  CalendarDays,
  Clock3,
  Wallet,
  Languages,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  Copy,
  PlusCircle,
} from "lucide-react";

import "@/styles/pages/find-a-tutor.css";

// ======================================================
// 1. FORM CONFIGURATION
// ======================================================

const classOptions = Array.from(
  { length: 12 },
  (_, index) => `Class ${index + 1}`
);

const boardOptions = [
  "CBSE",
  "ICSE",
  "State Board",
  "IB",
  "IGCSE",
  "Other",
];

const mediumOptions = [
  "English",
  "Hindi",
  "English & Hindi",
  "Other",
];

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

const dayOptions = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const tuitionOptions = [
  {
    value: "Home Tuition",
    label: "Home Tuition",
    detail: "Tutor visits your home",
    icon: House,
  },
  {
    value: "Online Tuition",
    label: "Online Tuition",
    detail: "Learn from anywhere",
    icon: Laptop,
  },
  {
    value: "Both",
    label: "Both Options",
    detail: "Open to either option",
    icon: GraduationCap,
  },
];

const genderOptions = [
  "No Preference",
  "Male",
  "Female",
];

const languageOptions = [
  "English & Hindi",
  "English",
  "Hindi",
  "Other",
];

const timeOptions = [
  "Flexible",
  "Morning",
  "Afternoon",
  "Evening",
];

const durationOptions = [
  "1 Hour",
  "1.5 Hours",
  "2 Hours",
  "Discuss with us",
];

const contactOptions = [
  "WhatsApp",
  "Phone",
  "Email",
];

const budgetOptions = [
  "Discuss with us",
  "Under \u20b92,000",
  "\u20b92,000 \u2013 \u20b94,000",
  "\u20b94,000 \u2013 \u20b96,000",
  "\u20b96,000 \u2013 \u20b910,000",
  "Above \u20b910,000",
];

const WHATSAPP_NUMBER = "917037374833";

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

const PINCODE_PATTERN = /^[1-9]\d{5}$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// ======================================================
// 2. INITIAL FORM STATE
// ======================================================

const initialForm = {
  studentName: "",
  studentClass: "",
  board: "",
  medium: "",
  subjects: [],
  otherSubject: "",
  learningGoal: "",
  tuitionType: "",
  preferredTutorGender: "No Preference",
  teachingLanguage: "English & Hindi",
  preferredDays: [],
  preferredTime: "Flexible",
  classDuration: "1 Hour",
  parentName: "",
  mobile: "",
  whatsappNumber: "",
  parentEmail: "",
  preferredContact: "WhatsApp",
  city: "",
  state: "",
  area: "",
  pincode: "",
  fullAddress: "",
  budget: "Discuss with us",
  specialRequirements: "",
};

const fieldOrder = Object.keys(initialForm);


// ======================================================
// 3. FRONTEND VALIDATION
// ======================================================

function validateForm(form) {
  const errors = {};

  const checkText = (field, label, min, max) => {
    const value = form[field].trim();

    if (value.length < min) {
      errors[field] =
        `${label} must contain at least ${min} characters.`;
    } else if (value.length > max) {
      errors[field] =
        `${label} cannot exceed ${max} characters.`;
    }
  };

  const checkChoice = (
    field,
    options,
    message,
    optional = false
  ) => {
    if (optional && !form[field]) return;

    if (!options.includes(form[field])) {
      errors[field] = message;
    }
  };

  checkText("studentName", "Student name", 2, 80);

  checkChoice(
    "studentClass",
    classOptions,
    "Please select a valid class."
  );

  checkChoice(
    "board",
    boardOptions,
    "Please select a valid education board.",
    true
  );

  checkChoice(
    "medium",
    mediumOptions,
    "Please select a valid medium.",
    true
  );

  if (
    form.subjects.length === 0 ||
    form.subjects.some(
      (subject) => !subjectOptions.includes(subject)
    ) ||
    new Set(form.subjects).size !== form.subjects.length
  ) {
    errors.subjects =
      "Please select at least one valid subject without duplicates.";
  }

  if (form.subjects.includes("Other")) {
    checkText("otherSubject", "Other subject", 2, 100);
  }

  checkText("learningGoal", "Learning goal", 0, 500);

  checkChoice(
    "tuitionType",
    tuitionOptions.map((item) => item.value),
    "Please select your preferred tuition type."
  );

  checkChoice(
    "preferredTutorGender",
    genderOptions,
    "Please select a valid tutor preference."
  );

  checkChoice(
    "teachingLanguage",
    languageOptions,
    "Please select a valid teaching language."
  );

  if (
    form.preferredDays.some(
      (day) => !dayOptions.includes(day)
    ) ||
    new Set(form.preferredDays).size !==
      form.preferredDays.length
  ) {
    errors.preferredDays =
      "Please select valid preferred days.";
  }

  checkChoice(
    "preferredTime",
    timeOptions,
    "Please select a valid time."
  );

  checkChoice(
    "classDuration",
    durationOptions,
    "Please select a valid class duration."
  );

  checkText("parentName", "Parent name", 0, 100);

  if (!MOBILE_PATTERN.test(form.mobile.trim())) {
    errors.mobile =
      "Please enter a valid 10-digit Indian mobile number.";
  }

  if (
    form.whatsappNumber.trim() &&
    !MOBILE_PATTERN.test(form.whatsappNumber.trim())
  ) {
    errors.whatsappNumber =
      "Please enter a valid 10-digit WhatsApp number.";
  }

  const email = form.parentEmail.trim();

  if (form.preferredContact === "Email" && !email) {
    errors.parentEmail =
      "Email is required when Email is your preferred contact method.";
  } else if (
    email &&
    (email.length > 191 || !EMAIL_PATTERN.test(email))
  ) {
    errors.parentEmail =
      "Please enter a valid email address.";
  }

  checkChoice(
    "preferredContact",
    contactOptions,
    "Please select a valid contact method."
  );

  checkText("city", "City", 2, 100);

  checkText("state", "State", 0, 100);

  checkText("area", "Area", 0, 150);

  if (
    form.pincode.trim() &&
    !PINCODE_PATTERN.test(form.pincode.trim())
  ) {
    errors.pincode =
      "Please enter a valid 6-digit PIN code.";
  }

  checkText("fullAddress", "Full address", 0, 500);

  checkChoice(
    "budget",
    budgetOptions,
    "Please select a valid monthly budget."
  );

  checkText(
    "specialRequirements",
    "Special requirements",
    0,
    1000
  );

  return errors;
}


// ======================================================
// 4. NORMALIZE REQUEST PAYLOAD
// ======================================================

function prepareRequestData(form) {
  const data = Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      typeof value === "string"
        ? value.trim()
        : value,
    ])
  );

  const subjects = data.subjects.includes("All Subjects")
    ? [
        "All Subjects",
        ...(data.subjects.includes("Other")
          ? ["Other"]
          : []),
      ]
    : [...data.subjects];

  return {
    ...data,

    subjects,

    otherSubject: subjects.includes("Other")
      ? data.otherSubject
      : "",

    preferredDays: dayOptions.filter(
      (day) => data.preferredDays.includes(day)
    ),

    parentEmail: data.parentEmail.toLowerCase(),

    subject: subjects[0],

    location: [data.city, data.area]
      .filter(Boolean)
      .join(", ")
      .slice(0, 100),
  };
}


// ======================================================
// 5. REUSABLE FORM SECTION
// ======================================================

function FormSection({
  number,
  icon: Icon,
  title,
  description,
  children,
}) {
  return (
    <section className="ft-section">
      <div className="ft-section-heading">
        <div className="ft-section-icon">
          <Icon size={21} aria-hidden="true" />
        </div>

        <div>
          <span className="ft-section-number">
            SECTION {number}
          </span>

          <h2>{title}</h2>

          {description && <p>{description}</p>}
        </div>
      </div>

      <div className="ft-section-content">
        {children}
      </div>
    </section>
  );
}


// ======================================================
// 6. REUSABLE FIELD WRAPPER
// ======================================================

function Field({
  name,
  label,
  required = false,
  hint,
  error,
  children,
  group = false,
  className = "",
}) {
  const fieldId = `ft-${name}`;

  const labelContent = (
    <>
      {label}

      {required && (
        <span className="ft-required"> *</span>
      )}
    </>
  );

  return (
    <div
      className={[
        "ft-field",
        className,
        error ? "ft-field-invalid" : "",
      ].filter(Boolean).join(" ")}
      data-field={name}
      role={group ? "group" : undefined}
      aria-labelledby={
        group ? `${fieldId}-label` : undefined
      }
      aria-describedby={
        group
          ? [
              hint ? `${fieldId}-hint` : "",
              error ? `${fieldId}-error` : "",
            ].filter(Boolean).join(" ") || undefined
          : undefined
      }
    >
      {group ? (
        <div
          id={`${fieldId}-label`}
          className="ft-label"
        >
          {labelContent}
        </div>
      ) : (
        <label
          htmlFor={fieldId}
          className="ft-label"
        >
          {labelContent}
        </label>
      )}

      {children}

      {hint && (
        <small
          id={`${fieldId}-hint`}
          className="ft-hint"
        >
          {hint}
        </small>
      )}

      {error && (
        <small
          id={`${fieldId}-error`}
          className="ft-field-error"
        >
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </small>
      )}
    </div>
  );
}


// ======================================================
// 7. REUSABLE STANDARD INPUT
// ======================================================

function InputField({
  name,
  label,
  value,
  onChange,
  error,
  required = false,
  hint,
  className = "",
  phone = false,
  normalize,
  ...inputProps
}) {
  const input = (
    <input
      {...inputProps}
      id={`ft-${name}`}
      name={name}
      value={value}
      required={required}
      aria-invalid={Boolean(error)}
      aria-describedby={
        [
          hint ? `ft-${name}-hint` : "",
          error ? `ft-${name}-error` : "",
        ].filter(Boolean).join(" ") || undefined
      }
      onChange={(event) => {
        const nextValue = event.target.value;

        onChange(
          name,
          normalize
            ? normalize(nextValue)
            : nextValue
        );
      }}
    />
  );

  return (
    <Field
      name={name}
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={className}
    >
      {phone ? (
        <div className="ft-phone-input">
          <span>+91</span>
          {input}
        </div>
      ) : (
        input
      )}
    </Field>
  );
}


// ======================================================
// 8. REUSABLE SELECT FIELD
// ======================================================

function SelectField({
  name,
  label,
  value,
  options,
  placeholder,
  onChange,
  error,
  required = false,
  className = "",
}) {
  return (
    <Field
      name={name}
      label={label}
      required={required}
      error={error}
      className={className}
    >
      <select
        id={`ft-${name}`}
        name={name}
        value={value}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `ft-${name}-error` : undefined
        }
        onChange={(event) =>
          onChange(name, event.target.value)
        }
      >
        {placeholder && (
          <option value="">
            {placeholder}
          </option>
        )}

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Field>
  );
}


// ======================================================
// 9. REUSABLE TEXTAREA FIELD
// ======================================================

function TextareaField({
  name,
  label,
  value,
  onChange,
  error,
  hint,
  className = "",
  ...textareaProps
}) {
  return (
    <Field
      name={name}
      label={label}
      error={error}
      hint={hint}
      className={className}
    >
      <textarea
        {...textareaProps}
        id={`ft-${name}`}
        name={name}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={
          [
            hint ? `ft-${name}-hint` : "",
            error ? `ft-${name}-error` : "",
          ].filter(Boolean).join(" ") || undefined
        }
        onChange={(event) =>
          onChange(name, event.target.value)
        }
      />
    </Field>
  );
}


// ======================================================
// 10. SUCCESS PANEL
// ======================================================

function SuccessPanel({
  request,
  onReset,
  panelRef,
}) {
  const [copyStatus, setCopyStatus] = useState("");

  const whatsappMessage = [
    "Hello Better Result Home Tuition Team,",
    "",
    "I have submitted a tutor request.",
    `Request ID: ${request.id}`,
    "",
    "Please help me with the next steps.",
    "Thank you.",
  ].join("\n");

  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=` +
    encodeURIComponent(whatsappMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(request.id);

      setCopyStatus("Reference ID copied!");
    } catch {
      setCopyStatus(
        "Unable to copy automatically. Please select and copy the reference ID."
      );
    }
  };

  return (
    <section
      className="ft-form-card ft-success-panel"
      ref={panelRef}
      tabIndex={-1}
      aria-labelledby="ft-success-title"
    >
      <div className="ft-success-icon">
        <CheckCircle2 size={42} aria-hidden="true" />
      </div>

      <span className="ft-success-kicker">
        REQUEST RECEIVED
      </span>

      <h2 id="ft-success-title">
        Your Tutor Request Has Been Submitted!
      </h2>

      <p className="ft-success-description">
        Thank you for choosing Better Result Home Tuition.
        Our team will review your requirements and contact
        you using the details you provided.
      </p>

      <div className="ft-reference-box">
        <span className="ft-reference-label">
          Your Request Reference ID
        </span>

        <strong className="ft-reference-id">
          {request.id}
        </strong>

        <button
          type="button"
          className="ft-copy-button"
          onClick={handleCopy}
        >
          <Copy size={16} aria-hidden="true" />
          Copy Reference ID
        </button>

        <small
          className="ft-copy-status"
          role="status"
          aria-live="polite"
        >
          {copyStatus}
        </small>
      </div>

      <div className="ft-success-summary">
        <div>
          <span>Class / Grade</span>
          <strong>{request.studentClass}</strong>
        </div>

        <div>
          <span>Tuition Type</span>
          <strong>{request.tuitionType}</strong>
        </div>

        <div>
          <span>Subjects</span>
          <strong>{request.subjects.join(", ")}</strong>
        </div>

        <div>
          <span>Request Status</span>
          <strong>Received — Awaiting Review</strong>
        </div>
      </div>

      <div className="ft-next-steps">
        <h3>What happens next?</h3>

        <div>
          <span>01</span>
          <p>Our team reviews your tuition requirements.</p>
        </div>

        <div>
          <span>02</span>
          <p>We contact you to discuss suitable tutor options.</p>
        </div>

        <div>
          <span>03</span>
          <p>We help you with the next steps for your tuition.</p>
        </div>
      </div>

      <div className="ft-success-actions">
        <a
          className="ft-whatsapp-button"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={20} aria-hidden="true" />
          Follow Up on WhatsApp
          <ArrowRight size={18} aria-hidden="true" />
        </a>

        <button
          type="button"
          className="ft-submit-button ft-new-request-button"
          onClick={onReset}
        >
          <PlusCircle size={19} aria-hidden="true" />
          Submit Another Request
        </button>
      </div>

      <p className="ft-success-privacy">
        <ShieldCheck size={16} aria-hidden="true" />
        Keep your reference ID for future communication.
        Your full form details are not included in the
        WhatsApp message.
      </p>
    </section>
  );
}


// ======================================================
// 11. MAIN FIND A TUTOR PAGE
// ======================================================

export default function FindATutorPage() {
  const [form, setForm] = useState(initialForm);

  const [errors, setErrors] = useState({});

  const [errorMessage, setErrorMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [successData, setSuccessData] = useState(null);

  const [focusField, setFocusField] = useState(null);

  const submissionLock = useRef(false);

  const formRef = useRef(null);

  const successPanelRef = useRef(null);

  const formIntroRef = useRef(null);

  const errorSummaryRef = useRef(null);


  // ====================================================
  // 12. ACCESSIBLE ERROR & SUCCESS FOCUS
  // ====================================================

  useEffect(() => {
    if (!focusField) return;

    const wrapper = Array.from(
      formRef.current?.querySelectorAll("[data-field]") || []
    ).find(
      (element) =>
        element.dataset.field === focusField
    );

    const control = wrapper?.querySelector(
      "input:not(:disabled), select:not(:disabled), textarea:not(:disabled)"
    );

    if (control) {
      control.focus({ preventScroll: true });

      wrapper.scrollIntoView({
        behavior: "auto",
        block: "center",
      });
    } else {
      errorSummaryRef.current?.focus();
    }

    queueMicrotask(() => setFocusField(""));
  }, [focusField, isSubmitting]);


  useEffect(() => {
    if (successData) {
      successPanelRef.current?.focus({
        preventScroll: true,
      });

      successPanelRef.current?.scrollIntoView({
        behavior: "auto",
        block: "start",
      });
    }
  }, [successData]);


  // ====================================================
  // 13. FORM FIELD UPDATE
  // ====================================================

  const clearFieldError = (...fields) => {
    setErrors((previous) => {
      const updated = { ...previous };

      fields.forEach((field) => {
        delete updated[field];
      });

      return updated;
    });

    setErrorMessage("");
  };


  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (field === "preferredContact") {
      clearFieldError(field, "parentEmail");
    } else {
      clearFieldError(field);
    }
  };


  // ====================================================
  // 14. SUBJECT & SCHEDULE SELECTION
  // ====================================================

  const toggleArrayValue = (field, value) => {
    setForm((previous) => {
      const current = previous[field];

      let updated = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];

      if (field === "subjects") {
        if (
          value === "All Subjects" &&
          updated.includes("All Subjects")
        ) {
          updated = updated.filter(
            (item) =>
              item === "All Subjects" ||
              item === "Other"
          );
        } else if (
          value !== "Other" &&
          value !== "All Subjects" &&
          updated.includes(value)
        ) {
          updated = updated.filter(
            (item) => item !== "All Subjects"
          );
        }

        return {
          ...previous,
          subjects: updated,
          otherSubject: updated.includes("Other")
            ? previous.otherSubject
            : "",
        };
      }

      return {
        ...previous,
        [field]: updated,
      };
    });

    clearFieldError(
      field,
      ...(field === "subjects" ? ["otherSubject"] : [])
    );
  };


  // ====================================================
  // 15. ERROR HANDLING
  // ====================================================

  const showValidationErrors = (fieldErrors, message) => {
    setErrors(fieldErrors);

    setErrorMessage(message);

    const firstField = fieldOrder.find(
      (field) => fieldErrors[field]
    );

    if (firstField) {
      setFocusField(firstField);
    } else {
      setFocusField("__summary__");
    }
  };


  // ====================================================
  // 16. API FORM SUBMISSION
  // ====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submissionLock.current || successData) {
      return;
    }

    setErrorMessage("");
    setErrors({});

    const validationErrors = validateForm(form);

    if (Object.keys(validationErrors).length > 0) {
      showValidationErrors(
        validationErrors,
        "Please check the highlighted fields before submitting."
      );

      return;
    }

    submissionLock.current = true;

    setIsSubmitting(true);

    const requestData = prepareRequestData(form);

    try {
      const response = await fetch("/api/tutor-requests", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(requestData),
      });

      const result = await response
        .json()
        .catch(() => null);

      if (response.status === 400) {
        const serverErrors = {};

        if (Array.isArray(result?.errors)) {
          result.errors.forEach((issue) => {
            const field =
              typeof issue.field === "string"
                ? issue.field.split(".")[0]
                : "";

            if (
              fieldOrder.includes(field) &&
              typeof issue.message === "string" &&
              !serverErrors[field]
            ) {
              serverErrors[field] = issue.message;
            }
          });
        }

        showValidationErrors(
          serverErrors,
          "Please check the submitted details and try again."
        );

        return;
      }

      if (response.status === 429) {
        setErrorMessage(
          "Too many requests. Please wait a few minutes before trying again."
        );

        setFocusField("__summary__");

        return;
      }

      if (
        response.status !== 201 ||
        result?.success !== true ||
        typeof result?.request?.id !== "string" ||
        !result.request.id.trim()
      ) {
        setErrorMessage(
          "We could not confirm your submission. Please contact our team before submitting again to avoid duplicate requests."
        );

        setFocusField("__summary__");

        return;
      }

      setSuccessData({
        id: result.request.id,
        studentClass: requestData.studentClass,
        tuitionType: requestData.tuitionType,
        subjects: requestData.subjects,
      });

      setForm(initialForm);

      setErrors({});

      setErrorMessage("");

    } catch {
      setErrorMessage(
        "A connection problem occurred. Your submission may have been received. Please contact our team before trying again."
      );

      setFocusField("__summary__");

    } finally {
      submissionLock.current = false;

      setIsSubmitting(false);
    }
  };


  // ====================================================
  // 17. START ANOTHER REQUEST
  // ====================================================

  const resetForm = () => {
    if (submissionLock.current) return;

    setForm(initialForm);

    setErrors({});

    setErrorMessage("");

    setFocusField("");

    setSuccessData(null);

    setIsSubmitting(false);

    formIntroRef.current?.focus({
      preventScroll: true,
    });

    formIntroRef.current?.scrollIntoView({
      behavior: "auto",
      block: "start",
    });
  };


  // ====================================================
  // 18. REUSABLE FIELD PROPERTIES
  // ====================================================

  const fieldProps = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: updateField,
  });


  const groupInputProps = (name) => ({
    name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name]
      ? `ft-${name}-error`
      : undefined,
  });


  const normalizeMobile = (value) =>
    value.replace(/\D/g, "").slice(0, 10);

  const normalizePincode = (value) =>
    value.replace(/\D/g, "").slice(0, 6);


  // ====================================================
  // 19. PAGE RENDER
  // ====================================================

  return (
    <main className="ft-page">

      {/* ================================================
          HERO SECTION
      ================================================ */}

      <section className="ft-hero">
        <div
          className="ft-hero-decoration ft-hero-decoration-one"
          aria-hidden="true"
        />

        <div
          className="ft-hero-decoration ft-hero-decoration-two"
          aria-hidden="true"
        />

        <div className="ft-container ft-hero-inner">
          <div className="ft-hero-copy">

            <span className="ft-eyebrow">
              <GraduationCap size={16} aria-hidden="true" />
              PERSONALIZED HOME & ONLINE TUITION
            </span>

            <h1>
              Find the Right Tutor.
              <span> Make Learning Better.</span>
            </h1>

            <p>
              Tell us about your learning needs. Share your
              preferences and our team will help you find
              a suitable tutor.
            </p>

            <div className="ft-hero-points">
              <span>
                <CheckCircle2 size={17} />
                Personalized tutor matching
              </span>

              <span>
                <CheckCircle2 size={17} />
                Home and online options
              </span>

              <span>
                <CheckCircle2 size={17} />
                Easy enquiry process
              </span>
            </div>
          </div>

          <div className="ft-hero-card">
            <div className="ft-hero-card-icon">
              <BookOpen size={27} />
            </div>

            <strong>
              Every student learns differently.
            </strong>

            <p>
              Share your requirements so we can understand
              what works best for you.
            </p>

            <div className="ft-hero-card-bottom">
              <ShieldCheck size={17} />

              <span>
                Your details are used to respond to
                your enquiry.
              </span>
            </div>
          </div>
        </div>
      </section>


      {/* ================================================
          FORM AREA
      ================================================ */}

      <section className="ft-form-area">
        <div className="ft-container">

          <div
            className="ft-form-intro"
            ref={formIntroRef}
            tabIndex={-1}
          >
            <span className="ft-form-kicker">
              {successData
                ? "TUTOR REQUEST CONFIRMATION"
                : "TUTOR REQUEST FORM"}
            </span>

            <h2>
              {successData
                ? "Thank you for your request"
                : "Let’s find your ideal tutor"}
            </h2>

            <p>
              {successData
                ? "Your request has been received by our system."
                : "Fill in the details below. Fields marked with * are required."}
            </p>
          </div>


          {successData ? (

            <SuccessPanel
              request={successData}
              onReset={resetForm}
              panelRef={successPanelRef}
            />

          ) : (

            <form
              className="ft-form-card"
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
            >

              {errorMessage && (
                <div
                  className="ft-feedback ft-feedback-error ft-error-summary"
                  role="alert"
                  ref={errorSummaryRef}
                  tabIndex={-1}
                >
                  <AlertCircle size={20} />

                  <div>
                    <strong>{errorMessage}</strong>

                    {Object.keys(errors).length > 0 && (
                      <span>
                        {Object.keys(errors).length} field(s)
                        require your attention.
                      </span>
                    )}
                  </div>
                </div>
              )}

              <fieldset
                className="ft-form-fields"
                disabled={isSubmitting}
              >

                {/* ======================================
                    SECTION 01 — STUDENT DETAILS
                ====================================== */}

                <FormSection
                  number="01"
                  icon={UserRound}
                  title="Student Details"
                  description="First, tell us who needs tuition."
                >
                  <div className="ft-grid ft-grid-two">

                    <InputField
                      {...fieldProps("studentName")}
                      label="Student Full Name"
                      type="text"
                      placeholder="Enter student's name"
                      minLength={2}
                      maxLength={80}
                      autoComplete="off"
                      required
                    />

                    <SelectField
                      {...fieldProps("studentClass")}
                      label="Class / Grade"
                      options={classOptions}
                      placeholder="Select class"
                      required
                    />

                    <SelectField
                      {...fieldProps("board")}
                      label="Education Board"
                      options={boardOptions}
                      placeholder="Select board (optional)"
                    />

                    <SelectField
                      {...fieldProps("medium")}
                      label="Preferred Medium"
                      options={mediumOptions}
                      placeholder="Select medium (optional)"
                    />

                  </div>
                </FormSection>


                {/* ======================================
                    SECTION 02 — SUBJECTS
                ====================================== */}

                <FormSection
                  number="02"
                  icon={BookOpen}
                  title="Subjects & Learning Needs"
                  description="Select one or more subjects you need help with."
                >

                  <Field
                    name="subjects"
                    label="Select Subjects"
                    hint="You can select multiple subjects or choose All Subjects."
                    error={errors.subjects}
                    required
                    group
                  >
                    <div className="ft-choice-grid">

                      {subjectOptions.map((item) => (
                        <label
                          key={item}
                          className={`ft-check-card ${
                            form.subjects.includes(item)
                              ? "is-selected"
                              : ""
                          }`}
                        >
                          <input
                            {...groupInputProps("subjects")}
                            type="checkbox"
                            value={item}
                            checked={form.subjects.includes(item)}
                            onChange={() =>
                              toggleArrayValue("subjects", item)
                            }
                          />

                          <span
                            className="ft-custom-check"
                            aria-hidden="true"
                          >
                            <CheckCircle2 size={15} />
                          </span>

                          <span>{item}</span>
                        </label>
                      ))}

                    </div>
                  </Field>

                  {form.subjects.includes("Other") && (
                    <InputField
                      {...fieldProps("otherSubject")}
                      label="Please specify the subject"
                      type="text"
                      placeholder="Enter subject name"
                      minLength={2}
                      maxLength={100}
                      className="ft-field-spaced"
                      required
                    />
                  )}

                  <TextareaField
                    {...fieldProps("learningGoal")}
                    label="Learning Goal / What help is needed?"
                    className="ft-field-spaced"
                    rows={3}
                    maxLength={500}
                    placeholder="For example: concept clarity, homework support, exam preparation..."
                    hint={`${form.learningGoal.length}/500 characters`}
                  />

                </FormSection>


                {/* ======================================
                    SECTION 03 — TUITION PREFERENCES
                ====================================== */}

                <FormSection
                  number="03"
                  icon={GraduationCap}
                  title="Tuition Preferences"
                  description="Choose the type of tuition and tutor preferences."
                >

                  <Field
                    name="tuitionType"
                    label="Preferred Tuition Type"
                    error={errors.tuitionType}
                    required
                    group
                  >
                    <div className="ft-mode-grid">

                      {tuitionOptions.map(
                        ({
                          value,
                          label,
                          detail,
                          icon: Icon,
                        }) => (
                          <label
                            key={value}
                            className={`ft-mode-card ${
                              form.tuitionType === value
                                ? "is-selected"
                                : ""
                            }`}
                          >
                            <input
                              {...groupInputProps("tuitionType")}
                              type="radio"
                              value={value}
                              checked={form.tuitionType === value}
                              onChange={(event) =>
                                updateField(
                                  "tuitionType",
                                  event.target.value
                                )
                              }
                              required
                            />

                            <Icon size={23} />

                            <strong>{label}</strong>

                            <small>{detail}</small>
                          </label>
                        )
                      )}

                    </div>
                  </Field>

                  <div className="ft-grid ft-grid-two ft-field-spaced">

                    <SelectField
                      {...fieldProps("preferredTutorGender")}
                      label="Preferred Tutor Gender"
                      options={genderOptions}
                    />

                    <SelectField
                      {...fieldProps("teachingLanguage")}
                      label={
                        <>
                          <Languages size={15} />
                          Teaching Language
                        </>
                      }
                      options={languageOptions}
                    />

                  </div>
                </FormSection>


                {/* ======================================
                    SECTION 04 — PREFERRED SCHEDULE
                ====================================== */}

                <FormSection
                  number="04"
                  icon={CalendarDays}
                  title="Preferred Schedule"
                  description="Let us know when the student is available."
                >

                  <Field
                    name="preferredDays"
                    label="Preferred Days"
                    error={errors.preferredDays}
                    group
                  >
                    <div className="ft-days-grid">

                      {dayOptions.map((day) => (
                        <label
                          key={day}
                          className={`ft-day-chip ${
                            form.preferredDays.includes(day)
                              ? "is-selected"
                              : ""
                          }`}
                        >
                          <input
                            {...groupInputProps("preferredDays")}
                            type="checkbox"
                            value={day}
                            aria-label={day}
                            checked={form.preferredDays.includes(day)}
                            onChange={() =>
                              toggleArrayValue(
                                "preferredDays",
                                day
                              )
                            }
                          />

                          {day.slice(0, 3)}
                        </label>
                      ))}

                    </div>
                  </Field>

                  <div className="ft-grid ft-grid-two ft-field-spaced">

                    <SelectField
                      {...fieldProps("preferredTime")}
                      label={
                        <>
                          <Clock3 size={15} />
                          Preferred Time
                        </>
                      }
                      options={timeOptions}
                    />

                    <SelectField
                      {...fieldProps("classDuration")}
                      label="Class Duration"
                      options={durationOptions}
                    />

                  </div>
                </FormSection>


                {/* ======================================
                    SECTION 05 — PARENT & CONTACT
                ====================================== */}

                <FormSection
                  number="05"
                  icon={Phone}
                  title="Parent & Contact Details"
                  description="Share contact details so our team can get in touch."
                >
                  <div className="ft-grid ft-grid-two">

                    <InputField
                      {...fieldProps("parentName")}
                      label="Parent / Guardian Name"
                      type="text"
                      placeholder="Parent or guardian name"
                      maxLength={100}
                      autoComplete="name"
                    />

                    <InputField
                      {...fieldProps("mobile")}
                      label="Parent Mobile Number"
                      type="tel"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      autoComplete="tel-national"
                      normalize={normalizeMobile}
                      hint="Enter a 10-digit Indian mobile number."
                      phone
                      required
                    />

                    <InputField
                      {...fieldProps("whatsappNumber")}
                      label="WhatsApp Number"
                      type="tel"
                      inputMode="numeric"
                      placeholder="WhatsApp number"
                      maxLength={10}
                      normalize={normalizeMobile}
                      hint="Leave blank if same as mobile number."
                      phone
                    />

                    <InputField
                      {...fieldProps("parentEmail")}
                      label={
                        <>
                          <Mail size={15} />
                          Email Address
                        </>
                      }
                      type="email"
                      placeholder="name@example.com"
                      maxLength={191}
                      autoComplete="email"
                      required={form.preferredContact === "Email"}
                      hint={
                        form.preferredContact === "Email"
                          ? "Required for email communication."
                          : "Optional unless Email is selected."
                      }
                    />

                    <Field
                      name="preferredContact"
                      label="Preferred Contact Method"
                      className="ft-field-full"
                      error={errors.preferredContact}
                      group
                    >
                      <div className="ft-inline-options">

                        {contactOptions.map((item) => (
                          <label
                            key={item}
                            className="ft-radio-pill"
                          >
                            <input
                              {...groupInputProps("preferredContact")}
                              type="radio"
                              value={item}
                              checked={form.preferredContact === item}
                              onChange={() =>
                                updateField(
                                  "preferredContact",
                                  item
                                )
                              }
                            />

                            <span>{item}</span>
                          </label>
                        ))}

                      </div>
                    </Field>

                  </div>
                </FormSection>


                {/* ======================================
                    SECTION 06 — LOCATION DETAILS
                ====================================== */}

                <FormSection
                  number="06"
                  icon={MapPin}
                  title="Location Details"
                  description="Location helps us understand your tuition requirements."
                >
                  <div className="ft-grid ft-grid-two">

                    <InputField
                      {...fieldProps("city")}
                      label="City"
                      type="text"
                      placeholder="Enter city"
                      minLength={2}
                      maxLength={100}
                      autoComplete="address-level2"
                      required
                    />

                    <InputField
                      {...fieldProps("state")}
                      label="State"
                      type="text"
                      placeholder="Enter state"
                      maxLength={100}
                      autoComplete="address-level1"
                    />

                    <InputField
                      {...fieldProps("area")}
                      label="Area / Locality"
                      type="text"
                      placeholder="Enter area or locality"
                      maxLength={150}
                    />

                    <InputField
                      {...fieldProps("pincode")}
                      label="PIN Code"
                      type="text"
                      inputMode="numeric"
                      placeholder="6-digit PIN code"
                      maxLength={6}
                      autoComplete="postal-code"
                      normalize={normalizePincode}
                    />

                    <TextareaField
                      {...fieldProps("fullAddress")}
                      label="Full Address (Optional)"
                      className="ft-field-full"
                      rows={2}
                      maxLength={500}
                      autoComplete="street-address"
                      placeholder="House number, street, landmark..."
                      hint={
                        form.tuitionType === "Online Tuition"
                          ? "A full home address is not necessary for online tuition."
                          : `${form.fullAddress.length}/500 characters`
                      }
                    />

                  </div>
                </FormSection>


                {/* ======================================
                    SECTION 07 — BUDGET
                ====================================== */}

                <FormSection
                  number="07"
                  icon={Wallet}
                  title="Budget & Additional Requirements"
                  description="A few more details will help us understand your expectations."
                >
                  <div className="ft-grid ft-grid-two">

                    <SelectField
                      {...fieldProps("budget")}
                      label="Monthly Budget"
                      options={budgetOptions}
                    />

                    <TextareaField
                      {...fieldProps("specialRequirements")}
                      label="Special Requirements"
                      className="ft-field-full"
                      rows={4}
                      maxLength={1000}
                      placeholder="Anything else we should know about the student's requirements?"
                      hint={`${form.specialRequirements.length}/1000 characters`}
                    />

                  </div>
                </FormSection>

              </fieldset>


              {/* ========================================
                  FORM SUBMISSION AREA
              ======================================== */}

              <div className="ft-submit-area">

                <div className="ft-submit-note">
                  <ShieldCheck size={19} />

                  <span>
                    Your enquiry details will be submitted
                    for our team to review.
                  </span>
                </div>

                <button
                  type="submit"
                  className="ft-submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        size={20}
                        className="ft-spinner"
                        aria-hidden="true"
                      />

                      Submitting Your Request...
                    </>
                  ) : (
                    <>
                      Submit Tutor Request
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>

                {isSubmitting && (
                  <p
                    className="ft-submitting-note"
                    role="status"
                    aria-live="polite"
                  >
                    Please wait while we process your request.
                  </p>
                )}

              </div>
            </form>

          )}

          <p className="ft-bottom-note">
            Need help?{" "}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Contact our team on WhatsApp.
            </a>
          </p>

        </div>
      </section>
    </main>
  );
}


// ======================================================
// END OF FIND A TUTOR PAGE
// ======================================================
