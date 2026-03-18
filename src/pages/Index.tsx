import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint, Shield, Sparkles, Settings, FolderOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SearchBar from "@/components/SearchBar";
import CategoryFilter from "@/components/CategoryFilter";
import ResultsGroup from "@/components/ResultsGroup";
import QuickSuggestions from "@/components/QuickSuggestions";
import CommandToast from "@/components/CommandToast";
import InstallPrompt from "@/components/InstallPrompt";
import PermissionsRequest from "@/components/PermissionsRequest";
import { mockResults, CategoryType, categoryConfig, nlCommands } from "@/data/mockData";
import { useAISearch } from "@/hooks/useAISearch";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryType | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [commandMessage, setCommandMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isGuest } = useAuth();
  const { results: aiResults, isSearching, search: aiSearch } = useAISearch();
  const { history, saveSearch } = useSearchHistory();
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();

  // Voice search
  const handleVoiceResult = useCallback((transcript: string) => {
    setQuery(transcript);
    setIsFocused(true);
  }, []);
  const { isListening, startListening, stopListening, isSupported: voiceSupported } = useVoiceSearch(handleVoiceResult);

  // Debounced AI search
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (query.length >= 2) {
      searchTimerRef.current = setTimeout(() => {
        aiSearch(query, activeCategory);
      }, 500);
    }
    return () => { if (searchTimerRef.current) clearTimeout(searchTimerRef.current); };
  }, [query, activeCategory, aiSearch]);

  // Save search to history (debounced, for logged-in users)
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (query.length >= 3) {
      saveTimerRef.current = setTimeout(() => {
        saveSearch(query, activeCategory || undefined);
      }, 2000);
    }
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [query, activeCategory, saveSearch]);

  // Use AI results when available, fall back to mock
  const filteredResults = useMemo(() => {
    if (!query) return [];
    if (aiResults.length > 0) return aiResults;
    // Fallback to local mock search
    const q = query.toLowerCase();
    return mockResults.filter((r) => {
      const matchesQuery = r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) || (r.preview && r.preview.toLowerCase().includes(q));
      const matchesCategory = !activeCategory || r.category === activeCategory;
      return matchesQuery && matchesCategory;
    });
  }, [query, activeCategory, aiResults]);

  // Group results by category
  const groupedResults = useMemo(() => {
    const groups: Partial<Record<CategoryType, typeof filteredResults>> = {};
    filteredResults.forEach((r) => {
      if (!groups[r.category]) groups[r.category] = [];
      groups[r.category]!.push(r);
    });
    return groups;
  }, [filteredResults]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts = {} as Record<CategoryType, number>;
    (Object.keys(categoryConfig) as CategoryType[]).forEach((cat) => {
      counts[cat] = filteredResults.filter((r) => r.category === cat).length;
    });
    return counts;
  }, [filteredResults]);

  const availableCategories = useMemo(() => {
    return (Object.keys(categoryConfig) as CategoryType[]).filter((cat) => categoryCounts[cat] > 0);
  }, [categoryCounts]);

  // NL command detection
  const checkCommand = useCallback((q: string) => {
    const lower = q.toLowerCase().trim();
    for (const [key, cmd] of Object.entries(nlCommands)) {
      if (lower.includes(key)) {
        setCommandMessage(cmd.response);
        setTimeout(() => setCommandMessage(null), 2500);
        return;
      }
    }
  }, []);

  useEffect(() => {
    if (query.length > 3) {
      const timer = setTimeout(() => checkCommand(query), 500);
      return () => clearTimeout(timer);
    }
  }, [query, checkCommand]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredResults.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filteredResults.length]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  const handleQuickSelect = (label: string) => {
    setQuery(label);
    setIsFocused(true);
  };

  const handleVoiceToggle = () => {
    if (isListening) stopListening();
    else startListening();
  };

  // File picker for "browse files"
  const handleFilePicker = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        const file = files[0];
        const url = URL.createObjectURL(file);
        window.open(url, '_blank');
      }
    };
    input.click();
  };

  let globalIndex = 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-5 pt-12 pb-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center glow-primary">
            <Fingerprint className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Touch Engine</h1>
            <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">
              {isGuest ? 'Guest Mode' : 'Universal Search'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleFilePicker}
            className="p-2 rounded-xl bg-secondary hover:bg-border transition-colors"
            title="Browse Files"
          >
            <FolderOpen className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="p-2 rounded-xl bg-secondary hover:bg-border transition-colors">
            <Shield className="w-4 h-4 text-success" />
          </button>
          <button
            onClick={() => navigate("/settings")}
            className="p-2 rounded-xl bg-secondary hover:bg-border transition-colors"
          >
            <Settings className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </motion.header>

      {/* Search */}
      <div className="px-5 pb-4">
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          onClear={() => { setQuery(""); setActiveCategory(null); }}
          resultCount={filteredResults.length}
          isFocused={isFocused}
          onFocus={() => setIsFocused(true)}
          isSearching={isSearching}
          isListening={isListening}
          onVoiceToggle={handleVoiceToggle}
          voiceSupported={voiceSupported}
        />
      </div>

      {/* Category Filter */}
      {query && filteredResults.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 pb-3">
          <CategoryFilter
            categories={availableCategories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            counts={categoryCounts}
          />
        </motion.div>
      )}

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-5 pb-24">
        <AnimatePresence mode="wait">
          {query && filteredResults.length > 0 ? (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              {Object.entries(groupedResults).map(([category, results]) => {
                const startIndex = globalIndex;
                globalIndex += results!.length;
                return (
                  <ResultsGroup
                    key={category}
                    category={category as CategoryType}
                    results={results!}
                    selectedIndex={selectedIndex}
                    globalStartIndex={startIndex}
                  />
                );
              })}
            </motion.div>
          ) : query && filteredResults.length === 0 && !isSearching ? (
            <motion.div key="empty" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-20 text-center">
              <Sparkles className="w-10 h-10 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground font-medium">No results for "{query}"</p>
              <p className="text-sm text-muted-foreground/60 mt-1">Try a different search term</p>
            </motion.div>
          ) : !query ? (
            <motion.div key="suggestions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <QuickSuggestions onSelect={handleQuickSelect} />

              {/* Search History (logged-in users) */}
              {history.length > 0 && (
                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
                    Recent Searches
                  </span>
                  <div className="space-y-1">
                    {history.slice(0, 5).map((h) => (
                      <motion.button
                        key={h.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={() => handleQuickSelect(h.query)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-all text-left"
                      >
                        <div className="w-2 h-2 rounded-full bg-accent/40" />
                        <span className="text-sm text-foreground">{h.query}</span>
                        {h.category && <span className="text-[10px] text-muted-foreground ml-auto font-mono">{h.category}</span>}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Predicted */}
              <div className="space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
                  Predicted for you
                </span>
                <div className="space-y-1">
                  {mockResults.slice(0, 4).map((r, i) => (
                    <motion.button
                      key={r.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.05 }}
                      onClick={() => handleQuickSelect(r.title)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-all text-left"
                    >
                      <div className="w-2 h-2 rounded-full bg-primary/40" />
                      <span className="text-sm text-foreground">{r.title}</span>
                      <span className="text-[10px] text-muted-foreground ml-auto font-mono">{r.category}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Privacy badge */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="flex items-center justify-center gap-2 py-4">
                <Shield className="w-3.5 h-3.5 text-success" />
                <span className="text-[10px] text-muted-foreground font-mono">AI-powered search • Privacy first</span>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Command Toast */}
      <AnimatePresence>
        {commandMessage && <CommandToast message={commandMessage} />}
      </AnimatePresence>

      {/* PWA Install Prompt */}
      <InstallPrompt />
      <PermissionsRequest />
    </div>
  );
};

export default Index;
