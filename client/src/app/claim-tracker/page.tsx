"use client";
import { useRouter } from "next/navigation";
import styles from "./claim-tracker.module.css";

export default function ClaimTracker() {
  const router = useRouter();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={()=>router.push("/home")}><span className="material-icons-outlined">arrow_back</span></button>
        <span style={{fontSize:'0.9375rem',color:'var(--primary)',fontWeight:500}}>Claim #CLM-2024-0847</span>
        <div style={{width:40}}></div>
      </div>

      <div className={styles.body}>
        <div style={{display:'inline-flex',alignSelf:'flex-start',padding:'6px 12px',borderRadius:999,background:'var(--primary-light)',color:'var(--primary)',fontSize:'0.75rem',fontWeight:700}}>
          Apollo Nagpur
        </div>
        <div className="card-white" style={{padding:'20px 16px',boxShadow:'var(--shadow-md)'}}>
          <div className={styles.timeline}>
            
            <div className={`${styles.step} ${styles.done}`}>
              <div className={styles.indicator}><div className={styles.dot}><span className="material-icons" style={{fontSize:12}}>check</span></div><div className={styles.line}/></div>
              <div className={styles.stepContent}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span className={styles.stepLabel}>Hospital selected</span>
                  <span className={styles.stepTime}>Mar 12</span>
                </div>
              </div>
            </div>
            
            <div className={`${styles.step} ${styles.done}`}>
              <div className={styles.indicator}><div className={styles.dot}><span className="material-icons" style={{fontSize:12}}>check</span></div><div className={styles.line}/></div>
              <div className={styles.stepContent}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span className={styles.stepLabel}>Pre-auth submitted</span>
                  <span className={styles.stepTime}>Mar 13</span>
                </div>
                <div className={styles.stepSub}>Auto-generated in 40 sec</div>
              </div>
            </div>

            <div className={`${styles.step} ${styles.done}`}>
              <div className={styles.indicator}><div className={styles.dot}><span className="material-icons" style={{fontSize:12}}>check</span></div><div className={styles.line}/></div>
              <div className={styles.stepContent}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span className={styles.stepLabel}>Treatment completed</span>
                  <span className={styles.stepTime}>Mar 15</span>
                </div>
              </div>
            </div>

            <div className={`${styles.step} ${styles.done}`}>
              <div className={styles.indicator}><div className={styles.dot}><span className="material-icons" style={{fontSize:12}}>check</span></div><div className={styles.line}/></div>
              <div className={styles.stepContent}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span className={styles.stepLabel}>Documents scanned</span>
                  <span className={styles.stepTime}>Mar 16</span>
                </div>
                <div className={styles.stepSub}>8 of 8 extracted</div>
              </div>
            </div>

            <div className={`${styles.step} ${styles.done}`}>
              <div className={styles.indicator}><div className={styles.dot}><span className="material-icons" style={{fontSize:12}}>check</span></div><div className={styles.line}/></div>
              <div className={styles.stepContent}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span className={styles.stepLabel}>Claim submitted</span>
                  <span className={styles.stepTime}>Mar 17</span>
                </div>
                <div className={styles.stepSub}>One-tap · 11:42 AM</div>
              </div>
            </div>

            <div className={`${styles.step} ${styles.active}`}>
              <div className={styles.indicator}><div className={styles.dotPulse}></div><div className={`${styles.line} ${styles.lineWait}`}/></div>
              <div className={styles.stepContent}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span className={styles.stepLabel}>Under TPA review</span>
                  <span className={styles.stepTime}>Mar 18</span>
                </div>
                <div className={styles.actionCard}>
                  <div style={{fontSize:'0.75rem',fontWeight:600}}>Star Health needs your discharge summary page 3</div>
                  <button className={styles.inlineBtn}>Upload Now <span className="material-icons" style={{fontSize:14}}>arrow_forward</span></button>
                </div>
              </div>
            </div>

            <div className={`${styles.step} ${styles.wait}`}>
              <div className={styles.indicator}><div className={styles.dotWait}></div><div className={`${styles.line} ${styles.lineWait}`}/></div>
              <div className={styles.stepContent}>
                <span className={styles.stepLabel}>Settlement triggered</span>
              </div>
            </div>

            <div className={`${styles.step} ${styles.wait}`} style={{minHeight:20}}>
              <div className={styles.indicator}><div className={styles.dotWait}></div></div>
              <div className={styles.stepContent}>
                <span className={styles.stepLabel}>Amount credited</span>
              </div>
            </div>

          </div>
        </div>

        <div>
          <h2 className="font-serif" style={{fontSize:'1.125rem',marginBottom:12}}>Updates</h2>
          <div className={styles.feed}>
            <div className={styles.chatBubble}>
              <div className={styles.avatar}></div>
              <div className={styles.msg}>Your claim has been forwarded to the Star Health approval desk. No action needed right now.</div>
            </div>
            <div className={styles.chatBubble}>
              <div className={styles.avatar}></div>
              <div className={styles.msg}>We&apos;ve flagged an issue with page 3 of your discharge summary. Please upload a clearer photo.</div>
            </div>
          </div>
        </div>

        <div className={styles.progCard}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
            <span style={{fontSize:'0.8125rem',fontWeight:600}}>Predicted Settlement</span>
            <span style={{fontSize:'0.75rem',color:'var(--primary)',fontWeight:700}}>Expected by Mar 20</span>
          </div>
          <div className={styles.progTrack}>
            <div className={styles.progFill} style={{width:'70%'}}></div>
          </div>
        </div>

      </div>

      <nav className="bottom-nav">
        {[{i:"home",l:"HOME",p:"/home"},{i:"search",l:"SEARCH",p:"/search"},{ i: "account_balance", l: "LOANS", p: "/loan-application" }, { i: "security", l: "INSURE", p: "/insurance-pre-auth" },{i:"person",l:"PROFILE",p:"/profile"}].map(n=>(
          <button key={n.l} className={`bottom-nav-item ${n.l==="CLAIMS"?'active':''}`} onClick={()=>router.push(n.p)}>
            <span className="material-icons">{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}
