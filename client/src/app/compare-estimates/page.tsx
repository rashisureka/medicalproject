"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import styles from "./compare-estimates.module.css";

interface HospitalCompare {
  hospital: {
    id: number;
    hospital_id: string;
    hospital_name: string;
    city: string;
    tier: string;
    rating: number;
    nabh_accredited: boolean;
    has_cashless: boolean;
    insurance_accepted: string;
    loan_available: boolean;
  };
  estimate_min: number;
  estimate_max: number;
  estimate_avg: number;
  confidence_score: number;
  data_points: number;
  loan_available: boolean;
}

function CompareEstimatesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const procedure = searchParams.get("procedure") || "Angioplasty";
  const city = searchParams.get("city") || "";

  const [hospitals, setHospitals] = useState<HospitalCompare[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCompare() {
      try {
        const params = new URLSearchParams({ procedure });
        if (city) params.set("city", city);
        const res = await fetch(`http://localhost:8000/api/cost-estimate/compare/?${params.toString()}`);
        const data = await res.json();
        setHospitals(data.hospitals || []);
      } catch (err) {
        console.error("Compare fetch failed:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCompare();
  }, [procedure, city]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span>
      </div>
    );
  }

  const bestHospital = hospitals[0];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className="top-back-btn" onClick={() => router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <h1>Compare estimates</h1>
        <div style={{ width: 40 }}></div>
      </header>

      <main className={styles.body}>
        <div className={styles.summaryChips}>
          <span>{procedure}</span>
          <span>{city || "All Cities"}</span>
          <span>{hospitals.length} hospitals</span>
        </div>

        {hospitals.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
            <span className="material-icons" style={{ fontSize: 48, opacity: 0.3 }}>search_off</span>
            <p style={{ marginTop: 12 }}>No hospitals found for this procedure in {city || "any city"}.</p>
          </div>
        ) : (
          <div className={styles.table}>
            <div className={styles.tHead}>
              <span>Hospital</span>
              <span>Avg Cost</span>
              <span>NABH</span>
              <span>Cashless</span>
              <span>Rating</span>
              <span>Loan</span>
            </div>
            {hospitals.map((row, idx) => (
              <div
                key={row.hospital.hospital_id}
                className={`${styles.tRow} ${idx === 0 ? styles.highlight : ""}`}
                onClick={() =>
                  router.push(
                    `/cost-estimate?procedure=${encodeURIComponent(procedure)}&hospital_id=${row.hospital.id}&city=${encodeURIComponent(row.hospital.city)}`
                  )
                }
                style={{ cursor: "pointer" }}
              >
                <span style={{ fontWeight: idx === 0 ? 700 : 500 }}>
                  {row.hospital.hospital_name}
                  {idx === 0 && (
                    <span style={{ display: "block", fontSize: "0.5rem", color: "var(--primary)", fontWeight: 700 }}>RECOMMENDED</span>
                  )}
                </span>
                <span className="font-mono">₹{row.estimate_avg.toLocaleString("en-IN")}</span>
                <span>{row.hospital.nabh_accredited ? "Yes" : "No"}</span>
                <span>{row.hospital.has_cashless ? "Yes" : "No"}</span>
                <span>{row.hospital.rating}</span>
                <span>{row.loan_available ? "Yes" : "No"}</span>
              </div>
            ))}
          </div>
        )}
      </main>

      {bestHospital && (
        <div className={styles.footer}>
          <button
            className="btn-primary"
            onClick={() =>
              router.push(
                `/cost-estimate?procedure=${encodeURIComponent(procedure)}&hospital_id=${bestHospital.hospital.id}&city=${encodeURIComponent(bestHospital.hospital.city)}`
              )
            }
          >
            Proceed with {bestHospital.hospital.hospital_name} →
          </button>
        </div>
      )}
    </div>
  );
}

export default function CompareEstimates() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span>
        </div>
      }
    >
      <CompareEstimatesContent />
    </Suspense>
  );
}
