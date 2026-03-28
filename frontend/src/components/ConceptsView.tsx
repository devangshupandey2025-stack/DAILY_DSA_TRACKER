'use client';

import { useState, useEffect } from 'react';
import { getConceptBreakdown, ConceptBreakdown, CategoryData } from '@/lib/api';
import { ChevronDown, ChevronRight, BookOpen, Target, Loader2, Zap, TrendingUp } from 'lucide-react';

interface ConceptsViewProps {
  onClose?: () => void;
}

export default function ConceptsView({ onClose }: ConceptsViewProps) {
  const [data, setData] = useState<ConceptBreakdown | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getConceptBreakdown();
        if (res.data) {
          setData(res.data);
          // Auto-expand top 3 categories
          const topCategories = res.data.categories.slice(0, 3).map(c => c.name);
          setExpandedCategories(new Set(topCategories));
        }
      } catch (error) {
        console.error('Failed to fetch concepts:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const toggleCategory = (name: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#ffa116]" />
      </div>
    );
  }

  if (!data || data.totalProblems === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 bg-[#303030] rounded-lg flex items-center justify-center mx-auto mb-3">
          <BookOpen className="w-6 h-6 text-[#8a8a8a]" />
        </div>
        <p className="text-[#afafb3] mb-2">No problems categorized yet</p>
        <p className="text-sm text-[#8a8a8a]">
          Start logging problems to see your concept breakdown
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Difficulty Stats - LeetCode Style */}
      <div className="lc-card">
        <div className="lc-card-body">
          <div className="flex items-center gap-8">
            {/* Circular Progress */}
            <div className="relative w-28 h-28 flex-shrink-0">
              <svg className="w-full h-full -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  fill="none"
                  stroke="#303030"
                  strokeWidth="8"
                />
                {/* Easy arc */}
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  fill="none"
                  stroke="#00b8a3"
                  strokeWidth="8"
                  strokeDasharray={`${(data.difficulty.Easy / data.totalProblems) * 301.6} 301.6`}
                  strokeLinecap="round"
                />
                {/* Medium arc */}
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  fill="none"
                  stroke="#ffc01e"
                  strokeWidth="8"
                  strokeDasharray={`${(data.difficulty.Medium / data.totalProblems) * 301.6} 301.6`}
                  strokeDashoffset={`${-(data.difficulty.Easy / data.totalProblems) * 301.6}`}
                  strokeLinecap="round"
                />
                {/* Hard arc */}
                <circle
                  cx="56"
                  cy="56"
                  r="48"
                  fill="none"
                  stroke="#ff375f"
                  strokeWidth="8"
                  strokeDasharray={`${(data.difficulty.Hard / data.totalProblems) * 301.6} 301.6`}
                  strokeDashoffset={`${-((data.difficulty.Easy + data.difficulty.Medium) / data.totalProblems) * 301.6}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[#eff1f6]">{data.totalProblems}</span>
                <span className="text-xs text-[#8a8a8a]">Solved</span>
              </div>
            </div>

            {/* Difficulty Breakdown */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[#00b8a3] font-medium">Easy</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#eff1f6] font-bold">{data.difficulty.Easy}</span>
                  <div className="w-32 h-2 bg-[#303030] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#00b8a3] rounded-full" 
                      style={{ width: `${(data.difficulty.Easy / data.totalProblems) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[#ffc01e] font-medium">Medium</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#eff1f6] font-bold">{data.difficulty.Medium}</span>
                  <div className="w-32 h-2 bg-[#303030] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#ffc01e] rounded-full" 
                      style={{ width: `${(data.difficulty.Medium / data.totalProblems) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[#ff375f] font-medium">Hard</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#eff1f6] font-bold">{data.difficulty.Hard}</span>
                  <div className="w-32 h-2 bg-[#303030] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#ff375f] rounded-full" 
                      style={{ width: `${(data.difficulty.Hard / data.totalProblems) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Concepts */}
      {data.topConcepts.length > 0 && (
        <div className="lc-card">
          <div className="lc-card-header">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#ffa116]" />
              <h3 className="text-sm font-medium text-[#eff1f6]">Top Skills</h3>
            </div>
          </div>
          <div className="lc-card-body">
            <div className="flex flex-wrap gap-2">
              {data.topConcepts.map((concept, i) => (
                <span
                  key={concept.name}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#303030] rounded text-sm"
                >
                  <span className="text-[#eff1f6]">{concept.name}</span>
                  <span className="text-xs text-[#ffa116] font-medium">{concept.count}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Breakdown - LeetCode Study Plan Style */}
      <div className="lc-card">
        <div className="lc-card-header">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#ffa116]" />
            <h3 className="text-sm font-medium text-[#eff1f6]">Skills Progress</h3>
          </div>
          <span className="text-xs text-[#8a8a8a]">{data.categories.length} categories</span>
        </div>
        <div className="divide-y divide-[#3d3d3d]">
          {data.categories.map((category, index) => (
            <div key={category.name}>
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category.name)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#303030] transition-colors"
              >
                <div className="flex items-center gap-3">
                  {expandedCategories.has(category.name) ? (
                    <ChevronDown className="w-4 h-4 text-[#8a8a8a]" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#8a8a8a]" />
                  )}
                  <span className="font-medium text-[#eff1f6]">{category.name}</span>
                  <span className="text-xs text-[#8a8a8a]">
                    {category.subcategories.length} topics
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#ffa116]">{category.count}</span>
                </div>
              </button>

              {/* Subcategories */}
              {expandedCategories.has(category.name) && category.subcategories.length > 0 && (
                <div className="px-4 pb-3 pt-1 bg-[#1a1a1a]">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {category.subcategories.map((sub) => (
                      <div 
                        key={sub.name} 
                        className="flex items-center justify-between px-3 py-2 bg-[#282828] rounded text-sm"
                      >
                        <span className="text-[#afafb3]">{sub.name}</span>
                        <span className="text-[#00b8a3] font-medium">{sub.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
