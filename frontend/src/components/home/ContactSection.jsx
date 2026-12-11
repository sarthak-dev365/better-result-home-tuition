"use client";

import { useRef, useState } from "react";

import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Copy,
} from "lucide-react";

import "@/styles/home/contact-section.css";

// ======================================================
// CONTACT CONFIGURATION
// ======================================================

const WHATSAPP_NUMBER = "917037374833";

const CONTACT_API = "/api/contact-inquiries";

const contactDetails = [
  {
    icon: Phone,
    title: "Call Us",
    value: "+91 70373 74833 , +91 701763 3455",
    href: "tel:+917037374833 , tel:+917017633455",
  },
  {
    icon: Mail,
    title: "Email Us",
    value: "betterresulthometuition@gmail.com",
    href: "mailto:betterresulthometuition@gmail.com",
  },
  {
    icon: MapPin,
    title: "Our Location",
    value:
      "Shivalock Colony, Chakshha Nagar, Near Vidhan Sabha, Dehradun, Uttarakhand",
    href: null,
  },
];

// ======================================================
// CLASSES AND SUBJECTS
// ======================================================

const subjectsByCourse = {
  "Classes 1–5": [
    "English",
    "Hindi",
    "Mathematics",
    "Environmental Studies (EVS)",
    "Basic Science",
    "Sanskrit",
    "General Knowledge",
    "All Subjects",
    "Other",
  ],

  "Classes 6–8": [
    "English",
    "Hindi",
    "Mathematics",
    "Science",
    "Social Science",
    "Sanskrit",
    "Computer Studies",
    "All Subjects",
    "Other",
  ],

  "Classes 9–10": [
    "English",
    "Hindi",
    "Mathematics",
    "Basic Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Social Science",
    "Computer Science",
    "All Subjects",
    "Other",
  ],

  "Classes 11–12 Science": [
    "Physics",
    "Chemistry",
    "Mathematics",
    "Biology",
    "English",
    "Computer Science",
    "Information Practices",
    "Physical Education",
    "All Subjects",
    "Other",
  ],

  "Classes 11–12 Commerce": [
    "Accountancy",
    "Business Studies",
    "Economics",
    "Applied Mathematics",
    "English",
    "Computer Science",
    "Information Practices",
    "Physical Education",
    "All Subjects",
    "Other",
  ],

  "JEE Preparation": [
    "JEE Physics",
    "JEE Chemistry",
    "JEE Mathematics",
    "Complete JEE Preparation",
    "Other",
  ],

  "NEET Preparation": [
    "NEET Physics",
    "NEET Chemistry",
    "Botany",
    "Zoology",
    "Complete NEET Preparation",
    "Other",
  ],

  "Other Enquiry": [
    "Free Demo Class",
    "Tutor Availability",
    "Fee Enquiry",
    "General Enquiry",
    "Other",
  ],
};

// ======================================================
// WHATSAPP HELPER
// ======================================================

function openWhatsApp(message) {
  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=` +
    encodeURIComponent(message);

  window.open(
    whatsappUrl,
    "_blank",
    "noopener,noreferrer"
  );
}

// ======================================================
// CONTACT SECTION COMPONENT
// ======================================================

export default function ContactSection() {
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successData, setSuccessData] = useState(null);
  const [copyStatus, setCopyStatus] = useState("");

  const submissionLock = useRef(false);

  const availableSubjects =
    subjectsByCourse[selectedClass] || [];

  // ====================================================
  // CLASS CHANGE
  // ====================================================

  const handleClassChange = (event) => {
    setSelectedClass(event.target.value);
    setSelectedSubject("");
    setErrorMessage("");
  };

  // ====================================================
  // PHONE INPUT
  // ====================================================

  const handlePhoneInput = (event) => {
    const digitsOnly = event.target.value
      .replace(/\D/g, "")
      .slice(0, 10);

    event.target.value = digitsOnly;
    event.target.setCustomValidity("");
  };

  const clearCustomValidity = (event) => {
    event.target.setCustomValidity("");
  };

  // ====================================================
  // CONTACT FORM SUBMISSION
  // ====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submissionLock.current || successData) {
      return;
    }

    const form = event.currentTarget;

    setErrorMessage("");
    setCopyStatus("");

    const nameInput = form.elements.namedItem("name");
    const phoneInput = form.elements.namedItem("phone");
    const emailInput = form.elements.namedItem("email");
    const messageInput = form.elements.namedItem("message");

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();

    const studentClass =
      form.elements.namedItem("class").value;

    const subject =
      form.elements.namedItem("subject").value;

    const message = messageInput.value.trim();

    // --------------------------------------------------
    // FRONTEND VALIDATION
    // --------------------------------------------------

    nameInput.setCustomValidity(
      name.length >= 2
        ? ""
        : "Please enter at least 2 characters."
    );

    phoneInput.setCustomValidity(
      /^[6-9]\d{9}$/.test(phone)
        ? ""
        : "Please enter a valid 10-digit Indian mobile number."
    );

    emailInput.setCustomValidity(
      email.length <= 191
        ? ""
        : "Email address must not exceed 191 characters."
    );

    messageInput.setCustomValidity(
      message.length >= 5
        ? ""
        : "Please enter at least 5 characters."
    );

    if (!form.reportValidity()) {
      return;
    }

    if (
      !studentClass ||
      !subject ||
      !subjectsByCourse[studentClass]?.includes(subject)
    ) {
      setErrorMessage(
        "Please select a valid class and subject."
      );

      return;
    }

    // --------------------------------------------------
    // API REQUEST PAYLOAD
    // --------------------------------------------------

    const payload = {
      source: "homepage",
      name,
      phone,
      email: email || null,
      student_class: studentClass,
      subject,
      message,
    };

    // --------------------------------------------------
    // START SUBMISSION
    // --------------------------------------------------

    submissionLock.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch(CONTACT_API, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(payload),
      });

      const data = await response
        .json()
        .catch(() => null);

      // ------------------------------------------------
      // API ERROR HANDLING
      // ------------------------------------------------

      if (response.status === 429) {
        throw new Error(
          "Too many requests. Please wait and try again."
        );
      }

      if (!response.ok || !data?.success) {
        const validationMessage = Array.isArray(data?.errors)
          ? data.errors
              .map((error) => error.message)
              .filter(Boolean)
              .join(" ")
          : "";

        throw new Error(
          response.status >= 500
            ? "Our server is temporarily unavailable. Please try again later."
            : validationMessage ||
              data?.message ||
              "Unable to confirm your enquiry. Please contact our team."
        );
      }

      const referenceId = data.inquiry?.id;

      if (!referenceId) {
        throw new Error(
          "Your submission could not be confirmed. Please contact our team before submitting again."
        );
      }

      // ------------------------------------------------
      // SUCCESSFUL DATABASE SUBMISSION
      // ------------------------------------------------

      setSuccessData({
        referenceId,
        name,
        phone,
        email,
        studentClass,
        subject,
        message,
      });

      // ------------------------------------------------
      // RESET FORM
      // ------------------------------------------------

      form.reset();

      setSelectedClass("");
      setSelectedSubject("");

    } catch (error) {
      setErrorMessage(
        error instanceof TypeError
          ? "Unable to confirm submission. Please check your internet connection and contact our team before retrying."
          : error.message ||
            "Something went wrong. Please try again."
      );

    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  // ====================================================
  // WHATSAPP FOLLOW-UP AFTER DATABASE SAVE
  // ====================================================

  const handleEnquiryWhatsApp = () => {
    if (!successData) {
      return;
    }

    const enquiryMessage = [
      "*NEW WEBSITE ENQUIRY*",
      "*Better Result Home Tuition*",
      "",
      "-------------------------",
      "",
      `*Reference ID:* ${successData.referenceId}`,
      `*Name:* ${successData.name}`,
      `*Phone Number:* +91 ${successData.phone}`,
      `*Email Address:* ${successData.email || "Not provided"}`,
      `*Class / Course:* ${successData.studentClass}`,
      `*Subject:* ${successData.subject}`,
      "",
      "*Enquiry Message:*",
      successData.message,
      "",
      "-------------------------",
      "",
      "This enquiry has already been submitted through the official website.",
    ].join("\n");

    openWhatsApp(enquiryMessage);
  };

  // ====================================================
  // GENERAL WHATSAPP CHAT
  // ====================================================

  const handleWhatsAppChat = () => {
    const message = [
      "Hello Better Result Home Tuition Team!",
      "",
      "I would like to enquire about your home tuition and online tuition services.",
      "",
      "Please share details about available classes, subjects, tutors and tuition options.",
      "",
      "Thank you.",
    ].join("\n");

    openWhatsApp(message);
  };

  // ====================================================
  // COPY REFERENCE ID
  // ====================================================

  const handleCopyReference = async () => {
    if (!successData?.referenceId) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        successData.referenceId
      );

      setCopyStatus("Reference ID copied!");

    } catch {
      setCopyStatus(
        "Unable to copy automatically. Please copy the reference ID manually."
      );
    }
  };

  // ====================================================
  // SEND ANOTHER ENQUIRY
  // ====================================================

  const handleNewEnquiry = () => {
    setSuccessData(null);
    setErrorMessage("");
    setCopyStatus("");
    setSelectedClass("");
    setSelectedSubject("");
  };

  // ====================================================
  // COMPONENT UI
  // ====================================================

  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">

        {/* SECTION HEADING */}

        <div className="contact-heading">
          <span className="contact-eyebrow">
            GET IN TOUCH
          </span>

          <h2>
            Let&apos;s Talk About
            <span> Your Learning Goals</span>
          </h2>

          <p>
            Have a question or looking for a suitable tutor?
            Get in touch with our team.
          </p>
        </div>

        {/* MAIN CONTACT CONTENT */}

        <div className="contact-content">

          {/* LEFT: CONTACT INFORMATION */}

          <div className="contact-info">

            <h3>Contact Information</h3>

            <p className="contact-info-description">
              Reach out to us for tuition enquiries, demo requests
              and teacher registration information.
            </p>

            <div className="contact-details">

              {contactDetails.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    className="contact-detail"
                    key={item.title}
                  >

                    <div className="contact-detail-icon">
                      <Icon size={22} />
                    </div>

                    <div className="contact-detail-text">

                      <h4>{item.title}</h4>

                      {item.href ? (
                        <a href={item.href}>
                          {item.value}
                        </a>
                      ) : (
                        <p>{item.value}</p>
                      )}

                    </div>
                  </div>
                );
              })}

            </div>

            <button
              type="button"
              className="contact-whatsapp"
              onClick={handleWhatsAppChat}
            >
              <MessageCircle size={20} />
              Chat on WhatsApp
              <ArrowRight size={18} />
            </button>

          </div>

          {/* RIGHT: ENQUIRY FORM */}

          <div className="contact-form-wrapper">

            <h3>Send Us an Enquiry</h3>

            <p>
              Share your details and requirements. Our team can
              contact you to discuss suitable options.
            </p>

            {/* SUCCESS STATE */}

            {successData ? (

              <div
                className="contact-success-panel"
                role="status"
                aria-live="polite"
              >

                <div className="contact-success-icon">
                  <CheckCircle2 size={48} />
                </div>

                <h4>Enquiry Submitted Successfully!</h4>

                <p>
                  Thank you, {successData.name}.
                  Your enquiry has been received.
                  Our team will contact you shortly.
                </p>

                <div className="contact-reference-box">

                  <span>Your Reference ID</span>

                  <strong>
                    {successData.referenceId}
                  </strong>

                  <button
                    type="button"
                    className="contact-copy-reference"
                    onClick={handleCopyReference}
                  >
                    <Copy size={16} />
                    Copy Reference ID
                  </button>

                  {copyStatus && (
                    <small aria-live="polite">
                      {copyStatus}
                    </small>
                  )}

                </div>

                <div className="contact-success-actions">

                  <button
                    type="button"
                    className="contact-whatsapp"
                    onClick={handleEnquiryWhatsApp}
                  >
                    <MessageCircle size={20} />
                    Continue on WhatsApp
                    <ArrowRight size={18} />
                  </button>

                  <button
                    type="button"
                    className="contact-new-enquiry"
                    onClick={handleNewEnquiry}
                  >
                    Send Another Enquiry
                  </button>

                </div>

              </div>

            ) : (

              <form
                className="contact-form"
                onSubmit={handleSubmit}
                aria-busy={isSubmitting}
              >

                {/* NAME AND PHONE */}

                <div className="contact-form-row">

                  <div className="contact-field">

                    <label htmlFor="contact-name">
                      Your Name <span>*</span>
                    </label>

                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Enter your name"
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      onInput={clearCustomValidity}
                      disabled={isSubmitting}
                      required
                    />

                  </div>

                  <div className="contact-field">

                    <label htmlFor="contact-phone">
                      Phone Number <span>*</span>
                    </label>

                    <div className="contact-phone-input">

                      <span className="contact-country-code">
                        +91
                      </span>

                      <input
                        id="contact-phone"
                        type="tel"
                        name="phone"
                        placeholder="10-digit mobile number"
                        autoComplete="tel-national"
                        inputMode="numeric"
                        pattern="[6-9][0-9]{9}"
                        minLength={10}
                        maxLength={10}
                        title="Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9."
                        onInput={handlePhoneInput}
                        disabled={isSubmitting}
                        required
                      />

                    </div>

                  </div>

                </div>

                {/* EMAIL */}

                <div className="contact-field">

                  <label htmlFor="contact-email">
                    Email Address
                  </label>

                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    maxLength={191}
                    onInput={clearCustomValidity}
                    disabled={isSubmitting}
                  />

                </div>

                {/* CLASS / COURSE */}

                <div className="contact-field">

                  <label htmlFor="contact-class">
                    Class / Course <span>*</span>
                  </label>

                  <select
                    id="contact-class"
                    name="class"
                    value={selectedClass}
                    onChange={handleClassChange}
                    disabled={isSubmitting}
                    required
                  >

                    <option value="" disabled>
                      Select class or course
                    </option>

                    {Object.keys(subjectsByCourse).map(
                      (course) => (
                        <option
                          value={course}
                          key={course}
                        >
                          {course}
                        </option>
                      )
                    )}

                  </select>

                </div>

                {/* SUBJECT */}

                <div className="contact-field">

                  <label htmlFor="contact-subject">
                    Select Subject <span>*</span>
                  </label>

                  <select
                    id="contact-subject"
                    name="subject"
                    value={selectedSubject}
                    onChange={(event) =>
                      setSelectedSubject(event.target.value)
                    }
                    disabled={!selectedClass || isSubmitting}
                    required
                  >

                    <option value="" disabled>
                      {selectedClass
                        ? "Select your subject"
                        : "First select your class / course"}
                    </option>

                    {availableSubjects.map((subject) => (
                      <option
                        value={subject}
                        key={subject}
                      >
                        {subject}
                      </option>
                    ))}

                  </select>

                </div>

                {/* MESSAGE */}

                <div className="contact-field">

                  <label htmlFor="contact-message">
                    Your Message <span>*</span>
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    placeholder="Tell us about your requirements..."
                    minLength={5}
                    maxLength={1500}
                    onInput={clearCustomValidity}
                    disabled={isSubmitting}
                    required
                  />

                </div>

                {/* ERROR MESSAGE */}

                {errorMessage && (

                  <div
                    className="contact-error-message"
                    role="alert"
                  >
                    <AlertCircle size={20} />

                    <span>{errorMessage}</span>
                  </div>

                )}

                {/* SUBMIT BUTTON */}

                <button
                  type="submit"
                  className="contact-submit"
                  disabled={isSubmitting}
                >

                  {isSubmitting ? (

                    <>
                      <LoaderCircle
                        size={20}
                        className="contact-loading-spinner"
                      />

                      Submitting Enquiry...
                    </>

                  ) : (

                    <>
                      Send Enquiry
                      <ArrowRight size={19} />
                    </>

                  )}

                </button>

              </form>

            )}

          </div>

        </div>

      </div>
    </section>
  );
}