"use client";
import { useEffect, useState } from "react";
export const validFee = n => Number.isSafeInteger(n) && n >= 100 && n <= 100000000;
export const formatFee = n => validFee(n) ? new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR"}).format(n/100) : "Unavailable";
export function useRegistrationSettings() {
 const [settings,setSettings]=useState(null);
 const [error,setError]=useState(false);
 useEffect(()=>{const controller=new AbortController();
 fetch("/api/teacher-registration/settings",{cache:"no-store",signal:controller.signal}).then(async r=>{const j=await r.json();const s=j.settings;if(!r.ok||!j.success||!validFee(s?.registrationFeePaise)||s.currency!=="INR"||typeof s.registrationOpen!=="boolean")throw new Error("Invalid settings");setSettings(s);}).catch(()=>{if(!controller.signal.aborted)setError(true);});return ()=>controller.abort();},[]);
 return {settings,error};
}
