"use client";
import { useRouter } from "next/navigation";
import styles from "./loan-tracker.module.css";

export default function LoanTracker() {
  const router = useRouter();
  const nodes = [
    { label: "Application submitted", done: true },
    { label: "Soft eligibility passed", done: true },
    { label: "Underwriting in progress", active: true },
    { label: "Approval", done: false },
    { label: "Disbursal", done: false },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={()=>router.push("/home")}><span className="material-icons-outlined">arrow_back</span></button>
        <span style={{fontSize:'0.9375rem',color:'var(--primary)',fontWeight:500}}>Loan Ref: PL-2026-0192</span>
        <div style={{width:40}}></div>
      </div>

      <div className={styles.body}>
        <div className={styles.cobrand}>
          <span>Powered by</span>
          <span style={{fontWeight:800,color:'#0f172a',letterSpacing:'-0.03em'}}>POONAWALLA</span>
        </div>

        <div className="card-white" style={{padding:18}}>
          <h2 className="font-serif" style={{fontSize:'1.1rem',marginBottom:12}}>Application timeline</h2>
          <div className={styles.timeline}>
            {nodes.map((node) => (
              <div key={node.label} className={styles.nodeRow}>
                <div className={`${styles.nodeDot} ${node.done ? styles.doneDot : ""} ${node.active ? styles.activeDot : ""}`}></div>
                <div style={{fontSize:'0.85rem',fontWeight:node.active ? 700 : 500,color:node.active ? "var(--text-primary)" : "var(--text-muted)"}}>{node.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.heroCard}>
          <div style={{fontSize:'0.75rem',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.05em',opacity:0.8}}>Loan summary</div>
          <div className={styles.pillRow}>
            <span className={styles.pill}>Amount: <span className="font-mono">₹50,000</span></span>
            <span className={styles.pill}>Tenure: 12 months</span>
            <span className={styles.pill}>EMI: <span className="font-mono">₹4,320</span></span>
            <span className={styles.pill}>Date: 5 Apr 2026</span>
          </div>
        </div>

        <div className="card-white" style={{background:'#ecfdf3',borderColor:'#86efac',padding:14}}>
          <div style={{display:'flex',alignItems:'center',gap:8,color:'#166534'}}>
            <span className="material-icons">sync_alt</span>
            <span style={{fontSize:'0.8125rem',fontWeight:600}}>Insurance settlement will auto-adjust outstanding loan once claim is approved.</span>
          </div>
        </div>

        <button className="btn-secondary" onClick={() => router.push("/loan-tracker")} style={{marginTop:4}}>View EMI Schedule</button>

        <div style={{marginTop:10}}>
          <h2 className="font-serif" style={{fontSize:'1.125rem',marginBottom:12}}>Repayment Schedule</h2>
          <div className="card-white" style={{padding:0,overflow:'hidden'}}>
            <div className={styles.scheduleRow}>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <div style={{width:40,height:40,background:'#f0fdf4',color:'#15803d',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center'}}><span className="material-icons">check</span></div>
                <div>
                  <div style={{fontWeight:600,fontSize:'0.875rem'}}>5 Mar 2024</div>
                  <div style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>Auto-debited</div>
                </div>
              </div>
              <div className="font-mono" style={{fontWeight:700}}>₹4,320</div>
            </div>

            <div className={styles.scheduleRowActive}>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <div style={{width:40,height:40,background:'var(--surface-bg)',border:'1px solid var(--border-light)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center'}}><span className="material-icons-outlined" style={{color:'var(--text-muted)'}}>schedule</span></div>
                <div>
                  <div style={{fontWeight:600,fontSize:'0.875rem'}}>5 Apr 2024</div>
                  <div style={{fontSize:'0.75rem',color:'var(--primary)',fontWeight:600}}>Upcoming</div>
                </div>
              </div>
              <div className="font-mono" style={{fontWeight:700}}>₹4,320</div>
            </div>

            <div className={styles.scheduleRowBlur}>
              <div style={{display:'flex',gap:12,alignItems:'center'}}>
                <div style={{width:40,height:40,background:'var(--surface-bg)',border:'1px dashed var(--border-gray)',borderRadius:'50%'}}></div>
                <div>
                  <div style={{fontWeight:600,fontSize:'0.875rem'}}>5 May 2024</div>
                </div>
              </div>
              <div className="font-mono" style={{fontWeight:700}}>₹4,320</div>
            </div>

          </div>
        </div>

      </div>

      <nav className="bottom-nav">
        {[{i:"home",l:"HOME",p:"/home"},{i:"payments",l:"LOANS",p:"/loan-tracker"},{ i: "account_balance", l: "LOANS", p: "/loan-application" }, { i: "security", l: "INSURE", p: "/insurance-pre-auth" },{i:"person",l:"PROFILE",p:"/profile"}].map(n=>(
          <button key={n.l} className={`bottom-nav-item ${n.l==="LOANS"?'active':''}`} onClick={()=>router.push(n.p)}>
            <span className="material-icons">{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}
