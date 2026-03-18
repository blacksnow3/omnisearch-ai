import { motion } from "framer-motion";
import { SearchResult, categoryConfig } from "@/data/mockData";
import { getIcon } from "@/lib/icons";
import { toast } from "sonner";
import { executeAction } from "@/lib/deviceActions";

interface SearchResultItemProps {
  result: SearchResult;
  index: number;
  isSelected: boolean;
}

const SearchResultItem = ({ result, index, isSelected }: SearchResultItemProps) => {

  const catConfig = categoryConfig[result.category];

  const handleAction = async (actionLabel: string) => {
    try {
      const message = await executeAction(
        actionLabel,
        result.title,
        result.subtitle,
        result.category
      );
      toast.success(message);
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    }
  };

  // Also handle clicking the entire result row
  const handleRowClick = () => {
    const primaryAction = result.actions[0];
    if (primaryAction) {
      handleAction(primaryAction.action);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      onClick={handleRowClick}
      className={`group flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all ${
        isSelected ? "bg-primary/10 ring-1 ring-primary/30" : "hover:bg-secondary"
      }`}
    >
      {/* Icon */}
      <div
        className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: catConfig.color + "18", color: catConfig.color }}
      >
        {getIcon(result.icon)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground truncate">{result.title}</span>
          {result.timestamp && (
            <span className="text-[10px] text-muted-foreground font-mono shrink-0">{result.timestamp}</span>
          )}
        </div>
        <p className="text-sm text-muted-foreground truncate">{result.subtitle}</p>
        {result.preview && (
          <p className="text-xs text-muted-foreground/70 mt-0.5 truncate italic">"{result.preview}"</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
        {result.actions.slice(0, 2).map((action) => (
          <button
            key={action.label}
            onClick={(e) => {
              e.stopPropagation();
              handleAction(action.action);
            }}
            className="p-2 rounded-lg bg-secondary hover:bg-border transition-colors"
            title={action.label}
          >
            {getIcon(action.icon, "w-3.5 h-3.5 text-muted-foreground")}
          </button>
        ))}
      </div>
    </motion.div>
  );
};

export default SearchResultItem;
