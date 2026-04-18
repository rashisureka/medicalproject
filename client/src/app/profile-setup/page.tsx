"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./profile-setup.module.css";

export default function ProfileSetup() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [conditions, setConditions] = useState<string[]>([]);
  const [hasIns, setHasIns] = useState<string | null>(null);
  const [budget, setBudget] = useState("");
  const [age, setAge] = useState(42);
  const [coverage, setCoverage] = useState(500000);

  const toggleCond = (c: string) => {
    if(c==='None') { setConditions(['None']); return; }
    const newC = conditions.includes(c) ? conditions.filter(x=>x!==c) : [...conditions.filter(x=>x!=='None'), c];
    setConditions(newC);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
          <button className="top-back-btn" onClick={()=>step>1?setStep(s=>s-1):router.back()}><span className="material-icons-outlined">arrow_back</span></button>
          <span style={{fontSize:'0.8125rem',fontWeight:600,color:'var(--text-muted)'}}>Step {step} of 3</span>
          <div style={{width:40}}></div>
        </div>
        <div className={styles.progBar}><div className={styles.progFill} style={{width:`${(step/3)*100}%`}}></div></div>
      </div>

      <div className={styles.body}>
        {step === 1 && (
          <div className={styles.stepBlock}>
            <h1 className="font-serif" style={{fontSize:'1.625rem',marginBottom:24}}>Tell us about yourself</h1>
            
            <div className={styles.field}>
              <label className={styles.label}>Full Name</label>
              <input type="text" className={styles.input} placeholder="e.g. Arjun Sharma" />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Age</label>
              <div className={styles.stepperWrap}>
                <button className={styles.stepperBtn} onClick={() => setAge((a) => Math.max(18, a - 1))}>-</button>
                <div className={styles.stepperInput}>{age}</div>
                <button className={styles.stepperBtn} onClick={() => setAge((a) => Math.min(95, a + 1))}>+</button>
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>City / Location</label>
              <div className={styles.inputWrapIcon}>
                <input type="text" className={styles.input} defaultValue="Nagpur, Maharashtra" list="cities" />
                <datalist id="cities">
                  <option value="Nagpur, Maharashtra" />
                  <option value="Pune, Maharashtra" />
                  <option value="Mumbai, Maharashtra" />
                  <option value="Nashik, Maharashtra" />
                </datalist>
                <span className="material-icons-outlined" style={{color:'var(--text-hint)'}}>expand_more</span>
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Any existing conditions?</label>
              <div className={styles.pillGrid}>
                {["Diabetes","Hypertension","Heart","Kidney","None"].map(c=>(
                  <button key={c} className={`${styles.condPill} ${conditions.includes(c)?styles.condActive:''}`} onClick={()=>toggleCond(c)}>{c}</button>
                ))}
              </div>
            </div>
            
            <button className="btn-primary" style={{marginTop:'auto'}} onClick={()=>setStep(2)}>Next →</button>
          </div>
        )}

        {step === 2 && (
          <div className={styles.stepBlock}>
            <h1 className="font-serif" style={{fontSize:'1.625rem',marginBottom:24,lineHeight:1.2}}>Do you have health insurance?</h1>
            
            <div style={{display:'flex',gap:12,marginBottom:24}}>
              <button className={`${styles.toggleLg} ${hasIns==='yes'?styles.toggleActive:''}`} onClick={()=>setHasIns('yes')}>Yes</button>
              <button className={`${styles.toggleLg} ${hasIns==='no'?styles.toggleActive:''}`} onClick={()=>setHasIns('no')}>No</button>
            </div>

            {hasIns === 'yes' && (
              <div style={{display:'flex',flexDirection:'column',gap:20,animation:'fadeInUp 0.3s ease-out'}}>
                <div className={styles.field}>
                  <label className={styles.label}>Insurer Name</label>
                  <div className={styles.inputWrapIcon}>
                    <select className={styles.input} style={{appearance:'none'}} defaultValue="Star Health">
                      <option>Star Health</option><option>HDFC Ergo</option><option>LIC</option>
                    </select>
                    <span className="material-icons-outlined" style={{color:'var(--text-hint)'}}>expand_more</span>
                  </div>
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Policy Number</label>
                  <input type="text" className={`${styles.input} font-mono`} placeholder="e.g. POL-12345678" />
                </div>
                <div className={styles.field}>
                  <div style={{display:'flex',justifyContent:'space-between'}}>
                    <label className={styles.label}>Coverage Amount</label>
                    <span className="font-mono" style={{fontSize:'0.8125rem',color:'var(--primary)',fontWeight:600}}>₹{coverage.toLocaleString("en-IN")}</span>
                  </div>
                  <input type="range" min="100000" max="5000000" step="100000" value={coverage} onChange={(e)=>setCoverage(Number(e.target.value))} className={styles.slider} />
                </div>
              </div>
            )}
            
            <button className="btn-primary" style={{marginTop:'auto'}} disabled={hasIns===null} onClick={()=>setStep(3)}>Next →</button>
          </div>
        )}

        {step === 3 && (
          <div className={styles.stepBlock}>
            <h1 className="font-serif" style={{fontSize:'1.625rem',marginBottom:24,lineHeight:1.2}}>Your approximate treatment budget?</h1>
            
            <div className={styles.budgetGrid}>
              {["Under ₹50,000","₹50K – ₹2L","₹2L – ₹5L","Above ₹5L"].map(b=>(
                <button key={b} className={`${styles.budgetCard} ${budget===b?styles.budgetActive:''}`} onClick={()=>setBudget(b)}>{b}</button>
              ))}
            </div>
            
            <button className="btn-primary" style={{marginTop:'auto'}} disabled={!budget} onClick={()=>router.push("/home")}>Done — Let&apos;s go →</button>
          </div>
        )}
      </div>
    </div>
  );
}
