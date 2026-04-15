import React from "react";

/* ── Inline SVG icons ── */
const StarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
  </svg>
);

const VideoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="23 7 16 12 23 17 23 7" />
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
  </svg>
);

const ClockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const MapPinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const BriefcaseIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
  </svg>
);

/**
 * DoctorCard — displays a single doctor's information in a premium card.
 */
export default function DoctorCard({ doctor }) {
  const isTopRated = doctor.rating >= 4.5;

  return (
    <div className="doctor-card fade-in-up" id={`doctor-${doctor.id}`}>
      {/* Top Rated Badge */}
      {isTopRated && (
        <div className="doctor-card__badge">
          <StarIcon /> Top Rated
        </div>
      )}

      {/* Header */}
      <div className="doctor-card__header">
        <div className="doctor-card__avatar">
          {doctor.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
        </div>
        <div className="doctor-card__title">
          <h3 className="doctor-card__name">Dr. {doctor.name}</h3>
          <p className="doctor-card__spec">{doctor.specialization}</p>
        </div>
      </div>

      {/* Meta Row */}
      <div className="doctor-card__meta">
        <span className="doctor-card__meta-item">
          <BriefcaseIcon />
          {doctor.experience_years} yrs exp
        </span>
        <span className="doctor-card__meta-item">
          <MapPinIcon />
          {doctor.hospital?.hospital_name}
        </span>
      </div>

      {/* Location */}
      <p className="doctor-card__location">
        {doctor.hospital?.area}, {doctor.hospital?.city}
      </p>

      {/* Education */}
      <p className="doctor-card__education">{doctor.education}</p>

      {/* Tags Row */}
      <div className="doctor-card__tags">
        {doctor.teleconsult_available && (
          <span className="tag tag--teleconsult">
            <VideoIcon /> Video Consult
          </span>
        )}
        <span className="tag tag--schedule">
          <ClockIcon /> {doctor.availability_days}
        </span>
        <span className="tag tag--time">
          {doctor.availability_time}
        </span>
      </div>

      {/* Footer */}
      <div className="doctor-card__footer">
        <div className="doctor-card__rating">
          <span className="doctor-card__stars">
            <StarIcon /> {doctor.rating}
          </span>
          <span className="doctor-card__reviews">
            ({doctor.reviews_count} reviews)
          </span>
        </div>
        <div className="doctor-card__fee">
          ₹{Math.round(doctor.consultation_fee)}
        </div>
      </div>

      {/* CTA */}
      <button className="doctor-card__cta" id={`book-doctor-${doctor.id}`}>
        Book Appointment
      </button>
    </div>
  );
}
