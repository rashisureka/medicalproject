"use client";
import { useRouter } from "next/navigation";
import styles from "./bill-review.module.css";

export default function BillReview() {
  const router = useRouter();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={()=>router.back()}><span className="material-icons-outlined">arrow_back</span></button>
        <span style={{fontSize:'0.9375rem',color:'var(--primary)',fontWeight:500}}>Bill Review</span>
        <div style={{width:40}}></div>
      </div>

      <div className={styles.body}>
        <div className="card-white" style={{display:'flex',flexDirection:'column',alignItems:'center',padding:'32px 20px'}}>
          <div className={styles.gauge}>
            <svg viewBox="0 0 100 50" className={styles.svgArc}>
              <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="var(--border-gray)" strokeWidth="10" strokeLinecap="round" />
              <path d="M 10 50 A 40 40 0 0 1 73 17" fill="none" stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" className={styles.arcFill} />
            </svg>
            <div className={styles.gaugeText}>
              <span className="font-serif" style={{fontSize:'2.625rem',color:'var(--primary)',lineHeight:1}}>79%</span>
            </div>
          </div>
          <span style={{fontSize:'0.875rem',fontWeight:600,color:'var(--text-primary)',marginTop:12}}>Strong claim — likely to be approved</span>
        </div>

        <div>
          <h2 className="font-serif" style={{fontSize:'1.125rem',marginBottom:12}}>Itemised Bill Analysis</h2>
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            
            <div className="card-white" style={{padding:16}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                <div>
                  <div style={{fontWeight:600,fontSize:'0.875rem'}}>Surgery & OT Charges</div>
                  <div style={{fontSize:'0.6875rem',color:'var(--text-muted)'}}>Benchmark: ₹60,000–₹80,000</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div className="font-mono" style={{fontWeight:800,fontSize:'0.9375rem',color:'var(--primary)'}}>₹75,000</div>
                  <span className={styles.badgeGreen}>Within range ✓</span>
                </div>
              </div>
            </div>

            <div className="card-white" style={{padding:16,border:'1px solid #fde68a'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                <div>
                  <div style={{fontWeight:600,fontSize:'0.875rem'}}>ICU Stay (3 days)</div>
                  <div style={{fontSize:'0.6875rem',color:'var(--text-muted)'}}>Benchmark: ₹6,000–₹9,000/day</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div className="font-mono" style={{fontWeight:800,fontSize:'0.9375rem',color:'var(--warning)'}}>₹36,000</div>
                  <span className={styles.badgeAmber}>Above range •</span>
                </div>
              </div>
              <div style={{marginTop:12,paddingTop:12,borderTop:'1px solid #fef3c7',fontSize:'0.75rem',color:'#92400e',backgroundColor:'#fffbeb',padding:12,borderRadius:8}}>
                <strong>Explanation auto-added:</strong> ICU: ₹12,000/day vs benchmark ₹6,000–₹9,000 · Note added to claim package justifying clinical necessity for isolation due to comorbidities.
              </div>
            </div>

            <div className="card-white" style={{padding:16}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                <div>
                  <div style={{fontWeight:600,fontSize:'0.875rem'}}>Consumables & Meds</div>
                  <div style={{fontSize:'0.6875rem',color:'var(--text-muted)'}}>Benchmark: ₹15,000–₹25,000</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div className="font-mono" style={{fontWeight:800,fontSize:'0.9375rem',color:'var(--primary)'}}>₹22,000</div>
                  <span className={styles.badgeGreen}>Within range ✓</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" onClick={()=>router.push("/claim-package")}>
          Auto-Assemble Claim Package →
        </button>
      </div>
    </div>
  );
}
