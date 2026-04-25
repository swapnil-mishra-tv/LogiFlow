import { useState } from 'react';
import { Package, Thermometer, AlertTriangle } from 'lucide-react';
import type { Warehouse, Zone } from '../types/logistics';

interface WarehouseZoneMapProps {
  warehouse: Warehouse;
  onZoneSelect: (zoneId: string) => void;
}

export function WarehouseZoneMap({ warehouse, onZoneSelect }: WarehouseZoneMapProps) {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const getZoneColor = (zone: Zone) => {
    const utilization = zone.currentStock / zone.capacity;
    
    if (utilization > 0.9) {
      return 'bg-red-200 border-red-400 dark:bg-red-900/30 dark:border-red-600';
    } else if (utilization > 0.7) {
      return 'bg-yellow-200 border-yellow-400 dark:bg-yellow-900/30 dark:border-yellow-600';
    } else if (utilization > 0.5) {
      return 'bg-blue-200 border-blue-400 dark:bg-blue-900/30 dark:border-blue-600';
    } else {
      return 'bg-green-200 border-green-400 dark:bg-green-900/30 dark:border-green-600';
    }
  };

  const getZoneIcon = (type: string) => {
    switch (type) {
      case 'cold':
        return <Thermometer size={16} className="text-blue-600 dark:text-blue-400" />;
      case 'hazmat':
        return <AlertTriangle size={16} className="text-red-600 dark:text-red-400" />;
      case 'loading':
        return <Package size={16} className="text-orange-600 dark:text-orange-400" />;
      default:
        return <Package size={16} className="text-slate-600 dark:text-slate-400" />;
    }
  };

  const handleZoneClick = (zoneId: string) => {
    setSelectedZone(selectedZone === zoneId ? null : zoneId);
    onZoneSelect(zoneId);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {warehouse.name}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {warehouse.location.city}, {warehouse.location.state}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              {(warehouse.utilization * 100).toFixed(1)}% Utilized
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Manager: {warehouse.manager}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Warehouse layout grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {warehouse.zones?.map((zone, _index) => {
            const utilization = zone.currentStock / zone.capacity;
            
            return (
              <div
                key={zone.id}
                className={`
                  relative p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md
                  ${getZoneColor(zone)}
                  ${selectedZone === zone.id ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-800' : ''}
                `}
                onClick={() => handleZoneClick(zone.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getZoneIcon(zone.type)}
                    <span className="font-medium text-slate-900 dark:text-white">
                      {zone.name}
                    </span>
                  </div>
                  {zone.type === 'cold' && zone.temperature !== null && (
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded">
                      {zone.temperature}°C
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">Capacity</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {zone.currentStock}/{zone.capacity}
                    </span>
                  </div>
                  
                  <div className="w-full bg-white dark:bg-slate-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        utilization > 0.9
                          ? 'bg-red-500'
                          : utilization > 0.7
                          ? 'bg-yellow-500'
                          : utilization > 0.5
                          ? 'bg-blue-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${utilization * 100}%` }}
                    />
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {zone.items?.length ?? 0} item types
                  </div>
                </div>

                {/* Zone type indicator */}
                <div className="absolute top-2 right-2">
                  <span className="text-xs bg-white dark:bg-slate-800 px-2 py-1 rounded-full border border-slate-200 dark:border-slate-600 capitalize">
                    {zone.type}
                  </span>
                </div>
              </div>
            );
          }) ?? null}
        </div>

        {/* Zone details */}
        {selectedZone && (
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
            {(() => {
              const zone = warehouse.zones?.find((z) => z.id === selectedZone);
              if (!zone) return null;

              return (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-slate-900 dark:text-white">
                      {zone.name} Details
                    </h4>
                    <button
                      onClick={() => setSelectedZone(null)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      ×
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">Type</div>
                      <div className="font-medium text-slate-900 dark:text-white capitalize">
                        {zone.type}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">Utilization</div>
                      <div className="font-medium text-slate-900 dark:text-white">
                        {((zone.currentStock / zone.capacity) * 100).toFixed(1)}%
                      </div>
                    </div>
                    {zone.temperature !== null && (
                      <div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">Temperature</div>
                        <div className="font-medium text-slate-900 dark:text-white">
                          {zone.temperature}°C
                        </div>
                      </div>
                    )}
                  </div>

                  {zone.items && zone.items.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white mb-2">
                        Inventory Items
                      </div>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {zone.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700"
                          >
                            <div>
                              <div className="text-sm font-medium text-slate-900 dark:text-white">
                                {item.name}
                              </div>
                              <div className="text-xs text-slate-600 dark:text-slate-400">
                                SKU: {item.sku} | Location: {item.location}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium text-slate-900 dark:text-white">
                                {item.quantity}
                              </div>
                              {item.quantity <= item.reorderLevel && (
                                <div className="flex items-center space-x-1 text-xs text-red-600 dark:text-red-400">
                                  <AlertTriangle size={12} />
                                  <span>Low Stock</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* Legend */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="text-sm font-medium text-slate-900 dark:text-white mb-2">
            Utilization Legend
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-green-400" />
              <span className="text-slate-600 dark:text-slate-400">0-50% (Optimal)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-blue-400" />
              <span className="text-slate-600 dark:text-slate-400">50-70% (Good)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-yellow-400" />
              <span className="text-slate-600 dark:text-slate-400">70-90% (High)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded bg-red-400" />
              <span className="text-slate-600 dark:text-slate-400">90%+ (Critical)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
