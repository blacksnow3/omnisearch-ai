import { SearchResult, CategoryType, categoryConfig } from "@/data/mockData";
import SearchResultItem from "./SearchResultItem";

interface ResultsGroupProps {
  category: CategoryType;
  results: SearchResult[];
  selectedIndex: number;
  globalStartIndex: number;
}

const ResultsGroup = ({ category, results, selectedIndex, globalStartIndex }: ResultsGroupProps) => {
  const config = categoryConfig[category];

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-4 py-2">
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: config.color }} />
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {config.label}
        </span>
        <span className="text-[10px] text-muted-foreground/50 font-mono">{results.length}</span>
      </div>
      {results.map((result, i) => (
        <SearchResultItem
          key={result.id}
          result={result}
          index={globalStartIndex + i}
          isSelected={selectedIndex === globalStartIndex + i}
        />
      ))}
    </div>
  );
};

export default ResultsGroup;
