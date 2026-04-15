import React from "react";

/**
 * SkeletonCard — pulse-animated placeholder while data is loading.
 * Renders a doctor-shaped or hospital-shaped card depending on `variant`.
 */
export default function SkeletonCard({ variant = "doctor" }) {
  if (variant === "hospital") {
    return (
      <div className="skeleton-card skeleton-card--hospital">
        <div className="skeleton skeleton-badge" style={{ width: 70, height: 22 }} />
        <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
          <div className="skeleton" style={{ width: 42, height: 42, borderRadius: 10 }} />
          <div style={{ flex: 1 }}>
            <div className="skeleton" style={{ width: "75%", height: 18, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: "55%", height: 14 }} />
          </div>
        </div>
        <div className="skeleton" style={{ width: "40%", height: 16, marginTop: 16 }} />
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <div className="skeleton" style={{ width: 80, height: 50, borderRadius: 8 }} />
          <div className="skeleton" style={{ width: 80, height: 50, borderRadius: 8 }} />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <div className="skeleton" style={{ width: 90, height: 28, borderRadius: 14 }} />
          <div className="skeleton" style={{ width: 80, height: 28, borderRadius: 14 }} />
          <div className="skeleton" style={{ width: 90, height: 28, borderRadius: 14 }} />
        </div>
        <div className="skeleton" style={{ width: "100%", height: 14, marginTop: 16 }} />
        <div className="skeleton" style={{ width: "100%", height: 14, marginTop: 8 }} />
        <div className="skeleton" style={{ width: "100%", height: 14, marginTop: 8 }} />
        <div className="skeleton" style={{ width: "100%", height: 40, marginTop: 18, borderRadius: 10 }} />
      </div>
    );
  }

  return (
    <div className="skeleton-card">
      <div style={{ display: "flex", gap: 12 }}>
        <div className="skeleton" style={{ width: 48, height: 48, borderRadius: "50%" }} />
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ width: "65%", height: 18, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: "45%", height: 14 }} />
        </div>
      </div>
      <div className="skeleton" style={{ width: "80%", height: 14, marginTop: 16 }} />
      <div className="skeleton" style={{ width: "60%", height: 14, marginTop: 8 }} />
      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <div className="skeleton" style={{ width: 100, height: 26, borderRadius: 14 }} />
        <div className="skeleton" style={{ width: 80, height: 26, borderRadius: 14 }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
        <div className="skeleton" style={{ width: 80, height: 16 }} />
        <div className="skeleton" style={{ width: 60, height: 20 }} />
      </div>
      <div className="skeleton" style={{ width: "100%", height: 40, marginTop: 16, borderRadius: 10 }} />
    </div>
  );
}
