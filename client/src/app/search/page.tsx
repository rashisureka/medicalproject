"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./search.module.css";

const suggestionChips = [
  "Angioplasty package under ₹3L",
  "Cashless cardiology hospitals in Nagpur",
  "Knee replacement estimate",
  "Maternity hospitals with NICU",
];

const recentSearches = [
  "Apollo Nagpur angioplasty estimate",
  "Cardiologist near Dharampeth",
  "Star Health cashless hospitals",
];

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const runSearch = (value: string) => {
    const q = value.trim();
    if (!q) return;
    router.push(`/search-results?query=${encodeURIComponent(q)}`);
  };

  return (
    <div className={styles.searchPage}>
      <header className={styles.searchHeader}>
        <button className="top-back-btn" onClick={() => router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <h1 className={styles.searchTitle}>Search care needs</h1>
        <div style={{ width: 40 }}></div>
      </header>

      <main className={styles.searchBody}>
        <div className={styles.searchHero}>
          <h1 className={styles.heroTitle}>Find care<br/><span style={{ color: "var(--primary)" }}>instantly.</span></h1>

          <div className={styles.searchBoxContainer}>
            <textarea
              className={styles.searchInput}
              rows={3}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Describe what you need, symptoms, or procedures..."
            />
            <div className={styles.searchBoxFooter}>
              <div className={styles.searchMeta}>
                <span><span className="material-icons-outlined">auto_awesome</span> AI-powered</span>
                <span><span className="material-icons-outlined">verified</span> Cashless-aware</span>
              </div>
              <button className={styles.searchBtn} onClick={() => runSearch(query)} disabled={!query.trim()}>
                <span className="material-icons">arrow_upward</span>
              </button>
            </div>
          </div>
        </div>

        <section>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Popular searches</h2>
          </div>
          <div className={styles.suggestionGrid}>
            {suggestionChips.map((chip) => (
              <button key={chip} className={styles.suggestionChip} onClick={() => runSearch(chip)}>
                {chip}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Recent activity</h2>
          </div>
          <div className={styles.recentList}>
            {recentSearches.map((item) => (
              <button
                key={item}
                className={styles.recentItem}
                onClick={() => runSearch(item)}
              >
                <span className="material-icons-outlined">history</span>
                {item}
              </button>
            ))}
          </div>
        </section>
      </main>

      <nav className="bottom-nav">
        {[
          { i: "home", l: "HOME", p: "/home" },
          { i: "search", l: "SEARCH", p: "/search" },
          { i: "account_balance", l: "LOANS", p: "/loan-application" }, { i: "security", l: "INSURE", p: "/insurance-pre-auth" },
          { i: "person", l: "PROFILE", p: "/profile" },
        ].map((n) => (
          <button
            key={n.l}
            className={`bottom-nav-item ${n.l === "SEARCH" ? "active" : ""}`}
            onClick={() => router.push(n.p)}
          >
            <span className="material-icons">{n.i}</span>
            {n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}
