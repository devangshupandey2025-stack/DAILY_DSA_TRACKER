'use client';

import { HeatmapEntry } from '@/lib/api';

interface HeatmapProps {
  data: HeatmapEntry[];
}

export default function Heatmap({ data }: HeatmapProps) {
  // Generate last 365 days for full year view
  const today = new Date();
  const days: { date: string; count: number }[] = [];
  
  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const entry = data.find(d => d.date === dateStr);
    days.push({
      date: dateStr,
      count: entry?.count || 0
    });
  }

  // Group by weeks
  const weeks: typeof days[] = [];
  let currentWeek: typeof days = [];
  
  // Add empty cells for alignment
  const firstDay = new Date(days[0].date).getDay();
  for (let i = 0; i < firstDay; i++) {
    currentWeek.push({ date: '', count: -1 });
  }

  days.forEach((day) => {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });
  
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const getColorClass = (count: number) => {
    if (count < 0) return 'bg-transparent';
    if (count === 0) return 'bg-[#303030]';
    if (count === 1) return 'bg-[#0e4429]';
    if (count === 2) return 'bg-[#006d32]';
    if (count <= 4) return 'bg-[#26a641]';
    return 'bg-[#39d353]';
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const monthLabels: { label: string; index: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, weekIndex) => {
    const validDay = week.find(d => d.date);
    if (validDay) {
      const month = new Date(validDay.date).getMonth();
      if (month !== lastMonth) {
        monthLabels.push({
          label: new Date(validDay.date).toLocaleDateString('en-US', { month: 'short' }),
          index: weekIndex
        });
        lastMonth = month;
      }
    }
  });

  return (
    <div>
      {/* Month labels */}
      <div className="flex mb-1 text-[10px] text-[#8a8a8a]" style={{ marginLeft: '28px' }}>
        {monthLabels.map((m, i) => (
          <div
            key={i}
            style={{ 
              position: 'absolute',
              left: `${28 + m.index * 11}px`
            }}
            className="relative"
          >
            {m.label}
          </div>
        ))}
      </div>

      <div className="flex gap-[2px] mt-4">
        {/* Day labels */}
        <div className="flex flex-col gap-[2px] text-[10px] text-[#8a8a8a] pr-1">
          <span className="h-[10px]"></span>
          <span className="h-[10px] leading-[10px]">Mon</span>
          <span className="h-[10px]"></span>
          <span className="h-[10px] leading-[10px]">Wed</span>
          <span className="h-[10px]"></span>
          <span className="h-[10px] leading-[10px]">Fri</span>
          <span className="h-[10px]"></span>
        </div>

        {/* Heatmap grid */}
        <div className="flex gap-[2px] overflow-x-auto">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-[2px]">
              {week.map((day, dayIndex) => (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`w-[10px] h-[10px] rounded-[2px] ${getColorClass(day.count)} transition-colors hover:ring-1 hover:ring-[#8a8a8a] cursor-default`}
                  title={day.date ? `${formatDate(day.date)}: ${day.count} problem${day.count !== 1 ? 's' : ''}` : ''}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-[#8a8a8a]">
        <span>Less</span>
        <div className="flex gap-[2px]">
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#303030]" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#0e4429]" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#006d32]" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#26a641]" />
          <div className="w-[10px] h-[10px] rounded-[2px] bg-[#39d353]" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
