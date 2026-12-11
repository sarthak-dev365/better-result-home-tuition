"use client";
import { validFee, formatFee, useRegistrationSettings } from "@/lib/registration-fee";

import { useState, useEffect, useRef, useMemo, createContext, useContext } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  BookOpen,
  MapPin,
  FileText,
  ShieldCheck,
  IndianRupee,
  Upload,
  CheckCircle2,
  LockKeyhole,
  Phone,
  Mail,
  Trash2,
  ArrowRight,
  Clock3,
  Laptop,
  Users,
  CreditCard,
  Award,
  ClipboardCheck,
  Copy,
} from "lucide-react";

import "@/styles/pages/become-a-teacher.css";

import {
  createInitialTeacherApplicationForm,
  classOptions,
  subjectOptions,
  boardOptions,
  dayOptions,
  examOptions,
  getMaximumDateOfBirth,
  getMaximumPassingYear,
  prepareTeacherApplicationSubmission,
  validateTeacherDocuments,
  mapTeacherBackendValidationErrors,
  getFirstInvalidTeacherField,
  getTeacherApplicationProgress,
  validateTeacherFieldGroup,
} from "@/lib/validation/teacher-application";

const ErrorContext = createContext({});

const SUPPORT_PHONE = "+917037374833";
const SUPPORT_WHATSAPP = "917037374833";


const steps = [
  ["Personal", "personalInformation"],
  ["Qualification", "educationalQualification"],
  ["Experience", "teachingExperience"],
  ["Teaching", "teachingPreferences"],
  ["Availability", "availability"],
  ["Documents", "documents"],
  ["Profile", "professionalProfile"],
  ["Declaration", "consent"],
];

function FieldError({ name }) {
  const errors = useContext(ErrorContext);

  if (!errors[name]) {
    return null;
  }

  return (
    <p
      id={`bt-error-${name}`}
      className="bt-field-error"
      role="alert"
      style={{
        color: "#b42318",
        fontSize: "0.875rem",
        marginTop: 6,
      }}
    >
      {errors[name]}
    </p>
  );
}

function SectionHeading({ number, icon: Icon, title, description }) {
  return (
    <div className="bt-section-heading">
      <div className="bt-section-number">{number}</div>

      <div className="bt-section-icon">
        <Icon size={22} />
      </div>

      <div className="bt-section-heading-copy">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

function Field({ label, id, required = false, children, className = "" }) {
  const errors = useContext(ErrorContext);

  const name = id.replace("bt-", "");

  return (
    <div
      className={`bt-field ${className} ${
        errors[name] ? "bt-field-invalid" : ""
      }`}
    >
      <label htmlFor={id}>
        {label}

        {required && <span className="bt-required"> *</span>}
      </label>

      {children}

      <FieldError name={name} />
    </div>
  );
}

function ChoiceCards({ name, value, options, onChange }) {
  return (
    <div className="bt-choice-grid">
      {options.map((option) => (
        <label
          className={`bt-choice-card ${
            value === option.value ? "selected" : ""
          }`}
          key={option.value}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={onChange}
            required
          />

          <span className="bt-choice-radio" />

          <span className="bt-choice-copy">
            <strong>{option.label}</strong>

            {option.description && <small>{option.description}</small>}
          </span>
        </label>
      ))}
    </div>
  );
}

function MultiSelect({
  name,
  title,
  items,
  selected,
  onToggle,
  required = false,
}) {
  return (
    <div className="bt-field bt-full" id={`bt-${name}`} tabIndex={-1}>
      <div className="bt-field-label">
        {title}

        {required && <span className="bt-required"> *</span>}
      </div>

      <div className="bt-option-grid">
        {items.map((item) => (
          <label
            className={`bt-option ${selected.includes(item) ? "selected" : ""}`}
            key={item}
          >
            <input
              type="checkbox"
              checked={selected.includes(item)}
              onChange={() => onToggle(item)}
            />

            <span>{item}</span>
          </label>
        ))}
      </div>

      <FieldError name={name} />
    </div>
  );
}

function SelectedFile({ file, onRemove }) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  if (!file) return null;

  return (
    <div className="bt-selected-file">
      {preview && /^image\/(jpeg|png|webp)$/.test(file.type) && (
        <img className="bt-file-thumbnail" src={preview} alt="Selected document preview" />
      )}
      <span>{file.name}<small className="bt-file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</small></span>
      {preview && <a className="bt-file-preview" href={preview} target="_blank" rel="noopener noreferrer">Preview</a>}

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default function BecomeATeacherPage() {
  const router = useRouter();
  const [formData, setFormData] = useState(createInitialTeacherApplicationForm);

  const [resume, setResume] = useState(null);

  const [photo, setPhoto] = useState(null);

  const [certificates, setCertificates] = useState([]);

  const [errors, setErrors] = useState({});

  const [status, setStatus] = useState("");

  const [statusType, setStatusType] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const {settings, error: settingsError} = useRegistrationSettings();
  const [applicationFee,setApplicationFee]=useState(null);
  const [applicationId, setApplicationId] = useState("");
  const [paymentToken, setPaymentToken] = useState("");
  const [paymentState, setPaymentState] = useState("unpaid");
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const paymentLock = useRef(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const [recoveryChecked, setRecoveryChecked] = useState(false);
  const recoveryKey = "brht.teacher.payment.v1";
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(recoveryKey) || "null");
      if (saved && typeof saved.reference === "string" && /^TCH-[A-Za-z0-9-]{1,36}$/.test(saved.reference)) {
        setApplicationId(saved.reference);
        router.replace("/become-a-teacher/payment");
        setRecovered(true);
        const valid = typeof saved.token === "string" && saved.token.length <= 4096 && Number.isFinite(saved.expiresAt) && saved.expiresAt > Date.now();
        setPaymentToken(valid ? saved.token : "");
        setPaymentState("pending");
        setStatusType("success");
        setStatus("Saved application recovered. Check payment status before continuing.");
        if (!valid) setPaymentMessage("Payment access expired. Contact support with your reference.");
      }
    } catch { /* Storage may be unavailable. */ }
    finally { setRecoveryReady(true); }
  }, []);

  const [uncertain, setUncertain] = useState(false);

  const [copyStatus, setCopyStatus] = useState("");

  const lock = useRef(false);
  const [step, setStep] = useState(0);
  const pendingFocus = useRef(null);
  useEffect(() => {
    if (pendingFocus.current) {
      const name = pendingFocus.current;
      pendingFocus.current = null;
      const target =
        document.getElementById(`bt-${name}`) ||
        document.getElementsByName(name)[0];
      target?.scrollIntoView({ block: "center" });
      target?.focus();
    }
  }, [step, errors]);
  const goTo = (next) => {
    setStep(next);
    setStatus("");
    requestAnimationFrame(() => {
      const heading = document.querySelector(
        `[data-step="${next}"] .bt-section-heading h2`,
      );
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
      document.getElementById("bt-wizard")?.scrollIntoView({ block: "start" });
    });
  };
  const nextStep = () => {
    if (frozen) return;
    const issues =
      step === 5
        ? validateTeacherDocuments({ resume, photo, certificates })
        : validateTeacherFieldGroup(steps[step][1], formData);
    if (Object.keys(issues).length) {
      showErrors(issues);
      return;
    }
    setStatus("");
    goTo(Math.min(step + 1, 7));
  };

  const today = getMaximumDateOfBirth();

  const maximumPassingYear = getMaximumPassingYear();

  const progress = getTeacherApplicationProgress(formData);

  const frozen = !recoveryReady || isSubmitting || Boolean(applicationId) || uncertain;

  const clearError = (name) => {
    setErrors((previous) => {
      const next = {
        ...previous,
      };

      delete next[name];
      delete next._form;

      return next;
    });
  };

  const updateField = (event) => {
    if (frozen || lock.current) {
      return;
    }

    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,

      [name]: type === "checkbox" ? checked : name === "mobile" || name === "pincode" ? value.replace(/\D/g, "").slice(0, name === "mobile" ? 10 : 6) : value,

      ...(name === "experienceType" && value === "Fresher"
        ? {
            experienceYears: "",
            experienceDetails: "",
          }
        : {}),
    }));

    clearError(name);

    if (name === "experienceType") {
      clearError("experienceYears");
      clearError("experienceDetails");
    }

    setStatus("");
  };

  const toggleMultiple = (name, value) => {
    if (frozen || lock.current) {
      return;
    }

    setFormData((previous) => ({
      ...previous,

      [name]: previous[name].includes(value)
        ? previous[name].filter((item) => item !== value)
        : [...previous[name], value],
    }));

    clearError(name);
  };

  const handleFileChange = (event, type) => {
    if (frozen || lock.current) {
      return;
    }

    const files = Array.from(event.target.files || []);

    if (files.length === 0) {
      return;
    }

    const candidate = type === "certificates" ? files : files[0] || null;

    const documentErrors = validateTeacherDocuments({
      resume,
      photo,
      certificates,
      [type]: candidate,
    });

    const issue = documentErrors[type];

    if (issue) {
      event.target.value = "";

      setErrors((previous) => ({
        ...previous,
        [type]: issue,
      }));

      return;
    }

    if (type === "resume") {
      setResume(candidate);
    }

    if (type === "photo") {
      setPhoto(candidate);
    }

    if (type === "certificates") {
      setCertificates(candidate);
    }

    clearError(type);
  };

  const removeFile = (type, index = 0) => {
    if (frozen || lock.current) {
      return;
    }

    if (type === "resume") {
      setResume(null);
    }

    if (type === "photo") {
      setPhoto(null);
    }

    if (type === "certificates") {
      setCertificates((previous) =>
        previous.filter((_, itemIndex) => itemIndex !== index),
      );
    }

    const input = document.getElementById(`bt-${type}`);

    if (input) {
      input.value = "";
    }

    clearError(type);
  };

  const showErrors = (nextErrors) => {
    const safeErrors = nextErrors || {};

    setErrors(safeErrors);

    setStatus(safeErrors._form || "Please check the highlighted fields.");

    setStatusType("error");

    const name = getFirstInvalidTeacherField(safeErrors);

    if (name) {
      const target =
        document.getElementById(`bt-${name}`) ||
        document.getElementsByName(name)[0];
      const section = target?.closest("[data-step]");
      if (section) setStep(Number(section.dataset.step));
      pendingFocus.current = name;
    } else {
      requestAnimationFrame(() =>
        document
          .getElementById("bt-form-status")
          ?.scrollIntoView({ block: "center" }),
      );
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (frozen || lock.current) {
      return;
    }

    if (step !== 7) {
      nextStep();
      return;
    }

    if (!settings?.registrationOpen || !validFee(settings.registrationFeePaise)) { setStatus("Registration is closed or settings are unavailable. Refresh and try again."); setStatusType("error"); return; }
    const prepared = prepareTeacherApplicationSubmission(formData, {
      resume,
      photo,
      certificates,
    });

    if (!prepared.success) {
      showErrors(prepared.errors);
      return;
    }

    lock.current = true;

    setIsSubmitting(true);
    setErrors({});
    setStatus("");
    setCopyStatus("");

    try {
      const response = await fetch("/api/teacher-applications", {
        method: "POST",
        body: prepared.formData,
      });

      const result = await response.json().catch(() => null);

      if (
        response.status === 400 ||
        response.status === 413 ||
        response.status === 415 ||
        response.status === 429
      ) {
        showErrors(
          mapTeacherBackendValidationErrors(
            result || {
              message:
                "Request rejected. Please check your details or try again later.",
            },
          ),
        );

        return;
      }

      if (!response.ok || !result?.success || !result.application?.id) {
        throw new Error("Unconfirmed application submission");
      }

      setApplicationId(result.application.id);
      setApplicationFee(validFee(result.application.registrationFeePaise) ? result.application.registrationFeePaise : null);
      setPaymentToken(result.payment?.accessToken || "");
      try {
        sessionStorage.setItem(recoveryKey, JSON.stringify({ reference: result.application.id, token: result.payment?.accessToken || "", expiresAt: Date.now() + 48 * 60 * 60 * 1000 }));
        router.replace("/become-a-teacher/payment");
      } catch { setPaymentMessage("Browser recovery is unavailable. Save your application reference before leaving."); }

      setStatus(
        "Your teacher application has been saved successfully. Registration payment is pending.",
      );

      setStatusType("success");

      requestAnimationFrame(() => {
        document.getElementById("bt-form-status")?.scrollIntoView({
          block: "center",
        });
      });
    } catch {
      setUncertain(true);

      setStatus(
        "We could not confirm whether your application was saved. Please contact our support team before submitting again.",
      );

      setStatusType("error");
    } finally {
      lock.current = false;

      setIsSubmitting(false);
    }
  };

  const paymentRequest = async (action, extra = {}) => {
    const response = await fetch(`/api/teacher-applications/${encodeURIComponent(applicationId)}/payment/${action}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: paymentToken, ...extra }), cache: "no-store",
    });
    const result = await response.json().catch(() => null);
    if (response.status === 401) {
      setPaymentToken("");
      try { sessionStorage.setItem(recoveryKey, JSON.stringify({ reference: applicationId })); } catch {}
      throw new Error("Payment access expired. Contact support with your reference.");
    }
    if (!response.ok || !result?.success) throw new Error(result?.message || "Payment status could not be confirmed.");
    return result;
  };
  const applyPaymentStatus = (result) => {
    if (!validFee(result.registrationFeePaise) || result.currency !== "INR") throw new Error("Application fee unavailable.");
    setApplicationFee(result.registrationFeePaise);
    const state = result.paymentStatus;
    setPaymentState(state === "paid" ? "paid" : state === "refunded" ? "refunded" : state === "unpaid" ? "unpaid" : "pending");
    setPaymentMessage(state === "paid" ? "Payment verified successfully." : state === "refunded" ? "Payment refunded. Contact support for assistance." : "Payment is not confirmed. Check status before retrying.");
    if (state === "paid") setStatus("Application saved and registration payment verified.");
  };
  const checkPayment = async () => {
    if (paymentLock.current || !paymentToken) return;
    paymentLock.current = true; setPaymentBusy(true);
    try { applyPaymentStatus(await paymentRequest("status")); setRecoveryChecked(true); }
    catch (error) { setPaymentMessage(error.message); }
    finally { paymentLock.current = false; setPaymentBusy(false); }
  };
  const startPayment = () => router.replace("/become-a-teacher/payment");

  const copyReference = async () => {
    if (!applicationId) {
      return;
    }

    try {
      await navigator.clipboard.writeText(applicationId);

      setCopyStatus("Application reference copied.");
    } catch {
      setCopyStatus("Please select and copy the reference manually.");
    }
  };

  const whatsappMessage = applicationId
    ? `Hello Better Result Home Tuition, I need assistance with my teacher application. Reference: ${applicationId}`
    : "Hello Better Result Home Tuition, I need assistance with teacher registration.";

  const whatsappUrl =
    `https://wa.me/${SUPPORT_WHATSAPP}?text=` +
    encodeURIComponent(whatsappMessage);

  return (
    <div className="bt-page bt-standalone">
      {/* FORM INTRODUCTION */}

      <section className="bt-container bt-form-intro" id="teacher-application">
        <div>
          <span className="bt-kicker">TEACHER APPLICATION FORM</span>

          <h2>Teacher application</h2>

          <p>
            Complete the eight sections below. Required fields are marked with an asterisk.
          </p>
        </div>

        <div className="bt-fee-summary">
          <div className="bt-fee-summary-icon">
            <IndianRupee size={23} />
          </div>

          <div>
            <span>TEACHER REGISTRATION FEE</span>

            <strong>{formatFee(applicationId ? applicationFee : settings?.registrationFeePaise)}</strong>

            <small>{settingsError ? "Settings unavailable. Refresh to retry." : !settings ? "Loading registration settings…" : !settings.registrationOpen ? "Registration currently closed" : "One-time application registration fee"}</small>
          </div>
        </div>
      </section>

      <ErrorContext.Provider value={errors}>
        <form
          className="bt-form bt-container"
          onSubmit={handleSubmit}
          noValidate
        >
          {/* APPLICATION PROGRESS */}

          <div
            className="bt-progress-card"
            id="bt-wizard"
            hidden={Boolean(applicationId) || uncertain}
          >
            <div className="bt-wizard-heading">
              <span>YOUR APPLICATION</span>
              <strong>Step {step + 1} of 8</strong>
            </div>
            <nav aria-label="Application sections" className="bt-step-nav">
              {steps.map(([label], i) => (
                <button
                  key={label}
                  type="button"
                  disabled={frozen || i > step}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => goTo(i)}
                >
                  <span>
                    {i < step ? (
                      <CheckCircle2 size={17} aria-hidden="true" />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <b>{label}</b>
                </button>
              ))}
            </nav>
            <p className="bt-step-caption">
              Step {step + 1} of 8 · {steps[step][0]}
            </p>
            <div className="bt-progress-heading">
              <strong>Application Progress</strong>

              <span>{progress.percentage}%</span>
            </div>

            <progress
              className="bt-progress-track"
              value={progress.percentage}
              max={100}
              aria-label="Application progress"
              style={{
                width: "100%",
              }}
            />

            <p role="status">
              Required fields completed: {progress.completed}/{progress.total}
            </p>
          </div>

          <fieldset
            className="bt-wizard-body"
            disabled={frozen}
            hidden={Boolean(applicationId) || uncertain}
            style={{
              border: 0,
              padding: 0,
              margin: 0,
              minWidth: 0,
              display: applicationId || uncertain ? "none" : "block",
            }}
          >
            {/* SECTION 01 — PERSONAL INFORMATION */}

            <section className="bt-card" data-step="0" hidden={step !== 0}>
              <SectionHeading
                number="01"
                icon={UserRound}
                title="Personal Information"
                description="Tell us your basic details and how we can contact you."
              />

              <div className="bt-grid">
                <Field label="Full Name" id="bt-fullName" required>
                  <input
                    id="bt-fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={updateField}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </Field>

                <Field label="Date of Birth" id="bt-dob" required>
                  <input
                    id="bt-dob"
                    name="dob"
                    type="date"
                    min="1950-01-01"
                    max={today}
                    value={formData.dob}
                    onChange={updateField}
                    required
                  />
                </Field>

                <Field label="Gender" id="bt-gender" required>
                  <select
                    id="bt-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={updateField}
                    required
                  >
                    <option value="">Select Gender</option>

                    <option value="Male">Male</option>

                    <option value="Female">Female</option>

                    <option value="Other">Other</option>

                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </Field>

                <Field label="Mobile Number" id="bt-mobile" required>
                  <input
                    id="bt-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    value={formData.mobile}
                    onChange={updateField}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    required
                  />
                </Field>

                <Field
                  label="Email Address"
                  id="bt-email"
                  className="bt-full"
                  required
                >
                  <input
                    id="bt-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={updateField}
                    placeholder="Enter your email address"
                    aria-describedby="bt-email-note"
                    maxLength={150}
                    required
                  />
                </Field>

                <Field
                  label="Residential Address"
                  id="bt-address"
                  className="bt-full"
                  required
                >
                  <textarea
                    id="bt-address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    value={formData.address}
                    onChange={updateField}
                    placeholder="Enter your complete residential address"
                    maxLength={500}
                    required
                  />
                </Field>

                <Field label="City" id="bt-city" required>
                  <input
                    id="bt-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    value={formData.city}
                    onChange={updateField}
                    placeholder="Enter city"
                    maxLength={100}
                    required
                  />
                </Field>

                <Field label="State" id="bt-state" required>
                  <input
                    id="bt-state"
                    name="state"
                    type="text"
                    autoComplete="address-level1"
                    value={formData.state}
                    onChange={updateField}
                    placeholder="Enter state"
                    maxLength={100}
                    required
                  />
                </Field>

                <Field label="PIN Code" id="bt-pincode" required>
                  <input
                    id="bt-pincode"
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={formData.pincode}
                    onChange={updateField}
                    placeholder="6-digit PIN code"
                    maxLength={6}
                    required
                  />
                </Field>
              </div>
            </section>
            {/* SECTION 02 — QUALIFICATION */}

            <section className="bt-card" data-step="1" hidden={step !== 1}>
              <SectionHeading
                number="02"
                icon={GraduationCap}
                title="Educational Qualification"
                description="Share your academic qualifications and educational background."
              />

              <div className="bt-grid">
                <Field
                  label="Highest Qualification"
                  id="bt-qualification"
                  required
                >
                  <select
                    id="bt-qualification"
                    name="qualification"
                    value={formData.qualification}
                    onChange={updateField}
                    required
                  >
                    <option value="">Select Qualification</option>

                    <option value="12th">12th Pass</option>

                    <option value="Diploma">Diploma</option>

                    <option value="Graduation">Graduation</option>

                    <option value="Post Graduation">Post Graduation</option>

                    <option value="B.Ed">B.Ed</option>

                    <option value="M.Ed">M.Ed</option>

                    <option value="PhD">PhD</option>

                    <option value="Other">Other</option>
                  </select>
                </Field>

                <Field label="Degree / Specialization" id="bt-degree" required>
                  <input
                    id="bt-degree"
                    name="degree"
                    type="text"
                    value={formData.degree}
                    onChange={updateField}
                    placeholder="e.g. M.Sc Physics"
                    maxLength={150}
                    required
                  />
                </Field>

                <Field
                  label="University / Institution"
                  id="bt-institution"
                  required
                >
                  <input
                    id="bt-institution"
                    name="institution"
                    type="text"
                    value={formData.institution}
                    onChange={updateField}
                    placeholder="Enter institution name"
                    maxLength={200}
                    required
                  />
                </Field>

                <Field label="Passing Year" id="bt-passingYear" required>
                  <input
                    id="bt-passingYear"
                    name="passingYear"
                    type="number"
                    min={1950}
                    max={maximumPassingYear}
                    step={1}
                    value={formData.passingYear}
                    onChange={updateField}
                    placeholder="e.g. 2024"
                    required
                  />
                </Field>
              </div>
            </section>

            {/* SECTION 03 — TEACHING EXPERIENCE */}

            <section className="bt-card" data-step="2" hidden={step !== 2}>
              <SectionHeading
                number="03"
                icon={BriefcaseBusiness}
                title="Teaching Experience"
                description="Tell us about your previous teaching experience."
              />

              <div className="bt-grid">
                <Field
                  label="Experience Type"
                  id="bt-experienceType"
                  className="bt-full"
                  required
                >
                  <ChoiceCards
                    name="experienceType"
                    value={formData.experienceType}
                    onChange={updateField}
                    options={[
                      {
                        value: "Fresher",
                        label: "Fresher",
                        description: "Starting my teaching journey",
                      },
                      {
                        value: "Experienced",
                        label: "Experienced",
                        description: "I have previous teaching experience",
                      },
                    ]}
                  />
                </Field>

                {formData.experienceType === "Experienced" && (
                  <>
                    <Field
                      label="Years of Experience"
                      id="bt-experienceYears"
                      required
                    >
                      <input
                        id="bt-experienceYears"
                        name="experienceYears"
                        type="number"
                        min={1}
                        max={60}
                        step={1}
                        value={formData.experienceYears}
                        onChange={updateField}
                        placeholder="Enter years of experience"
                        required
                      />
                    </Field>

                    <Field
                      label="Previous Teaching Experience"
                      id="bt-experienceDetails"
                      className="bt-full"
                      required
                    >
                      <textarea
                        id="bt-experienceDetails"
                        name="experienceDetails"
                        rows={4}
                        value={formData.experienceDetails}
                        onChange={updateField}
                        placeholder="Mention your previous school, coaching institute, home tuition or online teaching experience."
                        maxLength={1500}
                        required
                      />
                    </Field>
                  </>
                )}
              </div>
            </section>

            {/* SECTION 04 — TEACHING PREFERENCES */}

            <section className="bt-card" data-step="3" hidden={step !== 3}>
              <SectionHeading
                number="04"
                icon={BookOpen}
                title="Teaching Preferences"
                description="Select the classes, subjects and teaching modes that match your expertise."
              />

              <div className="bt-grid">
                <Field
                  label="Preferred Teaching Mode"
                  id="bt-teachingMode"
                  className="bt-full"
                  required
                >
                  <ChoiceCards
                    name="teachingMode"
                    value={formData.teachingMode}
                    onChange={updateField}
                    options={[
                      {
                        value: "Home Tuition",
                        label: "Home Tuition",
                        description: "Teach students at their home",
                      },
                      {
                        value: "Online Tuition",
                        label: "Online Tuition",
                        description: "Teach through online classes",
                      },
                      {
                        value: "Both",
                        label: "Both",
                        description: "Home and online tuition",
                      },
                    ]}
                  />
                </Field>

                <MultiSelect
                  name="classes"
                  title="Classes You Can Teach"
                  items={classOptions}
                  selected={formData.classes}
                  onToggle={(value) => toggleMultiple("classes", value)}
                  required
                />

                <MultiSelect
                  name="subjects"
                  title="Subjects You Can Teach (across your selected classes)"
                  items={subjectOptions}
                  selected={formData.subjects}
                  onToggle={(value) => toggleMultiple("subjects", value)}
                  required
                />

                <MultiSelect
                  name="boards"
                  title="Preferred Education Boards"
                  items={boardOptions}
                  selected={formData.boards}
                  onToggle={(value) => toggleMultiple("boards", value)}
                />

                <MultiSelect
                  name="competitiveExams"
                  title="Competitive Examination Expertise"
                  items={examOptions}
                  selected={formData.competitiveExams}
                  onToggle={(value) =>
                    toggleMultiple("competitiveExams", value)
                  }
                />
              </div>
            </section>
            {/* SECTION 05 — AVAILABILITY */}

            <section className="bt-card" data-step="4" hidden={step !== 4}>
              <SectionHeading
                number="05"
                icon={MapPin}
                title="Availability & Location"
                description="Let us know your preferred teaching areas, available days and timings."
              />

              <div className="bt-grid">
                <Field
                  label="Preferred Teaching Areas"
                  id="bt-preferredAreas"
                  className="bt-full"
                >
                  <textarea
                    id="bt-preferredAreas"
                    name="preferredAreas"
                    rows={3}
                    value={formData.preferredAreas}
                    onChange={updateField}
                    placeholder="Mention your preferred localities or teaching areas."
                    maxLength={500}
                  />
                </Field>

                <MultiSelect
                  name="availableDays"
                  title="Available Teaching Days"
                  items={dayOptions}
                  selected={formData.availableDays}
                  onToggle={(value) => toggleMultiple("availableDays", value)}
                />

                <Field label="Preferred Teaching Time" id="bt-preferredTime">
                  <select
                    id="bt-preferredTime"
                    name="preferredTime"
                    value={formData.preferredTime}
                    onChange={updateField}
                  >
                    <option value="">Select Preferred Time</option>

                    <option value="Morning">Morning</option>

                    <option value="Afternoon">Afternoon</option>

                    <option value="Evening">Evening</option>

                    <option value="Flexible">Flexible</option>
                  </select>
                </Field>

                <Field label="Expected Tuition Fee" id="bt-expectedFee">
                  <input
                    id="bt-expectedFee"
                    name="expectedFee"
                    type="text"
                    value={formData.expectedFee}
                    onChange={updateField}
                    placeholder="e.g. ₹5,000/month or negotiable"
                    maxLength={100}
                  />
                </Field>
              </div>
            </section>

            {/* SECTION 06 — DOCUMENT UPLOAD */}

            <section className="bt-card" data-step="5" hidden={step !== 5}>
              <SectionHeading
                number="06"
                icon={FileText}
                title="Document Upload"
                description="Upload relevant documents to support your teacher application."
              />

              <div className="bt-document-grid">
                {/* RESUME */}

                <div className="bt-document-item">
                  <label htmlFor="bt-resume">Resume / Curriculum Vitae</label>

                  <div className="bt-upload-box">
                    <div className="bt-upload-icon">
                      <Upload size={24} />
                    </div>

                    <strong>Upload Your Resume</strong>

                    <span>PDF only · Maximum 5 MB</span>

                    <input
                      id="bt-resume"
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(event) => handleFileChange(event, "resume")}
                    />

                    <FieldError name="resume" />

                    <SelectedFile
                      file={resume}
                      onRemove={() => removeFile("resume")}
                    />
                  </div>
                </div>

                {/* PHOTOGRAPH */}

                <div className="bt-document-item">
                  <label htmlFor="bt-photo">Recent Photograph</label>

                  <div className="bt-upload-box">
                    <div className="bt-upload-icon">
                      <UserRound size={24} />
                    </div>

                    <strong>Upload Your Photograph</strong>

                    <span>JPG, PNG or WebP · Maximum 5 MB</span>

                    <input
                      id="bt-photo"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={(event) => handleFileChange(event, "photo")}
                    />

                    <FieldError name="photo" />

                    <SelectedFile
                      file={photo}
                      onRemove={() => removeFile("photo")}
                    />
                  </div>
                </div>

                {/* CERTIFICATES */}

                <div className="bt-document-item bt-full">
                  <label htmlFor="bt-certificates">
                    Qualification Certificates
                  </label>

                  <div className="bt-upload-box">
                    <div className="bt-upload-icon">
                      <Award size={24} />
                    </div>

                    <strong>Upload Your Certificates</strong>

                    <span>
                      PDF or images · Up to 5 files, maximum 5 MB each
                    </span>

                    <input
                      id="bt-certificates"
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(event) =>
                        handleFileChange(event, "certificates")
                      }
                    />

                    <FieldError name="certificates" />

                    {certificates.map((file, index) => (
                      <SelectedFile
                        key={`${file.name}-${index}`}
                        file={file}
                        onRemove={() => removeFile("certificates", index)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="bt-document-note">
                <FileText size={19} />

                <p>
                  Documents are currently optional. Please upload clear and
                  readable documents. Make sure that the information in your
                  certificates matches the details entered in this application.
                </p>
              </div>
            </section>

            {/* SECTION 07 — PROFESSIONAL PROFILE */}

            <section className="bt-card" data-step="6" hidden={step !== 6}>
              <SectionHeading
                number="07"
                icon={Award}
                title="Professional Background"
                description="Tell us a little more about your teaching approach and strengths."
              />

              <div className="bt-grid">
                <Field
                  label="About Yourself / Teaching Profile"
                  id="bt-professionalProfile"
                  className="bt-full"
                >
                  <textarea
                    id="bt-professionalProfile"
                    name="professionalProfile"
                    rows={5}
                    value={formData.professionalProfile}
                    onChange={updateField}
                    placeholder="Introduce yourself, describe your teaching style, strengths, achievements or any additional information."
                    maxLength={2000}
                  />

                  <small>
                    {formData.professionalProfile.length}
                    /2000 characters
                  </small>
                </Field>
              </div>

              <div className="bt-profile-tips">
                <div>
                  <CheckCircle2 size={18} />

                  <span>Share your subject expertise clearly.</span>
                </div>

                <div>
                  <CheckCircle2 size={18} />

                  <span>Mention relevant qualifications and achievements.</span>
                </div>

                <div>
                  <CheckCircle2 size={18} />

                  <span>Provide accurate and up-to-date information.</span>
                </div>
              </div>
            </section>
            {/* SECTION 08 — DECLARATION & REGISTRATION */}

            <section
              className="bt-card bt-final-card"
              data-step="7"
              hidden={step !== 7}
            >
              <SectionHeading
                number="08"
                icon={ClipboardCheck}
                title="Declaration & Registration"
                description="Confirm your information and review the application registration fee."
              />

              <div className="bt-final-review">
                <h3>Review your application</h3>
                <p>
                  Check your details before submitting. Use Previous to make
                  changes.
                </p>
                <dl>
                  {[
                    ["Name", formData.fullName],
                    ["Email", formData.email],
                    ["Mobile", formData.mobile],
                    ["Qualification", formData.qualification],
                    ["Teaching mode", formData.teachingMode],
                    ["Classes", formData.classes.join(", ")],
                    ["Subjects", formData.subjects.join(", ")],
                    ["Location", `${formData.city}, ${formData.state}`],
                    [
                      "Documents selected",
                      Number(Boolean(resume)) +
                        Number(Boolean(photo)) +
                        certificates.length,
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value || "Not provided"}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="bt-declarations">
                <label className="bt-consent-row">
                  <input
                    type="checkbox"
                    id="bt-declaration"
                    name="declaration"
                    checked={formData.declaration}
                    onChange={updateField}
                    required
                  />

                  <span>
                    I declare that the information provided by me is accurate
                    and complete to the best of my knowledge.
                    <b className="bt-required"> *</b>
                  </span>
                </label>

                <FieldError name="declaration" />

                <label className="bt-consent-row">
                  <input
                    type="checkbox"
                    id="bt-contactConsent"
                    name="contactConsent"
                    checked={formData.contactConsent}
                    onChange={updateField}
                    required
                  />

                  <span>
                    I agree that Better Result Home Tuition may contact me
                    regarding my teacher application.
                    <b className="bt-required"> *</b>
                  </span>
                </label>

                <FieldError name="contactConsent" />
              </div>

              {/* REGISTRATION FEE CARD */}

              <div className="bt-payment-card">
                <div className="bt-payment-top">
                  <div className="bt-payment-brand">
                    <div className="bt-payment-brand-icon">
                      <CreditCard size={23} />
                    </div>

                    <div>
                      <span>APPLICATION REGISTRATION</span>

                      <h3>Registration Fee</h3>
                    </div>
                  </div>

                  <div className="bt-payment-amount">
                    <strong>{formatFee(applicationId ? applicationFee : settings?.registrationFeePaise)}</strong>

                    <span>INR</span>
                  </div>
                </div>

                <div className="bt-payment-divider" />

                <div className="bt-payment-bottom">
                  <div className="bt-payment-method">
                    <span className="bt-payment-method-mark">
                      <LockKeyhole size={16} />
                    </span>

                    <div>
                      <strong>Payment Method</strong>

                      <span>Direct UPI</span>
                    </div>
                  </div>

                  <span className="bt-payment-secure-label">
                    <ShieldCheck size={15} />
                    Payment via Direct UPI
                  </span>
                </div>
              </div>

              <div className="bt-payment-note">
                <IndianRupee size={18} />

                <p>
                  The teacher application registration fee is {formatFee(settings?.registrationFeePaise)}. Submitting this application does not mean
                  that payment has been completed. The final fee is saved when your application is accepted and shown before payment.
                </p>
              </div>

              <p className="bt-submit-disclaimer">
                Your information will be processed in accordance with our{" "}
                <a href="/privacy-policy">Privacy Policy</a>.
              </p>

              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                className="bt-submit-button"
                disabled={frozen}
              >
                {isSubmitting ? (
                  <>
                    Submitting Application...
                    <Clock3 size={19} className="bt-loading-icon" />
                  </>
                ) : applicationId ? (
                  <>
                    Application Saved
                    <CheckCircle2 size={19} />
                  </>
                ) : uncertain ? (
                  <>
                    Submission Confirmation Pending
                    <Clock3 size={19} />
                  </>
                ) : (
                  <>
                    Submit Application
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </section>
            <div
              className="bt-wizard-actions"
              hidden={Boolean(applicationId) || uncertain}
            >
              <button
                type="button"
                className="bt-home-button"
                disabled={step === 0 || frozen}
                onClick={() => goTo(step - 1)}
              >
                ← Previous
              </button>
              {step < 7 && (
                <button
                  type="button"
                  className="bt-submit-button"
                  disabled={frozen}
                  onClick={nextStep}
                >
                  Continue <ArrowRight size={18} />
                </button>
              )}
            </div>
          </fieldset>

          {/* APPLICATION STATUS */}

          <section
            id="bt-form-status"
            className="bt-card bt-result-card"
            aria-live="polite"
          >
            {status && (
              <div
                className={`bt-status-message ${statusType}`}
                role={statusType === "error" ? "alert" : "status"}
              >
                {status}
              </div>
            )}

            {/* SUCCESS PANEL */}

            {applicationId && (
              <div className="bt-success-panel">
                <div className="bt-success-icon">
                  <CheckCircle2 size={42} />
                </div>

                <h2>Application Submitted Successfully!</h2>

                <p>
                  Thank you for applying to become a teacher with Better Result
                  Home Tuition.
                </p>

                <div className="bt-reference-box">
                  <span>YOUR APPLICATION REFERENCE</span>

                  <strong>{applicationId}</strong>

                  <button
                    type="button"
                    className="bt-copy-button"
                    onClick={copyReference}
                  >
                    <Copy size={17} />
                    Copy Reference
                  </button>

                  {copyStatus && <p role="status">{copyStatus}</p>}
                </div>

                {recovered && <p>Application recovered in this tab. Personal form details are not stored in the browser.</p>}
                {/* SAVED APPLICATION SUMMARY */}

                <div className="bt-application-summary">
                  <h3>Application Summary</h3>

                  <dl>
                    {!recovered && (
                    <div>
                      <dt>Teacher Name</dt>

                      <dd>{formData.fullName.trim()}</dd>
                    </div>
                    )}

                    {!recovered && (
                    <div>
                      <dt>Qualification</dt>

                      <dd>{formData.qualification}</dd>
                    </div>
                    )}

                    {!recovered && (
                    <div>
                      <dt>Teaching Mode</dt>

                      <dd>{formData.teachingMode}</dd>
                    </div>
                    )}

                    {!recovered && (
                    <div>
                      <dt>Application Status</dt>

                      <dd>Pending Review</dd>
                    </div>
                    )}

                    <div>
                      <dt>Registration Fee</dt>

                      <dd>{formatFee(applicationId ? applicationFee : settings?.registrationFeePaise)}</dd>
                    </div>

                    <div>
                      <dt>Payment Status</dt>

                      <dd>{paymentState === "paid" ? "Paid" : paymentState === "refunded" ? "Refunded" : paymentState === "pending" ? "Confirmation pending" : "Unpaid"}</dd>
                    </div>
                  </dl>
                </div>

                <p>
                  Please save your application reference for future
                  communication with our team.
                </p>

                {paymentState !== "paid" && paymentState !== "refunded" && (
                  <div className="bt-success-actions">
                    <button type="button" className="bt-submit-button" disabled={paymentBusy || !paymentToken || !validFee(applicationFee) || (recovered && !recoveryChecked)} onClick={startPayment}>{`Pay ${formatFee(applicationFee)} Securely`}</button>
                    <button type="button" className="bt-home-button" disabled={paymentBusy || !paymentToken} onClick={checkPayment}>Check Payment Status</button>
                  </div>
                )}
                <button type="button" className="bt-home-button" disabled={paymentBusy} onClick={() => {
                  if (!window.confirm("Clear this browser's saved payment access? Save your reference first. This does not cancel or delete your application.")) return;
                  try { sessionStorage.removeItem(recoveryKey); } catch { setPaymentMessage("Unable to clear browser storage."); return; }
                  setPaymentToken("");
                  setPaymentMessage("Browser payment access cleared. Contact support with your reference.");
                }}>Clear saved payment access</button>
                <p role="status">{paymentMessage || (!paymentToken ? "Contact support for payment assistance." : "")}</p>
                <div className="bt-success-actions">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bt-hero-button"
                  >
                    Contact on WhatsApp
                    <ArrowRight size={18} />
                  </a>
                  <Link href="/" className="bt-home-button">
                    Back to Home
                  </Link>
                </div>
              </div>
            )}

            {/* UNCONFIRMED SUBMISSION */}

            {uncertain && !applicationId && (
              <div className="bt-uncertain-panel">
                <h3>Submission Confirmation Required</h3>

                <p>
                  Your application may already have been received. To avoid
                  creating a duplicate application, please contact our support
                  team before submitting again.
                </p>

                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  Contact Support on WhatsApp
                </a>
              </div>
            )}

            <p className="bt-submit-disclaimer">
              Submission is subject to application review and confirmation by
              the team.
            </p>
          </section>
        </form>
      </ErrorContext.Provider>

      {/* CONTACT HELP SECTION */}

      <section className="bt-help-section">
        <div className="bt-container bt-help-inner">
          <div>
            <span className="bt-kicker">WE ARE HERE TO HELP</span>

            <h2>Need assistance with your application?</h2>

            <p>
              Get in touch with our team for help regarding the teacher
              application process.
            </p>
          </div>

          <div className="bt-help-actions">
            <a href={`tel:${SUPPORT_PHONE}`}>
              <Phone size={17} />
              Call Our Team
            </a>

            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Mail size={17} />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
