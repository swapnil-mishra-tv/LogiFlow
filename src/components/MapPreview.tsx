import { useState } from 'react';
import { MapPin, Navigation, Truck, Package } from 'lucide-react';
import type { Shipment, Vehicle } from '../types/logistics';

interface MapPreviewProps {
  shipments: Shipment[];
  vehicles: Vehicle[];
}

export function MapPreview({ shipments, vehicles }: MapPreviewProps) {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  // Mock map data - in a real app, this would integrate with a mapping service
  const mapLocations = [
    ...shipments?.map((shipment) => ({
      id: `shipment-${shipment.id}`,
      type: 'shipment' as const,
      name: shipment.trackingNumber,
      coordinates: shipment.destination.coordinates,
      status: shipment.status,
      details: `${shipment.origin.city} → ${shipment.destination.city}`,
    })) ?? [],
    ...vehicles?.map((vehicle) => ({
      id: `vehicle-${vehicle.id}`,
      type: 'vehicle' as const,
      name: vehicle.plateNumber,
      coordinates: vehicle.currentLocation,
      status: vehicle.status,
      details: `${vehicle.type} - ${vehicle.status}`,
    })) ?? [],
  ];

  const getLocationIcon = (type: string, status: string) => {
    if (type === 'vehicle') {
      return <Truck size={16} className="text-blue-600 dark:text-blue-400" />;
    }
    
    switch (status) {
      case 'delivered':
        return <Package size={16} className="text-green-600 dark:text-green-400" />;
      case 'in-transit':
        return <Navigation size={16} className="text-yellow-600 dark:text-yellow-400" />;
      default:
        return <MapPin size={16} className="text-slate-600 dark:text-slate-400" />;
    }
  };

  const getLocationColor = (type: string, status: string) => {
    if (type === 'vehicle') {
      return 'border-blue-500 bg-blue-100 dark:bg-blue-900/20';
    }
    
    switch (status) {
      case 'delivered':
        return 'border-green-500 bg-green-100 dark:bg-green-900/20';
      case 'in-transit':
        return 'border-yellow-500 bg-yellow-100 dark:bg-yellow-900/20';
      case 'exception':
        return 'border-red-500 bg-red-100 dark:bg-red-900/20';
      default:
        return 'border-slate-500 bg-slate-100 dark:bg-slate-900/20';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-900 dark:text-white">Live Map</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Real-time tracking of shipments and vehicles
        </p>
      </div>

      <div className="relative">
        {/* Mock map background */}
        <div className="h-96 bg-gradient-to-br from-blue-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 relative overflow-hidden">
          {/* Grid pattern to simulate map */}
          <div className="absolute inset-0 opacity-20">
            <div className="grid grid-cols-8 grid-rows-6 h-full">
              {Array.from({ length: 48 }).map((_, i) => (
                <div key={i} className="border border-slate-300 dark:border-slate-600" />
              ))}
            </div>
          </div>

          {/* Location markers */}
          {mapLocations.map((location, index) => (
            <div
              key={location.id}
              className={`
                absolute w-8 h-8 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all transform hover:scale-110
                ${getLocationColor(location.type, location.status)}
                ${selectedLocation === location.id ? 'scale-125 shadow-lg' : ''}
              `}
              style={{
                left: `${20 + (index % 6) * 12}%`,
                top: `${15 + Math.floor(index / 6) * 20}%`,
              }}
              onClick={() => setSelectedLocation(selectedLocation === location.id ? null : location.id)}
            >
              {getLocationIcon(location.type, location.status)}
            </div>
          ))}

          {/* Route lines (mock) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <pattern id="dashed" patternUnits="userSpaceOnUse" width="8" height="8">
                <path d="M0,4 L8,4" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" />
              </pattern>
            </defs>
            {mapLocations.slice(0, 3).map((_, index) => (
              <line
                key={index}
                x1={`${25 + index * 15}%`}
                y1={`${20 + index * 10}%`}
                x2={`${40 + index * 15}%`}
                y2={`${35 + index * 10}%`}
                stroke="url(#dashed)"
                strokeWidth="2"
                className="text-blue-400 dark:text-blue-500 opacity-60"
              />
            ))}
          </svg>
        </div>

        {/* Location details panel */}
        {selectedLocation && (
          <div className="absolute bottom-4 left-4 right-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 shadow-lg">
            {(() => {
              const location = mapLocations.find((loc) => loc.id === selectedLocation);
              if (!location) return null;

              return (
                <div>
                  <div className="flex items-center space-x-2">
                    {getLocationIcon(location.type, location.status)}
                    <span className="font-medium text-slate-900 dark:text-white">
                      {location.name}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLocationColor(location.type, location.status).replace('border-', 'text-').replace('bg-', 'bg-')}`}>
                      {location.status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {location.details}
                  </div>
                  <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {location.coordinates.latitude.toFixed(4)}, {location.coordinates.longitude.toFixed(4)}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full border-2 border-blue-500 bg-blue-100 dark:bg-blue-900/20" />
            <span className="text-slate-600 dark:text-slate-400">Vehicles</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full border-2 border-green-500 bg-green-100 dark:bg-green-900/20" />
            <span className="text-slate-600 dark:text-slate-400">Delivered</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full border-2 border-yellow-500 bg-yellow-100 dark:bg-yellow-900/20" />
            <span className="text-slate-600 dark:text-slate-400">In Transit</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full border-2 border-red-500 bg-red-100 dark:bg-red-900/20" />
            <span className="text-slate-600 dark:text-slate-400">Exceptions</span>
          </div>
        </div>
      </div>
    </div>
  );
}
