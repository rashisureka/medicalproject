"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import styles from "./hospital-details.module.css";

interface HospitalData {
  id: number;
  hospital_id: string;
  hospital_name: string;
  city: string;
  tier: string;
  rating: number;
  nabh_accredited: boolean;
  has_cashless: boolean;
  insurance_accepted: string;
  insurance_partners: string[];
  loan_available: boolean;
  bed_count: number;
  annual_volume: number;
}

function HospitalDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hospitalName = searchParams.get("hospital") || "Apollo Nagpur";
  const hospitalId = searchParams.get("hospital_id") || "";
  const procedureName = searchParams.get("procedure") || "Angioplasty";

  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [costRange, setCostRange] = useState({ min: 0, max: 0, confidence: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch hospital details
        const hospRes = await fetch(`http://localhost:8000/api/hospitals/?limit=100`);
        const hospData = await hospRes.json();
        const hospitals = hospData.results || hospData;
        const found = hospitals.find(
          (h: any) => h.hospital_name === hospitalName || h.id === parseInt(hospitalId)
        );

        if (found) {
          setHospital(found);

          // Fetch cost estimate for this hospital + procedure
          const costRes = await fetch(
            `http://localhost:8000/api/cost-estimate/?procedure=${encodeURIComponent(procedureName)}&hospital_id=${found.id}`
          );
          if (costRes.ok) {
            const costData = await costRes.json();
            setCostRange({
              min: costData.base_cost_min,
              max: costData.base_cost_max,
              confidence: Math.round(costData.confidence_score * 100),
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch hospital details:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [hospitalName, hospitalId, procedureName]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span>
      </div>
    );
  }

  const h = hospital || {
    id: 0,
    hospital_id: "",
    hospital_name: hospitalName,
    city: "Nagpur",
    tier: "Mid-Tier",
    rating: 4.3,
    nabh_accredited: true,
    has_cashless: true,
    insurance_accepted: "Star Health, HDFC Ergo",
    insurance_partners: ["Star Health", "HDFC Ergo", "ICICI Lombard"],
    loan_available: true,
    bed_count: 350,
    annual_volume: 1000,
  };

  const insurers = h.insurance_partners?.length ? h.insurance_partners : (h.insurance_accepted ? h.insurance_accepted.split(",").map((s: string) => s.trim()) : []);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={() => router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <span style={{ fontSize: "0.9375rem", color: "var(--primary)", fontWeight: 500 }}>Hospital Detail</span>
        <button className="top-back-btn">
          <span className="material-icons-outlined">share</span>
        </button>
      </div>

      <div className={styles.body}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h1 className="font-serif" style={{ color: "var(--text-primary)", fontSize: "1.875rem", lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 4 }}>
              {h.hospital_name}
            </h1>
            <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
              <span className="material-icons-outlined" style={{ fontSize: 16 }}>location_on</span>{h.city}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
          {h.nabh_accredited && (
            <span className="badge-green">
              <span className="material-icons" style={{ fontSize: 14 }}>verified</span>NABH
            </span>
          )}
          <span className="badge-green" style={{ background: h.tier === "Premium" ? "#fef3c7" : h.tier === "Budget" ? "#f0fdf4" : "var(--primary-light)", color: h.tier === "Premium" ? "#92400e" : "var(--primary)" }}>
            {h.tier}
          </span>
          <span style={{ fontSize: "0.8125rem", color: "#374151", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
            <span className="material-icons" style={{ fontSize: 14, color: "var(--warning)" }}>star</span>{h.rating}
          </span>
        </div>

        {/* Image Grid */}
        <div className={styles.imgGrid}>
          <div className={`${styles.imgBox} ${styles.imgLarge}`}>
            <img src="/images/hospital_building.png" style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="Building" />
          </div>
          <div className={styles.imgCol}>
            <div className={styles.imgBox}>
              <img src="/images/hospital_room.png" style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="Room" />
            </div>
            <div className={styles.imgBox} style={{ position: "relative" }}>
              <img src="/images/doctor_avatar.png" style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="Doctor" />
              <div className={styles.imgOverlay}>+12</div>
            </div>
          </div>
        </div>

        <div className={styles.infoRow}>
          {h.nabh_accredited && <div className={styles.infoBox}><span className="material-icons-outlined" style={{ color: "var(--primary)", fontSize: 16 }}>verified</span>NABH</div>}
          <div className={styles.infoBox}><span className="material-icons-outlined" style={{ color: "var(--primary)", fontSize: 16 }}>star</span>{h.rating}</div>
          <div className={styles.infoBox}><span className="material-icons-outlined" style={{ color: "var(--primary)", fontSize: 16 }}>bed</span>{h.bed_count} beds</div>
          <div className={styles.infoBox}><span className="material-icons-outlined" style={{ color: "var(--primary)", fontSize: 16 }}>speed</span>{h.annual_volume}/yr</div>
        </div>

        {h.has_cashless && (
          <div className="card-white" style={{ background: "#ecfdf3", borderColor: "#86efac" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#166534" }}>
              <span className="material-icons">check_circle</span>
              <span style={{ fontSize: "0.8125rem", fontWeight: 600 }}>
                This hospital accepts cashless insurance treatment.
              </span>
            </div>
          </div>
        )}

        {/* Procedure Card */}
        {costRange.min > 0 && (
          <div className={styles.procCard}>
            <span style={{ fontSize: "0.625rem", fontWeight: 800, letterSpacing: "0.05em", color: "rgba(255,255,255,0.7)", textTransform: "uppercase" }}>
              YOUR PROCEDURE
            </span>
            <h2 className="font-serif" style={{ color: "#fff", fontSize: "1.375rem", marginTop: 4, marginBottom: 20 }}>{procedureName}</h2>
            <div style={{ color: "#fff", fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 16 }}>
              ₹{costRange.min.toLocaleString("en-IN")}–₹{costRange.max.toLocaleString("en-IN")}
            </div>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(255,255,255,0.2)", color: "#fff", padding: "6px 12px", borderRadius: 6, fontSize: "0.6875rem", fontWeight: 600 }}>
              <span className="material-icons" style={{ fontSize: 12 }}>security</span>High confidence - {costRange.confidence}%
            </span>
          </div>
        )}

        <div style={{ marginTop: 8 }}>
          <h3 style={{ fontSize: "0.6875rem", color: "var(--text-muted)", fontWeight: 800, letterSpacing: "0.08em", marginBottom: 16 }}>
            CASHLESS INSURERS ACCEPTED
          </h3>
          <div className={styles.scrollRow} style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 4 }}>
            {insurers.map((ins: string, i: number) => (
              <div key={i} className={styles.insurCard}>
                <div style={{ width: 32, height: 32, background: "var(--surface-bg)", borderRadius: 4, marginBottom: 12, border: "1px solid var(--border-gray)" }}></div>
                <span style={{ fontSize: "0.625rem", fontWeight: 600, textAlign: "center" }}>{ins}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.mapCard}>
          <img src="/images/map_placeholder.png" style={{ width: "100%", height: 100, objectFit: "cover", display: "block" }} alt="Map Directions" />
          <div style={{ position: "absolute", bottom: 12, left: 12, color: "#0f172a", fontWeight: 700, fontSize: "0.75rem", textShadow: "0 1px 2px rgba(255,255,255,0.8)" }}>
            Directions via Google Maps
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-secondary" onClick={() => window.open("tel:+917123456789")} style={{ color: "var(--primary)", justifyContent: "center", gap: 8 }}>
          <span className="material-icons-outlined" style={{ fontSize: 18 }}>call</span>Contact Hospital
        </button>
        <button
          className="btn-primary"
          onClick={() =>
            router.push(
              `/cost-estimate?procedure=${encodeURIComponent(procedureName)}&hospital_id=${h.id}&city=${encodeURIComponent(h.city)}`
            )
          }
          style={{ justifyContent: "center", gap: 8 }}
        >
          <span className="material-icons" style={{ fontSize: 18 }}>payments</span>View Cost Estimate →
        </button>
      </div>
    </div>
  );
}

export default function HospitalDetails() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span>
        </div>
      }
    >
      <HospitalDetailsContent />
    </Suspense>
  );
}
