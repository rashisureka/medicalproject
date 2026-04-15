import React, { useState, useMemo } from "react";
import { fetchDoctors, fetchHospitals } from "./api";
import { useApi } from "./hooks/useApi";
import DoctorCard from "./components/DoctorCard";
import HospitalCard from "./components/HospitalCard";
import FilterSidebar from "./components/FilterSidebar";
import SkeletonCard from "./components/SkeletonCard";
import EmptyState from "./components/EmptyState";
import "./App.css";

const DEFAULT_FILTERS = {
  city: "",
  specialization: "",
  max_fee: "1500",
  min_rating: "",
  teleconsult: "",
  sort_by: "ranking",
  nabh: "",
  search: "",
};

/* ── Search icon ── */
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export default function App() {
  const [view, setView] = useState("doctors"); // "doctors" | "hospitals"
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Build API params from filters
  const doctorParams = useMemo(() => {
    const p = {};
    if (filters.search) p.search = filters.search;
    if (filters.specialization) p.specialization = filters.specialization;
    if (filters.city) p.city = filters.city;
    if (filters.min_rating) p.min_rating = filters.min_rating;
    if (filters.max_fee && filters.max_fee !== "1500") p.max_fee = filters.max_fee;
    if (filters.teleconsult) p.teleconsult = filters.teleconsult;
    if (filters.sort_by) p.sort_by = filters.sort_by;
    return p;
  }, [filters]);

  const hospitalParams = useMemo(() => {
    const p = {};
    if (filters.city) p.city = filters.city;
    if (filters.min_rating) p.min_rating = filters.min_rating;
    if (filters.nabh) p.nabh = filters.nabh;
    if (filters.sort_by) p.sort_by = filters.sort_by;
    // Default user location: Mumbai for distance calc
    p.user_lat = "19.0760";
    p.user_lon = "72.8777";
    return p;
  }, [filters]);

  const {
    data: doctorData,
    loading: doctorsLoading,
    error: doctorsError,
  } = useApi(fetchDoctors, doctorParams, view === "doctors");

  const {
    data: hospitalData,
    loading: hospitalsLoading,
    error: hospitalsError,
  } = useApi(fetchHospitals, hospitalParams, view === "hospitals");

  const doctors = doctorData?.results || [];
  const hospitals = hospitalData?.results || [];
  const totalDoctors = doctorData?.count || 0;
  const totalHospitals = hospitalData?.count || 0;

  const loading = view === "doctors" ? doctorsLoading : hospitalsLoading;
  const error = view === "doctors" ? doctorsError : hospitalsError;

  const resetFilters = () => setFilters({ ...DEFAULT_FILTERS });

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header" id="app-header">
        <div className="header__inner">
          <div className="header__brand">
            <span className="header__logo">🩺</span>
            <h1 className="header__title">MediFind</h1>
          </div>

          <div className="header__search">
            <SearchIcon />
            <input
              type="text"
              id="search-input"
              className="header__search-input"
              placeholder="Search doctors by name..."
              value={filters.search}
              onChange={(e) =>
                setFilters((f) => ({ ...f, search: e.target.value }))
              }
            />
          </div>

          <div className="header__toggle" id="view-toggle">
            <button
              className={`header__toggle-btn ${view === "doctors" ? "header__toggle-btn--active" : ""}`}
              onClick={() => setView("doctors")}
              id="toggle-doctors"
            >
              🩺 Doctors
            </button>
            <button
              className={`header__toggle-btn ${view === "hospitals" ? "header__toggle-btn--active" : ""}`}
              onClick={() => setView("hospitals")}
              id="toggle-hospitals"
            >
              🏥 Hospitals
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile filter toggle ── */}
      <button
        className="mobile-filter-btn"
        onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
        id="mobile-filter-toggle"
      >
        {mobileFiltersOpen ? "✕ Close Filters" : "☰ Filters"}
      </button>

      {/* ── Main Layout ── */}
      <main className="main">
        {/* Sidebar */}
        <div className={`sidebar-wrapper ${mobileFiltersOpen ? "sidebar-wrapper--open" : ""}`}>
          <FilterSidebar
            view={view}
            filters={filters}
            onFilterChange={setFilters}
            onReset={resetFilters}
          />
        </div>

        {/* Content */}
        <section className="content" id="results-section">
          {/* Results count */}
          <div className="content__header">
            <p className="content__count">
              {!loading && (
                <>
                  Showing{" "}
                  <strong>
                    {view === "doctors" ? doctors.length : hospitals.length}
                  </strong>{" "}
                  of{" "}
                  <strong>
                    {view === "doctors" ? totalDoctors : totalHospitals}
                  </strong>{" "}
                  {view === "doctors" ? "doctors" : "hospitals"}
                </>
              )}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="content__error">
              <p>⚠️ {error}</p>
              <p style={{ fontSize: "var(--fs-sm)", marginTop: 4 }}>
                Make sure the Django backend is running on port 8000.
              </p>
            </div>
          )}

          {/* Loading Skeletons */}
          {loading && (
            <div className="card-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} variant={view === "hospitals" ? "hospital" : "doctor"} />
              ))}
            </div>
          )}

          {/* Results */}
          {!loading && !error && (
            <>
              {view === "doctors" && doctors.length === 0 && (
                <EmptyState view="doctors" onReset={resetFilters} />
              )}
              {view === "hospitals" && hospitals.length === 0 && (
                <EmptyState view="hospitals" onReset={resetFilters} />
              )}

              <div className="card-grid">
                {view === "doctors" &&
                  doctors.map((doc) => (
                    <DoctorCard key={doc.id} doctor={doc} />
                  ))}
                {view === "hospitals" &&
                  hospitals.map((hosp) => (
                    <HospitalCard key={hosp.id} hospital={hosp} />
                  ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
