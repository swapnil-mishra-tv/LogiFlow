import { useState, useEffect } from 'react';
import { Plus, Filter } from 'lucide-react';
import { FleetStatusCards } from '../components/FleetStatusCards';
import { MapPreview } from '../components/MapPreview';
import { PerformanceChart } from '../components/PerformanceChart';
import { mockVehicles, mockDrivers, mockShipments } from '../data/mockData';
import { getList, setItem } from '../services/localStorage';
import type { Vehicle, Driver, Shipment } from '../types/logistics';

export function Fleet() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    // Load data from localStorage or use mock data
    const storedVehicles = getList<Vehicle>('vehicles');
    const storedDrivers = getList<Driver>('drivers');
    const storedShipments = getList<Shipment>('shipments');

    if (storedVehicles?.length > 0) {
      const vehiclesWithDates = storedVehicles.map(vehicle => ({
        ...vehicle,
        lastMaintenance: new Date(vehicle.lastMaintenance)
      }));
      setVehicles(vehiclesWithDates);
    } else {
      setVehicles(mockVehicles);
      setItem('vehicles', mockVehicles);
    }

    if (storedDrivers?.length > 0) {
      setDrivers(storedDrivers);
    } else {
      setDrivers(mockDrivers);
      setItem('drivers', mockDrivers);
    }

    if (storedShipments?.length > 0) {
      const shipmentsWithDates = storedShipments.map(shipment => ({
        ...shipment,
        estimatedDelivery: new Date(shipment.estimatedDelivery),
        actualDelivery: shipment.actualDelivery ? new Date(shipment.actualDelivery) : null,
        exceptions: shipment.exceptions?.map(exc => ({
          ...exc,
          timestamp: new Date(exc.timestamp)
        })) ?? []
      }));
      setShipments(shipmentsWithDates);
    } else {
      setShipments(mockShipments);
    }
  }, []);

  const handleVehicleUpdate = (vehicleId: string, updates: Partial<Vehicle>) => {
    setVehicles(prev => {
      const updated = prev.map(vehicle => 
        vehicle.id === vehicleId ? { ...vehicle, ...updates } : vehicle
      );
      setItem('vehicles', updated);
      return updated;
    });
  };

  // Filter vehicles
  const filteredVehicles = vehicles?.filter(vehicle => {
    const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
    const matchesType = typeFilter === 'all' || vehicle.type === typeFilter;
    return matchesStatus && matchesType;
  }) ?? [];

  // Chart data
  const vehicleStatusData = [
    { label: 'Active', value: vehicles?.filter(v => v.status === 'active')?.length ?? 0 },
    { label: 'Idle', value: vehicles?.filter(v => v.status === 'idle')?.length ?? 0 },
    { label: 'Maintenance', value: vehicles?.filter(v => v.status === 'maintenance')?.length ?? 0 },
    { label: 'Out of Service', value: vehicles?.filter(v => v.status === 'out-of-service')?.length ?? 0 },
  ];

  const fuelEfficiencyData = [
    { label: 'Mon', value: 7.2 },
    { label: 'Tue', value: 7.5 },
    { label: 'Wed', value: 7.1 },
    { label: 'Thu', value: 7.8 },
    { label: 'Fri', value: 7.3 },
    { label: 'Sat', value: 6.9 },
    { label: 'Sun', value: 7.4 },
  ];

  const maintenanceData = [
    { label: 'Good', value: vehicles?.filter(v => v.maintenanceStatus === 'good')?.length ?? 0 },
    { label: 'Due', value: vehicles?.filter(v => v.maintenanceStatus === 'due')?.length ?? 0 },
    { label: 'Overdue', value: vehicles?.filter(v => v.maintenanceStatus === 'overdue')?.length ?? 0 },
    { label: 'In Progress', value: vehicles?.filter(v => v.maintenanceStatus === 'in-progress')?.length ?? 0 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Fleet Management
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Monitor and manage your vehicle fleet
          </p>
        </div>
        
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
          <Plus size={20} />
          <span>Add Vehicle</span>
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {vehicles?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Vehicles</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {vehicles?.filter(v => v.status === 'active')?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Active</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {vehicles?.filter(v => v.maintenanceStatus === 'due' || v.maintenanceStatus === 'overdue')?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Maintenance Due</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {drivers?.filter(d => d.status === 'available')?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Available Drivers</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
        <div className="flex items-center space-x-4">
          <Filter size={20} className="text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="idle">Idle</option>
            <option value="maintenance">Maintenance</option>
            <option value="out-of-service">Out of Service</option>
          </select>
          
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          >
            <option value="all">All Types</option>
            <option value="truck">Truck</option>
            <option value="van">Van</option>
            <option value="trailer">Trailer</option>
            <option value="motorcycle">Motorcycle</option>
          </select>

          <div className="text-sm text-slate-600 dark:text-slate-400">
            Showing {filteredVehicles.length} of {vehicles?.length ?? 0} vehicles
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PerformanceChart
          title="Vehicle Status"
          type="pie"
          data={vehicleStatusData}
        />
        <PerformanceChart
          title="Fuel Efficiency (MPG)"
          type="line"
          data={fuelEfficiencyData}
        />
        <PerformanceChart
          title="Maintenance Status"
          type="bar"
          data={maintenanceData}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <FleetStatusCards
            vehicles={filteredVehicles}
            drivers={drivers}
            onVehicleUpdate={handleVehicleUpdate}
          />
        </div>

        <div>
          <MapPreview 
            shipments={shipments}
            vehicles={vehicles}
          />
        </div>
      </div>
    </div>
  );
}
