"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import styles from "./booking-summary.module.css";

function BookingSummaryContent() {
  const router = useRouter();
  const params = useSearchParams();

  const hospital = params.get("hospital") || "Apollo Nagpur";
  const procedure = params.get("procedure") || "Coronary Angioplasty";
  const date = params.get("date") || "22 April 2026";
  const time = params.get("time") || "10:30 AM";
  const doctor = params.get("doctor") || "Dr. A. Kulkarni";
  const room = params.get("room") || "Semi-Private";
  const doctorFee = params.get("doctorFee") || "₹800";

  const roomPrices: Record<string, string> = {
    "General Ward": "₹8,000",
    "Semi-Private": "₹18,000",
    "Private Suite": "₹32,000",
    "Deluxe Suite": "₹48,000",
  };

  const procedureCost = "₹1,20,000";
  const roomCost = roomPrices[room] || "₹18,000";
  const estimatedTotal = "₹1,62,000";

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={() => router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <span style={{ fontSize: "0.9375rem", color: "var(--primary)", fontWeight: 600 }}>Booking Summary</span>
        <div style={{ width: 40 }}></div>
      </div>

      <div className={styles.body}>
        {/* Confirmation Banner */}
        <div className={styles.confirmBanner}>
          <div className={styles.confirmIcon}>
            <span className="material-icons" style={{ fontSize: 24 }}>check</span>
          </div>
          <div>
            <div className={styles.confirmTitle}>Booking ready to confirm</div>
            <div className={styles.confirmSub}>Review your details below</div>
          </div>
        </div>

        {/* Receipt Card */}
        <div className={styles.receiptCard}>
          <div className={styles.receiptHeader}>
            <div className={styles.receiptHospital}>{hospital}</div>
            <div className={styles.receiptProcedure}>{procedure}</div>
          </div>
          <div className={styles.receiptBody}>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>
                <span className="material-icons-outlined">calendar_today</span>Date
              </span>
              <span className={styles.receiptValue}>{date}</span>
            </div>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>
                <span className="material-icons-outlined">schedule</span>Time
              </span>
              <span className={styles.receiptValue}>{time}</span>
            </div>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>
                <span className="material-icons-outlined">person</span>Doctor
              </span>
              <span className={styles.receiptValue}>{doctor}</span>
            </div>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>
                <span className="material-icons-outlined">bed</span>Room
              </span>
              <span className={styles.receiptValue}>{room}</span>
            </div>
          </div>
        </div>

        {/* Cost Breakdown */}
        <div className={styles.costSection}>
          <div className={styles.costTitle}>Estimated Cost Breakdown</div>
          <div className={styles.costRow}>
            <span className={styles.costLabel}>Procedure cost</span>
            <span className={styles.costValue}>{procedureCost}</span>
          </div>
          <div className={styles.costRow}>
            <span className={styles.costLabel}>Room charges (est. 4 days)</span>
            <span className={styles.costValue}>{roomCost}</span>
          </div>
          <div className={styles.costRow}>
            <span className={styles.costLabel}>Doctor consultation</span>
            <span className={styles.costValue}>{doctorFee}</span>
          </div>
          <div className={styles.costRow}>
            <span className={styles.costLabel}>Medicines & consumables</span>
            <span className={styles.costValue}>₹15,000</span>
          </div>
          <div className={styles.costRow}>
            <span className={styles.costLabel}>Diagnostics & labs</span>
            <span className={styles.costValue}>₹8,200</span>
          </div>
          <div className={styles.costTotal}>
            <span className={styles.costTotalLabel}>Estimated Total</span>
            <span className={styles.costTotalValue}>{estimatedTotal}</span>
          </div>
        </div>

        {/* Insurance Match */}
        <div className={styles.insuranceMatch}>
          <span className="material-icons" style={{ color: "#22c55e", fontSize: 22 }}>verified</span>
          <span className={styles.insuranceText}>Star Health policy covers cashless treatment here</span>
        </div>

        {/* Action CTAs */}
        <div className={styles.ctaSection}>
          <button className={`${styles.ctaCard} ${styles.ctaSecondary}`} onClick={() => router.push(`/loan-application?hospital=${encodeURIComponent(hospital)}&procedure=${encodeURIComponent(procedure)}&amount=${encodeURIComponent(estimatedTotal)}`)}>
            <div className={styles.ctaLeft}>
              <span className={styles.ctaTitle}>Apply for Healthcare Loan</span>
              <span className={styles.ctaSub}>Low-interest medical financing · EMI options</span>
            </div>
            <span className="material-icons-outlined" style={{ fontSize: 22 }}>chevron_right</span>
          </button>

          <button className={`${styles.ctaCard} ${styles.ctaPrimary}`} onClick={() => router.push(`/insurance-pre-auth?hospital=${encodeURIComponent(hospital)}&procedure=${encodeURIComponent(procedure)}`)}>
            <div className={styles.ctaLeft}>
              <span className={styles.ctaTitle}>Start Insurance Pre-Auth</span>
              <span className={styles.ctaSub}>Direct TPA cashless processing</span>
            </div>
            <span className="material-icons" style={{ fontSize: 22 }}>security</span>
          </button>
        </div>

        <div style={{ textAlign: "center", fontSize: "0.6875rem", color: "var(--text-hint)", fontStyle: "italic", padding: "8px 20px" }}>
          *Final costs may vary based on clinical requirements and complications
        </div>
      </div>

      <nav className="bottom-nav">
        {[
          { i: "home", l: "HOME", p: "/home" },
          { i: "search", l: "SEARCH", p: "/search" },
          { i: "account_balance", l: "LOANS", p: "/loan-application" }, { i: "security", l: "INSURE", p: "/insurance-pre-auth" },
          { i: "person", l: "PROFILE", p: "/profile" },
        ].map((n) => (
          <button key={n.l} className="bottom-nav-item" onClick={() => router.push(n.p)}>
            <span className="material-icons">{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function BookingSummary() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span></div>}>
      <BookingSummaryContent />
    </Suspense>
  );
}
