import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface SearchHistoryItem {
  id: string;
  query: string;
  category: string | null;
  searched_at: string;
}

export const useSearchHistory = () => {
  const { user, isGuest } = useAuth();
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);

  const fetchHistory = useCallback(async () => {
    if (!user || isGuest) return;
    const { data } = await supabase
      .from('search_history')
      .select('*')
      .eq('user_id', user.id)
      .order('searched_at', { ascending: false })
      .limit(20);
    if (data) setHistory(data);
  }, [user, isGuest]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const saveSearch = useCallback(async (query: string, category?: string) => {
    if (!user || isGuest) return;
    await supabase.from('search_history').insert({
      user_id: user.id,
      query,
      category: category || null,
    });
    fetchHistory();
  }, [user, isGuest, fetchHistory]);

  const clearHistory = useCallback(async () => {
    if (!user || isGuest) return;
    await supabase.from('search_history').delete().eq('user_id', user.id);
    setHistory([]);
  }, [user, isGuest]);

  return { history, saveSearch, clearHistory };
};
