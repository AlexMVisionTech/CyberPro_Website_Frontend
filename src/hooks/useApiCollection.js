import { useEffect, useState } from 'react';
import { articles, corporateMetrics, corporateServices, events, gallery, publications, researchClusters } from '../data/demoContent';

const API_BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

const fallbacks = {
  '/events': events,
  '/gallery': gallery,
  '/articles': articles,
  '/research/clusters': researchClusters,
  '/research/publications': publications,
  '/corporate/services': corporateServices,
  '/corporate/metrics': corporateMetrics,
};

// Live collection data from the API. Falls back to the bundled demo content
// when the API is unreachable or a collection is still empty, so the public
// site always renders.
export default function useApiCollection(path) {
  const fallback = fallbacks[path] || [];
  const [items, setItems] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}${path}`);
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('json')) {
          // Not the API (e.g. an SPA fallback page) — keep the bundled fallback.
          return;
        }
        const data = await res.json();
        if (!cancelled && Array.isArray(data) && data.length) setItems(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Content could not be loaded.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [path]);

  return { items, loading, error };
}
