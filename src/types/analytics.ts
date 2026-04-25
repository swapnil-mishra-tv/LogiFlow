export interface PerformanceTrend {
  id: string;
  metric: string;
  value: number;
  previousValue: number;
  change: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
  period: string;
  timestamp: Date;
}

export interface CostBreakdown {
  category: string;
  amount: number;
  percentage: number;
  change: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
}

export interface CostAnalysis {
  totalCost: number;
  previousTotalCost: number;
  costChange: number;
  costChangePercentage: number;
  breakdown: CostBreakdown[];
  period: string;
  timestamp: Date;
}

export interface OperationalMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  target: number;
  status: 'above-target' | 'on-target' | 'below-target' | 'critical';
  trend: 'up' | 'down' | 'stable';
  change: number;
  changePercentage: number;
  description: string;
}

export interface OperationalInsight {
  id: string;
  title: string;
  description: string;
  type: 'opportunity' | 'risk' | 'achievement' | 'alert';
  priority: 'low' | 'medium' | 'high' | 'critical';
  impact: 'cost-savings' | 'efficiency' | 'quality' | 'compliance';
  estimatedValue: number;
  actionRequired: boolean;
  dueDate: Date | null;
  assignedTo: string | null;
  status: 'new' | 'in-progress' | 'completed' | 'dismissed';
  createdAt: Date;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  date?: Date;
  category?: string;
  target?: number;
}

export interface AnalyticsTimeframe {
  label: string;
  value: string;
  days: number;
}

export interface AnalyticsDashboard {
  performanceTrends: PerformanceTrend[];
  costAnalysis: CostAnalysis;
  operationalMetrics: OperationalMetric[];
  operationalInsights: OperationalInsight[];
  lastUpdated: Date;
}
