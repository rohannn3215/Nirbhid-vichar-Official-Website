import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const SESSION_KEY = 'nirbhid_visit_counted';

export function useVisitCounter() {
  const [visitCount, setVisitCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let counted = false;
    try {
      counted = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      counted = false;
    }

    const run = async () => {
      try {
        if (!counted) {
          const { data, error } = await supabase.rpc('increment_site_visits');
          if (!error && typeof data === 'number') {
            setVisitCount(data);
            try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* ignore */ }
            setLoading(false);
            return;
          }
        }
        const { data: row, error: rowErr } = await supabase
          .from('site_visits')
          .select('visit_count')
          .eq('id', 1)
          .maybeSingle();
        if (!rowErr && row) {
          setVisitCount(row.visit_count);
        }
      } catch {
        /* ignore */
      }
      setLoading(false);
    };
    run();
  }, []);

  return { visitCount, loading };
}
