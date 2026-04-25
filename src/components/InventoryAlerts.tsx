import { useState } from 'react';
import { AlertTriangle, Package, ShoppingCart, CheckCircle, Clock } from 'lucide-react';
import type { InventoryItem, Zone } from '../types/logistics';
import { formatDate } from '../utils/formatters';

interface InventoryAlertsProps {
  zones: Zone[];
  onReorderItem: (itemId: string, quantity: number) => void;
  onUpdateReorderLevel: (itemId: string, newLevel: number) => void;
}

export function InventoryAlerts({ zones, onReorderItem, onUpdateReorderLevel }: InventoryAlertsProps) {
  const [selectedAlert, setSelectedAlert] = useState<string | null>(null);
  const [reorderQuantities, setReorderQuantities] = useState<Record<string, number>>({});

  // Get all items that need attention
  const getAllItems = (): (InventoryItem & { zoneName: string; zoneType: string })[] => {
    const items: (InventoryItem & { zoneName: string; zoneType: string })[] = [];
    
    zones?.forEach(zone => {
      zone.items?.forEach(item => {
        items.push({
          ...item,
          zoneName: zone.name,
          zoneType: zone.type,
        });
      });
    });
    
    return items;
  };

  const allItems = getAllItems();
  
  const lowStockItems = allItems.filter(item => item.quantity <= item.reorderLevel);
  const outOfStockItems = allItems.filter(item => item.quantity === 0);
  const criticalItems = allItems.filter(item => item.quantity < item.reorderLevel * 0.5);

  const getAlertSeverity = (item: InventoryItem) => {
    if (item.quantity === 0) return 'critical';
    if (item.quantity < item.reorderLevel * 0.5) return 'high';
    if (item.quantity <= item.reorderLevel) return 'medium';
    return 'low';
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-500 bg-red-50 dark:bg-red-900/10';
      case 'high':
        return 'border-orange-500 bg-orange-50 dark:bg-orange-900/10';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10';
      default:
        return 'border-slate-500 bg-slate-50 dark:bg-slate-900/10';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle size={16} className="text-red-600 dark:text-red-400" />;
      case 'high':
        return <AlertTriangle size={16} className="text-orange-600 dark:text-orange-400" />;
      case 'medium':
        return <Clock size={16} className="text-yellow-600 dark:text-yellow-400" />;
      default:
        return <Package size={16} className="text-slate-600 dark:text-slate-400" />;
    }
  };

  const handleReorder = (itemId: string) => {
    const quantity = reorderQuantities[itemId] || 100;
    onReorderItem(itemId, quantity);
    setReorderQuantities(prev => ({ ...prev, [itemId]: 0 }));
  };

  const handleUpdateReorderLevel = (itemId: string, newLevel: number) => {
    onUpdateReorderLevel(itemId, newLevel);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle size={20} className="text-orange-600 dark:text-orange-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Inventory Alerts
            </h3>
            {lowStockItems.length > 0 && (
              <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 text-xs font-medium rounded-full">
                {lowStockItems.length} alerts
              </span>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-red-600 dark:text-red-400">
              {outOfStockItems.length}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Out of Stock</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
              {criticalItems.length}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Critical Low</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-yellow-600 dark:text-yellow-400">
              {lowStockItems.length}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Low Stock</div>
          </div>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {lowStockItems.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {lowStockItems.map((item) => {
              const severity = getAlertSeverity(item);
              const isExpanded = selectedAlert === item.id;
              
              return (
                <div
                  key={item.id}
                  className={`p-4 border-l-4 ${getAlertColor(severity)} cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50`}
                  onClick={() => setSelectedAlert(isExpanded ? null : item.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getSeverityIcon(severity)}
                        <span className="font-medium text-slate-900 dark:text-white">
                          {item.name}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          SKU: {item.sku}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center space-x-4 text-sm">
                        <span className={`font-medium ${
                          item.quantity === 0 
                            ? 'text-red-600 dark:text-red-400' 
                            : 'text-slate-900 dark:text-white'
                        }`}>
                          Current: {item.quantity}
                        </span>
                        <span className="text-slate-600 dark:text-slate-400">
                          Reorder at: {item.reorderLevel}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {item.zoneName} ({item.zoneType})
                        </span>
                      </div>

                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Location: {item.location} | Last updated: {formatDate(item.lastUpdated)}
                      </div>

                      {/* Progress bar */}
                      <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            item.quantity === 0
                              ? 'bg-red-500'
                              : item.quantity < item.reorderLevel * 0.5
                              ? 'bg-orange-500'
                              : 'bg-yellow-500'
                          }`}
                          style={{ 
                            width: `${Math.min((item.quantity / (item.reorderLevel * 2)) * 100, 100)}%` 
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReorder(item.id);
                        }}
                        className="px-3 py-1 text-xs bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded transition-colors flex items-center space-x-1"
                      >
                        <ShoppingCart size={12} />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Reorder Quantity */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Reorder Quantity
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              min="1"
                              value={reorderQuantities[item.id] || 100}
                              onChange={(e) => setReorderQuantities(prev => ({
                                ...prev,
                                [item.id]: parseInt(e.target.value) || 0
                              }))}
                              className="flex-1 px-3 py-1 border border-slate-200 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
                            />
                            <button
                              onClick={() => handleReorder(item.id)}
                              className="px-3 py-1 bg-green-100 hover:bg-green-200 dark:bg-green-900/20 dark:hover:bg-green-900/30 text-green-700 dark:text-green-400 rounded text-sm transition-colors"
                            >
                              Order
                            </button>
                          </div>
                        </div>

                        {/* Update Reorder Level */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Reorder Level
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              min="1"
                              defaultValue={item.reorderLevel}
                              onBlur={(e) => {
                                const newLevel = parseInt(e.target.value) || item.reorderLevel;
                                if (newLevel !== item.reorderLevel) {
                                  handleUpdateReorderLevel(item.id, newLevel);
                                }
                              }}
                              className="flex-1 px-3 py-1 border border-slate-200 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          onClick={() => setReorderQuantities(prev => ({
                            ...prev,
                            [item.id]: item.reorderLevel * 2
                          }))}
                          className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded"
                        >
                          2x Reorder Level
                        </button>
                        <button
                          onClick={() => setReorderQuantities(prev => ({
                            ...prev,
                            [item.id]: item.reorderLevel * 5
                          }))}
                          className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded"
                        >
                          5x Reorder Level
                        </button>
                        <button
                          onClick={() => setReorderQuantities(prev => ({
                            ...prev,
                            [item.id]: 1000
                          }))}
                          className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded"
                        >
                          Bulk Order (1000)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400">
            <CheckCircle size={32} className="mx-auto mb-2 text-green-500 opacity-50" />
            <div>No inventory alerts</div>
            <div className="text-sm mt-1">All items are adequately stocked</div>
          </div>
        )}
      </div>
    </div>
  );
}
