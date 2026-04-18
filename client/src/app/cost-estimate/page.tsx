"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import styles from "./cost-estimate.module.css";

export default function CostEstimate() {
  const router = useRouter();
  const [room, setRoom] = useState("General Ward");
  const [implant, setImplant] = useState("Bare Metal Stent");
  const [meal, setMeal] = useState("Standard");
  const [stayDays, setStayDays] = useState(4);
  const estimate = useMemo(() => {
    const roomMap: Record<string, number> = { "General Ward": 0, "Semi-Private": 12000, "Private Suite": 28000, "Deluxe Suite": 45000 };
    const implantMap: Record<string, number> = { "Bare Metal Stent": 0, "Drug-Eluting Stent": 22000, "Biodegradable Stent": 36000 };
    const mealMap: Record<string, number> = { Standard: 0, "Vegetarian Special": 2500, "Dietician-Managed": 5500 };
    return 145000 + roomMap[room] + implantMap[implant] + mealMap[meal] + Math.max(0, stayDays - 4) * 6000;
  }, [implant, meal, room, stayDays]);

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/search-results");
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <button className="top-back-btn" onClick={handleBack}><span className="material-icons-outlined">arrow_back</span></button>
          <span className="font-serif" style={{color:'var(--primary)',fontSize:'1.25rem',fontWeight:600}}>Svastha AI</span>
          <button className="top-back-btn"><span className="material-icons-outlined">more_vert</span></button>
        </div>
      </div>

      <div className={styles.body}>
        <div className="card-white" style={{position:'relative',overflow:'hidden'}}>

          <span style={{fontSize:'0.8125rem',color:'var(--text-primary)',fontWeight:500}}>Estimate for Coronary Angioplasty</span>
          <div style={{display:'flex',alignItems:'center',gap:4,marginTop:4,marginBottom:16}}>
            <span className="material-icons-outlined" style={{fontSize:14,color:'var(--text-muted)'}}>location_on</span>
            <span style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>Apollo Nagpur</span>
          </div>
          <div className="font-mono" style={{color:'var(--primary)',fontSize:'1.75rem',fontWeight:800,letterSpacing:'-0.03em',lineHeight:1.1}}>
            ₹1,45,000 –<br/>₹1,80,000
          </div>
          <div style={{fontSize:'0.625rem',color:'var(--text-muted)',fontStyle:'italic',marginTop:12}}>*Final cost may vary based on clinical complications</div>
        </div>

        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}>
          <h2 className="font-serif" style={{fontSize:'1.125rem',color:'var(--text-primary)'}}>Personalise your estimate</h2>
          <span className="material-icons-outlined" style={{color:'var(--primary)',fontSize:20}}>tune</span>
        </div>

        <div className={styles.section}>
          <div className={styles.secLabel}>ROOM TYPE</div>
          <div className={styles.roomGrid}>
            {["General Ward","Semi-Private","Private Suite","Deluxe Suite"].map(t=>(
              <button key={t} className={`${styles.roomCard} ${room===t?styles.roomActive:''}`} onClick={()=>setRoom(t)}>{t}</button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.secLabel}>IMPLANT / DEVICE QUALITY</div>
          {["Bare Metal Stent","Drug-Eluting Stent","Biodegradable Stent"].map((opt) => (
            <label key={opt} className={styles.radioRow}>
              <input type="radio" name="implant" checked={implant === opt} onChange={() => setImplant(opt)} />
              <div>
                <div>{opt}</div>
                <div style={{fontSize:'0.6875rem',color:'var(--text-muted)'}}>
                  {opt === "Bare Metal Stent" && "₹28,000-₹40,000 · Standard durable option"}
                  {opt === "Drug-Eluting Stent" && "₹45,000-₹65,000 · Lower restenosis risk"}
                  {opt === "Biodegradable Stent" && "₹60,000-₹80,000 · Absorbable advanced option"}
                </div>
              </div>
            </label>
          ))}
        </div>

        <div className={styles.section}>
          <div className={styles.secLabel}>MEAL PLAN</div>
          <div className={styles.mealGrid}>
            {["Standard","Vegetarian Special","Dietician-Managed"].map((opt) => (
              <button key={opt} className={`${styles.pillBtn} ${meal===opt?styles.pillActive:''}`} onClick={()=>setMeal(opt)}>{opt}</button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.secLabel}>STAY DURATION</div>
          <div className={styles.stepper}>
            <button onClick={() => setStayDays((d) => Math.max(2, d - 1))}>-</button>
            <span className="font-mono">{stayDays} days</span>
            <button onClick={() => setStayDays((d) => Math.min(12, d + 1))}>+</button>
          </div>
          <div style={{fontSize:'0.6875rem',color:'var(--text-muted)',marginTop:6}}>Typical range: 3-6 days depending on recovery.</div>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.liveCard}>
          <div>
            <div style={{fontSize:'0.6875rem',fontWeight:700}}>Live estimate</div>
            <div style={{fontSize:'0.6875rem',opacity:0.9}}>{room} · {implant}</div>
          </div>
          <div style={{textAlign:'right'}}>
            <span className="font-mono">₹{estimate.toLocaleString("en-IN")}</span>
            <div style={{fontSize:'0.6875rem'}}>Confidence 88%</div>
          </div>
        </div>
        <button className="btn-secondary" style={{flex:1}} onClick={()=>router.push("/compare-estimates")}>Compare with other hospitals</button>
        <button className="btn-primary" style={{flex:1}} onClick={()=>router.push("/decision-summary")}>Use this estimate →</button>
      </div>
      
      <nav className="bottom-nav">
        {[{i:"home",l:"HOME",p:"/home"},{i:"search",l:"SEARCH",p:"/search"},{ i: "account_balance", l: "LOANS", p: "/loan-application" }, { i: "security", l: "INSURE", p: "/insurance-pre-auth" },{i:"person",l:"PROFILE",p:"/profile"}].map(n=>(
          <button key={n.l} className={`bottom-nav-item ${n.l==="SEARCH"?'active':''}`} onClick={()=>router.push(n.p)}>
            <span className="material-icons">{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}
