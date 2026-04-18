"use client";
import { useRouter } from "next/navigation";
import styles from "./phone-entry.module.css";

export default function PhoneEntry() {
  const router = useRouter();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={()=>router.back()}><span className="material-icons-outlined">arrow_back</span></button>
      </div>

      <div className={styles.body}>
        <h1 className="font-serif" style={{fontSize:'1.625rem',lineHeight:1.2,marginBottom:8}}>Enter your mobile number</h1>
        <p style={{fontSize:'0.875rem',color:'var(--text-muted)',marginBottom:32}}>We&apos;ll send you a 6-digit OTP to verify</p>

        <div className={styles.inputWrap}>
          <div className={styles.prefixBox}>
            <span style={{fontSize:'1.125rem'}}>🇮🇳</span>
            <span className="font-mono" style={{fontSize:'0.9375rem',color:'var(--text-muted)'}}>+91</span>
          </div>
          <div className={styles.divider}></div>
          <input type="tel" className={`${styles.input} font-mono`} placeholder="98765 43210" autoFocus />
        </div>

        <p style={{fontSize:'0.6875rem',color:'var(--text-muted)',marginTop:12}}>
          By continuing you agree to our Terms & Privacy Policy
        </p>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" onClick={()=>router.push("/otp-verify")}>Send OTP →</button>
      </div>
    </div>
  );
}
