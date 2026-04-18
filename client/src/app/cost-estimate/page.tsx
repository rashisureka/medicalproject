"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import styles from "./cost-estimate.module.css";

interface ImplantOption {
  id: number;
  name: string;
  price_range_min: number;
  price_range_max: number;
  extra_cost: number;
  description: string;
}

interface LineItem {
  label: string;
  icon: string;
  range: string;
  range_min: number;
  range_max: number;
}

interface EstimateData {
  procedure: string;
  procedure_id: number;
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
  condition: string;
  icd_10: string;
  base_cost_min: number;
  base_cost_max: number;
  base_cost_avg: number;
  base_cost_median: number;
  live_estimate: number;
  live_estimate_max: number;
  confidence_score: number;
  data_points: number;
  room_type: string;
  room_cost: number;
  implant_type: string;
  implant_cost: number;
  meal_plan: string;
  meal_cost: number;
  stay_days: number;
  stay_excess_cost: number;
  typical_stay_min: number;
  typical_stay_max: number;
  typical_stay_default: number;
  per_day_excess: number;
  line_items: LineItem[];
  implant_options: ImplantOption[];
  room_options: { name: string; extra_cost: number }[];
  meal_options: { name: string; extra_cost: number }[];
}

function CostEstimateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const procedureName = searchParams.get("procedure") || "Angioplasty";
  const hospitalId = searchParams.get("hospital_id") || "";
  const city = searchParams.get("city") || "";

  const [data, setData] = useState<EstimateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [room, setRoom] = useState("General Ward");
  const [implant, setImplant] = useState("");
  const [meal, setMeal] = useState("Standard");
  const [stayDays, setStayDays] = useState(4);

  // Fetch estimate from Django backend
  const fetchEstimate = useCallback(async () => {
    const params = new URLSearchParams({
      procedure: procedureName,
      room_type: room,
      meal_plan: meal,
      stay_days: String(stayDays),
    });
    if (hospitalId) params.set("hospital_id", hospitalId);
    if (city) params.set("city", city);
    if (implant) params.set("implant_type", implant);

    try {
      const res = await fetch(`http://localhost:8000/api/cost-estimate/?${params.toString()}`);
      if (!res.ok) throw new Error("API error");
      const result: EstimateData = await res.json();
      setData(result);
      if (!implant && result.implant_type) {
        setImplant(result.implant_type);
      }
      if (loading) {
        setStayDays(result.typical_stay_default);
      }
    } catch (err) {
      console.error("Failed to fetch estimate:", err);
    } finally {
      setLoading(false);
    }
  }, [procedureName, hospitalId, city, room, implant, meal, stayDays, loading]);

  useEffect(() => {
    fetchEstimate();
  }, [fetchEstimate]);

  // Local live estimate computation (instant UI feedback)
  const liveEstimate = useMemo(() => {
    if (!data) return 0;
    const roomExtra = data.room_options.find((r) => r.name === room)?.extra_cost || 0;
    const implantExtra = data.implant_options.find((i) => i.name === implant)?.extra_cost || 0;
    const mealExtra = data.meal_options.find((m) => m.name === meal)?.extra_cost || 0;
    const stayExcess = Math.max(0, stayDays - data.typical_stay_default) * data.per_day_excess;
    return data.base_cost_median + roomExtra + implantExtra + mealExtra + stayExcess;
  }, [data, room, implant, meal, stayDays]);

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/search-results");
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
        <span className="material-icons" style={{ fontSize: 40, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span>
        <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>Loading cost estimate...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
        <span className="material-icons" style={{ fontSize: 40, color: "var(--error)" }}>error_outline</span>
        <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>Could not load estimate data.</span>
        <button className="btn-primary" style={{ width: "auto", padding: "10px 24px" }} onClick={handleBack}>Go Back</button>
      </div>
    );
  }

  const confidencePercent = Math.round(data.confidence_score * 100);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button className="top-back-btn" onClick={handleBack}>
            <span className="material-icons-outlined">arrow_back</span>
          </button>
          <span className="font-serif" style={{ color: "var(--primary)", fontSize: "1.25rem", fontWeight: 600 }}>Svastha AI</span>
          <button className="top-back-btn">
            <span className="material-icons-outlined">more_vert</span>
          </button>
        </div>
      </div>

      <div className={styles.body}>
        <div className="card-white" style={{ position: "relative", overflow: "hidden" }}>
          <span style={{ fontSize: "0.8125rem", color: "var(--text-primary)", fontWeight: 500 }}>
            Estimate for {data.procedure}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4, marginBottom: 16 }}>
            <span className="material-icons-outlined" style={{ fontSize: 14, color: "var(--text-muted)" }}>location_on</span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{data.hospital.hospital_name}</span>
            <span className="badge-green" style={{ marginLeft: 8, fontSize: "0.5rem" }}>{data.hospital.tier}</span>
          </div>
          <div className="font-mono" style={{ color: "var(--primary)", fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
            ₹{data.base_cost_min.toLocaleString("en-IN")} –<br />₹{data.base_cost_max.toLocaleString("en-IN")}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
            <span style={{ fontSize: "0.625rem", color: "var(--text-muted)", fontStyle: "italic" }}>
              Based on {data.data_points} similar cases
            </span>
            <span className="badge-green" style={{ fontSize: "0.5rem" }}>
              <span className="material-icons" style={{ fontSize: 10 }}>verified</span> {confidencePercent}% confidence
            </span>
          </div>
        </div>

        {/* Line Items Breakdown */}
        {data.line_items.length > 0 && (
          <div className="card-white" style={{ padding: 12 }}>
            <div style={{ fontSize: "0.625rem", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>
              COST BREAKDOWN
            </div>
            {data.line_items.map((item) => (
              <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid var(--border-light)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.8125rem" }}>
                  <span className="material-icons-outlined" style={{ fontSize: 16, color: "var(--text-muted)" }}>{item.icon}</span>
                  {item.label}
                </div>
                <span className="font-mono" style={{ fontSize: "0.75rem" }}>{item.range}</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
          <h2 className="font-serif" style={{ fontSize: "1.125rem", color: "var(--text-primary)" }}>Personalise your estimate</h2>
          <span className="material-icons-outlined" style={{ color: "var(--primary)", fontSize: 20 }}>tune</span>
        </div>

        {/* Room Type */}
        <div className={styles.section}>
          <div className={styles.secLabel}>ROOM TYPE</div>
          <div className={styles.roomGrid}>
            {data.room_options.map((r) => (
              <button
                key={r.name}
                className={`${styles.roomCard} ${room === r.name ? styles.roomActive : ""}`}
                onClick={() => setRoom(r.name)}
              >
                {r.name}
                {r.extra_cost > 0 && (
                  <div style={{ fontSize: "0.625rem", color: "var(--text-muted)", marginTop: 2 }}>
                    +₹{r.extra_cost.toLocaleString("en-IN")}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Implant / Device */}
        <div className={styles.section}>
          <div className={styles.secLabel}>IMPLANT / DEVICE QUALITY</div>
          {data.implant_options.map((opt) => (
            <label key={opt.name} className={styles.radioRow}>
              <input type="radio" name="implant" checked={implant === opt.name} onChange={() => setImplant(opt.name)} />
              <div>
                <div>{opt.name}</div>
                <div style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>
                  ₹{opt.price_range_min.toLocaleString("en-IN")}–₹{opt.price_range_max.toLocaleString("en-IN")} · {opt.description}
                </div>
              </div>
            </label>
          ))}
        </div>

        {/* Meal Plan */}
        <div className={styles.section}>
          <div className={styles.secLabel}>MEAL PLAN</div>
          <div className={styles.mealGrid}>
            {data.meal_options.map((opt) => (
              <button
                key={opt.name}
                className={`${styles.pillBtn} ${meal === opt.name ? styles.pillActive : ""}`}
                onClick={() => setMeal(opt.name)}
              >
                {opt.name}
              </button>
            ))}
          </div>
        </div>

        {/* Stay Duration */}
        <div className={styles.section}>
          <div className={styles.secLabel}>STAY DURATION</div>
          <div className={styles.stepper}>
            <button onClick={() => setStayDays((d) => Math.max(data.typical_stay_min, d - 1))}>-</button>
            <span className="font-mono">{stayDays} days</span>
            <button onClick={() => setStayDays((d) => Math.min(data.typical_stay_max + 4, d + 1))}>+</button>
          </div>
          <div style={{ fontSize: "0.6875rem", color: "var(--text-muted)", marginTop: 6 }}>
            Typical range: {data.typical_stay_min}-{data.typical_stay_max} days depending on recovery.
            {stayDays > data.typical_stay_default && (
              <span style={{ color: "var(--warning)", fontWeight: 600 }}>
                {" "}+₹{((stayDays - data.typical_stay_default) * data.per_day_excess).toLocaleString("en-IN")} for extra days
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer with live estimate */}
      <div className={styles.footer}>
        <div className={styles.liveCard}>
          <div>
            <div style={{ fontSize: "0.6875rem", fontWeight: 700 }}>Live estimate</div>
            <div style={{ fontSize: "0.6875rem", opacity: 0.9 }}>{room} · {implant}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <span className="font-mono">₹{liveEstimate.toLocaleString("en-IN")}</span>
            <div style={{ fontSize: "0.6875rem" }}>Confidence {confidencePercent}%</div>
          </div>
        </div>
        <button
          className="btn-secondary"
          style={{ flex: 1 }}
          onClick={() =>
            router.push(
              `/compare-estimates?procedure=${encodeURIComponent(data.procedure)}&city=${encodeURIComponent(data.hospital.city)}`
            )
          }
        >
          Compare with other hospitals
        </button>
        <button
          className="btn-primary"
          style={{ flex: 1 }}
          onClick={() =>
            router.push(
              `/decision-summary?procedure=${encodeURIComponent(data.procedure)}&hospital_id=${data.hospital.id}&hospital_name=${encodeURIComponent(data.hospital.hospital_name)}&estimate=${liveEstimate}&confidence=${confidencePercent}&city=${encodeURIComponent(data.hospital.city)}`
            )
          }
        >
          Use this estimate →
        </button>
      </div>

      <nav className="bottom-nav">
        {[
          { i: "home", l: "HOME", p: "/home" },
          { i: "search", l: "SEARCH", p: "/search" },
          { i: "account_balance", l: "LOANS", p: "/loan-application" },
          { i: "security", l: "INSURE", p: "/insurance-pre-auth" },
          { i: "person", l: "PROFILE", p: "/profile" },
        ].map((n) => (
          <button key={n.l} className={`bottom-nav-item ${n.l === "SEARCH" ? "active" : ""}`} onClick={() => router.push(n.p)}>
            <span className="material-icons">{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function CostEstimate() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span>
        </div>
      }
    >
      <CostEstimateContent />
    </Suspense>
  );
}
