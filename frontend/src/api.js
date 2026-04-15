/**
 * API client for the healthcare backend.
 * All fetch calls go through the Vite proxy (/api → Django).
 */

const BASE = "/api";

/**
 * Generic fetcher with error handling.
 */
async function request(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

/**
 * Fetch paginated doctors with optional filters/sorting.
 * @param {Object} params — query parameters
 */
export async function fetchDoctors(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      query.append(key, val);
    }
  });
  const url = `${BASE}/doctors/?${query.toString()}`;
  return request(url);
}

/**
 * Fetch paginated hospitals with optional filters/sorting.
 * @param {Object} params — query parameters
 */
export async function fetchHospitals(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      query.append(key, val);
    }
  });
  const url = `${BASE}/hospitals/?${query.toString()}`;
  return request(url);
}

/**
 * Fetch distinct specialization list.
 */
export async function fetchSpecializations() {
  return request(`${BASE}/specializations/`);
}

/**
 * Fetch distinct city list.
 */
export async function fetchCities() {
  return request(`${BASE}/cities/`);
}
