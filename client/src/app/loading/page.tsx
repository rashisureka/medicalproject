"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./loading.module.css";

export default function LoadingMap() {
  const router = useRouter();
  const [stage, setStage] = useState(0);
  const stages = [
    "Understanding your condition...",
    "Mapping to ICD-10 codes...",
    "Finding matched procedures...",
    "Checking insurance coverage...",
    "Ranking hospitals for your profile...",
  ];

  useEffect(() => {
    const int = setInterval(() => {
      setStage(s => {
        if (s >= stages.length - 1) {
          clearInterval(int);
          setTimeout(() => router.push("/search-results"), 800);
          return s;
        }
        return s + 1;
      });
    }, 1200);
    return () => clearInterval(int);
  }, [router, stages.length]);

  return (
    <div className={styles.page}>
      <div className={styles.center}>
        <div className={styles.spinner}></div>
        <div className={styles.textWrap}>
          {stages.map((text, i) => (
            <div key={i} className={`${styles.stageText} ${i===stage?styles.active:i<stage?styles.done:styles.pending}`}>
              {i < stage ? <span className="material-icons" style={{fontSize:16,color:'var(--accent)'}}>check_circle</span> : 
               i === stage ? <span className={styles.pulseDot}></span> : <span style={{width:16}}></span>}
              {text}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.footerText}>Powered by clinical AI</div>
    </div>
  );
}
