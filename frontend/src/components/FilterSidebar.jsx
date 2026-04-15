import React, { useState, useEffect } from "react";
import { fetchSpecializations, fetchCities } from "../api";

/**
 * FilterSidebar — provides controls for filtering and sorting doctors/hospitals.
 */
export default function FilterSidebar({
  view,
  filters,
  onFilterChange,
  onReset,
}) {
  const [specializations, setSpecializations] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    fetchSpecializations()
      .then(setSpecializations)
      .catch(() => setSpecializations([]));
    fetchCities()
      .then(setCities)
      .catch(() => setCities([]));
  }, []);

  const update = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <aside className="filter-sidebar" id="filter-sidebar">
      <div className="filter-sidebar__header">
        <h2 className="filter-sidebar__title">Filters</h2>
        <button className="filter-sidebar__reset" onClick={onReset} id="reset-filters">
          Reset
        </button>
      </div>

      {/* City */}
      <div className="filter-group">
        <label className="filter-group__label" htmlFor="filter-city">City</label>
        <select
          id="filter-city"
          className="filter-group__select"
          value={filters.city || ""}
          onChange={(e) => update("city", e.target.value)}
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Doctor-specific filters */}
      {view === "doctors" && (
        <>
          {/* Specialization */}
          <div className="filter-group">
            <label className="filter-group__label" htmlFor="filter-spec">
              Specialization
            </label>
            <select
              id="filter-spec"
              className="filter-group__select"
              value={filters.specialization || ""}
              onChange={(e) => update("specialization", e.target.value)}
            >
              <option value="">All Specializations</option>
              {specializations.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Max Fee Slider */}
          <div className="filter-group">
            <label className="filter-group__label" htmlFor="filter-fee">
              Max Fee: ₹{filters.max_fee || 1500}
            </label>
            <input
              type="range"
              id="filter-fee"
              className="filter-group__range"
              min="300"
              max="1500"
              step="50"
              value={filters.max_fee || 1500}
              onChange={(e) => update("max_fee", e.target.value)}
            />
            <div className="filter-group__range-labels">
              <span>₹300</span>
              <span>₹1500</span>
            </div>
          </div>

          {/* Teleconsult Toggle */}
          <div className="filter-group">
            <label className="filter-group__label">Video Consult</label>
            <label className="filter-toggle" htmlFor="filter-teleconsult">
              <input
                type="checkbox"
                id="filter-teleconsult"
                checked={filters.teleconsult === "true"}
                onChange={(e) =>
                  update("teleconsult", e.target.checked ? "true" : "")
                }
              />
              <span className="filter-toggle__slider" />
              <span className="filter-toggle__text">
                {filters.teleconsult === "true" ? "On" : "Off"}
              </span>
            </label>
          </div>

          {/* Sort */}
          <div className="filter-group">
            <label className="filter-group__label" htmlFor="filter-sort-doctor">
              Sort By
            </label>
            <select
              id="filter-sort-doctor"
              className="filter-group__select"
              value={filters.sort_by || "ranking"}
              onChange={(e) => update("sort_by", e.target.value)}
            >
              <option value="ranking">Smart Ranking</option>
              <option value="rating">Rating</option>
              <option value="experience">Experience</option>
              <option value="fee">Lowest Fee</option>
            </select>
          </div>
        </>
      )}

      {/* Hospital-specific filters */}
      {view === "hospitals" && (
        <>
          {/* NABH */}
          <div className="filter-group">
            <label className="filter-group__label">NABH Accredited</label>
            <label className="filter-toggle" htmlFor="filter-nabh">
              <input
                type="checkbox"
                id="filter-nabh"
                checked={filters.nabh === "true"}
                onChange={(e) =>
                  update("nabh", e.target.checked ? "true" : "")
                }
              />
              <span className="filter-toggle__slider" />
              <span className="filter-toggle__text">
                {filters.nabh === "true" ? "On" : "Off"}
              </span>
            </label>
          </div>

          {/* Sort */}
          <div className="filter-group">
            <label className="filter-group__label" htmlFor="filter-sort-hospital">
              Sort By
            </label>
            <select
              id="filter-sort-hospital"
              className="filter-group__select"
              value={filters.sort_by || "rating"}
              onChange={(e) => update("sort_by", e.target.value)}
            >
              <option value="rating">Rating</option>
              <option value="distance">Nearest</option>
              <option value="beds">Most Beds</option>
            </select>
          </div>
        </>
      )}

      {/* Min Rating */}
      <div className="filter-group">
        <label className="filter-group__label">Min Rating</label>
        <div className="filter-group__stars" id="filter-min-rating">
          {[3, 3.5, 4, 4.5].map((r) => (
            <button
              key={r}
              className={`filter-star-btn ${
                filters.min_rating === String(r) ? "filter-star-btn--active" : ""
              }`}
              onClick={() =>
                update("min_rating", filters.min_rating === String(r) ? "" : String(r))
              }
            >
              {r}+★
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
