import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SearchResult, CategoryType } from '@/data/mockData';

export const useAISearch = () => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string, category?: CategoryType | null) => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    // Cancel previous request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsSearching(true);
    try {
      const { data, error } = await supabase.functions.invoke('search', {
        body: { query, category: category || undefined },
      });

      if (controller.signal.aborted) return;

      if (error) {
        console.error('Search error:', error);
        setResults([]);
        return;
      }

      const aiResults = (data?.results || []).map((r: any, i: number) => ({
        id: r.id || `ai-${i}`,
        title: r.title || '',
        subtitle: r.subtitle || '',
        category: r.category || 'web',
        icon: r.icon || 'Search',
        actions: r.actions || [{ label: 'Open', icon: 'ExternalLink', action: 'open' }],
        timestamp: r.timestamp,
        preview: r.preview,
      })) as SearchResult[];

      setResults(aiResults);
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
