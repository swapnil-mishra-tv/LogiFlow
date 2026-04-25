import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { ShipmentTable } from '../components/ShipmentTable';
import { ShipmentStatusBoard } from '../components/ShipmentStatusBoard';
import { MapPreview } from '../components/MapPreview';
import { mockShipments, mockVehicles } from '../data/mockData';
import { getList, setItem } from '../services/localStorage';
import type { Shipment, Vehicle } from '../types/logistics';

export function Shipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');

  useEffect(() => {
    // Load data from localStorage or use mock data
    const storedShipments = getList<Shipment>('shipments');
    const storedVehicles = getList<Vehicle>('vehicles');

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
      setItem('shipments', mockShipments);
    }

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
  }, []);

  const handleShipmentUpdate = (shipmentId: string, updates: Partial<Shipment>) => {
    setShipments(prev => {
      const updated = prev.map(shipment => 
        shipment.id === shipmentId ? { ...shipment, ...updates } : shipment
      );
      setItem('shipments', updated);
      return updated;
    });
  };

  const handleShipmentDelete = (shipmentId: string) => {
    setShipments(prev => {
      const updated = prev.filter(shipment => shipment.id !== shipmentId);
      setItem('shipments', updated);
      return updated;
    });
  };

  const handleStatusChange = (shipmentId: string, newStatus: Shipment['status']) => {
    handleShipmentUpdate(shipmentId, { 
      status: newStatus,
      actualDelivery: newStatus === 'delivered' ? new Date() : undefined
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Shipments
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Track and manage all shipments
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                viewMode === 'board'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Board
            </button>
          </div>

          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            <Plus size={20} />
            <span>New Shipment</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {shipments?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Shipments</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            {shipments?.filter(s => s.status === 'in-transit')?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">In Transit</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {shipments?.filter(s => s.status === 'delivered')?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Delivered</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {shipments?.filter(s => s.status === 'exception')?.length ?? 0}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Exceptions</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          {viewMode === 'table' ? (
            <ShipmentTable
              shipments={shipments}
              onShipmentUpdate={handleShipmentUpdate}
              onShipmentDelete={handleShipmentDelete}
            />
          ) : (
            <ShipmentStatusBoard
              shipments={shipments}
              onStatusChange={handleStatusChange}
            />
          )}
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
