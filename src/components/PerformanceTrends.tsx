import { TrendingUp, TrendingDown, Target, Activity } from 'lucide-react';
import type { PerformanceTrend } from '../types/analytics';

interface PerformanceTrendsProps {
  trends: PerformanceTrend[];
  showComparison?: boolean;
}

export function PerformanceTrends({ trends, showComparison = true }: PerformanceTrendsProps) {
  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp size={20} className="text-green-600 dark:text-green-400" />;
      case 'down':
        return <TrendingDown size={20} className="text-red-600 dark:text-red-400" />;
      default:
        return <Activity size={20} className="text-slate-600 dark:text-slate-400" />;
    }
  };

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'down':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/20';
    }
  };

  const getMetricUnit = (metric: string) => {
    if (metric.toLowerCase().includes('rate') || metric.toLowerCase().includes('percentage')) {
      return '%';
    }
    if (metric.toLowerCase().includes('time')) {
      return ' days';
    }
    if (metric.toLowerCase().includes('efficiency')) {
      return ' MPG';
    }
    if (metric.toLowerCase().includes('utilization')) {
      return '%';
    }
    return '';
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-2">
          <Target size={20} className="text-blue-600 dark:text-blue-400" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Performance Trends
          </h3>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Key performance indicators and their trends
        </p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trends.map((trend) => (
            <div
              key={trend.id}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-medium text-slate-900 dark:text-white">
                    {trend.metric}
                  </h4>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                    {trend.value}{getMetricUnit(trend.metric)}
                  </div>
                </div>
                <div className={`p-2 rounded-lg ${getTrendColor(trend.trend)}`}>
                  {getTrendIcon(trend.trend)}
                </div>
              </div>

              {showComparison && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">
                      Previous: {trend.previousValue}{getMetricUnit(trend.metric)}
                    </span>
                    <div className="flex items-center space-x-1">
                      <span className={`font-medium ${
                        trend.changePercentage > 0 
                          ? 'text-green-600 dark:text-green-400' 
                          : trend.changePercentage < 0
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}>
                        {trend.changePercentage > 0 ? '+' : ''}{trend.changePercentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        trend.trend === 'up' 
                          ? 'bg-green-500' 
                          : trend.trend === 'down'
                          ? 'bg-red-500'
                          : 'bg-slate-500'
                      }`}
                      style={{ 
                        width: `${Math.min(Math.abs(trend.changePercentage) * 2, 100)}%` 
                      }}
                    />
                  </div>
                  
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {trend.period} • Updated {trend.timestamp.toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-green-600 dark:text-green-400">
                {trends.filter(t => t.trend === 'up').length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Improving</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-600 dark:text-slate-400">
                {trends.filter(t => t.trend === 'stable').length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Stable</div>
            </div>
            <div>
              <div className="text-lg font-bold text-red-600 dark:text-red-400">
                {trends.filter(t => t.trend === 'down').length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Declining</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
