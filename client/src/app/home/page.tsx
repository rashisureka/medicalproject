"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./home.module.css";

export default function HomeDashboard() {
  const router = useRouter();
  const [homeQuery, setHomeQuery] = useState("");

  const runSearch = (query: string) => {
    const q = query.trim();
    if (!q) return;
    router.push(`/search-results?query=${encodeURIComponent(q)}`);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <span className="font-serif" style={{color:'var(--primary-dark)',fontSize:'1.125rem',fontWeight:500}}>Svastha AI</span>
        <button style={{background:'transparent',border:'none',color:'var(--primary-dark)'}}><span className="material-icons-outlined">notifications</span></button>
      </div>

      <div className={styles.body}>
        <h1 className="font-serif" style={{fontSize:'1.25rem',color:'var(--text-primary)',lineHeight:1.2,marginBottom:4}}>Good morning, Priya <span style={{fontSize:'1.125rem'}}>👋</span></h1>
        <p style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>How can we support your health journey today?</p>

        <div className={styles.searchWrapper}>
          <div className={styles.searchBar}>
            <button
              className={styles.searchIconBtn}
              onClick={() => runSearch(homeQuery)}
              aria-label="Search from home"
            >
              <span className="material-icons-outlined" style={{color:'var(--text-muted)'}}>search</span>
            </button>
            <input
              className={styles.searchInput}
              placeholder="What do you need help with?"
              value={homeQuery}
              onChange={(e) => setHomeQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") runSearch(homeQuery);
              }}
            />
            <span className="material-icons" style={{color:'var(--primary)'}}>mic</span>
          </div>
        </div>

        <div className={styles.pillsScroll}>
          <button className={`${styles.pillItem} ${styles.pillActive}`} onClick={()=>router.push("/search")}>Find Hospital</button>
          <button className={styles.pillItem} onClick={()=>router.push("/cost-estimate")}>Cost Estimate</button>
          <button className={styles.pillItem} onClick={()=>router.push("/claim-tracker")}>My Claims</button>
          <button className={styles.pillItem} onClick={()=>router.push("/loan-application")}>Apply for Loan</button>
        </div>



        <div className={styles.bannerCard} onClick={() => router.push("/claim-tracker")}>
           <div style={{ position: 'relative', zIndex: 2 }}>
             <h2 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>Insurance Claim Tracker</h2>
             <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem', marginBottom: 12 }}>Check real-time status of your pending hospital claims</p>
             <button className={styles.bannerBtn}>Track Now <span className="material-icons-outlined" style={{ fontSize: 14 }}>arrow_forward</span></button>
           </div>
           <div className={styles.bannerWatermark}>
             <span className="material-icons" style={{ fontSize: 80 }}>security</span>
           </div>
        </div>

        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Popular specialties</h2>
          <button className={styles.seeAllBtn}>See all</button>
        </div>
        <div className={styles.catGrid}>
          {[
            { icon: "favorite", label: "Cardiology" },
            { icon: "healing", label: "Orthopaedics" },
            { icon: "biotech", label: "Oncology" },
            { icon: "psychology", label: "Neurology" },
            { icon: "medical_services", label: "General Surgery" },
            { icon: "pregnant_woman", label: "Maternity" },
          ].map((item) => (
            <div key={item.label} className={styles.catItem} onClick={() => runSearch(item.label)} style={{cursor: 'pointer'}}>
              <div className={styles.catCircle}><span className="material-icons">{item.icon}</span></div>
              <span className={styles.catLabel}>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Suggested For You -> Your previous searches */}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:24,marginBottom:12}}>
          <h2 className="font-serif" style={{fontSize:'1rem',fontWeight:600,color:'var(--text-primary)'}}>Your previous searches</h2>
          <span style={{fontSize:'0.75rem',color:'var(--primary)',fontWeight:700}}>Clear</span>
        </div>

        <div className={styles.cardsScroll}>
          <div className={styles.hospCard} onClick={()=>router.push("/hospital-details")}>
            <div className={styles.hospImageWrapper}>
              <img src="/images/hospital_building.png" className={styles.hospImage} alt="Hospital" />
              <span className={styles.nabhBadge}><span className="material-icons" style={{fontSize:12}}>verified</span> NABH</span>
            </div>
            <div className={styles.hospContent}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                <h3 className="font-serif" style={{fontSize:'0.9375rem',fontWeight:600,color:'var(--text-primary)',marginBottom:3}}>Kingsway Hospital</h3>
                <span className={styles.ratingBadge}><span className="material-icons" style={{fontSize:12,color:'var(--warning)'}}>star</span> 4.5</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:4,color:'var(--text-muted)',fontSize:'0.6875rem',marginBottom:10}}>
                <span className="material-icons-outlined" style={{fontSize:14}}>location_on</span> Nagpur
              </div>
              <span className="badge-green">
                <span className="material-icons" style={{fontSize:12}}>check_circle</span> Cashless ✓
              </span>
            </div>
          </div>

          <div className={styles.hospCard}>
            <div className={styles.hospImageWrapper}>
              <img src="/images/hospital_room.png" className={styles.hospImage} alt="Hospital" />
              <span className={styles.nabhBadge}><span className="material-icons" style={{fontSize:12}}>verified</span> NABH</span>
            </div>
            <div className={styles.hospContent}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                <h3 className="font-serif" style={{fontSize:'0.9375rem',fontWeight:600,color:'var(--text-primary)',marginBottom:3}}>SevenStar</h3>
                <span className={styles.ratingBadge}><span className="material-icons" style={{fontSize:12,color:'var(--warning)'}}>star</span> 4.2</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:4,color:'var(--text-muted)',fontSize:'0.6875rem',marginBottom:10}}>
                <span className="material-icons-outlined" style={{fontSize:14}}>location_on</span> Nagpur
              </div>
              <span className="badge-green">
                <span className="material-icons" style={{fontSize:12}}>check_circle</span> Cashless ✓
              </span>
            </div>
          </div>
        </div>

      </div>

      <nav className="bottom-nav">
        {[
          {i:"home",l:"HOME",p:"/home"},
          {i:"search",l:"SEARCH",p:"/search"},
          { i: "account_balance", l: "LOANS", p: "/loan-application" }, { i: "security", l: "INSURE", p: "/insurance-pre-auth" },
          {i:"person",l:"PROFILE",p:"/profile"}
        ].map(n=>(
          <button key={n.l} className={`bottom-nav-item ${n.l==="HOME"?'active':''}`} onClick={()=>router.push(n.p)}>
            <span className={n.l==="HOME"?"material-icons":"material-icons-outlined"}>{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}
