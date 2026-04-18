"use client";
import { useRouter } from "next/navigation";
import styles from "./profile.module.css";

export default function ProfileDashboard() {
  const router = useRouter();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <span style={{fontSize:'1.125rem',fontWeight:700,fontFamily:'var(--font-poppins)',color:'var(--text-primary)'}}>My Profile</span>
        <button style={{background:'transparent',border:'none',color:'var(--primary)'}}><span className="material-icons-outlined">edit</span></button>
      </div>

      <div className={styles.body}>
        {/* User Hero */}
        <div className={styles.profileHero}>
          <div className={styles.avatarWrapper}>
            <img src="/images/user_avatar.png" alt="Priya" className={styles.avatar} />
          </div>
          <h1 className="font-serif" style={{color:'var(--text-primary)',fontSize:'1.5rem',marginBottom:0}}>Priya Sharma</h1>
          <span className="badge-green"><span className="material-icons" style={{fontSize:14}}>verified_user</span> Profile Verified</span>
        </div>

        {/* Contact Info */}
        <div className={styles.section}>
          <h3 className={styles.secTitle}>Contact Details</h3>
          <div className={styles.infoCard}>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}><span className="material-icons-outlined" style={{fontSize:18}}>phone</span> Phone</div>
              <div className={styles.infoValue}>+91 9876543210</div>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}><span className="material-icons-outlined" style={{fontSize:18}}>email</span> Email</div>
              <div className={styles.infoValue}>priya.sharma@example.com</div>
            </div>
          </div>
        </div>

        {/* Insurance */}
        <div className={styles.section}>
          <h3 className={styles.secTitle}>Insurance Plan</h3>
          <div className={styles.infoCard} style={{background:'linear-gradient(135deg, var(--primary), var(--primary-dark))', border:'none', position:'relative', overflow:'hidden'}}>
            <div style={{position:'absolute',right:-20,bottom:-20,opacity:0.1}}><span className="material-icons" style={{fontSize:120,color:'#fff'}}>security</span></div>
            <div style={{position:'relative',zIndex:2}}>
              <span style={{fontSize:'0.6875rem',fontWeight:700,color:'rgba(255,255,255,0.7)',letterSpacing:'0.05em',textTransform:'uppercase'}}>ACTIVE POLICY</span>
              <div style={{fontSize:'1.25rem',fontWeight:600,color:'#fff',marginTop:4,marginBottom:16,fontFamily:'var(--font-poppins)'}}>Apollo Munich Health</div>
              <div style={{display:'flex',justifyContent:'space-between'}}>
                <div>
                  <div style={{fontSize:'0.625rem',color:'rgba(255,255,255,0.6)'}}>MEMBER ID</div>
                  <div className="font-mono" style={{fontSize:'0.875rem',color:'#fff',marginTop:2}}>AMH-9928-112</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:'0.625rem',color:'rgba(255,255,255,0.6)'}}>SUM INSURED</div>
                  <div className="font-mono" style={{fontSize:'0.875rem',color:'#fff',marginTop:2}}>₹5,00,000</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Medical History */}
        <div className={styles.section}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <h3 className={styles.secTitle}>Medical History</h3>
            <span style={{fontSize:'0.75rem',color:'var(--primary)',fontWeight:600}}>Add New</span>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.badgeGrid}>
              <span className={styles.healthBadge}><span className="material-icons" style={{fontSize:14}}>favorite</span> Diabetes Type 2</span>
              <span className={styles.healthBadge}><span className="material-icons" style={{fontSize:14}}>air</span> Asthma</span>
            </div>
            <div style={{borderTop:'1px dashed var(--border-light)',marginTop:8,paddingTop:16,fontSize:'0.75rem',color:'var(--text-muted)'}}>
              <span className="material-icons-outlined" style={{fontSize:14,verticalAlign:'middle',marginRight:4}}>info</span> Make sure this is up to date for better estimates.
            </div>
          </div>
        </div>

        <button className={styles.logoutBtn} onClick={()=>router.push("/")}>
          <span className="material-icons-outlined">logout</span> Log Out
        </button>
      </div>

      <nav className="bottom-nav">
        {[{i:"home",l:"HOME",p:"/home"},{i:"search",l:"SEARCH",p:"/search"},{ i: "account_balance", l: "LOANS", p: "/loan-application" }, { i: "security", l: "INSURE", p: "/insurance-pre-auth" },{i:"person",l:"PROFILE",p:"/profile"}].map(n=>(
          <button key={n.l} className={`bottom-nav-item ${n.l==="PROFILE"?'active':''}`} onClick={()=>router.push(n.p)}>
            <span className={n.l==="PROFILE"?"material-icons":"material-icons-outlined"}>{n.i}</span>{n.l}
          </button>
        ))}
      </nav>
    </div>
  );
}
