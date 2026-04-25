import { TrendingUp, TrendingDown, Package, Truck, Clock, DollarSign } from 'lucide-react';
import type { KPIData } from '../types/logistics';
import { formatPercentage, formatCurrency } from '../utils/formatters';

interface KPIStatRowProps {
  data: KPIData;
}

export function KPIStatRow({ data }: KPIStatRowProps) {
  const stats = [
    {
      label: 'On-Time Delivery',
      value: formatPercentage(data.onTimeDelivery),
      icon: Clock,
      trend: data.onTimeDelivery > 0.9 ? 'up' : 'down',
      color: data.onTimeDelivery > 0.9 ? 'green' : 'red',
    },
    {
      label: 'Total Shipments',
      value: data.totalShipments.toLocaleString(),
      icon: Package,
      trend: 'up',
      color: 'blue',
    },
    {
      label: 'Active Vehicles',
      value: data.activeVehicles.toString(),
      icon: Truck,
      trend: 'up',
      color: 'blue',
    },
    {
      label: 'Avg Delivery Time',
      value: `${data.averageDeliveryTime} days`,
      icon: Clock,
      trend: data.averageDeliveryTime < 3 ? 'up' : 'down',
      color: data.averageDeliveryTime < 3 ? 'green' : 'orange',
    },
    {
      label: 'Cost per Mile',
      value: formatCurrency(data.costPerMile),
      icon: DollarSign,
      trend: 'down',
      color: 'green',
    },
    {
      label: 'Fuel Efficiency',
      value: `${data.fuelEfficiency} MPG`,
      icon: TrendingUp,
      trend: 'up',
      color: 'green',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown;

        return (
          <div
            key={stat.label}
            className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div
                  className={`
                    p-2 rounded-lg
                    ${
                      stat.color === 'green'
                        ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                        : stat.color === 'blue'
                        ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                        : stat.color === 'orange'
                        ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
                        : 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                    }
                  `}
                >
                  <Icon size={20} />
                </div>
              </div>
              <TrendIcon
                size={16}
                className={`
                  ${
                    stat.trend === 'up'
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }
                `}
              />
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {stat.value}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {stat.label}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
