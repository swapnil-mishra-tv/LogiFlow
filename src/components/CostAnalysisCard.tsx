import { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, PieChart, BarChart3 } from 'lucide-react';
import type { CostAnalysis } from '../types/analytics';
import { formatCurrency, formatPercentage } from '../utils/formatters';

interface CostAnalysisCardProps {
  costAnalysis: CostAnalysis;
  showBreakdown?: boolean;
  chartType?: 'pie' | 'bar';
}

export function CostAnalysisCard({ 
  costAnalysis, 
  showBreakdown = true,
  chartType = 'pie'
}: CostAnalysisCardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewType, setViewType] = useState<'pie' | 'bar'>(chartType);

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp size={16} className="text-red-600 dark:text-red-400" />;
      case 'down':
        return <TrendingDown size={16} className="text-green-600 dark:text-green-400" />;
      default:
        return null;
    }
  };

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return 'text-red-600 dark:text-red-400';
      case 'down':
        return 'text-green-600 dark:text-green-400';
      default:
        return 'text-slate-600 dark:text-slate-400';
    }
  };

  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-red-500',
    'bg-purple-500',
    'bg-indigo-500',
  ];

  const renderPieChart = () => {
    let currentAngle = 0;
    
    return (
      <div className="flex items-center justify-center">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {costAnalysis.breakdown.map((item, index) => {
              const percentage = item.percentage / 100;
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
                  className={`${colors[index % colors.length].replace('bg-', 'text-')} cursor-pointer hover:opacity-80 transition-opacity`}
                  onClick={() => setSelectedCategory(selectedCategory === item.category ? null : item.category)}
                />
              );
            })}
          </svg>
          
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {formatCurrency(costAnalysis.totalCost)}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Total Cost
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBarChart = () => {
    const maxAmount = Math.max(...costAnalysis.breakdown.map(item => item.amount));
    
    return (
      <div className="space-y-3">
        {costAnalysis.breakdown.map((item, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-900 dark:text-white">
                {item.category}
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {formatCurrency(item.amount)}
                </span>
                {getTrendIcon(item.trend)}
                <span className={`text-sm font-medium ${getTrendColor(item.trend)}`}>
                  {item.changePercentage > 0 ? '+' : ''}{item.changePercentage.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3">
              <div
                className={`${colors[index % colors.length]} h-3 rounded-full transition-all duration-500`}
                style={{ width: `${(item.amount / maxAmount) * 100}%` }}
              />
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
            <DollarSign size={20} className="text-green-600 dark:text-green-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Cost Analysis
            </h3>
          </div>
          
          {showBreakdown && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
              <button
                onClick={() => setViewType('pie')}
                className={`p-1 rounded transition-colors ${
                  viewType === 'pie'
                    ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <PieChart size={16} />
              </button>
              <button
                onClick={() => setViewType('bar')}
                className={`p-1 rounded transition-colors ${
                  viewType === 'bar'
                    ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Summary */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {formatCurrency(costAnalysis.totalCost)}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {costAnalysis.period}
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-1">
                {costAnalysis.costChangePercentage > 0 ? (
                  <TrendingUp size={16} className="text-red-600 dark:text-red-400" />
                ) : (
                  <TrendingDown size={16} className="text-green-600 dark:text-green-400" />
                )}
                <span className={`text-sm font-medium ${
                  costAnalysis.costChangePercentage > 0 
                    ? 'text-red-600 dark:text-red-400' 
                    : 'text-green-600 dark:text-green-400'
                }`}>
                  {costAnalysis.costChangePercentage > 0 ? '+' : ''}{costAnalysis.costChangePercentage.toFixed(1)}%
                </span>
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {formatCurrency(costAnalysis.costChange)} vs previous
              </div>
            </div>
          </div>
        </div>

        {/* Chart */}
        {showBreakdown && (
          <div className="mb-6">
            {viewType === 'pie' ? renderPieChart() : renderBarChart()}
          </div>
        )}

        {/* Legend */}
        {showBreakdown && viewType === 'pie' && (
          <div className="space-y-2">
            {costAnalysis.breakdown.map((item, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                  selectedCategory === item.category
                    ? 'bg-slate-100 dark:bg-slate-700'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
                onClick={() => setSelectedCategory(selectedCategory === item.category ? null : item.category)}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${colors[index % colors.length]}`} />
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    {formatCurrency(item.amount)} ({formatPercentage(item.percentage / 100)})
                  </span>
                  {getTrendIcon(item.trend)}
                  <span className={`text-sm font-medium ${getTrendColor(item.trend)}`}>
                    {item.changePercentage > 0 ? '+' : ''}{item.changePercentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
