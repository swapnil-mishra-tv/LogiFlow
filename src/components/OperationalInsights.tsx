import { useState } from 'react';
import { Lightbulb, AlertTriangle, Trophy, Bell, Clock, User, CheckCircle, XCircle, Filter } from 'lucide-react';
import type { OperationalInsight, OperationalMetric } from '../types/analytics';
import { formatCurrency, formatDate } from '../utils/formatters';

interface OperationalInsightsProps {
  insights: OperationalInsight[];
  metrics: OperationalMetric[];
  showFilters: boolean;
}

export function OperationalInsights({ insights, metrics, showFilters }: OperationalInsightsProps) {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity':
        return <Lightbulb size={20} className="text-yellow-600 dark:text-yellow-400" />;
      case 'risk':
        return <AlertTriangle size={20} className="text-red-600 dark:text-red-400" />;
      case 'achievement':
        return <Trophy size={20} className="text-green-600 dark:text-green-400" />;
      case 'alert':
        return <Bell size={20} className="text-blue-600 dark:text-blue-400" />;
      default:
        return <Lightbulb size={20} className="text-slate-600 dark:text-slate-400" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'opportunity':
        return 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800';
      case 'risk':
        return 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800';
      case 'achievement':
        return 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800';
      case 'alert':
        return 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-slate-50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-900/30';
      case 'high':
        return 'text-orange-700 bg-orange-100 dark:text-orange-300 dark:bg-orange-900/30';
      case 'medium':
        return 'text-yellow-700 bg-yellow-100 dark:text-yellow-300 dark:bg-yellow-900/30';
      case 'low':
        return 'text-green-700 bg-green-100 dark:text-green-300 dark:bg-green-900/30';
      default:
        return 'text-slate-700 bg-slate-100 dark:text-slate-300 dark:bg-slate-900/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={16} className="text-green-600 dark:text-green-400" />;
      case 'dismissed':
        return <XCircle size={16} className="text-red-600 dark:text-red-400" />;
      case 'in-progress':
        return <Clock size={16} className="text-blue-600 dark:text-blue-400" />;
      default:
        return <Bell size={16} className="text-yellow-600 dark:text-yellow-400" />;
    }
  };

  const filteredInsights = insights.filter(insight => {
    if (selectedType !== 'all' && insight.type !== selectedType) return false;
    if (selectedPriority !== 'all' && insight.priority !== selectedPriority) return false;
    if (selectedStatus !== 'all' && insight.status !== selectedStatus) return false;
    return true;
  });

  const getMetricStatusColor = (status: string) => {
    switch (status) {
      case 'above-target':
        return 'text-green-600 dark:text-green-400';
      case 'on-target':
        return 'text-blue-600 dark:text-blue-400';
      case 'below-target':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'critical':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-slate-600 dark:text-slate-400';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Lightbulb size={20} className="text-yellow-600 dark:text-yellow-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Operational Insights
            </h3>
          </div>
          
          {showFilters && (
            <div className="flex items-center space-x-2">
              <Filter size={16} className="text-slate-600 dark:text-slate-400" />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="text-sm border border-slate-200 dark:border-slate-600 rounded px-2 py-1 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              >
                <option value="all">All Types</option>
                <option value="opportunity">Opportunities</option>
                <option value="risk">Risks</option>
                <option value="achievement">Achievements</option>
                <option value="alert">Alerts</option>
              </select>
              
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="text-sm border border-slate-200 dark:border-slate-600 rounded px-2 py-1 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              >
                <option value="all">All Priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Metrics Summary */}
        <div className="mb-6">
          <h4 className="font-medium text-slate-900 dark:text-white mb-3">
            Key Metrics
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {metrics.slice(0, 6).map((metric) => (
              <div
                key={metric.id}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-600"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {metric.name}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full ${getMetricStatusColor(metric.status)}`}>
                    {metric.status.replace('-', ' ')}
                  </span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-lg font-bold text-slate-900 dark:text-white">
                    {metric.value}{metric.unit}
                  </span>
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    / {metric.target}{metric.unit}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        metric.status === 'above-target' || metric.status === 'on-target'
                          ? 'bg-green-500'
                          : metric.status === 'below-target'
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insights */}
        <div>
          <h4 className="font-medium text-slate-900 dark:text-white mb-3">
            Insights ({filteredInsights.length})
          </h4>
          
          {filteredInsights.length === 0 ? (
            <div className="text-center py-8">
              <Lightbulb size={48} className="mx-auto text-slate-400 dark:text-slate-600 mb-3" />
              <p className="text-slate-600 dark:text-slate-400">
                No insights match the current filters.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInsights.map((insight) => (
                <div
                  key={insight.id}
                  className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start space-x-3">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <h5 className="font-medium text-slate-900 dark:text-white">
                          {insight.title}
                        </h5>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {insight.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${getPriorityColor(insight.priority)}`}>
                        {insight.priority}
                      </span>
                      {getStatusIcon(insight.status)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4">
                      {insight.estimatedValue > 0 && (
                        <span className="text-green-600 dark:text-green-400 font-medium">
                          {formatCurrency(insight.estimatedValue)} potential value
                        </span>
                      )}
                      
                      {insight.assignedTo && (
                        <div className="flex items-center space-x-1 text-slate-600 dark:text-slate-400">
                          <User size={14} />
                          <span>{insight.assignedTo}</span>
                        </div>
                      )}
                      
                      {insight.dueDate && (
                        <div className="flex items-center space-x-1 text-slate-600 dark:text-slate-400">
                          <Clock size={14} />
                          <span>Due {formatDate(insight.dueDate)}</span>
                        </div>
                      )}
                    </div>
                    
                    <span className="text-slate-500 dark:text-slate-400">
                      {formatDate(insight.createdAt)}
                    </span>
                  </div>
                  
                  {insight.actionRequired && insight.status === 'new' && (
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          Action Required
                        </span>
                        <div className="flex space-x-2">
                          <button className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                            Take Action
                          </button>
                          <button className="px-3 py-1 text-xs border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
