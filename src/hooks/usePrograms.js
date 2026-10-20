import { useEffect, useState } from 'react';
import { programs as demoPrograms } from '../data/demoContent';

const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

// Live program catalog from the API. Falls back to the bundled demo catalog
// when the API is unreachable or the collection is still empty.
export default function usePrograms() {
  const [programs, setPrograms] = useState(demoPrograms);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/programs`);
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('json')) {
          // Not the API (e.g. an SPA fallback page) — keep the bundled catalog.
          return;
        }
        const data = await res.json();
        if (!cancelled && Array.isArray(data) && data.length) setPrograms(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Programs could not be loaded.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return { programs, loading, error };
}

export async function fetchPrograms() {
  const res = await fetch(`${API_BASE}/programs`);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('json')) return demoPrograms;
  const data = await res.json();
  return data.length ? data : demoPrograms;
}
