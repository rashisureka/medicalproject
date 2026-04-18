"use client";

import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { useEffect, useState } from "react";

export default function Splash() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // Avoid hydration flash

  return (
    <div className={styles.background}>
      <div className={styles.overlay}></div>
      <div className={styles.content}>
        
        {/* Header Region */}
        <div className={styles.brandHeader}>
          <div className={styles.logoIcon}>
            <span className="material-icons" style={{ fontSize: 36 }}>all_inclusive</span>
          </div>
          <h1 className={`${styles.brandTitle} font-serif`}>Svastha AI</h1>
          <p className={styles.brandSubtitle}>Intelligent Health Financing</p>
        </div>

        {/* Value Proposition Glass Card */}
        <div className={styles.glassCard}>
          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <span className="material-icons-outlined" style={{fontSize: 22}}>health_and_safety</span>
            </div>
            <div className={styles.featureText}>Discover top-rated providers mapping to your needs</div>
          </div>
          
          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <span className="material-icons-outlined" style={{fontSize: 22}}>calculate</span>
            </div>
            <div className={styles.featureText}>Predict highly accurate end-to-end medical costs</div>
          </div>
          
          <div className={styles.featureRow}>
            <div className={styles.featureIcon}>
              <span className="material-icons-outlined" style={{fontSize: 22}}>verified_user</span>
            </div>
            <div className={styles.featureText}>Secure cashless claims and instant loan approvals</div>
          </div>
        </div>

        {/* Call to Action Region */}
        <div className={styles.bottomSection}>
          <button className={styles.ctaButton} onClick={() => router.push("/phone-entry")}>
            Get Started <span className="material-icons" style={{fontSize: 20}}>arrow_forward</span>
          </button>
          
          <div className={styles.trustText}>
            <span className="material-icons" style={{fontSize: 14, color: "#10b981"}}>verified</span> 
            Bank-grade Security · ISO 27001 Certified
          </div>
        </div>

      </div>
    </div>
  );
}
