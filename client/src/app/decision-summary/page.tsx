"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import styles from "./decision-summary.module.css";

function DecisionSummaryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const procedure = searchParams.get("procedure") || "Coronary Angioplasty";
  const hospitalName = searchParams.get("hospital_name") || "Apollo Nagpur";
  const hospitalId = searchParams.get("hospital_id") || "";
  const estimate = parseInt(searchParams.get("estimate") || "162000");
  const confidence = parseInt(searchParams.get("confidence") || "88");
  const city = searchParams.get("city") || "Nagpur";

  // Compute insurance/loan breakdown from estimate
  const insuranceCoverage = Math.round(estimate * 0.68);
  const outOfPocket = estimate - insuranceCoverage;
  const loanNeeded = Math.max(0, outOfPocket - 10000);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={() => router.push(`/cost-estimate?procedure=${encodeURIComponent(procedure)}&hospital_id=${hospitalId}&city=${encodeURIComponent(city)}`)}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <span style={{ fontSize: "1.125rem", color: "var(--primary)", fontWeight: 500, lineHeight: 1.2 }}>Decision</span>
          <span style={{ fontSize: "1.125rem", color: "var(--primary)", fontWeight: 500, lineHeight: 1.2 }}>Summary</span>
        </div>
        <span className="font-serif" style={{ color: "var(--primary)", fontSize: "1.125rem", fontWeight: 600 }}>Svastha AI</span>
      </div>

      <div className={styles.body}>
        <div className={styles.heroCard}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <h1 className="font-serif" style={{ color: "#fff", fontSize: "1.75rem", lineHeight: 1.1, maxWidth: "70%" }}>Your treatment summary</h1>
            <span style={{ display: "flex", alignItems: "center", gap: 4, background: "var(--primary-light)", color: "var(--primary)", padding: "4px 8px", borderRadius: 6, fontSize: "0.625rem", fontWeight: 800, letterSpacing: "0.05em" }}>
              <span className="material-icons" style={{ fontSize: 12 }}>verified</span>VERIFIED
            </span>
          </div>
          <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.8125rem", marginTop: 12, lineHeight: 1.5, maxWidth: "90%" }}>
            Our clinical engine has optimized your route based on cost, quality, and proximity.
          </p>
          <div style={{ marginTop: 20, display: "inline-flex", alignItems: "center", gap: 8, background: "var(--primary-dark)", padding: "6px 16px", borderRadius: 20 }}>
            <span style={{ fontSize: "0.75rem", color: "#fff", fontWeight: 600 }}>Confidence Score</span>
            <span style={{ background: "#6ea78d", color: "#fff", padding: "2px 8px", borderRadius: 12, fontSize: "0.75rem", fontWeight: 700 }}>{confidence}%</span>
          </div>
        </div>

        <div className={styles.cardsWrap}>
          <div className="card-white" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ background: "var(--primary-light)", color: "var(--primary)", padding: 4, borderRadius: 6 }}>
                <span className="material-icons-outlined" style={{ fontSize: 16 }}>medical_services</span>
              </div>
              <span style={{ fontSize: "0.625rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em" }}>PROCEDURE</span>
            </div>
            <span style={{ fontSize: "1.0625rem", color: "var(--text-primary)", fontWeight: 500 }}>{procedure}</span>
          </div>

          <div style={{ display: "flex", gap: 16 }}>
            <div className="card-white" style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ background: "var(--primary-light)", color: "var(--primary)", padding: 4, borderRadius: 6 }}>
                  <span className="material-icons-outlined" style={{ fontSize: 16 }}>business</span>
                </div>
                <span style={{ fontSize: "0.625rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em" }}>HOSPITAL</span>
              </div>
              <span style={{ fontSize: "0.9375rem", color: "var(--text-primary)", fontWeight: 500 }}>{hospitalName}</span>
            </div>

            <div className="card-white" style={{ flex: 1, background: "#F4F7F9", border: "1px solid var(--border-light)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <div style={{ background: "#2ECC7A", color: "#fff", padding: 4, borderRadius: 6 }}>
                  <span className="material-icons-outlined" style={{ fontSize: 16 }}>payments</span>
                </div>
                <span style={{ fontSize: "0.625rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em" }}>ESTIMATED COST</span>
              </div>
              <span className="font-mono" style={{ fontSize: "1.25rem", color: "var(--primary)", fontWeight: 800 }}>₹{estimate.toLocaleString("en-IN")}</span>
              <div style={{ fontSize: "0.625rem", color: "var(--text-muted)", marginTop: 2 }}>Customised</div>
            </div>
          </div>

          <div className="card-white" style={{ marginTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8125rem", marginBottom: 8 }}>
              <span>Insurance coverage estimate</span>
              <span className="font-mono">₹{insuranceCoverage.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8125rem", marginBottom: 8 }}>
              <span>Out-of-pocket amount</span>
              <span className="font-mono">₹{outOfPocket.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8125rem" }}>
              <span>Loan amount needed</span>
              <span className="font-mono">₹{loanNeeded.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", padding: "12px 20px", fontSize: "0.75rem", color: "var(--text-muted)", fontStyle: "italic", lineHeight: 1.4 }}>
          *This is an estimate based on aggregated data. Final costs may vary.*
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
          <button className={styles.ctaPrimaryTop} onClick={() => router.push("/loan-application")}>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "1rem", fontWeight: 700 }}>Apply for Healthcare Loan →</div>
              <div style={{ fontSize: "0.6875rem", color: "#86c9a8", fontWeight: 500, marginTop: 2 }}>Low interest medical financing</div>
            </div>
            <span className="material-icons" style={{ fontSize: 20 }}>chevron_right</span>
          </button>

          <button className={styles.ctaSecondaryBtn} onClick={() => router.push("/insurance-claim")}>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: "1rem", fontWeight: 700 }}>Start Insurance Pre-Authorization →</div>
              <div style={{ fontSize: "0.6875rem", color: "var(--text-muted)", fontWeight: 500, marginTop: 2 }}>Direct TPA cashless processing</div>
            </div>
            <span className="material-icons-outlined" style={{ fontSize: 20 }}>security</span>
          </button>
        </div>
      </div>

      <nav className="bottom-nav">
        {[
          { i: "home", l: "HOME", p: "/home" },
          { i: "search", l: "SEARCH", p: "/search" },
          { i: "account_balance", l: "LOANS", p: "/loan-application" },
          { i: "security", l: "INSURE", p: "/insurance-pre-auth" },
          { i: "person", l: "PROFILE", p: "/profile" },
        ].map((n) => (
          <button key={n.l} className={`bottom-nav-item ${n.l === "CLAIMS" ? "active" : ""}`} onClick={() => router.push(n.p)}>
            <span className="material-icons">{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function DecisionSummary() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span>
        </div>
      }
    >
      <DecisionSummaryContent />
    </Suspense>
  );
}
