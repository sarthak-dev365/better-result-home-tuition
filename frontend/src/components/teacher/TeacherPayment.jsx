"use client";
import { validFee, formatFee } from "@/lib/registration-fee";
import {useState,useEffect,useRef} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {CheckCircle2,MessageCircle,Download,Clock3,ShieldCheck} from "lucide-react";
import "@/styles/pages/teacher-payment.css";
const recoveryKey="brht.teacher.payment.v1";
export default function TeacherPayment({confirmation=false}) {
 const router=useRouter();
 const [applicationFee,setApplicationFee]=useState(null);
  const [applicationId,setApplicationId]=useState("");
 const [paymentToken,setPaymentToken]=useState("");
 const [paymentState,setPaymentState]=useState("pending");
 const [paymentBusy,setPaymentBusy]=useState(false);
 const [paymentMessage,setPaymentMessage]=useState("");
 const [recoveryChecked,setRecoveryChecked]=useState(false);
 const [legacyReview,setLegacyReview]=useState(false);
 const [emailStatus,setEmailStatus]=useState("unavailable");
 const [ready,setReady]=useState(false);
 const paymentLock=useRef(false);
 useEffect(()=>{const timer=window.setTimeout(()=>{try{const saved=JSON.parse(sessionStorage.getItem(recoveryKey)||"null");if(saved && typeof saved.reference=== "string" && /^TCH-[A-Za-z0-9-]{1,36}$/.test(saved.reference)){setApplicationId(saved.reference);if(typeof saved.token=== "string" && saved.token.length<=4096 && saved.expiresAt>Date.now())setPaymentToken(saved.token);}}catch{}finally{setReady(true);}},0);return ()=>window.clearTimeout(timer);},[]);
  const paymentRequest = async (action, extra = {}) => {
    const response = await fetch(`/api/teacher-applications/${encodeURIComponent(applicationId)}/payment/${action}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: paymentToken, ...extra }), cache: "no-store",
    });
    const result = await response.json().catch(() => null);
    if (response.status === 401) {
      setPaymentToken(""); setRecoveryChecked(false);
      try { sessionStorage.setItem(recoveryKey, JSON.stringify({ reference: applicationId })); } catch {}
      throw new Error("Payment access expired. Contact support with your reference.");
    }
    if (!response.ok || !result?.success) throw new Error(result?.message || "Payment status could not be confirmed.");
    return result;
  };
  const applyPaymentStatus = (result) => {
    if (!validFee(result.registrationFeePaise) || result.currency !== "INR") throw new Error("Application fee unavailable.");
    setApplicationFee(result.registrationFeePaise);
    setEmailStatus(result.emailStatus||"unavailable");
    setLegacyReview(result.legacyReview===true);
    const state = result.paymentStatus;
    setPaymentState(state === "paid" ? "paid" : state === "refunded" ? "refunded" : state === "unpaid" ? "unpaid" : "pending");
    setPaymentMessage(state === "paid" ? "Payment verified successfully." : state === "refunded" ? "Payment refunded. Contact support for assistance." : "Payment is not confirmed. Check status before retrying.");
    if (state === "paid" && !confirmation) router.replace("/become-a-teacher/success");
    if (state !== "paid" && confirmation) router.replace("/become-a-teacher/payment");
  };
  const checkPayment = async () => {
    if (paymentLock.current || !paymentToken) return;
    paymentLock.current = true; setPaymentBusy(true);
    try { applyPaymentStatus(await paymentRequest("status")); setRecoveryChecked(true); }
    catch (error) { setPaymentMessage(error.message); }
    finally { paymentLock.current = false; setPaymentBusy(false); }
  };
 useEffect(()=>{if(!paymentToken || !applicationId)return;const timer=window.setTimeout(()=>{void checkPayment();},0);return ()=>window.clearTimeout(timer);},[paymentToken,applicationId]);
 useEffect(()=>{if(!paymentToken || !applicationId || (paymentState==="paid" && (!confirmation || !["pending","sending"].includes(emailStatus))) || paymentState==="refunded")return;const timer=setInterval(()=>{if(document.visibilityState==="visible")checkPayment();},15000);return ()=>clearInterval(timer);},[paymentToken,applicationId,paymentState,confirmation,emailStatus]);
 const paid=paymentState==="paid";
 const support="https://wa.me/917037374833?text="+encodeURIComponent("Hello Better Result Home Tuition, I need help with teacher registration. Reference: "+applicationId);
 return <main className="brht-pay"><header className="brht-pay-hero"><div>BETTER RESULT HOME TUITION</div><h1>{confirmation && paid ? "Registration payment confirmed" : "Complete your registration"}</h1><p>Teacher application · Secure registration payment</p></header><div className="brht-pay-wrap"><nav aria-label="Registration progress" className="brht-pay-progress"><span>1. Application</span><span aria-current={!confirmation?"step":undefined}>2. Payment</span><span aria-current={confirmation?"step":undefined}>3. Confirmation</span></nav><section className="brht-pay-card" aria-busy={paymentBusy} data-paid={paid}>
 {!ready ? <p role="status">Loading saved application…</p> : !applicationId ? <><h2>No saved application in this tab</h2><p>If you already submitted, contact support before applying again.</p><Link href="/become-a-teacher">Open registration portal</Link> <Link href="/become-a-teacher/resume">Continue existing application</Link></> : <><div className="brht-pay-heading"><CheckCircle2 size={32}/><div><h2>{paid?"Payment confirmed successfully":"Application saved"}</h2><p>{paid?"Thank you for registering with Better Result Home Tuition. Your registration payment has been verified successfully.":"Your application has been submitted. Follow the two steps below to complete registration."}</p></div></div><div className="brht-pay-reference"><small>APPLICATION REFERENCE</small><strong>{applicationId}</strong></div><dl className="brht-pay-summary"><div><dt>Registration fee</dt><dd>{formatFee(applicationFee)}</dd></div><div><dt>Payment status</dt><dd>{paid?"Paid":paymentState==="refunded"?"Refunded":paymentState==="unpaid"?"Unpaid":"Confirmation pending"}</dd></div></dl>
 {!confirmation && !paid && paymentState!=="refunded" && paymentToken && recoveryChecked && validFee(applicationFee) && <div className="brht-direct-upi">{legacyReview ? <p>Previous payment order exists. Contact support to confirm it was not paid before making another payment.</p> : <><div className="brht-qr-panel"><small>STEP 01 · UPI PAYMENT</small><h2>Scan &amp; Pay</h2><strong className="brht-qr-amount">{formatFee(applicationFee)}</strong><img src="/images/teacher/direct-upi.webp" alt="Original UPI payment QR" width="320" style={{maxWidth:"100%",height:"auto",background:"white",padding:12}}/><p>Pay exactly {formatFee(applicationFee)}. Confirm the receiver in your UPI app.</p><a className="brht-qr-download" href="/images/teacher/direct-upi.webp" download="BRHT-UPI.webp"><Download size={17}/> Save original QR</a></div></>}<div className="brht-proof-box"><h3 className="brht-proof-heading">STEP 02 · Send payment proof</h3><p>Choose either one of the official WhatsApp numbers below. Attach your payment screenshot and enter your 12-digit UPI transaction reference in the message. You only need to send it to ONE number, not both.</p>{["7037374833","7017613455"].map(n=><a key={n} className="brht-pay-primary brht-whatsapp" href={"https://wa.me/91"+n+"?text="+encodeURIComponent("Hello BRHT, please verify my teacher registration payment. Application: "+applicationId+". Fee: "+formatFee(applicationFee)+". UPI reference: ")} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/> WhatsApp +91 {n}</a>)}<p className="brht-proof-note">Never share your UPI PIN or OTP. Do not make a second payment if money has been deducted.</p></div></div>}

 {paymentToken && !paid && paymentState!=="refunded" && <div className="brht-verification-panel"><h3><Clock3 size={20}/> Awaiting payment confirmation</h3><p>After you send proof, our team checks the actual bank credit. This page refreshes automatically while open.</p><button className="brht-pay-secondary" disabled={paymentBusy} onClick={checkPayment}>{paymentBusy?"Please wait…":"Check Payment Status"}</button></div>}
 <p className="brht-pay-message" role="status">{paymentMessage||(!paymentToken?"Payment access unavailable or expired. Contact support with your reference.":paymentBusy?"Checking payment status…":"")}</p>{!paid && <p className="brht-pay-note">This page checks for confirmation automatically while open. If money has been deducted, do not pay again. Keep your application reference for support.</p>}</>}
 {paid && <div className="brht-next-steps"><h3><ShieldCheck size={22}/> Registration payment complete</h3><p>Your teaching profile is now ready for review. Our team will contact you regarding the next steps. Payment confirmation is not application approval.</p><p>Keep your application reference for future correspondence.</p>{emailStatus!=="disabled" && <p role="status">{emailStatus==="sent"?"Confirmation email accepted by our email service. Please check your inbox or spam folder.":emailStatus==="pending"||emailStatus==="sending"?"Your confirmation email is awaiting delivery.":emailStatus==="failed"?"Email delivery could not be confirmed. Your payment remains verified.":"Email confirmation status is unavailable. Your payment remains verified."}</p>}<Link className="brht-pay-primary brht-home-action" href="/">Return to homepage</Link></div>}
 <div className="brht-pay-links"><a href={support} target="_blank" rel="noopener noreferrer">Contact support</a>{!paid && <Link href="/">Back to Home</Link>}</div>

 </section></div></main>;
}
