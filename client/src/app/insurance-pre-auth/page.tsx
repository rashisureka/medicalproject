"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import styles from "./insurance-pre-auth.module.css";

function InsurancePreAuthContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);

  const fromBooking = params.get("hospital") !== null;

  const [procedure, setProcedure] = useState(fromBooking ? (params.get("procedure") || "Coronary Angioplasty") : "");
  const [hospital, setHospital] = useState(fromBooking ? (params.get("hospital") || "Apollo Nagpur") : "");
  const [insurer, setInsurer] = useState("Star Health");
  const [policyNumber, setPolicyNumber] = useState("SH-2024-4521");
  const [patientName, setPatientName] = useState("Arjun Sharma");

  const canSubmit = procedure.trim() && hospital.trim() && insurer.trim() && policyNumber.trim() && patientName.trim();

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => router.push("/document-upload"), 800);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={() => router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <span style={{ fontSize: "0.9375rem", color: "var(--primary)", fontWeight: 500 }}>Pre-Authorization</span>
        <div style={{ width: 40 }}></div>
      </div>

      <div className={styles.body}>
        <div className={styles.infoCard}>
          <span className="material-icons" style={{ fontSize: 18 }}>
            {fromBooking ? "auto_awesome" : "edit_note"}
          </span>
          {fromBooking
            ? "We've auto-drafted your pre-auth request"
            : "Fill in your treatment and insurance details"
          }
        </div>

        {/* Manual entry form when accessed directly */}
        {!fromBooking && (
          <div className={styles.manualForm}>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Patient Name</label>
              <input type="text" className={styles.formInput} value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Full name as on policy" />
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Procedure / Treatment</label>
              <input type="text" className={styles.formInput} value={procedure} onChange={(e) => setProcedure(e.target.value)} placeholder="e.g. Coronary Angioplasty" />
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Hospital</label>
              <input type="text" className={styles.formInput} value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="e.g. Apollo Hospitals, Nagpur" />
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Insurance Provider</label>
              <input type="text" className={styles.formInput} value={insurer} onChange={(e) => setInsurer(e.target.value)} placeholder="e.g. Star Health, HDFC Ergo" />
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Policy Number</label>
              <input type="text" className={`${styles.formInput} font-mono`} value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} placeholder="e.g. SH-2024-XXXX" />
            </div>
          </div>
        )}

        {/* Request Summary - always shown */}
        <div className="card-white" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 className="font-serif" style={{ fontSize: "1.125rem" }}>Request Summary</h2>
          <div className={styles.sumRow}>
            <span className={styles.sumLabel}>Procedure</span>
            <span className={styles.sumVal}>{procedure || "—"}</span>
          </div>
          <div className={styles.sumRow}>
            <span className={styles.sumLabel}>ICD-10 Code</span>
            <span className={`${styles.sumVal} font-mono`} style={{ color: "var(--text-muted)" }}>I25.10</span>
          </div>
          <div className={styles.sumRow}>
            <span className={styles.sumLabel}>Insurer</span>
            <span className={styles.sumVal}>{insurer || "—"}</span>
          </div>
          <div className={styles.sumRow}>
            <span className={styles.sumLabel}>Hospital</span>
            <span className={styles.sumVal} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {hospital || "—"} {hospital && <span className="badge-green" style={{ fontSize: "0.5625rem" }}>Cashless ✓</span>}
            </span>
          </div>
          <div className={styles.sumRow}>
            <span className={styles.sumLabel}>Policy</span>
            <span className={`${styles.sumVal} font-mono`}>{policyNumber ? `--${policyNumber.slice(-4)}` : "—"}</span>
          </div>
        </div>

        <div className={styles.coverageSection}>
          <h2 className="font-serif" style={{ fontSize: "1.125rem", marginBottom: 12 }}>Coverage Check</h2>

          <div className={styles.covGreen}>
            <span className="material-icons" style={{ fontSize: 20 }}>verified</span>
            <span>Procedure is covered under your policy ✓</span>
          </div>

          <div className={styles.covAmber}>
            <span className="material-icons" style={{ fontSize: 20 }}>warning_amber</span>
            <span>Note: Pre-existing cardiac conditions may have 2-year waiting clause — verify with insurer</span>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" onClick={handleSubmit} disabled={!canSubmit || loading}>
          {loading ? "Sending..." : "Send Pre-Auth Request →"}
        </button>
        <div style={{ textAlign: "center", marginTop: 12, fontSize: "0.6875rem", color: "var(--text-hint)" }}>Request sent digitally — no paperwork needed</div>
      </div>
    </div>
  );
}

export default function InsurancePreAuth() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span></div>}>
      <InsurancePreAuthContent />
    </Suspense>
  );
}
