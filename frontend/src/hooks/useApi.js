import { useState, useEffect, useCallback } from "react";

/**
 * Custom hook for API calls with loading, error, and data state.
 *
 * @param {Function} fetchFn  — async function that returns data
 * @param {Object}   params   — query params (re-fetches when this changes)
 * @param {boolean}  enabled  — whether to run the query
 */
export function useApi(fetchFn, params = {}, enabled = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const load = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn(params);
      setData(result);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, enabled]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, refetch: load };
}
