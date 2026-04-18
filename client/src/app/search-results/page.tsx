"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./search-results.module.css";

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "angioplasty";
  
  const [tab, setTab] = useState<"hospitals" | "cost">("hospitals");
  
  // State Machine for Search Orchestration
  const [searchStage, setSearchStage] = useState<'ANALYZING' | 'VERIFYING' | 'RETRIEVING' | 'COMPLETE'>('ANALYZING');
  
  const [orchestrationData, setOrchestrationData] = useState<any>(null);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [editedDetails, setEditedDetails] = useState({
    name: "",
    age: "",
    condition: "",
    city: ""
  });

  // Phase 1: Initial Intelligence Extraction — now calls Django backend
  useEffect(() => {
    async function runInitialAnalysis() {
      const skipAnimation = sessionStorage.getItem(`search_animation_skip_${query}`);

      try {
        // Call Django orchestration API instead of Next.js mock
        const res = await fetch(`http://localhost:8000/api/orchestrate/?query=${encodeURIComponent(query)}`);
        const data = await res.json();
        setOrchestrationData(data);
        setEditedDetails(data.patientDetails);

        if (skipAnimation === 'true') {
          // Fetch hospitals from Django backend
          const hospRes = await fetch(
            `http://localhost:8000/api/hospitals-by-procedure/?procedure=${encodeURIComponent(data.translatedProcedure)}&city=${encodeURIComponent(data.patientDetails.city)}`
          );
          const hospData = await hospRes.json();
          setHospitals(hospData.hospitals);
          setSearchStage('COMPLETE');
          return;
        }
        
        setTimeout(() => {
          setSearchStage('VERIFYING');
        }, 2200);
      } catch (err) {
        console.error("Analysis failed", err);
      }
    }
    runInitialAnalysis();
  }, [query]);

  // Phase 2: User Confirms Details
  const handleConfirmDetails = async () => {
    setSearchStage('RETRIEVING');
    
    try {
      // Fetch hospitals from Django backend
      const hospRes = await fetch(
        `http://localhost:8000/api/hospitals-by-procedure/?procedure=${encodeURIComponent(orchestrationData.translatedProcedure)}&city=${encodeURIComponent(editedDetails.city)}`
      );
      const hospData = await hospRes.json();
      setHospitals(hospData.hospitals);
      
      sessionStorage.setItem(`search_animation_skip_${query}`, 'true');

      setTimeout(() => {
        setSearchStage('COMPLETE');
      }, 1800);
    } catch (err) {
      console.error("Retrieval failed", err);
      setSearchStage('COMPLETE');
    }
  };

  if (searchStage === 'ANALYZING') {
    return (
      <div className={styles.discoveryOverlay}>
        <div className={styles.aiCircle}>
          <span className="material-icons" style={{fontSize: 48, color: 'var(--primary)'}}>psychology</span>
        </div>
        <h2 className={styles.stageText}>Analyzing Patient Context</h2>
        <p className={styles.stageSubtext}>Breaking down symptoms and clinical intent for your query...</p>
        <div className={styles.discoveryLoader}>
          <div className={styles.loaderBar}></div>
        </div>
      </div>
    );
  }

  if (searchStage === 'VERIFYING') {
    return (
      <div className={styles.modalBackdrop}>
        <div className={styles.modalContent}>
          <div style={{display:'flex', alignItems:'center', gap:12}}>
            <span className="material-icons" style={{color: 'var(--primary)', fontSize: 28}}>verified</span>
            <h2 className={styles.modalTitle}>Confirm Patient Details</h2>
          </div>
          <p style={{fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: '0 0 4px'}}>
            Our AI extracted these details from your query. Please confirm for accuracy.
          </p>
          
          <div className={styles.detailRow}>
            <label className={styles.detailLabel}>Patient Name</label>
            <input 
              className={styles.detailInput} 
              value={editedDetails.name} 
              placeholder="e.g. Ramesh"
              onChange={e => setEditedDetails({...editedDetails, name: e.target.value})}
            />
          </div>

          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: 16}}>
            <div className={styles.detailRow}>
              <label className={styles.detailLabel}>Age</label>
              <input 
                className={styles.detailInput} 
                value={editedDetails.age} 
                placeholder="e.g. 45"
                onChange={e => setEditedDetails({...editedDetails, age: e.target.value})}
              />
            </div>
            <div className={styles.detailRow}>
              <label className={styles.detailLabel}>City</label>
              <input 
                className={styles.detailInput} 
                value={editedDetails.city} 
                placeholder="e.g. Nagpur"
                onChange={e => setEditedDetails({...editedDetails, city: e.target.value})}
              />
            </div>
          </div>

          <div className={styles.detailRow}>
            <label className={styles.detailLabel}>Condition Detected</label>
            <input 
              className={styles.detailInput} 
              value={editedDetails.condition} 
              placeholder="Medical condition"
              onChange={e => setEditedDetails({...editedDetails, condition: e.target.value})}
            />
          </div>

          <button className="btn-primary" style={{marginTop: 8, height: 54, fontSize: '1rem'}} onClick={handleConfirmDetails}>
            Search Specialized Hospitals
          </button>
        </div>
      </div>
    );
  }

  if (searchStage === 'RETRIEVING') {
    return (
      <div className={styles.discoveryOverlay}>
        <div className={styles.aiCircle}>
          <span className="material-icons" style={{fontSize: 48, color: 'var(--primary)'}}>travel_explore</span>
        </div>
        <h2 className={styles.stageText}>Fetching Specialized Networks</h2>
        <p className={styles.stageSubtext}>Locating top-rated {orchestrationData?.clinicalCategory} providers in {editedDetails.city}...</p>
        <div className={styles.discoveryLoader}>
          <div className={styles.loaderBar} style={{animationDuration: '1.5s'}}></div>
        </div>
      </div>
    );
  }

  // Final Results Stage
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className="top-back-btn" onClick={() => router.back()}>
          <span className="material-icons-outlined">arrow_back</span>
        </button>
        <h1 className={styles.title}>Results in {editedDetails.city}</h1>
        <div style={{ width: 40 }}></div>
      </header>

      <div className={styles.tabs}>
        <button className={`${styles.tab} ${tab === "hospitals" ? styles.tabActive : ""}`} onClick={() => setTab("hospitals")}>Hospitals</button>
        <button className={`${styles.tab} ${tab === "cost" ? styles.tabActive : ""}`} onClick={() => setTab("cost")}>Cost Estimate</button>
      </div>

      {tab === "hospitals" ? (
        <main className={styles.body}>
          <p className={styles.subHeader}>
            <span style={{color:'var(--primary)', fontWeight:700}}>{hospitals.length}</span> verified facilities found for <strong style={{color:'var(--text-primary)'}}>{editedDetails.condition}</strong>
          </p>

          <div className={styles.cardList}>
            {hospitals.map((h) => (
              <article
                key={h.name}
                className={styles.hospitalCard}
                onClick={() =>
                  router.push(
                    `/hospital-details?hospital=${encodeURIComponent(h.name)}&hospital_id=${h.hospital_id}&procedure=${encodeURIComponent(orchestrationData?.translatedProcedure || '')}`
                  )
                }
              >
                <div className={styles.imageContainer}>
                  <img src={h.image} alt={h.name} className={styles.hospitalImg} />
                  <div className={styles.imageOverlayGradient}></div>
                  
                  {h.cashless && (
                    <div className={styles.verifiedBadge}>
                      <span className="material-icons" style={{fontSize: 14}}>verified_user</span>
                      CASHLESS ACCEPTED
                    </div>
                  )}

                  <div className={styles.costOverlay}>{h.cost}</div>
                  
                  <button className={styles.bookmarkBtn} style={{zIndex:10}}><span className="material-icons-outlined" style={{fontSize: 20}}>bookmark_border</span></button>
                </div>
                
                <div className={styles.cardInfo}>
                  <div className={styles.titleRow}>
                    <div className={styles.titleLeft}>
                      <h2 className={styles.hospitalName}>{h.name}</h2>
                      <div className={styles.subInfo}>
                        <span className="material-icons-outlined" style={{ fontSize: 13, marginRight: 2 }}>schedule</span> {h.time}
                        <span className={styles.dot}>|</span><span>{h.distance}</span>
                      </div>
                    </div>
                    <div className={styles.ratingBox}>
                      <div className={styles.ratingBadge}><span className="material-icons" style={{ fontSize: 11 }}>star</span> {h.rating}</div>
                      <span className={styles.reviewCount}>By {h.reviews}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>
      ) : (
        <main className={styles.body}>
          <div className={styles.procedureInfo}>
            <div className={styles.procedureChip}>
              <span className="material-icons-outlined" style={{ fontSize: 14 }}>account_tree</span>
              Mapped Pathway: {orchestrationData?.icd10}
            </div>
            <h2 className={styles.procedureName}>{orchestrationData?.translatedProcedure}</h2>
            <p className={styles.procedureDesc}>{orchestrationData?.notes[0]}</p>
          </div>

          <div className={styles.receiptCard}>
            <div className={styles.receiptHeader}>Intelligence Engine Breakdown</div>
            <div className={styles.receiptBody}>
              {orchestrationData?.lineItems.map((item: any) => (
                <div key={item.label} className={styles.itemRow}>
                  <div className={styles.itemLabel}>
                    <span className="material-icons-outlined" style={{ fontSize: 16, color: '#6b7280' }}>{item.icon}</span>
                    {item.label}
                  </div>
                  <span className="font-mono">{item.range}</span>
                </div>
              ))}
              
              <div className={styles.receiptDivider}></div>
              
              <div className={styles.totalRow}>
                <span>Total Expected Base Range</span>
                <span className="font-mono" style={{ color: 'var(--primary)' }}>{orchestrationData?.estimatedTotalRange}</span>
              </div>
            </div>
          </div>

          <div className={styles.confidenceBox}>
            <div className={styles.confidenceHeader}>
              <span className="material-icons" style={{ color: '#059669', fontSize: 18 }}>auto_awesome</span>
              <strong>{orchestrationData?.baseConfidenceScore} Confidence Score</strong>
            </div>
            <p>{orchestrationData?.notes[1]} {orchestrationData?.notes[2]}</p>
            <div className={styles.confidenceBar}><div style={{ width: orchestrationData?.baseConfidenceScore }}></div></div>
          </div>

          <button
            className="btn-primary"
            onClick={() =>
              router.push(
                `/cost-estimate?procedure=${encodeURIComponent(orchestrationData?.translatedProcedure || '')}&city=${encodeURIComponent(editedDetails.city)}`
              )
            }
          >
            Customise My Detailed Estimate →
          </button>
        </main>
      )}
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="material-icons" style={{ fontSize: 32, color: "var(--primary)", animation: "spin 1s linear infinite" }}>autorenew</span></div>}>
      <SearchResultsContent />
    </Suspense>
  );
}
