import React from "react";

/**
 * EmptyState — shown when no results match the current filters.
 */
export default function EmptyState({ view, onReset }) {
  return (
    <div className="empty-state fade-in-up" id="empty-state">
      <div className="empty-state__icon">
        {view === "doctors" ? "🩺" : "🏥"}
      </div>
      <h3 className="empty-state__title">
        No {view === "doctors" ? "doctors" : "hospitals"} found
      </h3>
      <p className="empty-state__text">
        We couldn't find any results matching your current filters.
        Try adjusting your search criteria or resetting the filters.
      </p>
      <div className="empty-state__suggestions">
        <p className="empty-state__suggestion-title">Suggestions:</p>
        <ul>
          <li>Try a different city or specialization</li>
          <li>Increase the maximum consultation fee</li>
          <li>Lower the minimum rating filter</li>
          <li>Turn off Video Consult filter</li>
        </ul>
      </div>
      <button className="empty-state__btn" onClick={onReset} id="empty-reset">
        Reset All Filters
      </button>
    </div>
  );
}
