"use client";
import { useRouter } from "next/navigation";
import styles from "./claim-success.module.css";

export default function ClaimSuccess() {
  const router = useRouter();

  return (
    <div className={styles.page}>
      
      <div className={styles.centerSection}>
        <div className={styles.confettiWrap}>
          {[...Array(12)].map((_, i) => (
            <div key={i} className={styles.confetti} style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              backgroundColor: ['var(--primary)', 'var(--accent)', '#86c9a8'][Math.floor(Math.random() * 3)]
            }} />
          ))}
          <div className={styles.ripple}></div>
          <div className={styles.ripple2}></div>
          <div className={styles.iconCircle}>
            <span className="material-icons" style={{fontSize:48,color:'#fff'}}>check</span>
          </div>
        </div>

        <h1 className="font-serif" style={{fontSize:'1.75rem',marginTop:24}}>Claim submitted</h1>
        <p style={{fontSize:'0.875rem',color:'var(--text-muted)',marginTop:8,marginBottom:24}}>Apollo Nagpur · ₹2,40,000 · Star Health TPA</p>

        <div className={styles.claimCard}>
          <span className="font-mono" style={{fontSize:'1.125rem',fontWeight:700,color:'var(--primary)'}}>CLM-2024-0847</span>
        </div>
        
        <p style={{fontSize:'0.75rem',color:'var(--text-hint)',marginTop:16}}>Submitted on 17 Mar 2024, 11:42 AM</p>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" onClick={()=>router.push("/claim-tracker")}>
          Track Claim Status →
        </button>
      </div>
    </div>
  );
}
