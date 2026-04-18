"use client";

import { useRouter } from "next/navigation";
import styles from "./compare-estimates.module.css";

const rows = [
  { name: "Apollo Nagpur", estimate: "₹1,52,000", nabh: "Yes", cashless: "Yes", rating: "4.5", distance: "3.2 km" },
  { name: "Wockhardt Hospital", estimate: "₹1,61,000", nabh: "Yes", cashless: "Yes", rating: "4.3", distance: "5.1 km" },
  { name: "SevenStar Hospital", estimate: "₹1,44,000", nabh: "Yes", cashless: "No", rating: "4.2", distance: "6.4 km" },
];

export default function CompareEstimates() {
  const router = useRouter();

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
          <span>Private Suite</span>
          <span>Senior Consultant</span>
          <span>Drug-Eluting Stent</span>
          <span>4-day stay</span>
        </div>
        <div className={styles.table}>
          <div className={styles.tHead}>
            <span>Hospital</span>
            <span>Total</span>
            <span>NABH</span>
            <span>Cashless</span>
            <span>Rating</span>
            <span>Distance</span>
          </div>
          {rows.map((r, idx) => (
            <div key={r.name} className={`${styles.tRow} ${idx === 0 ? styles.highlight : ""}`}>
              <span>{r.name}</span>
              <span className="font-mono">{r.estimate}</span>
              <span>{r.nabh}</span>
              <span>{r.cashless}</span>
              <span>{r.rating}</span>
              <span>{r.distance}</span>
            </div>
          ))}
        </div>
      </main>

      <div className={styles.footer}>
        <button className="btn-primary" onClick={() => router.push("/hospital-details")}>
          Proceed with Apollo Nagpur →
        </button>
      </div>
    </div>
  );
}
