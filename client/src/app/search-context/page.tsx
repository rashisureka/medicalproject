"use client";
import { useRouter } from "next/navigation";
import styles from "./search-context.module.css";

export default function SearchContext() {
  const router = useRouter();

  return (
    <div className={styles.page}>
      {/* Background simulating the search behind the bottom sheet */}
      <div className={styles.bgMock}>
        <div className={styles.searchBar}>
          <span className="material-icons-outlined">search</span>
          <span style={{color:'var(--text-primary)',marginLeft:12}}>angioplasty in Nagpur</span>
        </div>
      </div>

      <div className={styles.bottomSheet}>
        <div className={styles.handleBar}></div>
        <h2 className="font-serif" style={{fontSize:'1.125rem',marginBottom:16}}>We found your profile context</h2>
        
        <div className={styles.cardStack}>
          <div className={styles.contextCard}>
            <span className="material-icons-outlined" style={{color:'var(--primary)'}}>person</span>
            <div><span style={{fontWeight:600}}>Age 42</span> <span style={{color:'var(--text-muted)'}}>· Male</span></div>
          </div>
          <div className={styles.contextCard}>
            <span className="material-icons-outlined" style={{color:'var(--primary)'}}>location_on</span>
            <span style={{fontWeight:600}}>Nagpur, Maharashtra</span>
          </div>
          <div className={styles.contextCard}>
            <span className="material-icons-outlined" style={{color:'var(--primary)'}}>health_and_safety</span>
            <div><span style={{fontWeight:600}}>Star Health Insurance</span> <span style={{color:'var(--text-muted)'}}>· ₹5L coverage</span></div>
          </div>
          <div className={styles.contextCard}>
            <span className="material-icons-outlined" style={{color:'var(--primary)'}}>account_balance_wallet</span>
            <div><span style={{fontWeight:600,color:'var(--text-muted)'}}>Budget:</span> <span style={{fontWeight:700}} className="font-mono">₹2L – ₹5L</span></div>
          </div>
        </div>

        <p style={{fontSize:'0.75rem',color:'var(--text-muted)',fontStyle:'italic',textAlign:'center',margin:'16px 0'}}>
          *This helps us personalise your results*
        </p>

        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <button className="btn-primary" onClick={()=>router.push("/loading")}>Looks right — Search</button>
          <button className="btn-secondary" onClick={()=>router.back()}>Edit details</button>
        </div>
      </div>
    </div>
  );
}
