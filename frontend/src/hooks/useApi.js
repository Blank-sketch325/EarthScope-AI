import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook to handle API calls with state variables.
 * @param {Function} apiFunc - Async function to call.
 * @param {boolean} immediate - If true, execute the function immediately on mount.
 */
const useApi = (apiFunc, immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...params) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFunc(...params);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred while fetching telemetry data.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunc]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, loading, error, execute };
};

export default useApi;
