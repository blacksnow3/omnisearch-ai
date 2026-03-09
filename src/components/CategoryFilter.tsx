import { motion } from "framer-motion";
import { CategoryType, categoryConfig } from "@/data/mockData";
import * as Icons from "lucide-react";

interface CategoryFilterProps {
  categories: CategoryType[];
  activeCategory: CategoryType | null;
  onCategoryChange: (cat: CategoryType | null) => void;
  counts: Record<CategoryType, number>;
}

const CategoryFilter = ({ categories, activeCategory, onCategoryChange, counts }: CategoryFilterProps) => {
  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as Record<string, React.ComponentType<{ className?: string }>>)[iconName];
    return IconComponent ? <IconComponent className="w-3.5 h-3.5" /> : null;
  };

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => onCategoryChange(null)}
        className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
          activeCategory === null
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground hover:bg-border"
        }`}
      >
        All
      </motion.button>
      {categories.map((cat) => {
        const config = categoryConfig[cat];
        return (
          <motion.button
            key={cat}
            whileTap={{ scale: 0.95 }}
            onClick={() => onCategoryChange(cat)}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-border"
            }`}
          >
            {getIcon(config.icon)}
            {config.label}
            <span className="text-[10px] opacity-60">{counts[cat] || 0}</span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
