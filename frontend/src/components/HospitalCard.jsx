import React from "react";

/* ── Inline SVG icons ── */
const StarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
  </svg>
);

const BedIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 4v16" /><path d="M2 8h18a2 2 0 012 2v10" /><path d="M2 17h20" /><path d="M6 8v9" />
  </svg>
);

const AmbulanceIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 10H6" /><path d="M14 18V6a2 2 0 00-2-2H4a2 2 0 00-2 2v11a1 1 0 001 1h2" />
    <path d="M19 18h2a1 1 0 001-1v-3.28a1 1 0 00-.684-.948l-1.923-.641a1 1 0 01-.578-.502l-1.539-3.076A1 1 0 0016.382 8H14" />
    <circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" />
  </svg>
);

const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const MapPinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

/**
 * Mini star-bar for sub-ratings.
 */
function MiniRating({ label, value }) {
  const pct = (value / 5) * 100;
  return (
    <div className="hospital-card__mini-rating">
      <span className="hospital-card__mini-label">{label}</span>
      <div className="hospital-card__mini-bar">
        <div className="hospital-card__mini-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="hospital-card__mini-value">{value}</span>
    </div>
  );
}

/**
 * HospitalCard — displays a single hospital's information.
 */
export default function HospitalCard({ hospital }) {
  const isNearby = hospital.distance_km <= 5;
  const isTopRated = hospital.rating >= 4.5;

  return (
    <div className="hospital-card fade-in-up" id={`hospital-${hospital.id}`}>
      {/* Badges */}
      <div className="hospital-card__badges">
        {isTopRated && (
          <span className="hospital-card__badge hospital-card__badge--top">
            <StarIcon /> Top Rated
          </span>
        )}
        {isNearby && (
          <span className="hospital-card__badge hospital-card__badge--nearby">
            <MapPinIcon /> Nearby
          </span>
        )}
        {hospital.nabh_accredited && (
          <span className="hospital-card__badge hospital-card__badge--nabh">
            <ShieldIcon /> NABH
          </span>
        )}
      </div>

      {/* Header */}
      <div className="hospital-card__header">
        <div className="hospital-card__icon">🏥</div>
        <div>
          <h3 className="hospital-card__name">{hospital.hospital_name}</h3>
          <p className="hospital-card__location">
            <MapPinIcon />
            {hospital.area}, {hospital.city}
            {hospital.distance_km > 0 && (
              <span className="hospital-card__distance">
                &nbsp;· {hospital.distance_km} km
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Rating */}
      <div className="hospital-card__rating-row">
        <span className="hospital-card__rating">
          <StarIcon /> {hospital.rating}
        </span>
        <span className="hospital-card__reviews">
          {hospital.reviews_count} reviews
        </span>
      </div>

      {/* Stats Grid */}
      <div className="hospital-card__stats">
        <div className="hospital-card__stat">
          <BedIcon />
          <div>
            <span className="hospital-card__stat-val">{hospital.bed_count}</span>
            <span className="hospital-card__stat-label">Beds</span>
          </div>
        </div>
        <div className="hospital-card__stat">
          <BedIcon />
          <div>
            <span className="hospital-card__stat-val">{hospital.icu_beds}</span>
            <span className="hospital-card__stat-label">ICU Beds</span>
          </div>
        </div>
      </div>

      {/* Facilities */}
      <div className="hospital-card__facilities">
        {hospital.ambulance_available && (
          <span className="facility-tag facility-tag--yes">
            <AmbulanceIcon /> Ambulance
          </span>
        )}
        {hospital.pharmacy_available && (
          <span className="facility-tag facility-tag--yes">💊 Pharmacy</span>
        )}
        {hospital.diagnostics_available && (
          <span className="facility-tag facility-tag--yes">🔬 Diagnostics</span>
        )}
        {hospital.has_cashless && (
          <span className="facility-tag facility-tag--cashless">💳 Cashless</span>
        )}
      </div>

      {/* Insurance */}
      {hospital.insurance_partners && hospital.insurance_partners.length > 0 && (
        <div className="hospital-card__insurance">
          <span className="hospital-card__insurance-label">Insurance:</span>
          <span className="hospital-card__insurance-list">
            {hospital.insurance_partners.slice(0, 3).join(", ")}
            {hospital.insurance_partners.length > 3 && (
              <span className="hospital-card__insurance-more">
                &nbsp;+{hospital.insurance_partners.length - 3} more
              </span>
            )}
          </span>
        </div>
      )}

      {/* Sub-ratings */}
      <div className="hospital-card__sub-ratings">
        <MiniRating label="Cleanliness" value={hospital.cleanliness_rating} />
        <MiniRating label="Staff" value={hospital.staff_rating} />
        <MiniRating label="Infrastructure" value={hospital.infrastructure_rating} />
      </div>

      {/* CTA */}
      <button className="hospital-card__cta" id={`view-hospital-${hospital.id}`}>
        View Details
      </button>
    </div>
  );
}
