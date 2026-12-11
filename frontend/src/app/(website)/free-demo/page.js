"use client";

// ======================================================
// BETTER RESULT HOME TUITION
// FREE DEMO REQUEST WIZARD
// ======================================================

import { useEffect, useRef, useState } from "react";

import {
  UserRound,
  Users,
  GraduationCap,
  BookOpen,
  MapPin,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  AlertCircle,
  LoaderCircle,
  Copy,
  MessageCircle,
  RotateCcw,
} from "lucide-react";

import Link from "next/link";

import {
  genderOptions,
  nationalityOptions,
  stateOptions,
  relationshipOptions,
  contactMethodOptions,
  classOptions,
  boardOptions,
  academicSessionOptions,
  mediumOptions,
  subjectOptions,
  learningGoalOptions,
  academicLevelOptions,
  previousTuitionOptions,
  tuitionModeOptions,
  tuitionTypeOptions,
  cityOptions,
  tutorGenderOptions,
  teachingLanguageOptions,
  weeklyFrequencyOptions,
  classDurationOptions,
  budgetOptions,
  dayOptions,
  wizardSteps,
  stepFields,
  createInitialFreeDemoForm,
  todayString,
  buildFullName,
  formatDisplayDate,
  formatDisplayTime,
  getAllowedDemoModes,
  validateFreeDemoField,
  validateFreeDemoStep,
  validateCompleteFreeDemoForm,
  getFirstInvalidField,
  getFirstInvalidStep,
  mapBackendValidationErrors,
  normalizeFreeDemoPayload,
} from "@/lib/validation/free-demo";

import "@/styles/pages/free-demo.css";


// ======================================================
// 1. CONFIGURATION
// ======================================================

const WHATSAPP_NUMBER = "917037374833";

const stepIcons = [
  UserRound,
  Users,
  GraduationCap,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
];

const steps = wizardSteps.map((step, index) => ({
  ...step,
  icon: stepIcons[index],
}));


// ======================================================
// 2. FIELD COMPONENT
// ======================================================

function Field({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  required = false,
  type = "text",
  placeholder = "",
  options,
  maxLength,
  helperText,
  showCounter = false,
  ...props
}) {

  const fieldId = `demo-${name}`;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-helper`;

  const describedBy = [
    helperText ? helperId : "",
    error ? errorId : "",
  ].filter(Boolean).join(" ");

  const commonProps = {
    id: fieldId,
    name,
    value,
    onChange,
    onBlur,
    required,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy || undefined,
    ...props,
  };

  return (
    <label
      className={`wizard-field ${error ? "wizard-field-invalid" : ""
        }`}
      htmlFor={fieldId}
    >
      <span>
        {label}
        {required && <b> *</b>}
      </span>

      {options ? (
        <select {...commonProps}>
          <option value="">Select an option</option>

          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

      ) : type === "textarea" ? (

        <textarea
          {...commonProps}
          placeholder={placeholder}
          maxLength={maxLength}
        />

      ) : (

        <input
          {...commonProps}
          type={type}
          placeholder={placeholder}
          maxLength={maxLength}
        />

      )}

      {helperText && (
        <small
          id={helperId}
          className="wizard-field-helper"
        >
          {helperText}
        </small>
      )}

      {showCounter && maxLength && (
        <small className="wizard-character-count">
          {String(value || "").length} / {maxLength}
        </small>
      )}

      {error && (
        <small
          id={errorId}
          className="wizard-field-error"
          role="alert"
        >
          {error}
        </small>
      )}

    </label>
  );
}


// ======================================================
// 3. CHECKBOX GROUP COMPONENT
// ======================================================

function CheckGroup({
  name,
  title,
  options,
  selected,
  onChange,
  requiredText,
  error,
}) {

  const errorId = `demo-${name}-error`;
  const headingId = `demo-${name}-heading`;

  return (
    <div
      className={`wizard-check-group ${error ? "wizard-check-group-invalid" : ""
        }`}
      role="group"
      aria-labelledby={headingId}
      aria-describedby={error ? errorId : undefined}
    >

      <div className="wizard-check-heading">
        <strong id={headingId}>{title}</strong>

        {requiredText && (
          <span>{requiredText}</span>
        )}
      </div>

      <div className="wizard-check-grid">

        {options.map((option) => {

          const checked = selected.includes(option);

          return (
            <label
              className={`wizard-check-option ${checked ? "wizard-check-selected" : ""
                }`}
              key={option}
            >
              <input
                type="checkbox"
                name={name}
                value={option}
                checked={checked}
                onChange={() => onChange(option)}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? errorId : undefined
                }
              />

              <span>{option}</span>

            </label>
          );
        })}

      </div>

      {error && (
        <small
          id={errorId}
          className="wizard-field-error"
          role="alert"
        >
          {error}
        </small>
      )}

    </div>
  );
}


// ======================================================
// 4. SECTION TITLE
// ======================================================

function SectionTitle({
  number,
  title,
  description,
  icon: Icon,
}) {

  return (
    <div className="wizard-section-title">

      <span className="wizard-section-icon">
        <Icon size={21} aria-hidden="true" />
      </span>

      <div>

        <span className="wizard-section-number">
          STEP {number}
        </span>

        <h2>{title}</h2>

        <p>{description}</p>

      </div>

    </div>
  );
}


// ======================================================
// 5. SUMMARY ROW
// ======================================================

function SummaryRow({ label, value }) {

  const displayValue = Array.isArray(value)
    ? value.join(", ")
    : value;

  return (
    <div className="wizard-summary-row">

      <span>{label}</span>

      <strong>
        {displayValue || "Not provided"}
      </strong>

    </div>
  );
}


// ======================================================
// 6. REVIEW SECTION
// ======================================================

function ReviewSection({
  title,
  step,
  onEdit,
  children,
}) {

  return (
    <div className="wizard-review-section">

      <div className="wizard-review-heading">

        <h3>{title}</h3>

        <button
          type="button"
          onClick={() => onEdit(step)}
          aria-label={`Edit ${title}`}
        >
          Edit
        </button>

      </div>

      {children}

    </div>
  );
}

// ======================================================
// 7. MAIN FREE DEMO PAGE
// ======================================================

export default function FreeDemoPage() {

  const [form, setForm] = useState(
    createInitialFreeDemoForm
  );

  const [currentStep, setCurrentStep] = useState(1);

  const [fieldErrors, setFieldErrors] = useState({});

  const [generalError, setGeneralError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [successData, setSuccessData] = useState(null);

  const [copyStatus, setCopyStatus] = useState("");

  const focusField = useRef(null);

  const [focusRequest, setFocusRequest] = useState(0);

  const formRef = useRef(null);

  const headingRef = useRef(null);

  const submissionLock = useRef(false);

  const submittedRef = useRef(false);

  const today = todayString();

  const allowedDemoModes = getAllowedDemoModes(
    form.tuitionMode
  );


  // ======================================================
  // 8. AUTOMATIC INVALID FIELD FOCUS
  // ======================================================

  useEffect(() => {

    if (!focusField.current) return;

    const target = formRef.current?.querySelector(
      `[name="${focusField.current}"]`
    );

    if (target) {

      target.focus({ preventScroll: true });

      target.scrollIntoView({
        behavior: "auto",
        block: "center",
      });

    } else {

      headingRef.current?.focus();

    }

    focusField.current = null;

  }, [currentStep, focusRequest]);

  const requestFieldFocus = (field) => {

    focusField.current = field;

    setFocusRequest((request) => request + 1);

  };


  // ======================================================
  // 9. PAGE NAVIGATION HELPER
  // ======================================================

  const scrollToWizard = () => {

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });

  };


  // ======================================================
  // 10. UPDATE FIELD ERRORS
  // ======================================================

  const refreshExistingErrors = (
    nextForm,
    affectedFields
  ) => {

    setFieldErrors((previous) => {

      const updated = { ...previous };

      for (const field of affectedFields) {

        if (!Object.hasOwn(previous, field)) {
          continue;
        }

        const message = validateFreeDemoField(
          field,
          nextForm
        );

        if (message) {

          updated[field] = message;

        } else {

          delete updated[field];

        }

      }

      return updated;

    });

  };


  // ======================================================
  // 11. UPDATE INDIVIDUAL FORM FIELD
  // ======================================================

  const updateField = (event) => {

    if (submissionLock.current) return;

    const { name, value } = event.target;

    const nextForm = {
      ...form,
      [name]: value,
    };

    const affectedFields = [name];

    // Parent email dependency.

    if (name === "preferredContact") {

      affectedFields.push("parentEmail");

    }

    // Tuition mode dependencies.

    if (name === "tuitionMode") {

      const modes = getAllowedDemoModes(value);

      if (!modes.includes(nextForm.demoMode)) {

        nextForm.demoMode = "";

      }

      if (value === "Online Tuition") {

        nextForm.fullAddress = "";

      }

      affectedFields.push(
        "demoMode",
        "fullAddress"
      );

    }

    // Date and time dependency.

    if (name === "preferredDate") {

      affectedFields.push("preferredTime");

    }

    setForm(nextForm);

    refreshExistingErrors(
      nextForm,
      affectedFields
    );

    setGeneralError("");

  };


  // ======================================================
  // 12. FIELD BLUR VALIDATION
  // ======================================================

  const handleFieldBlur = (event) => {

    const { name } = event.target;

    const message = validateFreeDemoField(
      name,
      form
    );

    setFieldErrors((previous) => {

      const updated = { ...previous };

      if (message) {

        updated[name] = message;

      } else {

        delete updated[name];

      }

      return updated;

    });

  };


  // ======================================================
  // 13. UPDATE CHECKBOX SELECTION
  // ======================================================

  const toggleArrayValue = (field, value) => {

    if (submissionLock.current) return;

    const selected = form[field];

    const updatedSelection = selected.includes(value)

      ? selected.filter((item) => item !== value)

      : [...selected, value];

    const nextForm = {
      ...form,
      [field]: updatedSelection,
    };

    const affectedFields = [field];

    if (field === "subjects") {

      if (!updatedSelection.includes("Other")) {

        nextForm.otherSubject = "";

      }

      affectedFields.push("otherSubject");

    }

    setForm(nextForm);

    refreshExistingErrors(
      nextForm,
      affectedFields
    );

    setGeneralError("");

  };


  // ======================================================
  // 14. REUSABLE FIELD PROPERTIES
  // ======================================================

  const fieldProps = (name) => ({

    name,

    value: form[name],

    onChange: updateField,

    onBlur: handleFieldBlur,

    error: fieldErrors[name],

  });


  // ======================================================
  // 15. DISPLAY VALIDATION ERRORS
  // ======================================================

  const showValidationErrors = (
    errors,
    message = "Please check the highlighted fields."
  ) => {

    setFieldErrors(errors);

    setGeneralError(message);

    const invalidStep = getFirstInvalidStep(errors);

    const invalidField = getFirstInvalidField(errors);

    if (invalidStep) {

      setCurrentStep(invalidStep);

    }

    if (invalidField) {

      requestFieldFocus(invalidField);

    }

  };


  // ======================================================
  // 16. NEXT STEP
  // ======================================================

  const goNext = () => {

    if (submissionLock.current) return;

    const errors = validateFreeDemoStep(
      currentStep,
      form
    );

    if (Object.keys(errors).length > 0) {

      setFieldErrors((previous) => {

        const updated = { ...previous };

        for (
          const field of stepFields[currentStep] || []
        ) {

          delete updated[field];

        }

        return {
          ...updated,
          ...errors,
        };

      });

      setGeneralError(
        "Please complete the highlighted fields before continuing."
      );

      requestFieldFocus(
        getFirstInvalidField(errors)
      );

      return;

    }

    setFieldErrors((previous) => {

      const updated = { ...previous };

      for (
        const field of stepFields[currentStep] || []
      ) {

        delete updated[field];

      }

      return updated;

    });

    setGeneralError("");

    setCurrentStep((step) =>
      Math.min(step + 1, steps.length)
    );

    scrollToWizard();

  };


  // ======================================================
  // 17. PREVIOUS STEP
  // ======================================================

  const goPrevious = () => {

    if (submissionLock.current) return;

    setGeneralError("");

    setCurrentStep((step) =>
      Math.max(step - 1, 1)
    );

    scrollToWizard();

  };


  // ======================================================
  // 18. EDIT REVIEW SECTION
  // ======================================================

  const editStep = (step) => {

    if (submissionLock.current) return;

    if (step < 1 || step > 5) return;

    setGeneralError("");

    setCurrentStep(step);

    scrollToWizard();

  };


  // ======================================================
  // 19. SUBMIT FREE DEMO REQUEST
  // ======================================================

  const submitFreeDemo = async () => {

    if (
      submissionLock.current ||
      submittedRef.current
    ) {
      return;
    }

    // Validate all 49 fields before submission.

    const errors = validateCompleteFreeDemoForm(form);

    if (Object.keys(errors).length > 0) {

      showValidationErrors(errors);

      return;

    }

    // Prevent rapid duplicate clicks.

    submissionLock.current = true;

    setIsSubmitting(true);

    setGeneralError("");

    setFieldErrors({});

    try {

      const payload = normalizeFreeDemoPayload(form);

      const response = await fetch("/api/free-demo", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(payload),

      });

      const result = await response.json().catch(
        () => null
      );

      // Handle server-side validation errors.

      if (response.status === 400 && result) {

        const {
          fieldErrors: backendFieldErrors,
          generalErrors,
        } = mapBackendValidationErrors(
          result.errors ??
          result.details ??
          result.error?.details
        );

        if (
          Object.keys(backendFieldErrors).length > 0
        ) {

          showValidationErrors(
            backendFieldErrors,
            generalErrors.join(" ") ||
            "Please correct the highlighted fields."
          );

          return;

        }

        setGeneralError(
          generalErrors.join(" ") ||
          result.message ||
          "Please check your submitted information."
        );

        return;

      }

      if (response.status === 429) {

        setGeneralError(
          "Too many requests. Please wait a few minutes before trying again."
        );

        return;

      }

      if (response.status >= 500) {

        setGeneralError(
          "We could not confirm your submission. Your request may have been received. Please contact our team before submitting again."
        );

        return;

      }

      if (!response.ok) {

        setGeneralError(
          result?.message ||
          "Unable to submit your request."
        );

        return;

      }

      const reference = result?.request?.id;

      if (
        result?.success !== true ||
        typeof reference !== "string" ||
        !reference.trim()
      ) {

        setGeneralError(
          "Your submission could not be confirmed. Please contact our team before submitting again."
        );

        return;

      }

      submittedRef.current = true;

      setSuccessData({

        reference: reference.trim(),

        status: result.request.status || "new",

        studentName: buildFullName(
          payload.studentFirstName,
          payload.studentMiddleName,
          payload.studentLastName
        ),

        studentClass: payload.className,

        tuitionMode: payload.tuitionMode,

        subjects: payload.subjects,

        preferredDate:
          result.request.preferredDate ||
          payload.preferredDate,

        preferredTime:
          result.request.preferredTime ||
          payload.preferredTime,

        demoMode:
          result.request.demoMode ||
          payload.demoMode,

      });

      // Clear personal form data after success.

      setForm(createInitialFreeDemoForm());

      scrollToWizard();

    } catch {

      setGeneralError(
        "We could not confirm your submission due to a connection problem. Please contact our team before submitting again."
      );

    } finally {

      submissionLock.current = false;

      setIsSubmitting(false);

    }

  };


  // ======================================================
  // 20. FORM SUBMIT HANDLER
  // ======================================================

  const handleSubmit = (event) => {

    event.preventDefault();

    if (currentStep < steps.length) {

      goNext();

    } else {

      submitFreeDemo();

    }

  };


  // ======================================================
  // 21. COPY REQUEST REFERENCE
  // ======================================================

  const copyReference = async () => {

    if (!successData?.reference) return;

    try {

      await navigator.clipboard.writeText(
        successData.reference
      );

      setCopyStatus("Reference copied!");

    } catch {

      setCopyStatus(
        "Unable to copy. Please select and copy the reference manually."
      );

    }

  };


  // ======================================================
  // 22. SUBMIT ANOTHER REQUEST
  // ======================================================

  const resetWizard = () => {

    if (submissionLock.current) return;

    submittedRef.current = false;

    setForm(createInitialFreeDemoForm());

    setCurrentStep(1);

    setFieldErrors({});

    setGeneralError("");

    setSuccessData(null);

    setCopyStatus("");

    focusField.current = null;

    scrollToWizard();

  };


  // ======================================================
  // 23. WHATSAPP FOLLOW-UP LINK
  // ======================================================

  const whatsappMessage = successData

    ? `Hello Better Result Home Tuition, I have submitted a Free Demo Request. My reference number is ${successData.reference}. Please help me with the next steps.`

    : "";

  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=` +
    encodeURIComponent(whatsappMessage);
  // ======================================================
  // 24. STEP 1 - STUDENT INFORMATION
  // ======================================================

  const renderStudentStep = () => (

    <>

      <SectionTitle
        number="01"
        title="Student Information"
        description="Please enter the student's personal and contact details."
        icon={UserRound}
      />

      <div className="wizard-grid">

        <Field
          {...fieldProps("studentFirstName")}
          label="First Name"
          placeholder="Enter first name"
          autoComplete="given-name"
          maxLength={50}
          required
        />

        <Field
          {...fieldProps("studentMiddleName")}
          label="Middle Name"
          placeholder="Enter middle name (if any)"
          maxLength={50}
        />

        <Field
          {...fieldProps("studentLastName")}
          label="Last Name"
          placeholder="Enter last name"
          autoComplete="family-name"
          maxLength={50}
          required
        />

        <Field
          {...fieldProps("studentMobile")}
          label="Student Mobile Number (Optional)"
          type="tel"
          placeholder="10-digit mobile number"
          inputMode="numeric"
          maxLength={10}
          helperText="You may leave this blank if the student does not have a mobile number."
        />

        <Field
          {...fieldProps("studentEmail")}
          label="Student Email Address"
          type="email"
          placeholder="Student email (if available)"
          maxLength={191}
        />

        <Field
          {...fieldProps("dob")}
          label="Date of Birth"
          type="date"
          max={today}
        />

        <Field
          {...fieldProps("studentGender")}
          label="Gender"
          options={genderOptions}
          required
        />

        <Field
          {...fieldProps("studentNationality")}
          label="Nationality"
          options={nationalityOptions}
          required
        />

        <Field
          {...fieldProps("studentCity")}
          label="City / Town"
          placeholder="Enter current city"
          maxLength={100}
          required
        />

        <Field
          {...fieldProps("studentState")}
          label="State"
          options={stateOptions}
          required
        />

        <Field
          {...fieldProps("studentPincode")}
          label="PIN Code"
          placeholder="6-digit PIN code"
          inputMode="numeric"
          maxLength={6}
        />

        <Field
          {...fieldProps("studentAddress")}
          label="Current Residential Address"
          type="textarea"
          placeholder="House number, street, locality, landmark"
          maxLength={500}
          showCounter
        />

      </div>

    </>

  );


  // ======================================================
  // 25. STEP 2 - PARENT / GUARDIAN INFORMATION
  // ======================================================

  const renderParentStep = () => (

    <>

      <SectionTitle
        number="02"
        title="Parent / Guardian Information"
        description="Enter the details of the parent or guardian we should contact."
        icon={Users}
      />

      <div className="wizard-grid">

        <Field
          {...fieldProps("parentFirstName")}
          label="Parent First Name"
          placeholder="First name"
          maxLength={50}
          required
        />

        <Field
          {...fieldProps("parentMiddleName")}
          label="Parent Middle Name"
          placeholder="Middle name (if any)"
          maxLength={50}
        />

        <Field
          {...fieldProps("parentLastName")}
          label="Parent Last Name"
          placeholder="Last name"
          maxLength={50}
          required
        />

        <Field
          {...fieldProps("relationship")}
          label="Relationship with Student"
          options={relationshipOptions}
          required
        />

        <Field
          {...fieldProps("parentMobile")}
          label="Parent Mobile Number"
          type="tel"
          placeholder="10-digit mobile number"
          inputMode="numeric"
          maxLength={10}
          required
          helperText="Our team will use this number to contact the parent or guardian."
        />

        <Field
          {...fieldProps("alternateMobile")}
          label="Alternate Contact Number"
          type="tel"
          placeholder="Optional alternate number"
          inputMode="numeric"
          maxLength={10}
        />

        <Field
          {...fieldProps("preferredContact")}
          label="Preferred Contact Method"
          options={contactMethodOptions}
          required
        />

        <Field
          {...fieldProps("parentEmail")}
          label="Parent Email Address"
          type="email"
          placeholder="Enter email address"
          maxLength={191}
          required={form.preferredContact === "Email"}
          helperText={
            form.preferredContact === "Email"
              ? "Email address is required for your selected contact method."
              : "Optional email address."
          }
        />

        <Field
          {...fieldProps("parentOccupation")}
          label="Parent Occupation"
          placeholder="Enter occupation"
          maxLength={100}
        />

      </div>

    </>

  );
  // ======================================================
  // 26. STEP 3 - ACADEMIC INFORMATION
  // ======================================================

  const renderAcademicStep = () => (

    <>

      <SectionTitle
        number="03"
        title="Academic Information"
        description="Tell us about the student's current education and subjects."
        icon={GraduationCap}
      />

      <div className="wizard-grid">

        <Field
          {...fieldProps("className")}
          label="Current Class / Course"
          options={classOptions}
          required
        />

        <Field
          {...fieldProps("schoolName")}
          label="School / College Name"
          placeholder="Enter school or college name"
          maxLength={150}
          required
        />

        <Field
          {...fieldProps("schoolAddress")}
          label="School / College Address"
          placeholder="Enter school address"
          maxLength={500}
        />

        <Field
          {...fieldProps("board")}
          label="Education Board"
          options={boardOptions}
          required
        />

        <Field
          {...fieldProps("academicSession")}
          label="Academic Session"
          options={academicSessionOptions}
          required
        />

        <Field
          {...fieldProps("medium")}
          label="Medium of Instruction"
          options={mediumOptions}
          required
        />

        <Field
          {...fieldProps("currentAcademicLevel")}
          label="Current Academic Level"
          options={academicLevelOptions}
        />

        <Field
          {...fieldProps("previousTuition")}
          label="Previous Tuition Experience"
          options={previousTuitionOptions}
        />

        <Field
          {...fieldProps("learningGoal")}
          label="Main Learning Goal"
          options={learningGoalOptions}
          required
        />

      </div>

      <CheckGroup
        name="subjects"
        title="Select Subjects Required"
        requiredText="Select at least one"
        options={subjectOptions}
        selected={form.subjects}
        onChange={(value) =>
          toggleArrayValue("subjects", value)
        }
        error={fieldErrors.subjects}
      />

      {form.subjects.includes("Other") && (

        <div className="wizard-conditional-field">

          <Field
            {...fieldProps("otherSubject")}
            label="Specify Other Subject"
            placeholder="Enter the required subject"
            maxLength={100}
            required
          />

        </div>

      )}

    </>

  );


  // ======================================================
  // 27. STEP 4 - TUITION PREFERENCES
  // ======================================================

  const renderTuitionStep = () => (

    <>

      <SectionTitle
        number="04"
        title="Tuition & Tutor Preferences"
        description="Tell us about the tuition arrangement and tutor you prefer."
        icon={MapPin}
      />

      <div className="wizard-grid">

        <Field
          {...fieldProps("tuitionMode")}
          label="Preferred Tuition Mode"
          options={tuitionModeOptions}
          required
        />

        <Field
          {...fieldProps("tuitionType")}
          label="Tuition Type"
          options={tuitionTypeOptions}
          required
        />

        <Field
          {...fieldProps("city")}
          label="City"
          options={cityOptions}
          required
        />

        <Field
          {...fieldProps("area")}
          label="Area / Locality"
          placeholder="Enter area or nearby landmark"
          maxLength={150}
          required
        />

        <Field
          {...fieldProps("pincode")}
          label="PIN Code"
          placeholder="6-digit PIN code"
          inputMode="numeric"
          maxLength={6}
        />

        <Field
          {...fieldProps("tutorGender")}
          label="Preferred Tutor Gender"
          options={tutorGenderOptions}
          required
        />

        <Field
          {...fieldProps("teachingLanguage")}
          label="Teaching Language"
          options={teachingLanguageOptions}
          required
        />

        <Field
          {...fieldProps("weeklyFrequency")}
          label="Classes Per Week"
          options={weeklyFrequencyOptions}
          required
        />

        <Field
          {...fieldProps("classDuration")}
          label="Preferred Class Duration"
          options={classDurationOptions}
          required
        />

        <Field
          {...fieldProps("budget")}
          label="Monthly Tuition Budget (Optional)"
          options={budgetOptions}
          helperText="This is your preferred budget, not a confirmed tuition fee."
        />

        {form.tuitionMode !== "Online Tuition" && (

          <Field
            {...fieldProps("fullAddress")}
            label="Full Address for Home Tuition"
            type="textarea"
            placeholder="House number, street, colony, landmark"
            maxLength={500}
            showCounter
            required
          />

        )}

        <Field
          {...fieldProps("specialRequirements")}
          label="Special Requirements"
          type="textarea"
          placeholder="Any specific tutor or learning requirements?"
          maxLength={1000}
          showCounter
        />

      </div>

    </>

  );
  // ======================================================
  // 28. STEP 5 - DEMO SCHEDULE
  // ======================================================

  const renderScheduleStep = () => (

    <>

      <SectionTitle
        number="05"
        title="Preferred Demo Schedule"
        description="Select the date, time and days that work best for you."
        icon={CalendarDays}
      />

      <div className="wizard-grid">

        <Field
          {...fieldProps("preferredDate")}
          label="Preferred Demo Date"
          type="date"
          min={today}
          required
        />

        <Field
          {...fieldProps("preferredTime")}
          label="Preferred Demo Time"
          type="time"
          required
          helperText="Indian Standard Time (IST)"
        />

        <Field
          {...fieldProps("demoMode")}
          label="Preferred Demo Mode"
          options={allowedDemoModes}
          required
          helperText={`Based on your selected tuition mode: ${form.tuitionMode || "Not selected"}`}
        />

        <Field
          {...fieldProps("demoMessage")}
          label="Additional Message"
          type="textarea"
          placeholder="Any additional details for our team?"
          maxLength={1000}
          showCounter
        />

      </div>

      <CheckGroup
        name="preferredDays"
        title="Preferred Days for Demo / Classes"
        requiredText="Select at least one"
        options={dayOptions}
        selected={form.preferredDays}
        onChange={(value) =>
          toggleArrayValue("preferredDays", value)
        }
        error={fieldErrors.preferredDays}
      />

      <div className="wizard-final-consent">

        <CalendarDays size={19} />

        <p>
          Your selected date and time are preferences only.
          Our team will confirm the actual demo schedule
          after checking tutor availability.
        </p>

      </div>

    </>

  );


  // ======================================================
  // 29. STEP 6 - COMPLETE REVIEW
  // ======================================================

  const renderReview = () => (

    <>

      <SectionTitle
        number="06"
        title="Review Your Information"
        description="Please check all details carefully before submitting."
        icon={ClipboardCheck}
      />

      <div className="wizard-review">

        {/* STUDENT INFORMATION */}

        <ReviewSection
          title="Student Information"
          step={1}
          onEdit={editStep}
        >

          <SummaryRow
            label="Student Name"
            value={buildFullName(
              form.studentFirstName,
              form.studentMiddleName,
              form.studentLastName
            )}
          />

          <SummaryRow
            label="Student Mobile"
            value={form.studentMobile}
          />

          <SummaryRow
            label="Student Email"
            value={form.studentEmail}
          />

          <SummaryRow
            label="Date of Birth"
            value={formatDisplayDate(form.dob)}
          />

          <SummaryRow
            label="Gender"
            value={form.studentGender}
          />

          <SummaryRow
            label="Nationality"
            value={form.studentNationality}
          />

          <SummaryRow
            label="Residential Address"
            value={form.studentAddress}
          />

          <SummaryRow
            label="City"
            value={form.studentCity}
          />

          <SummaryRow
            label="State"
            value={form.studentState}
          />

          <SummaryRow
            label="PIN Code"
            value={form.studentPincode}
          />

        </ReviewSection>


        {/* PARENT INFORMATION */}

        <ReviewSection
          title="Parent / Guardian Information"
          step={2}
          onEdit={editStep}
        >

          <SummaryRow
            label="Parent Name"
            value={buildFullName(
              form.parentFirstName,
              form.parentMiddleName,
              form.parentLastName
            )}
          />

          <SummaryRow
            label="Relationship"
            value={form.relationship}
          />

          <SummaryRow
            label="Parent Mobile"
            value={form.parentMobile}
          />

          <SummaryRow
            label="Alternate Mobile"
            value={form.alternateMobile}
          />

          <SummaryRow
            label="Parent Email"
            value={form.parentEmail}
          />

          <SummaryRow
            label="Occupation"
            value={form.parentOccupation}
          />

          <SummaryRow
            label="Preferred Contact"
            value={form.preferredContact}
          />

        </ReviewSection>


        {/* ACADEMIC INFORMATION */}

        <ReviewSection
          title="Academic Information"
          step={3}
          onEdit={editStep}
        >

          <SummaryRow
            label="Class / Course"
            value={form.className}
          />

          <SummaryRow
            label="School / College"
            value={form.schoolName}
          />

          <SummaryRow
            label="School Address"
            value={form.schoolAddress}
          />

          <SummaryRow
            label="Education Board"
            value={form.board}
          />

          <SummaryRow
            label="Academic Session"
            value={form.academicSession}
          />

          <SummaryRow
            label="Medium"
            value={form.medium}
          />

          <SummaryRow
            label="Subjects"
            value={form.subjects}
          />

          {form.subjects.includes("Other") && (

            <SummaryRow
              label="Other Subject"
              value={form.otherSubject}
            />

          )}

          <SummaryRow
            label="Learning Goal"
            value={form.learningGoal}
          />

          <SummaryRow
            label="Academic Level"
            value={form.currentAcademicLevel}
          />

          <SummaryRow
            label="Previous Tuition"
            value={form.previousTuition}
          />

        </ReviewSection>


        {/* TUITION INFORMATION */}

        <ReviewSection
          title="Tuition & Tutor Preferences"
          step={4}
          onEdit={editStep}
        >

          <SummaryRow
            label="Tuition Mode"
            value={form.tuitionMode}
          />

          <SummaryRow
            label="Tuition Type"
            value={form.tuitionType}
          />

          <SummaryRow
            label="City"
            value={form.city}
          />

          <SummaryRow
            label="Area / Locality"
            value={form.area}
          />

          <SummaryRow
            label="PIN Code"
            value={form.pincode}
          />

          {form.tuitionMode !== "Online Tuition" && (

            <SummaryRow
              label="Full Tuition Address"
              value={form.fullAddress}
            />

          )}

          <SummaryRow
            label="Tutor Gender"
            value={form.tutorGender}
          />

          <SummaryRow
            label="Teaching Language"
            value={form.teachingLanguage}
          />

          <SummaryRow
            label="Weekly Frequency"
            value={form.weeklyFrequency}
          />

          <SummaryRow
            label="Class Duration"
            value={form.classDuration}
          />

          <SummaryRow
            label="Preferred Monthly Budget"
            value={form.budget}
          />

          <SummaryRow
            label="Special Requirements"
            value={form.specialRequirements}
          />

        </ReviewSection>


        {/* DEMO SCHEDULE */}

        <ReviewSection
          title="Preferred Demo Schedule"
          step={5}
          onEdit={editStep}
        >

          <SummaryRow
            label="Preferred Date"
            value={formatDisplayDate(
              form.preferredDate
            )}
          />

          <SummaryRow
            label="Preferred Time"
            value={`${formatDisplayTime(
              form.preferredTime
            )} IST`}
          />

          <SummaryRow
            label="Preferred Days"
            value={form.preferredDays}
          />

          <SummaryRow
            label="Demo Mode"
            value={form.demoMode}
          />

          <SummaryRow
            label="Additional Message"
            value={form.demoMessage}
          />

        </ReviewSection>

      </div>


      {/* FINAL CONSENT */}

      <div className="wizard-final-consent">

        <CheckCircle2 size={19} />

        <p>
          By submitting this request, you agree that our
          team may contact you regarding your tuition
          enquiry. Please review our{" "}

          <Link href="/privacy-policy">
            Privacy Policy
          </Link>

          . This request is not a confirmed demo booking.
        </p>

      </div>

    </>

  );


  // ======================================================
  // 30. RENDER ACTIVE WIZARD STEP
  // ======================================================

  const renderCurrentStep = () => {

    switch (currentStep) {

      case 1:
        return renderStudentStep();

      case 2:
        return renderParentStep();

      case 3:
        return renderAcademicStep();

      case 4:
        return renderTuitionStep();

      case 5:
        return renderScheduleStep();

      case 6:
        return renderReview();

      default:
        return renderStudentStep();

    }

  };
  // ======================================================
  // 31. SUCCESS SCREEN
  // ======================================================

  if (successData) {

    return (

      <div className="demo-wizard-page">

        <div className="wizard-container">

          <header className="wizard-header">

            <span className="wizard-brand">
              BETTER RESULT HOME TUITION
            </span>

            <h1>Free Demo Request Received</h1>

            <p>
              Thank you. Your request has been
              successfully submitted to our team.
            </p>

          </header>

          <section
            className="wizard-card wizard-success-card"
            aria-live="polite"
          >

            <div className="wizard-card-content">

              <div className="wizard-success-icon">
                <CheckCircle2 size={48} />
              </div>

              <div className="wizard-section-title">

                <span className="wizard-section-icon">
                  <CheckCircle2 size={21} />
                </span>

                <div>

                  <span className="wizard-section-number">
                    SUBMISSION SUCCESSFUL
                  </span>

                  <h2>Thank you for your request!</h2>

                  <p>
                    Our team will review your information
                    and contact the parent or guardian
                    regarding tutor availability and the
                    next steps.
                  </p>

                </div>

              </div>


              {/* REQUEST REFERENCE */}

              <div className="wizard-reference-box">

                <span className="wizard-reference-label">
                  Your Request Reference Number
                </span>

                <strong className="wizard-reference-code">
                  {successData.reference}
                </strong>

                <button
                  type="button"
                  className="wizard-copy-button"
                  onClick={copyReference}
                >
                  <Copy size={17} />
                  Copy Reference
                </button>

                <small>
                  Please keep this reference number
                  for future communication.
                </small>

                {copyStatus && (

                  <p
                    className="wizard-copy-status"
                    role="status"
                  >
                    {copyStatus}
                  </p>

                )}

              </div>


              {/* REQUEST SUMMARY */}

              <div className="wizard-review-section">

                <div className="wizard-review-heading">

                  <h3>Request Summary</h3>

                </div>

                <SummaryRow
                  label="Request Status"
                  value="Pending Review"
                />

                <SummaryRow
                  label="Student Name"
                  value={successData.studentName}
                />

                <SummaryRow
                  label="Class / Course"
                  value={successData.studentClass}
                />

                <SummaryRow
                  label="Subjects"
                  value={successData.subjects}
                />

                <SummaryRow
                  label="Tuition Mode"
                  value={successData.tuitionMode}
                />

                <SummaryRow
                  label="Preferred Demo Date"
                  value={formatDisplayDate(
                    successData.preferredDate
                  )}
                />

                <SummaryRow
                  label="Preferred Demo Time"
                  value={`${formatDisplayTime(
                    successData.preferredTime
                  )} IST`}
                />

                <SummaryRow
                  label="Demo Mode"
                  value={successData.demoMode}
                />

              </div>


              {/* NEXT STEPS */}

              <div className="wizard-next-steps">

                <h3>What Happens Next?</h3>

                <div className="wizard-next-step-item">

                  <CheckCircle2 size={19} />

                  <div>
                    <strong>Request Received</strong>

                    <p>
                      Your demo request has been
                      submitted successfully.
                    </p>
                  </div>

                </div>

                <div className="wizard-next-step-item">

                  <Users size={19} />

                  <div>
                    <strong>Team Review</strong>

                    <p>
                      Our team will review your academic
                      and tuition requirements.
                    </p>
                  </div>

                </div>

                <div className="wizard-next-step-item">

                  <CalendarDays size={19} />

                  <div>
                    <strong>Demo Confirmation</strong>

                    <p>
                      Your demo schedule will be confirmed
                      after discussing tutor availability.
                    </p>
                  </div>

                </div>

              </div>


              {/* IMPORTANT NOTICE */}

              <div className="wizard-final-consent">

                <AlertCircle size={19} />

                <p>
                  Your request is currently pending review.
                  This is not a confirmed demo booking.
                </p>

              </div>


              {/* SUCCESS ACTIONS */}

              <div className="wizard-success-actions">

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wizard-whatsapp-button"
                >
                  <MessageCircle size={19} />
                  Follow Up on WhatsApp
                </a>

                <button
                  type="button"
                  className="wizard-previous"
                  onClick={resetWizard}
                >
                  <RotateCcw size={17} />
                  Submit Another Request
                </button>

                <Link
                  href="/"
                  className="wizard-home-link"
                >
                  Back to Homepage
                </Link>

              </div>

            </div>

          </section>

          <p className="wizard-footer">
            Better Result Home Tuition — Learn Better.
            Perform Better. Achieve More.
          </p>

        </div>

      </div>

    );

  }


  // ======================================================
  // 32. MAIN WIZARD LAYOUT
  // ======================================================

  const completedSteps = currentStep - 1;

  const progressPercentage = Math.round(
    (completedSteps / steps.length) * 100
  );

  return (

    <div className="demo-wizard-page">

      <div className="wizard-container">

        {/* PAGE HEADER */}

        <header className="wizard-header">

          <span className="wizard-brand">
            BETTER RESULT HOME TUITION
          </span>

          <h1
            ref={headingRef}
            tabIndex={-1}
          >
            Free Demo Enquiry Form
          </h1>

          <p>
            Complete each step to tell us about the
            student&apos;s learning needs and preferred
            tuition arrangements.
          </p>

        </header>


        {/* PROGRESS SECTION */}

        <div className="wizard-progress">

          <div className="wizard-progress-top">

            <span>
              Step {currentStep} of {steps.length}
            </span>

            <strong>
              {progressPercentage}% Completed
            </strong>

          </div>

          <div
            className="wizard-progress-track"
            role="progressbar"
            aria-label="Free demo form progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercentage}
          >

            <span
              style={{
                width: `${progressPercentage}%`,
              }}
            />

          </div>


          {/* WIZARD STEPS */}

          <div className="wizard-step-list">

            {steps.map((step) => {

              const Icon = step.icon;

              const active =
                currentStep === step.id;

              const completed =
                currentStep > step.id;

              return (

                <button
                  type="button"
                  key={step.id}
                  className={`wizard-step-item ${active ? "active" : ""
                    } ${completed ? "completed" : ""
                    }`}
                  onClick={() => {

                    if (step.id < currentStep) {

                      editStep(step.id);

                    }

                  }}
                  disabled={
                    step.id >= currentStep ||
                    isSubmitting
                  }
                  aria-current={
                    active ? "step" : undefined
                  }
                  aria-label={
                    `Step ${step.id}: ${step.title}`
                  }
                >

                  <span className="wizard-step-circle">

                    {completed ? (

                      <CheckCircle2 size={18} />

                    ) : (

                      <Icon size={18} />

                    )}

                  </span>

                  <span className="wizard-step-name">
                    {step.title}
                  </span>

                </button>

              );

            })}

          </div>

        </div>


        {/* MAIN FORM */}

        <form
          ref={formRef}
          className="wizard-card"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
        >

          <fieldset
            className="wizard-form-fieldset"
            disabled={isSubmitting}
            style={{
              border: 0,
              padding: 0,
              margin: 0,
              minWidth: 0,
            }}
          >

            <div className="wizard-card-content">

              {renderCurrentStep()}

            </div>


            {/* GENERAL ERROR MESSAGE */}

            {generalError && (

              <div
                className="wizard-error"
                role="alert"
              >

                <AlertCircle size={19} />

                <span>{generalError}</span>

              </div>

            )}


            {/* WIZARD NAVIGATION */}

            <div className="wizard-navigation">

              <button
                type="button"
                className="wizard-previous"
                onClick={goPrevious}
                disabled={
                  currentStep === 1 ||
                  isSubmitting
                }
              >

                <ChevronLeft size={18} />

                Previous

              </button>


              {currentStep < steps.length ? (

                <button
                  type="submit"
                  className="wizard-next"
                  disabled={isSubmitting}
                >

                  Continue

                  <ChevronRight size={18} />

                </button>

              ) : (

                <button
                  type="submit"
                  className="wizard-next wizard-submit"
                  disabled={isSubmitting}
                >

                  {isSubmitting ? (

                    <>

                      <LoaderCircle
                        size={19}
                        className="wizard-spinner"
                      />

                      Submitting...

                    </>

                  ) : (

                    <>

                      <CheckCircle2 size={19} />

                      Submit Free Demo Request

                    </>

                  )}

                </button>

              )}

            </div>

          </fieldset>

        </form>


        {/* PAGE FOOTER */}

        <p className="wizard-footer">

          Your enquiry will be reviewed by our team.
          Demo timing and tutor availability will be
          confirmed after discussion.

        </p>

      </div>

    </div>

  );

}


// ======================================================
// END OF FREE DEMO REQUEST WIZARD
// ======================================================