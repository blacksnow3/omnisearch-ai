import { motion } from "framer-motion";
import { quickSuggestions } from "@/data/mockData";
import { getIcon } from "@/lib/icons";
import { Zap } from "lucide-react";

interface QuickSuggestionsProps {
  onSelect: (label: string) => void;
}

const QuickSuggestions = ({ onSelect }: QuickSuggestionsProps) => {
  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as Record<string, React.ComponentType<{ className?: string }>>)[iconName];
    return IconComponent ? <IconComponent className="w-4 h-4" /> : null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-2">
        <Zap className="w-4 h-4 text-warning" />
        <span className="text-sm font-medium text-muted-foreground">Quick Access</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {quickSuggestions.map((item, i) => (
          <motion.button
            key={item.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(item.label)}
            className="flex items-center gap-3 p-3 rounded-xl bg-secondary hover:bg-border transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-primary">
              {getIcon(item.icon)}
            </div>
            <span className="text-sm font-medium text-foreground">{item.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default QuickSuggestions;
