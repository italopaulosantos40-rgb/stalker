import { useState, useMemo } from "react";
import { SearchResult } from "../../types";
import { ResultItem } from "./ResultItem";
import { ScrollArea } from "../../../components/ui/scroll-area";
import { Download, Shield, Filter } from "lucide-react";

interface ResultsListProps {
  results: SearchResult[];
}

export function ResultsList({ results }: ResultsListProps) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  const foundCount = results.filter(r => r.status === 'found').length;
  const totalCount = results.length;
  const searchingCount = results.filter(r => r.status === 'searching').length;

  const categories = useMemo(() => {
    const cats = new Set(results.map(r => r.category).filter(Boolean));
    return ["ALL", ...Array.from(cats)];
  }, [results]);

  const filteredResults = useMemo(() => {
    if (activeCategory === "ALL") return results;
    return results.filter(r => r.category === activeCategory);
  }, [results, activeCategory]);

  const exposureScore = useMemo(() => {
    if (totalCount === 0) return 0;
    return Math.round((foundCount / totalCount) * 100);
  }, [foundCount, totalCount]);

  const getExposureLevel = (score: number) => {
    if (score === 0) return { label: "NULL", color: "text-zinc-800" };
    if (score < 5) return { label: "LOW", color: "text-zinc-500" };
    if (score < 15) return { label: "MODERATE", color: "text-white" };
    return { label: "HIGH EXPOSURE", color: "text-white font-black" };
  };

  const exportReport = () => {
    const found = results.filter(r => r.status === 'found');
    const report = {
      tool: "STALKER OSINT",
      timestamp: new Date().toISOString(),
      summary: {
        total_scanned: totalCount,
        matches_found: foundCount,
        exposure_score: `${exposureScore}%`
      },
      matches: found.map(r => ({
        platform: r.name,
        url: r.url,
        category: r.category
      }))
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stalker_report_${new Date().getTime()}.json`;
    a.click();
  };

  const exposure = getExposureLevel(exposureScore);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Intelligence Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Exposure Meter */}
        <div className="p-6 border border-zinc-900 bg-zinc-900/20 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <Shield className="h-3 w-3 text-zinc-500" />
            <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-600">Exposure Level</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-end justify-between">
              <span className={`text-xl tracking-tighter ${exposure.color}`}>{exposure.label}</span>
              <span className="text-[10px] font-bold text-white">{exposureScore}%</span>
            </div>
            <div className="h-1 w-full bg-zinc-900">
              <div 
                className="h-full bg-white transition-all duration-1000" 
                style={{ width: `${exposureScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scan Stats */}
        <div className="p-6 border border-zinc-900 bg-zinc-900/20 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <Filter className="h-3 w-3 text-zinc-500" />
            <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-600">Scan Statistics</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-center">
              <div className="text-xl text-white tracking-tighter">{foundCount}</div>
              <div className="text-[8px] text-zinc-600 uppercase tracking-widest">Matches</div>
            </div>
            <div className="h-8 w-px bg-zinc-900" />
            <div className="text-center">
              <div className="text-xl text-zinc-500 tracking-tighter">{totalCount}</div>
              <div className="text-[8px] text-zinc-600 uppercase tracking-widest">Targets</div>
            </div>
            <div className="h-8 w-px bg-zinc-900" />
            <div className="text-center">
              <div className="text-xl text-zinc-700 tracking-tighter">{searchingCount}</div>
              <div className="text-[8px] text-zinc-600 uppercase tracking-widest">Pending</div>
            </div>
          </div>
        </div>

        {/* Export Action */}
        <div 
          onClick={exportReport}
          className="p-6 border border-zinc-900 bg-zinc-900/20 flex flex-col items-center justify-center cursor-pointer hover:bg-white hover:text-black transition-all group"
        >
          <Download className="h-5 w-5 mb-2 text-zinc-500 group-hover:text-black" />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Generate Dossier</span>
          <span className="text-[8px] text-zinc-600 group-hover:text-black/60 mt-1">Export JSON Report</span>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-900 pb-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat || "ALL")}
            className={`px-4 py-2 text-[9px] font-bold uppercase tracking-widest transition-all ${
              activeCategory === (cat || "ALL")
                ? "bg-white text-black"
                : "text-zinc-600 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <ScrollArea className="h-[600px]">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {filteredResults.map((result, index) => (
            <ResultItem key={`${result.name}-${index}`} result={result} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
