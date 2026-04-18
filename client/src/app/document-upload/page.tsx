"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./document-upload.module.css";

export default function DocumentUpload() {
  const router = useRouter();
  const [uploaded, setUploaded] = useState(false);
  const [extracted, setExtracted] = useState(false);

  const handleUpload = () => {
    setUploaded(true);
    setTimeout(() => setExtracted(true), 1500); // Simulate OCR
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <button className="top-back-btn" onClick={()=>router.back()}><span className="material-icons-outlined">arrow_back</span></button>
          <span style={{fontSize:'0.9375rem',color:'var(--primary)',fontWeight:500}}>Upload Documents</span>
          <div style={{width:40}}></div>
        </div>
        <div style={{textAlign:'center',marginTop:4,fontSize:'0.6875rem',color:'var(--text-muted)',fontWeight:600}}>
          Step 1 of 3 — Hospital Documents
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.tabsRow}>
          <button className={`${styles.tab} ${styles.tabActive}`}>Discharge Summary</button>
          <button className={styles.tab}>Hospital Bill</button>
          <button className={styles.tab}>Lab Reports</button>
          <button className={styles.tab}>Prescriptions</button>
          <button className={styles.tab}>Doctor Notes</button>
        </div>

        {!uploaded ? (
          <div className={styles.uploadZone} onClick={handleUpload}>
            <span className="material-icons" style={{fontSize:48,color:'var(--primary)'}}>photo_camera</span>
            <div style={{fontWeight:600,marginTop:12,color:'var(--primary)'}}>Tap to photograph or upload</div>
            <div style={{fontSize:'0.6875rem',color:'var(--text-hint)',marginTop:4}}>JPG, PNG or PDF accepted</div>
          </div>
        ) : (
          <div className={styles.uploadedList}>
            <div className={styles.ulItem}>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{background:'var(--primary-light)',color:'var(--primary)',padding:8,borderRadius:8}}><span className="material-icons">description</span></div>
                <div>
                  <div style={{fontSize:'0.8125rem',fontWeight:600}}>Discharge_Summary_Apollo.pdf</div>
                  <div style={{fontSize:'0.6875rem',color:'var(--text-hint)'}}>1.2 MB</div>
                </div>
              </div>
              {extracted ? (
                <span className="badge-green"><span className="material-icons" style={{fontSize:12}}>check_circle</span>Extracted ✓</span>
              ) : (
                <span style={{fontSize:'0.6875rem',color:'var(--warning)',fontWeight:600,display:'flex',alignItems:'center',gap:4}}><span className="material-icons" style={{fontSize:12}}>hourglass_empty</span>Processing...</span>
              )}
            </div>
          </div>
        )}

        {extracted && (
          <div className={styles.slideUpCard}>
            <div style={{display:'flex',alignItems:'center',gap:8,color:'var(--primary)',marginBottom:16}}>
              <span className="material-icons">auto_awesome</span>
              <span style={{fontWeight:700}}>Data extracted successfully</span>
            </div>
            
            <div style={{display:'flex',flexDirection:'column',gap:12,marginBottom:20}}>
              <div className={styles.extRow}><span className={styles.extLabel}>Procedure</span><span className={styles.extVal}>Coronary Angioplasty</span></div>
              <div className={styles.extRow}><span className={styles.extLabel}>Dates</span><span className={styles.extVal}>12 Mar 2024 - 15 Mar 2024</span></div>
              <div className={styles.extRow}><span className={styles.extLabel}>Doctor</span><span className={styles.extVal}>Dr. Ramesh K.</span></div>
              <div className={styles.extRow}><span className={styles.extLabel}>Total Bill</span><span className={`${styles.extVal} font-mono`} style={{color:'var(--primary)',fontWeight:800}}>₹2,40,000</span></div>
            </div>

            <div style={{display:'flex',gap:12}}>
              <button className="btn-secondary" style={{flex:1}}>Edit</button>
              <button className="btn-primary" style={{flex:1}} onClick={()=>router.push("/bill-review")}>Confirm</button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <button className="btn-primary" disabled={!extracted} onClick={()=>router.push("/bill-review")}>
          Next — Review Bill →
        </button>
      </div>
    </div>
  );
}
