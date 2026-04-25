import { useState } from 'react';
import { TrendingUp, TrendingDown, BarChart3, LineChart, Activity } from 'lucide-react';
import type { ChartDataPoint } from '../types/analytics';

interface AnalyticsChartProps {
  title: string;
  type: 'line' | 'bar' | 'area';
  data: ChartDataPoint[];
  height?: number;
  showTarget?: boolean;
  showTrend?: boolean;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
  timeframe?: string;
  unit?: string;
}

export function AnalyticsChart({ 
  title, 
  type, 
  data, 
  height = 200, 
  showTarget = false,
  showTrend = true,
  color = 'blue',
  timeframe = 'Last 30 days',
  unit = ''
}: AnalyticsChartProps) {
  const [selectedPeriod, setSelectedPeriod] = useState(timeframe);

  const periods = ['Last 7 days', 'Last 30 days', 'Last 3 months', 'Last year'];

  const getChartIcon = () => {
    switch (type) {
      case 'line':
        return <LineChart size={20} className={`text-${color}-600 dark:text-${color}-400`} />;
      case 'bar':
        return <BarChart3 size={20} className={`text-${color}-600 dark:text-${color}-400`} />;
      case 'area':
        return <Activity size={20} className={`text-${color}-600 dark:text-${color}-400`} />;
      default:
        return <BarChart3 size={20} className="text-slate-600 dark:text-slate-400" />;
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'green':
        return {
          primary: 'text-green-600 dark:text-green-400',
          light: 'text-green-200 dark:text-green-900/30',
          bg: 'bg-green-50 dark:bg-green-900/10',
        };
      case 'yellow':
        return {
          primary: 'text-yellow-600 dark:text-yellow-400',
          light: 'text-yellow-200 dark:text-yellow-900/30',
          bg: 'bg-yellow-50 dark:bg-yellow-900/10',
        };
      case 'red':
        return {
          primary: 'text-red-600 dark:text-red-400',
          light: 'text-red-200 dark:text-red-900/30',
          bg: 'bg-red-50 dark:bg-red-900/10',
        };
      case 'purple':
        return {
          primary: 'text-purple-600 dark:text-purple-400',
          light: 'text-purple-200 dark:text-purple-900/30',
          bg: 'bg-purple-50 dark:bg-purple-900/10',
        };
      default:
        return {
          primary: 'text-blue-600 dark:text-blue-400',
          light: 'text-blue-200 dark:text-blue-900/30',
          bg: 'bg-blue-50 dark:bg-blue-900/10',
        };
    }
  };

  const colors = getColorClasses(color);
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const targetValue = data.find(d => d.target)?.target;

  // Calculate trend
  const firstValue = data[0]?.value ?? 0;
  const lastValue = data[data.length - 1]?.value ?? 0;
  const trend = lastValue > firstValue ? 'up' : lastValue < firstValue ? 'down' : 'stable';
  const trendPercentage = firstValue !== 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0;

  const renderLineChart = () => {
    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - ((item.value - minValue) / (maxValue - minValue)) * 80;
      return `${x},${y}`;
    }).join(' ');

    const targetPoints = showTarget && targetValue ? data.map((_, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - ((targetValue - minValue) / (maxValue - minValue)) * 80;
      return `${x},${y}`;
    }).join(' ') : '';

    return (
      <div className={`relative ${colors.bg} rounded-lg p-4`} style={{ height }}>
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Grid lines */}
          {[20, 40, 60, 80].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="100"
              y2={y}
              stroke="currentColor"
              strokeWidth="0.2"
              className="text-slate-300 dark:text-slate-600"
            />
          ))}
          
          {/* Target line */}
          {showTarget && targetValue && (
            <polyline
              points={targetPoints}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3,3"
              className="text-slate-400 dark:text-slate-500"
            />
          )}
          
          {/* Area fill */}
          {type === 'area' && (
            <polygon
              points={`0,100 ${points} 100,100`}
              fill="currentColor"
              className={`${colors.light} opacity-50`}
            />
          )}
          
          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={colors.primary}
          />
          
          {/* Data points */}
          {data.map((item, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 100 - ((item.value - minValue) / (maxValue - minValue)) * 80;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="2"
                fill="currentColor"
                className={colors.primary}
              />
            );
          })}
        </svg>
        
        {/* Labels */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-slate-600 dark:text-slate-400 px-4">
          {data.map((item, index) => (
            <span key={index} className={index % 2 === 0 ? '' : 'hidden sm:block'}>
              {item.label}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const renderBarChart = () => {
    return (
      <div className="space-y-3" style={{ height }}>
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-20 text-sm text-slate-600 dark:text-slate-400 truncate">
              {item.label}
            </div>
            <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-8 relative">
              {showTarget && item.target && (
                <div
                  className="absolute top-0 h-8 w-1 bg-slate-400 dark:bg-slate-500 rounded-full"
                  style={{ left: `${(item.target / maxValue) * 100}%` }}
                />
              )}
              <div
                className={`bg-gradient-to-r from-${color}-500 to-${color}-600 h-8 rounded-full flex items-center justify-end pr-3 transition-all duration-500`}
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              >
                <span className="text-white text-sm font-medium">
                  {item.value}{unit}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getChartIcon()}
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {title}
            </h3>
            {showTrend && (
              <div className="flex items-center space-x-1">
                {trend === 'up' ? (
                  <TrendingUp size={16} className="text-green-600 dark:text-green-400" />
                ) : trend === 'down' ? (
                  <TrendingDown size={16} className="text-red-600 dark:text-red-400" />
                ) : null}
                <span className={`text-sm font-medium ${
                  trend === 'up' 
                    ? 'text-green-600 dark:text-green-400' 
                    : trend === 'down' 
                    ? 'text-red-600 dark:text-red-400' 
                    : 'text-slate-600 dark:text-slate-400'
                }`}>
                  {trendPercentage > 0 ? '+' : ''}{trendPercentage.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
          
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="text-sm border border-slate-200 dark:border-slate-600 rounded px-2 py-1 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          >
            {periods.map((period) => (
              <option key={period} value={period}>
                {period}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-6">
        {type === 'bar' ? renderBarChart() : renderLineChart()}
      </div>

      {/* Summary stats */}
      <div className="px-6 pb-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {Math.max(...data.map(d => d.value)).toFixed(1)}{unit}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Peak</div>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {(data.reduce((sum, d) => sum + d.value, 0) / data.length).toFixed(1)}{unit}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Average</div>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {lastValue.toFixed(1)}{unit}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Current</div>
          </div>
        </div>
      </div>
    </div>
  );
}