import { useState, useEffect } from 'react';
import { Download, RefreshCw, Calendar } from 'lucide-react';
import { PerformanceTrends } from '../components/PerformanceTrends';
import { CostAnalysisCard } from '../components/CostAnalysisCard';
import { OperationalInsights } from '../components/OperationalInsights';
import { AnalyticsChart } from '../components/AnalyticsChart';
import { 
  mockAnalyticsDashboard,
  deliveryPerformanceData,
  costTrendData,
  fuelEfficiencyData,
  regionPerformanceData
} from '../data/mockAnalyticsData';
import { getItem, setItem } from '../services/localStorage';
import type { AnalyticsDashboard } from '../types/analytics';

export function Analytics() {
  const [dashboard, setDashboard] = useState<AnalyticsDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState('Last 30 days');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const savedDashboard = getItem<AnalyticsDashboard>('analytics-dashboard');
      if (savedDashboard) {
        setDashboard(savedDashboard);
      } else {
        setDashboard(mockAnalyticsDashboard);
        setItem('analytics-dashboard', mockAnalyticsDashboard);
      }
    } catch (error) {
      console.error('Failed to load analytics dashboard:', error);
      setDashboard(mockAnalyticsDashboard);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Simulate API refresh
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const updatedDashboard = {
        ...mockAnalyticsDashboard,
        lastUpdated: new Date(),
      };
      
      setDashboard(updatedDashboard);
      setItem('analytics-dashboard', updatedDashboard);
    } catch (error) {
      console.error('Failed to refresh analytics:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleExportData = () => {
    if (!dashboard) return;
    
    const dataToExport = {
      dashboard,
      exportedAt: new Date().toISOString(),
      timeframe: selectedTimeframe,
    };
    
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: 'application/json',
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Failed to Load Analytics
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            Unable to load analytics dashboard. Please try again.
          </p>
          <button
            onClick={loadDashboard}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Analytics Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Performance insights and operational analytics
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          >
            <option value="Last 7 days">Last 7 days</option>
            <option value="Last 30 days">Last 30 days</option>
            <option value="Last 3 months">Last 3 months</option>
            <option value="Last year">Last year</option>
          </select>
          
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          
          <button
            onClick={handleExportData}
            className="flex items-center space-x-2 px-4 py-2 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Download size={16} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Performance Trends */}
      <PerformanceTrends 
        trends={dashboard.performanceTrends}
        showComparison={true}
      />

      {/* Cost Analysis */}
      <CostAnalysisCard 
        costAnalysis={dashboard.costAnalysis}
        showBreakdown={true}
      />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticsChart
          title="Delivery Performance"
          type="line"
          data={deliveryPerformanceData}
          color="blue"
          showTarget={true}
          unit="%"
        />
        
        <AnalyticsChart
          title="Cost Trends"
          type="area"
          data={costTrendData}
          color="green"
          unit="$"
        />
        
        <AnalyticsChart
          title="Fuel Efficiency"
          type="bar"
          data={fuelEfficiencyData}
          color="yellow"
          showTarget={true}
          unit=" MPG"
        />
        
        <AnalyticsChart
          title="Regional Performance"
          type="bar"
          data={regionPerformanceData}
          color="purple"
          unit="%"
        />
      </div>

      {/* Operational Insights */}
      <OperationalInsights 
        insights={dashboard.operationalInsights}
        metrics={dashboard.operationalMetrics}
        showFilters={true}
      />

      {/* Last Updated */}
      <div className="text-center text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center justify-center space-x-2">
          <Calendar size={16} />
          <span>
            Last updated: {dashboard.lastUpdated.toLocaleDateString()} at{' '}
            {dashboard.lastUpdated.toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  );
}