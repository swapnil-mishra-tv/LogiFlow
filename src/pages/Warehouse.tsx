import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { WarehouseZoneMap } from '../components/WarehouseZoneMap';
import { InventoryAlerts } from '../components/InventoryAlerts';
import { PerformanceChart } from '../components/PerformanceChart';
import { mockWarehouses } from '../data/mockData';
import { getList, setItem } from '../services/localStorage';
import type { Warehouse as WarehouseType } from '../types/logistics';

export function Warehouse() {
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('');

  useEffect(() => {
    // Load data from localStorage or use mock data
    const storedWarehouses = getList<WarehouseType>('warehouses');

    if (storedWarehouses?.length > 0) {
      const warehousesWithDates = storedWarehouses.map(warehouse => ({
        ...warehouse,
        zones: warehouse.zones?.map(zone => ({
          ...zone,
          items: zone.items?.map(item => ({
            ...item,
            lastUpdated: new Date(item.lastUpdated)
          })) ?? []
        })) ?? []
      }));
      setWarehouses(warehousesWithDates);
      setSelectedWarehouse(warehousesWithDates[0]?.id ?? '');
    } else {
      setWarehouses(mockWarehouses);
      setSelectedWarehouse(mockWarehouses[0]?.id ?? '');
      setItem('warehouses', mockWarehouses);
    }
  }, []);

  const selectedWarehouseData = warehouses?.find(w => w.id === selectedWarehouse);

  const handleZoneSelect = (zoneId: string) => {
    console.log('Selected zone:', zoneId);
  };

  const handleReorderItem = (itemId: string, quantity: number) => {
    // In a real app, this would trigger a purchase order
    console.log(`Reordering ${quantity} units of item ${itemId}`);
    
    // Update the item quantity (simulating restocking)
    setWarehouses(prev => {
      const updated = prev.map(warehouse => ({
        ...warehouse,
        zones: warehouse.zones?.map(zone => ({
          ...zone,
          items: zone.items?.map(item => 
            item.id === itemId 
              ? { ...item, quantity: item.quantity + quantity, lastUpdated: new Date() }
              : item
          ) ?? []
        })) ?? []
      }));
      setItem('warehouses', updated);
      return updated;
    });
  };

  const handleUpdateReorderLevel = (itemId: string, newLevel: number) => {
    setWarehouses(prev => {
      const updated = prev.map(warehouse => ({
        ...warehouse,
        zones: warehouse.zones?.map(zone => ({
          ...zone,
          items: zone.items?.map(item => 
            item.id === itemId 
              ? { ...item, reorderLevel: newLevel }
              : item
          ) ?? []
        })) ?? []
      }));
      setItem('warehouses', updated);
      return updated;
    });
  };

  // Get all zones from selected warehouse
  const allZones = selectedWarehouseData?.zones ?? [];
  
  // Calculate stats
  const totalItems = allZones.reduce((sum, zone) => sum + (zone.items?.length ?? 0), 0);
  const lowStockItems = allZones.reduce((sum, zone) => 
    sum + (zone.items?.filter(item => item.quantity <= item.reorderLevel)?.length ?? 0), 0
  );
  const totalCapacity = allZones.reduce((sum, zone) => sum + zone.capacity, 0);
  const totalStock = allZones.reduce((sum, zone) => sum + zone.currentStock, 0);

  // Chart data
  const zoneUtilizationData = allZones.map(zone => ({
    label: zone.name,
    value: Math.round((zone.currentStock / zone.capacity) * 100)
  }));

  const inventoryTrendData = [
    { label: 'Mon', value: 85 },
    { label: 'Tue', value: 82 },
    { label: 'Wed', value: 88 },
    { label: 'Thu', value: 90 },
    { label: 'Fri', value: 87 },
    { label: 'Sat', value: 85 },
    { label: 'Sun', value: 89 },
  ];

  const stockLevelData = [
    { label: 'In Stock', value: totalItems - lowStockItems },
    { label: 'Low Stock', value: lowStockItems },
    { label: 'Out of Stock', value: allZones.reduce((sum, zone) => 
      sum + (zone.items?.filter(item => item.quantity === 0)?.length ?? 0), 0
    ) },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Warehouse Operations
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Monitor inventory levels and warehouse zones
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {warehouses?.length > 1 && (
            <select
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              {warehouses.map(warehouse => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </select>
          )}
          
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            <Plus size={20} />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {totalItems}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Items</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {lowStockItems}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Low Stock Alerts</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {((totalStock / totalCapacity) * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Utilization</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {allZones.length}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Active Zones</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PerformanceChart
          title="Zone Utilization"
          type="bar"
          data={zoneUtilizationData}
        />
        
        <PerformanceChart
          title="Inventory Trends"
          type="line"
          data={inventoryTrendData}
        />
        
        <PerformanceChart
          title="Stock Levels"
          type="pie"
          data={stockLevelData}
        />
      </div>

      {/* Warehouse Zone Map */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WarehouseZoneMap
          warehouse={selectedWarehouseData!}
          onZoneSelect={handleZoneSelect}
        />
        
        <InventoryAlerts
          zones={allZones}
          onReorderItem={handleReorderItem}
          onUpdateReorderLevel={handleUpdateReorderLevel}
        />
      </div>
    </div>
  );
}