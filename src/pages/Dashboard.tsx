import { useState, useEffect } from 'react';
import { KPIStatRow } from '../components/KPIStatRow';
import { ShipmentStatusBoard } from '../components/ShipmentStatusBoard';
import { FleetStatusCards } from '../components/FleetStatusCards';
import { MapPreview } from '../components/MapPreview';
import { PerformanceChart } from '../components/PerformanceChart';
import { ExceptionsPanel } from '../components/ExceptionsPanel';
import { mockShipments, mockVehicles, mockDrivers, mockKPIData, mockExceptions } from '../data/mockData';
import { getList, setItem } from '../services/localStorage';
import type { Shipment, Vehicle, Driver, Exception } from '../types/logistics';

export function Dashboard() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [exceptions, setExceptions] = useState<Exception[]>([]);

  useEffect(() => {
    // Load data from localStorage or use mock data
    const storedShipments = getList<Shipment>('shipments');
    const storedVehicles = getList<Vehicle>('vehicles');
    const storedDrivers = getList<Driver>('drivers');
    const storedExceptions = getList<Exception>('exceptions');

    if (storedShipments?.length > 0) {
      // Convert date strings back to Date objects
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

    if (storedDrivers?.length > 0) {
      setDrivers(storedDrivers);
    } else {
      setDrivers(mockDrivers);
      setItem('drivers', mockDrivers);
    }

    if (storedExceptions?.length > 0) {
      const exceptionsWithDates = storedExceptions.map(exception => ({
        ...exception,
        timestamp: new Date(exception.timestamp)
      }));
      setExceptions(exceptionsWithDates);
    } else {
      setExceptions(mockExceptions);
      setItem('exceptions', mockExceptions);
    }
  }, []);

  const handleShipmentStatusChange = (shipmentId: string, newStatus: Shipment['status']) => {
    setShipments(prev => {
      const updated = prev.map(shipment => 
        shipment.id === shipmentId 
          ? { 
              ...shipment, 
              status: newStatus,
              actualDelivery: newStatus === 'delivered' ? new Date() : shipment.actualDelivery
            }
          : shipment
      );
      setItem('shipments', updated);
      return updated;
    });
  };

  const handleVehicleUpdate = (vehicleId: string, updates: Partial<Vehicle>) => {
    setVehicles(prev => {
      const updated = prev.map(vehicle => 
        vehicle.id === vehicleId ? { ...vehicle, ...updates } : vehicle
      );
      setItem('vehicles', updated);
      return updated;
    });
  };

  const handleResolveException = (exceptionId: string) => {
    setExceptions(prev => {
      const updated = prev.map(exception => 
        exception.id === exceptionId ? { ...exception, resolved: true } : exception
      );
      setItem('exceptions', updated);
      return updated;
    });

    // Also update the exception in shipments
    setShipments(prev => {
      const updated = prev.map(shipment => ({
        ...shipment,
        exceptions: shipment.exceptions?.map(exc => 
          exc.id === exceptionId ? { ...exc, resolved: true } : exc
        ) ?? []
      }));
      setItem('shipments', updated);
      return updated;
    });
  };

  const handleAssignException = (exceptionId: string, assignedTo: string) => {
    setExceptions(prev => {
      const updated = prev.map(exception => 
        exception.id === exceptionId ? { ...exception, assignedTo } : exception
      );
      setItem('exceptions', updated);
      return updated;
    });
  };

  // Performance chart data
  const deliveryPerformanceData = [
    { label: 'Mon', value: 94 },
    { label: 'Tue', value: 96 },
    { label: 'Wed', value: 92 },
    { label: 'Thu', value: 98 },
    { label: 'Fri', value: 95 },
    { label: 'Sat', value: 89 },
    { label: 'Sun', value: 91 },
  ];

  const shipmentVolumeData = [
    { label: 'Pending', value: shipments?.filter(s => s.status === 'pending')?.length ?? 0 },
    { label: 'In Transit', value: shipments?.filter(s => s.status === 'in-transit')?.length ?? 0 },
    { label: 'Delivered', value: shipments?.filter(s => s.status === 'delivered')?.length ?? 0 },
    { label: 'Exceptions', value: shipments?.filter(s => s.status === 'exception')?.length ?? 0 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Logistics Dashboard
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Real-time overview of your logistics operations
        </p>
      </div>

      {/* KPI Stats */}
      <KPIStatRow data={mockKPIData} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Shipments */}
        <div className="lg:col-span-2 space-y-6">
          <ShipmentStatusBoard 
            shipments={shipments}
            onStatusChange={handleShipmentStatusChange}
          />
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <PerformanceChart
              title="Delivery Performance"
              type="line"
              data={deliveryPerformanceData}
              timeframe="Last 7 days"
            />
            <PerformanceChart
              title="Shipment Volume"
              type="pie"
              data={shipmentVolumeData}
            />
          </div>
        </div>

        {/* Right Column - Fleet & Alerts */}
        <div className="space-y-6">
          <ExceptionsPanel
            exceptions={exceptions}
            shipments={shipments}
            onResolveException={handleResolveException}
            onAssignException={handleAssignException}
          />
          
          <MapPreview 
            shipments={shipments}
            vehicles={vehicles}
          />
        </div>
      </div>

      {/* Fleet Status */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Fleet Status
        </h2>
        <FleetStatusCards
          vehicles={vehicles}
          drivers={drivers}
          onVehicleUpdate={handleVehicleUpdate}
        />
      </div>
    </div>
  );
}
