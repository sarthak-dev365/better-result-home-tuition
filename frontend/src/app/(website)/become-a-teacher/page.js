"use client";
import { useRegistrationSettings, formatFee } from "@/lib/registration-fee";
import Link from "next/link";
import {
  GraduationCap,
  ArrowRight,
  ClipboardCheck,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import "@/styles/pages/teacher-payment.css";
export default function TeacherLanding() {
  const {settings,error}=useRegistrationSettings();
  return (
    <main className="brht-pay brht-portal">
      <section className="brht-portal-hero">
        <div>
          <span className="brht-eyebrow">
            TEACH WITH BETTER RESULT HOME TUITION
          </span>
          <h1>
            Inspire young minds.
            <br />
            Build your teaching career.
          </h1>
          <p>
            Join our tutor network and connect with students looking for
            dedicated educators. Apply online and complete your registration
            securely.
          </p>
          <div className="brht-portal-actions">
            {settings?.registrationOpen ? <Link className="brht-cta" href="/become-a-teacher/apply">
              Start New Application <ArrowRight size={19} />
            </Link> : <span role="status">{error ? "Registration settings unavailable" : settings ? "Registration currently closed" : "Loading registration settings…"}</span>}
            <Link className="brht-cta outline" href="/become-a-teacher/resume">
              Continue Existing Application
            </Link>
          </div>
        </div>
        <aside>
          <GraduationCap size={48} />
          <h2>Teacher registration</h2>
          <p>Online application · Document submission · Secure payment</p>
          <strong>{formatFee(settings?.registrationFeePaise)}</strong>
          <small>Registration fee</small>
        </aside>
      </section>
      <section className="brht-portal-section">
        <span className="brht-eyebrow">HOW IT WORKS</span>
        <h2>Your journey starts here</h2>
        <div className="brht-portal-grid">
          {[
            [
              ClipboardCheck,
              "01",
              "Complete your application",
              "Provide your qualifications, teaching preferences and supporting documents.",
            ],
            [
              CreditCard,
              "02",
              "Pay registration fee",
              "Save your reference and complete your application fee using our UPI QR and WhatsApp verification.",
            ],
            [
              ShieldCheck,
              "03",
              "Application review",
              "Receive payment confirmation. Our team will review your application separately.",
            ],
          ].map(([Icon, n, title, desc]) => (
            <article key={n}>
              <Icon size={28} />
              <small>STEP {n}</small>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
        <div className="brht-portal-resume">
          <div>
            <h2>Already submitted your application?</h2>
            <p>
              Use your reference and saved payment access to continue without
              filling the form again.
            </p>
          </div>
          <Link className="brht-cta" href="/become-a-teacher/resume">
            Continue to Payment <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <section className="brht-portal-section brht-preparation">
        <span className="brht-eyebrow">BEFORE YOU APPLY</span>
        <h2>Prepare for your application</h2>
        <div className="brht-portal-grid">
          <article><h3>Personal details</h3><p>Keep your contact and address information ready.</p></article>
          <article><h3>Teaching profile</h3><p>Prepare your qualifications, experience, subjects and availability.</p></article>
          <article><h3>Supporting documents</h3><p>Keep your documents ready in the formats shown in the application form.</p></article>
        </div>
        <h2>Frequently asked questions</h2>
        <details><summary>Does payment guarantee selection?</summary><p>No. Your application is reviewed separately after payment verification.</p></details>
        <details><summary>How is my payment confirmed?</summary><p>Send your screenshot and UPI reference via WhatsApp. Our team verifies the actual bank credit before confirming payment.</p></details>
        <details><summary>Can I continue later?</summary><p>After submission, save your application reference and private recovery code. Recovery codes expire after 48 hours.</p></details>
      </section>
    </main>
  );
}
