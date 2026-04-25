import { useState } from 'react';
import { TrendingUp, TrendingDown, BarChart3, LineChart, PieChart } from 'lucide-react';

interface PerformanceChartProps {
  title: string;
  type: 'line' | 'bar' | 'pie';
  data: Array<{ label: string; value: number; trend?: 'up' | 'down' }>;
  timeframe?: string;
}

export function PerformanceChart({ title, type, data, timeframe = 'Last 7 days' }: PerformanceChartProps) {
  const [selectedPeriod, setSelectedPeriod] = useState(timeframe);

  const periods = ['Last 7 days', 'Last 30 days', 'Last 3 months', 'Last year'];

  const getChartIcon = () => {
    switch (type) {
      case 'line':
        return <LineChart size={20} className="text-blue-600 dark:text-blue-400" />;
      case 'bar':
        return <BarChart3 size={20} className="text-green-600 dark:text-green-400" />;
      case 'pie':
        return <PieChart size={20} className="text-purple-600 dark:text-purple-400" />;
      default:
        return <BarChart3 size={20} className="text-slate-600 dark:text-slate-400" />;
    }
  };

  const maxValue = Math.max(...data.map(d => d.value));

  const renderLineChart = () => {
    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - (item.value / maxValue) * 80;
      return `${x},${y}`;
    }).join(' ');

    return (
      <div className="relative h-48 bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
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
          
          {/* Area fill */}
          <polygon
            points={`0,100 ${points} 100,100`}
            fill="currentColor"
            className="text-blue-200 dark:text-blue-900/30 opacity-50"
          />
          
          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-blue-600 dark:text-blue-400"
          />
          
          {/* Data points */}
          {data.map((item, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 100 - (item.value / maxValue) * 80;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="1"
                fill="currentColor"
                className="text-blue-600 dark:text-blue-400"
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
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-20 text-sm text-slate-600 dark:text-slate-400 truncate">
              {item.label}
            </div>
            <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-6 relative">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-6 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              >
                <span className="text-white text-xs font-medium">
                  {item.value}
                </span>
              </div>
            </div>
            {item.trend && (
              <div className="w-6">
                {item.trend === 'up' ? (
                  <TrendingUp size={16} className="text-green-600 dark:text-green-400" />
                ) : (
                  <TrendingDown size={16} className="text-red-600 dark:text-red-400" />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderPieChart = () => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = 0;
    
    const colors = [
      'text-blue-500',
      'text-green-500',
      'text-yellow-500',
      'text-red-500',
      'text-purple-500',
      'text-indigo-500',
    ];

    return (
      <div className="flex items-center space-x-6">
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {data.map((item, index) => {
              const percentage = item.value / total;
              const angle = percentage * 360;
              const largeArcFlag = angle > 180 ? 1 : 0;
              
              const x1 = 50 + 40 * Math.cos((currentAngle * Math.PI) / 180);
              const y1 = 50 + 40 * Math.sin((currentAngle * Math.PI) / 180);
              const x2 = 50 + 40 * Math.cos(((currentAngle + angle) * Math.PI) / 180);
              const y2 = 50 + 40 * Math.sin(((currentAngle + angle) * Math.PI) / 180);
              
              const pathData = [
                `M 50 50`,
                `L ${x1} ${y1}`,
                `A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z'
              ].join(' ');
              
              currentAngle += angle;
              
              return (
                <path
                  key={index}
                  d={pathData}
                  fill="currentColor"
                  className={colors[index % colors.length]}
                />
              );
            })}
          </svg>
        </div>
        
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${colors[index % colors.length].replace('text-', 'bg-')}`} />
              <span className="text-sm text-slate-600 dark:text-slate-400">
                {item.label}
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">
                {item.value}
              </span>
            </div>
          ))}
        </div>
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
        {type === 'line' && renderLineChart()}
        {type === 'bar' && renderBarChart()}
        {type === 'pie' && renderPieChart()}
      </div>

      {/* Summary stats */}
      <div className="px-6 pb-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {Math.max(...data.map(d => d.value))}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Peak</div>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {Math.round(data.reduce((sum, d) => sum + d.value, 0) / data.length)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Average</div>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {data.reduce((sum, d) => sum + d.value, 0)}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Total</div>
          </div>
        </div>
      </div>
    </div>
  );
}
