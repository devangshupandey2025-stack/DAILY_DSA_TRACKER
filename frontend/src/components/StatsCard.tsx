interface StatsCardProps {
  icon: string;
  label: string;
  value: number | string;
  subtext?: string;
  highlight?: boolean;
}

export default function StatsCard({ icon, label, value, subtext, highlight }: StatsCardProps) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl p-6 border ${
      highlight 
        ? 'border-orange-200 dark:border-orange-800 bg-gradient-to-br from-orange-50 to-white dark:from-orange-900/20 dark:to-gray-800' 
        : 'border-gray-200 dark:border-gray-700'
    }`}>
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl">{icon}</span>
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</span>
      </div>
      <div className={`text-3xl font-bold ${
        highlight 
          ? 'text-orange-600 dark:text-orange-400' 
          : 'text-gray-900 dark:text-white'
      }`}>
        {value}
      </div>
      {subtext && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtext}</p>
      )}
    </div>
  );
}
