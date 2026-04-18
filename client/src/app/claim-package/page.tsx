"use client";
import { useRouter } from "next/navigation";
import styles from "./claim-package.module.css";

export default function ClaimPackage() {
  const router = useRouter();

  const checks = [
    "Patient demographics",
    "Policy number + coverage verification",
    "Pre-authorization reference #PA-2024-8127",
    "Diagnosis: ICD-10 I25.10",
    "Procedure code",
    "Itemised bill (benchmarked)",
    "Discharge summary",
    "Lab reports"
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={()=>router.back()}><span className="material-icons-outlined">arrow_back</span></button>
        <span style={{fontSize:'0.9375rem',color:'var(--primary)',fontWeight:500}}>Claim Package</span>
        <div style={{width:40}}></div>
      </div>

      <div className={styles.body}>
        <div className={styles.successBanner}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span style={{fontWeight:700,fontSize:'0.875rem'}}>Package ready</span>
            <span className="font-mono" style={{fontWeight:800}}>₹2,40,000</span>
          </div>
          <div style={{fontSize:'0.75rem',marginTop:2,opacity:0.9}}>8 documents compiled & verified</div>
        </div>

        <div className="card-white" style={{padding:0,overflow:'hidden'}}>
          {checks.map((c, i) => (
            <div key={i} className={styles.checkRow} style={{animationDelay:`${i*0.05}s`}}>
              <span className="material-icons" style={{color:'var(--accent)',fontSize:20}}>check_circle</span>
              <span className={styles.checkText}>{c}</span>
            </div>
          ))}
        </div>

        <div style={{display:'flex',justifyContent:'center',marginTop:8}}>
          <div className={styles.confPill}>
            <span className="material-icons" style={{fontSize:16}}>security</span>
            Claim Confidence: <strong style={{marginLeft:2}}>79%</strong>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" style={{height:56,fontSize:'1.125rem'}} onClick={()=>router.push("/claim-success")}>
          Submit Claim →
        </button>
        <p className={styles.footerNote}>
          <span className="material-icons-outlined" style={{fontSize:14}}>lock</span> Encrypted · IRDAI compliant · Est. 48hr settlement
        </p>
      </div>
    </div>
  );
}
