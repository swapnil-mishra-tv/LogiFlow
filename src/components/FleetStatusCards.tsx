import { useState } from 'react';
import { Truck, User, Fuel, Wrench, MapPin, Clock } from 'lucide-react';
import type { Vehicle, Driver } from '../types/logistics';
import { getStatusColor, formatDate } from '../utils/formatters';

interface FleetStatusCardsProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  onVehicleUpdate: (vehicleId: string, updates: Partial<Vehicle>) => void;
}

export function FleetStatusCards({ vehicles, drivers, onVehicleUpdate }: FleetStatusCardsProps) {
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);

  const getDriverForVehicle = (vehicleId: string) => {
    return drivers?.find((driver) => driver.currentVehicleId === vehicleId);
  };

  const handleStatusChange = (vehicleId: string, newStatus: Vehicle['status']) => {
    onVehicleUpdate(vehicleId, { status: newStatus });
  };

  const getMaintenanceColor = (status: string) => {
    switch (status) {
      case 'good':
        return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20';
      case 'due':
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20';
      case 'overdue':
        return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
      case 'in-progress':
        return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20';
      default:
        return 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-900/20';
    }
  };

  const getFuelColor = (level: number) => {
    if (level > 50) return 'text-green-600 dark:text-green-400';
    if (level > 25) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {vehicles?.map((vehicle) => {
        const driver = getDriverForVehicle(vehicle.id);

        return (
          <div
            key={vehicle.id}
            className={`
              bg-white dark:bg-slate-800 rounded-lg border p-6 cursor-pointer transition-all
              ${
                selectedVehicle === vehicle.id
                  ? 'border-blue-500 shadow-lg'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }
            `}
            onClick={() => setSelectedVehicle(selectedVehicle === vehicle.id ? null : vehicle.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <Truck size={24} className="text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {vehicle.plateNumber}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">
                    {vehicle.type}
                  </p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(vehicle.status)}`}>
                {vehicle.status}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {/* Driver Info */}
              {driver && (
                <div className="flex items-center space-x-2">
                  <User size={16} className="text-slate-400" />
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    {driver.name}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(driver.status)}`}>
                    {driver.status}
                  </span>
                </div>
              )}

              {/* Fuel Level */}
              <div className="flex items-center space-x-2">
                <Fuel size={16} className="text-slate-400" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Fuel</span>
                    <span className={`text-sm font-medium ${getFuelColor(vehicle.fuelLevel)}`}>
                      {vehicle.fuelLevel}%
                    </span>
                  </div>
                  <div className="mt-1 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        vehicle.fuelLevel > 50
                          ? 'bg-green-500'
                          : vehicle.fuelLevel > 25
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${vehicle.fuelLevel}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Maintenance Status */}
              <div className="flex items-center space-x-2">
                <Wrench size={16} className="text-slate-400" />
                <span className="text-sm text-slate-600 dark:text-slate-400">Maintenance:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMaintenanceColor(vehicle.maintenanceStatus)}`}>
                  {vehicle.maintenanceStatus}
                </span>
              </div>

              {/* Location */}
              <div className="flex items-center space-x-2">
                <MapPin size={16} className="text-slate-400" />
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {vehicle.currentLocation.latitude.toFixed(4)}, {vehicle.currentLocation.longitude.toFixed(4)}
                </span>
              </div>

              {/* Last Maintenance */}
              <div className="flex items-center space-x-2">
                <Clock size={16} className="text-slate-400" />
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  Last service: {formatDate(vehicle.lastMaintenance)}
                </span>
              </div>
            </div>

            {selectedVehicle === vehicle.id && (
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    Quick Actions
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vehicle.status !== 'maintenance' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(vehicle.id, 'maintenance');
                        }}
                        className="px-3 py-1 text-xs bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900/20 dark:hover:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded transition-colors"
                      >
                        Schedule Maintenance
                      </button>
                    )}
                    {vehicle.status === 'idle' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(vehicle.id, 'active');
                        }}
                        className="px-3 py-1 text-xs bg-green-100 hover:bg-green-200 dark:bg-green-900/20 dark:hover:bg-green-900/30 text-green-700 dark:text-green-400 rounded transition-colors"
                      >
                        Activate
                      </button>
                    )}
                    {vehicle.status === 'active' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(vehicle.id, 'idle');
                        }}
                        className="px-3 py-1 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded transition-colors"
                      >
                        Set Idle
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  <div>Capacity: {vehicle.capacity.toLocaleString()} lbs</div>
                  {driver && (
                    <div className="mt-1">
                      Driver Hours: {driver.hoursWorked}/11 hrs
                      <div className="mt-1 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1">
                        <div
                          className={`h-1 rounded-full ${
                            driver.hoursWorked < 8
                              ? 'bg-green-500'
                              : driver.hoursWorked < 10
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${(driver.hoursWorked / 11) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      }) ?? null}

      {vehicles?.length === 0 && (
        <div className="col-span-full text-center py-12 text-slate-500 dark:text-slate-400">
          <Truck size={48} className="mx-auto mb-4 opacity-50" />
          <div>No vehicles available</div>
        </div>
      )}
    </div>
  );
}
