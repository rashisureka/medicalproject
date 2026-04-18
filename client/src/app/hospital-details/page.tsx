"use client";
import { useRouter } from "next/navigation";
import styles from "./hospital-details.module.css";

export default function HospitalDetails() {
  const router = useRouter();

  const hospitalData = {
    name: "Apollo Nagpur",
    location: "Nagpur, Maharashtra",
    metaText: "APOLLO DETAIL SCREEN",
    tags: ["NABH + JCI"],
    rating: 4.3,
    reviews: "1,200 reviews",
    distance: "3.2 km",
    beds: "450 beds",
    emergency: "24/7 Em",
    procedure: {
      name: "Coronary Angioplasty",
      minCost: "₹1,20,000",
      maxCost: "₹1,80,000",
      confidence: "High confidence - 88%"
    },
    insurers: ["Star Health", "HDFC Ergo", "ICICI Lombard"]
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className="top-back-btn" onClick={()=>router.back()}><span className="material-icons-outlined">arrow_back</span></button>
        <span style={{fontSize:'0.9375rem',color:'var(--primary)',fontWeight:500}}>Hospital Detail</span>
        <button className="top-back-btn"><span className="material-icons-outlined">share</span></button>
      </div>

      <div className={styles.body}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
          <div>
            <h1 className="font-serif" style={{color:'var(--text-primary)',fontSize:'1.875rem',lineHeight:1.1,letterSpacing:'-0.02em',marginBottom:4}}>{hospitalData.name}</h1>
            <p style={{fontSize:'0.8125rem',color:'var(--text-muted)',display:'flex',alignItems:'center',gap:4}}><span className="material-icons-outlined" style={{fontSize:16}}>location_on</span>{hospitalData.location}</p>
          </div>
        </div>

        <div style={{display:'flex',alignItems:'center',gap:12,marginTop:10}}>
          {hospitalData.tags.map(tag => (
            <span key={tag} className="badge-green"><span className="material-icons" style={{fontSize:14}}>verified</span>{tag}</span>
          ))}
          <span style={{fontSize:'0.8125rem',color:'#374151',fontWeight:600,display:'flex',alignItems:'center',gap:4}}>
            <span className="material-icons" style={{fontSize:14,color:'var(--warning)'}}>star</span>{hospitalData.rating}
          </span>
          <span style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>{hospitalData.reviews}</span>
        </div>

        {/* Masonry Grid */}
        <div className={styles.imgGrid}>
          <div className={`${styles.imgBox} ${styles.imgLarge}`}>
            <img src="/images/hospital_building.png" style={{width:'100%',height:'100%',objectFit:'cover'}} alt="Building" />
          </div>
          <div className={styles.imgCol}>
            <div className={styles.imgBox}>
              <img src="/images/hospital_room.png" style={{width:'100%',height:'100%',objectFit:'cover'}} alt="Room" />
            </div>
            <div className={styles.imgBox} style={{position:'relative'}}>
              <img src="/images/doctor_avatar.png" style={{width:'100%',height:'100%',objectFit:'cover'}} alt="Doctor" />
              <div className={styles.imgOverlay}>+12</div>
            </div>
          </div>
        </div>

        <div className={styles.infoRow}>
          <div className={styles.infoBox}><span className="material-icons-outlined" style={{color:'var(--primary)',fontSize:16}}>verified</span>NABH</div>
          <div className={styles.infoBox}><span className="material-icons-outlined" style={{color:'var(--primary)',fontSize:16}}>star</span>{hospitalData.rating}</div>
          <div className={styles.infoBox}><span className="material-icons-outlined" style={{color:'var(--primary)',fontSize:16}}>bed</span>{hospitalData.beds}</div>
          <div className={styles.infoBox}><span className="material-icons-outlined" style={{color:'var(--primary)',fontSize:16}}>location_on</span>{hospitalData.distance}</div>
        </div>

        <div className="card-white" style={{background:'#ecfdf3',borderColor:'#86efac'}}>
          <div style={{display:'flex',alignItems:'center',gap:8,color:'#166534'}}>
            <span className="material-icons">check_circle</span>
            <span style={{fontSize:'0.8125rem',fontWeight:600}}>Your Star Health policy is accepted for cashless treatment here.</span>
          </div>
        </div>

        {/* Procedure Card */}
        <div className={styles.procCard}>
          <span style={{fontSize:'0.625rem',fontWeight:800,letterSpacing:'0.05em',color:'rgba(255,255,255,0.7)',textTransform:'uppercase'}}>YOUR PROCEDURE</span>
          <h2 className="font-serif" style={{color:'#fff',fontSize:'1.375rem',marginTop:4,marginBottom:20}}>{hospitalData.procedure.name}</h2>
          <div style={{color:'#fff',fontSize:'2rem',fontWeight:800,letterSpacing:'-0.03em',lineHeight:1,fontFamily:'var(--font-jb-mono)',marginBottom:16}}>{hospitalData.procedure.minCost}–{hospitalData.procedure.maxCost}</div>
          <span style={{display:'inline-flex',alignItems:'center',gap:4,background:'rgba(255,255,255,0.2)',color:'#fff',padding:'6px 12px',borderRadius:6,fontSize:'0.6875rem',fontWeight:600}}>
            <span className="material-icons" style={{fontSize:12}}>security</span>{hospitalData.procedure.confidence}
          </span>
        </div>

        <div style={{marginTop:8}}>
          <h3 style={{fontSize:'0.6875rem',color:'var(--text-muted)',fontWeight:800,letterSpacing:'0.08em',marginBottom:16}}>CASHLESS INSURERS ACCEPTED</h3>
          <div className={styles.scrollRow} style={{display:'flex',gap:12,overflowX:'auto',paddingBottom:4}}>
            {hospitalData.insurers.map((ins, i)=>(
              <div key={i} className={styles.insurCard}>
                <div style={{width:32,height:32,background:'var(--surface-bg)',borderRadius:4,marginBottom:12,border:'1px solid var(--border-gray)'}}></div>
                <span style={{fontSize:'0.625rem',fontWeight:600,textAlign:'center'}}>{ins}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{fontSize:'0.8125rem',fontWeight:700,marginBottom:10}}>Top doctors</h3>
          <div style={{display:'flex',gap:10,overflowX:'auto'}}>
            {["Dr. A. Kulkarni","Dr. R. Mehta","Dr. S. Iyer"].map((name, idx)=>(
              <div key={name} className="card-white" style={{minWidth:170,padding:12}}>
                <div style={{fontSize:'0.8125rem',fontWeight:700}}>{name}</div>
                <div style={{fontSize:'0.6875rem',color:'var(--text-muted)'}}>{idx===0?"Interventional Cardiology":"Cardiac Surgery"}</div>
                <div style={{fontSize:'0.6875rem',marginTop:6}}><span className="material-icons" style={{fontSize:12,color:'var(--warning)'}}>star</span> 4.{8-idx}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{fontSize:'0.8125rem',fontWeight:700,marginBottom:10}}>Patient reviews</h3>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            <div className="card-white" style={{padding:12,fontSize:'0.75rem'}}>“Smooth cashless admission and transparent billing.”</div>
            <div className="card-white" style={{padding:12,fontSize:'0.75rem'}}>“Doctors explained every step clearly. Staff was supportive.”</div>
          </div>
        </div>

        <div className={styles.mapCard}>
          <img src="/images/map_placeholder.png" style={{width:'100%',height:100,objectFit:'cover',display:'block'}} alt="Map Directions" />
          <div style={{position:'absolute',bottom:12,left:12,color:'#0f172a',fontWeight:700,fontSize:'0.75rem',textShadow:'0 1px 2px rgba(255,255,255,0.8)'}}>Directions via Google Maps</div>
        </div>
      </div>

      <div className={styles.footer}>
        <button className="btn-secondary" onClick={()=>window.open("tel:+917123456789")} style={{color:'var(--primary)',justifyContent:'center',gap:8}}><span className="material-icons-outlined" style={{fontSize:18}}>call</span>Contact Hospital</button>
        <button className="btn-primary" onClick={()=>router.push("/book-appointment")} style={{justifyContent:'center',gap:8}}><span className="material-icons" style={{fontSize:18}}>event_available</span>Book Appointment →</button>
      </div>
    </div>
  );
}
