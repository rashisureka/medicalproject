"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import styles from "./loan-application.module.css";

function LoanApplicationContent() {
  const router = useRouter();
  const params = useSearchParams();

  // Detect if coming from booking flow (pre-filled) or direct navbar access (manual)
  const fromBooking = params.get("hospital") !== null;

  const [fullName, setFullName] = useState("Arjun Sharma");
  const [mobile, setMobile] = useState("+91 98765 43210");
  const [treatment, setTreatment] = useState(fromBooking ? (params.get("procedure") || "Coronary Angioplasty") : "");
  const [hospital, setHospital] = useState(fromBooking ? (params.get("hospital") || "Apollo Nagpur") : "");
  const [loanAmount, setLoanAmount] = useState(50000);
  const [tenure, setTenure] = useState(12);

  const monthlyEmi = useMemo(() => {
    const monthlyRate = 0.015;
    const numerator = loanAmount * monthlyRate * (1 + monthlyRate) ** tenure;
    const denominator = (1 + monthlyRate) ** tenure - 1;
    return Math.round(numerator / denominator);
  }, [loanAmount, tenure]);

  const canSubmit = fullName.trim() && mobile.trim() && treatment.trim() && hospital.trim();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={() => router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <span style={{ fontSize: "0.9375rem", color: "var(--primary)", fontWeight: 500 }}>Apply for Loan</span>
        <div style={{ width: 40 }}></div>
      </div>

      <div className={styles.body}>
        <div className={styles.infoCard}>
          <span className="material-icons" style={{ fontSize: 18 }}>
            {fromBooking ? "auto_awesome" : "edit_note"}
          </span>
          {fromBooking
            ? "Pre-filled from your booking — just review and confirm"
            : "Fill in your treatment details to get started"
          }
        </div>

        <div className={styles.formSection}>
          <div className={styles.field}>
            <label className={styles.label}>Full Name</label>
            <input type="text" className={styles.input} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Mobile</label>
            <input type="tel" className={`${styles.input} font-mono`} value={mobile} onChange={(e) => setMobile(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Treatment / Procedure</label>
            <input
              type="text"
              className={styles.input}
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              placeholder="e.g. Coronary Angioplasty, Knee Replacement"
              readOnly={fromBooking}
              style={fromBooking ? {} : { borderColor: treatment ? "var(--primary)" : undefined }}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Hospital</label>
            <input
              type="text"
              className={styles.input}
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              placeholder="e.g. Apollo Hospitals, Nagpur"
              readOnly={fromBooking}
              style={fromBooking ? {} : { borderColor: hospital ? "var(--primary)" : undefined }}
            />
          </div>

          {!fromBooking && (
            <div className={styles.field}>
              <label className={styles.label}>Insurance Provider (optional)</label>
              <input type="text" className={styles.input} placeholder="e.g. Star Health, HDFC Ergo" />
            </div>
          )}

          <div className={styles.field} style={{ marginTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <label className={styles.label}>Loan Amount Required</label>
              <span className="font-mono" style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--primary)" }}>₹{loanAmount.toLocaleString("en-IN")}</span>
            </div>
            <input type="range" className={styles.slider} min="10000" max="500000" step="10000" value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>EMI Tenure</label>
            <div className={styles.inputWrapIcon}>
              <select className={styles.input} style={{ appearance: "none" }} value={tenure} onChange={(e) => setTenure(Number(e.target.value))}>
                <option value="6">6 months</option>
                <option value="12">12 months</option>
                <option value="18">18 months</option>
                <option value="24">24 months</option>
                <option value="36">36 months</option>
              </select>
              <span className="material-icons-outlined" style={{ color: "var(--text-hint)" }}>expand_more</span>
            </div>
          </div>
        </div>

        <div className={styles.emiCard}>
          <div style={{ fontSize: "0.625rem", fontWeight: 800, color: "var(--primary)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 4 }}>Est. EMI</div>
          <div className="font-mono" style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--primary)" }}>₹{monthlyEmi.toLocaleString("en-IN")}<span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>/month</span></div>
        </div>

        <div className={styles.eligibilityNote}>
          <span className="material-icons" style={{ fontSize: 16, color: "var(--primary)" }}>check_circle</span>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>You&apos;re likely eligible based on your profile</span>
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" onClick={() => router.push("/loan-tracker")} disabled={!canSubmit}>Submit Loan Application →</button>
      </div>
    </div>
  );
}

export default function LoanApplication() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span></div>}>
      <LoanApplicationContent />
    </Suspense>
  );
}
