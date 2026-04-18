"use client";
import { useRouter } from "next/navigation";
import styles from "./insurance-claim.module.css";

export default function InsuranceClaim() {
  const router = useRouter();

  const docs = [
    { name:"Discharge summary", status:"required", icon:"description" },
    { name:"Hospital bill", status:"uploading", icon:"receipt", progress:85 },
    { name:"Lab reports", status:"pending", icon:"biotech" },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className="top-bar-back" onClick={()=>router.push("/decision-summary")}><span className="material-icons-outlined" style={{fontSize:20}}>arrow_back</span></button>
        <div className={styles.logoRow}><div className={styles.logoMark}>S</div><span className={styles.logoName}>Svastha AI</span></div>
        <span className={styles.badge}>Insurance Pre-Auth</span>
      </div>

      <div className={styles.body}>
        <div className={styles.sec}>
          <h2 className={styles.secTitle}>Check your coverage</h2>
          <div className={styles.insurCard}>
            <div className={styles.insurTop}>
              <div className={styles.insurLogo}><span className="material-icons" style={{fontSize:22,color:'var(--primary)'}}>shield</span></div>
              <div className={styles.insurInfo}>
                <h3 className={styles.insurName}>Star Health Optima</h3>
                <p className={styles.insurPlan}>Family Floater Gold</p>
              </div>
              <span className={styles.activeBadge}><span className="material-icons" style={{fontSize:12}}>verified</span>Active</span>
            </div>
            <div className={styles.coverStats}>
              {[["Sum Insured","₹10,00,000",""],["Available","₹8,45,000","green"],["Co-pay","10%",""]].map(([l,v,c],i)=>(
                <div key={i} className={styles.coverStat}><span className={styles.coverLabel}>{l}</span><span className={c==="green"?styles.coverValGreen:styles.coverVal}>{v}</span></div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.sec}>
          <h2 className={styles.secTitle}>Required Documents</h2>
          <div className={styles.docList}>
            {docs.map((d,i) => (
              <div key={i} className={styles.docRow} style={{animationDelay:`${i*.06}s`}}>
                <div className={styles.docIcon}><span className="material-icons-outlined" style={{fontSize:18,color:'var(--primary)'}}>{d.icon}</span></div>
                <div className={styles.docBody}>
                  <span className={styles.docName}>{d.name}</span>
                  {d.status==="required" && <span className={styles.docRequired}>Required for approval</span>}
                  {d.status==="uploading" && (
                    <div className={styles.uploadProg}>
                      <div className={styles.progTrack}><div className={styles.progFill} style={{width:`${d.progress}%`}}/></div>
                      <span className={styles.progText}>Uploading {d.progress}%...</span>
                    </div>
                  )}
                  {d.status==="pending" && <span className={styles.docPending}>Select files to upload</span>}
                </div>
                <button className={styles.docAction}>
                  <span className="material-icons-outlined" style={{fontSize:20,color:d.status==='uploading'?'var(--text-hint)':'var(--primary)'}}>
                    {d.status==="required"?"upload_file":d.status==="uploading"?"pause_circle":"add_circle"}
                  </span>
                </button>
              </div>
            ))}
          </div>
          <div className={styles.aiNote}>
            <span className="material-icons" style={{fontSize:15,color:'var(--primary)'}}>auto_awesome</span>
            <span>Our AI extracts all data automatically — no manual form filling.</span>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" onClick={()=>router.push("/claim-tracker")}>
          Submit Pre-Authorization <span className="material-icons" style={{fontSize:18}}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
