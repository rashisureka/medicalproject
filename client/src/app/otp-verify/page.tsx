"use client";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import styles from "./otp-verify.module.css";

export default function OtpVerify() {
  const router = useRouter();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [timer, setTimer] = useState(28);

  useEffect(() => {
    if(timer > 0) {
      const id = setTimeout(() => setTimer(t=>t-1), 1000);
      return () => clearTimeout(id);
    }
  }, [timer]);

  const handleChange = (val: string, index: number) => {
    if (isNaN(Number(val))) return;
    const newOtp = [...otp];
    newOtp[index] = val.substring(val.length - 1);
    setOtp(newOtp);

    if (val && index < 5) inputs.current[index + 1]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const isComplete = otp.every(v => v !== "");

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={()=>router.back()}><span className="material-icons-outlined">arrow_back</span></button>
      </div>

      <div className={styles.body}>
        <h1 className="font-serif" style={{fontSize:'1.625rem',lineHeight:1.2,marginBottom:8}}>Verify your number</h1>
        <p style={{fontSize:'0.875rem',color:'var(--text-muted)',marginBottom:32}}>OTP sent to +91 98765 43210 — <span style={{color:'var(--primary)',textDecoration:'underline'}}>tap to change</span></p>

        <div className={styles.otpGrid}>
          {otp.map((d, i) => (
            <input
              key={i}
              ref={el => { inputs.current[i] = el; }}
              className={`${styles.otpBox} font-mono ${d ? styles.otpFilled : ''}`}
              type="text"
              inputMode="numeric"
              value={d}
              onChange={e => handleChange(e.target.value, i)}
              onKeyDown={e => handleKeyDown(e, i)}
              autoFocus={i === 0}
            />
          ))}
        </div>

        <div style={{marginTop:24,textAlign:'center'}}>
          {timer > 0 ? (
            <span className="font-mono" style={{fontSize:'0.875rem',color:'var(--text-muted)'}}>Resend OTP in <span style={{color:'var(--primary)',fontWeight:600}}>0:{timer.toString().padStart(2,'0')}</span></span>
          ) : (
            <button style={{background:'transparent',border:'none',color:'var(--primary)',fontWeight:700,fontSize:'0.875rem',cursor:'pointer'}}>Resend OTP</button>
          )}
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" disabled={!isComplete} onClick={()=>router.push("/profile-setup")}>
          Verify & Continue →
        </button>
      </div>
    </div>
  );
}
