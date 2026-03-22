import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SearchResult, CategoryType } from '@/data/mockData';
import { nativeUniversalSearch, isNative } from '@/lib/nativeSearch';

export const useAISearch = () => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string, category?: CategoryType | null) => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsSearching(true);
    try {
      // Run native device search and AI search in parallel
      const [nativeResults, aiResponse] = await Promise.allSettled([
        nativeUniversalSearch(query, category),
        supabase.functions.invoke('search', {
          body: { query, category: category || undefined },
        }),
      ]);

      if (controller.signal.aborted) return;

      // Collect native results
      const deviceResults: SearchResult[] =
        nativeResults.status === 'fulfilled' ? nativeResults.value : [];

      // Collect AI results
      let aiResults: SearchResult[] = [];
      if (aiResponse.status === 'fulfilled') {
        const { data, error } = aiResponse.value;
        if (!error && data?.results) {
          aiResults = (data.results || []).map((r: any, i: number) => ({
            id: r.id || `ai-${i}`,
            title: r.title || '',
            subtitle: r.subtitle || '',
            category: r.category || 'web',
            icon: r.icon || 'Search',
            actions: r.actions || [{ label: 'Open', icon: 'ExternalLink', action: 'open' }],
            timestamp: r.timestamp,
            preview: r.preview,
          })) as SearchResult[];
        }
      }

      // Native results first (real device data), then AI results
      // Deduplicate by title similarity
      const seen = new Set<string>();
      const combined: SearchResult[] = [];
      
      for (const r of [...deviceResults, ...aiResults]) {
        const key = r.title.toLowerCase().trim();
        if (!seen.has(key)) {
          seen.add(key);
          combined.push(r);
        }
      }

      setResults(combined);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        console.error('Search failed:', e);
        setResults([]);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsSearching(false);
      }
    }
  }, []);

  return { results, isSearching, search };
};
