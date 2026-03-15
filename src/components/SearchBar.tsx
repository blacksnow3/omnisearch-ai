import { Search, Command, X, Mic, MicOff } from "lucide-react";
import { motion } from "framer-motion";

interface SearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  onClear: () => void;
  resultCount: number;
  isFocused: boolean;
  onFocus: () => void;
  isSearching?: boolean;
  isListening?: boolean;
  onVoiceToggle?: () => void;
  voiceSupported?: boolean;
}

const SearchBar = ({
  query, onQueryChange, onClear, resultCount, isFocused, onFocus,
  isSearching, isListening, onVoiceToggle, voiceSupported
}: SearchBarProps) => {
  return (
    <motion.div
      className={`relative w-full transition-all duration-300 ${isFocused ? "search-shadow glow-primary" : ""}`}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="glass-strong rounded-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4">
          {isSearching ? (
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0" />
          ) : (
            <Search className="w-5 h-5 text-primary shrink-0" />
          )}
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={onFocus}
            placeholder="Search anything or type a command..."
            className="flex-1 bg-transparent text-foreground text-lg placeholder:text-muted-foreground outline-none font-sans"
            autoFocus
          />
          {query && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              onClick={onClear}
              className="p-1.5 rounded-lg bg-secondary hover:bg-border transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </motion.button>
          )}
          {voiceSupported && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={onVoiceToggle}
              className={`p-2 rounded-lg transition-colors ${isListening ? 'bg-destructive/20 text-destructive' : 'bg-secondary text-muted-foreground hover:bg-border'}`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </motion.button>
          )}
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-secondary">
            <Command className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-mono">K</span>
          </div>
        </div>
        {query && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-5 pb-3 flex items-center gap-2"
          >
            <span className="text-xs text-muted-foreground font-mono">
              {isSearching ? 'Searching...' : `${resultCount} result${resultCount !== 1 ? "s" : ""}`}
            </span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
            <span className="text-xs text-muted-foreground">Press ↵ to select</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default SearchBar;
