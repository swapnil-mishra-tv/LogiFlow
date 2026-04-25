import { useState } from 'react';
import { Package, Clock, Truck, CheckCircle, AlertTriangle } from 'lucide-react';
import type { Shipment } from '../types/logistics';
import { formatDate, getPriorityColor } from '../utils/formatters';

interface ShipmentStatusBoardProps {
  shipments: Shipment[];
  onStatusChange: (shipmentId: string, newStatus: Shipment['status']) => void;
}

const statusColumns = [
  { status: 'pending' as const, label: 'Pending', icon: Clock, color: 'blue' },
  { status: 'in-transit' as const, label: 'In Transit', icon: Truck, color: 'yellow' },
  { status: 'delivered' as const, label: 'Delivered', icon: CheckCircle, color: 'green' },
  { status: 'exception' as const, label: 'Exceptions', icon: AlertTriangle, color: 'red' },
];

export function ShipmentStatusBoard({ shipments, onStatusChange }: ShipmentStatusBoardProps) {
  const [selectedShipment, setSelectedShipment] = useState<string | null>(null);

  const getShipmentsByStatus = (status: Shipment['status']) => {
    return shipments?.filter((shipment) => shipment.status === status) ?? [];
  };

  const handleStatusChange = (shipmentId: string, newStatus: Shipment['status']) => {
    onStatusChange(shipmentId, newStatus);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {statusColumns.map((column) => {
        const Icon = column.icon;
        const columnShipments = getShipmentsByStatus(column.status);

        return (
          <div key={column.status} className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center space-x-2">
                <Icon
                  size={20}
                  className={`
                    ${
                      column.color === 'blue'
                        ? 'text-blue-600 dark:text-blue-400'
                        : column.color === 'yellow'
                        ? 'text-yellow-600 dark:text-yellow-400'
                        : column.color === 'green'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }
                  `}
                />
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {column.label}
                </h3>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  ({columnShipments?.length ?? 0})
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              {columnShipments?.map((shipment) => (
                <div
                  key={shipment.id}
                  className={`
                    p-3 rounded-lg border cursor-pointer transition-all
                    ${
                      selectedShipment === shipment.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                    }
                  `}
                  onClick={() => setSelectedShipment(selectedShipment === shipment.id ? null : shipment.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Package size={16} className="text-slate-400" />
                        <span className="font-medium text-sm text-slate-900 dark:text-white">
                          {shipment.trackingNumber}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {shipment.origin.city} → {shipment.destination.city}
                      </div>
                      <div className="mt-2 flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(shipment.priority)}`}>
                          {shipment.priority}
                        </span>
                        {shipment.exceptions?.length > 0 && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                            {shipment.exceptions.length} issue{shipment.exceptions.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        ETA: {formatDate(shipment.estimatedDelivery)}
                      </div>
                    </div>
                  </div>

                  {selectedShipment === shipment.id && (
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600">
                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                        <div>Weight: {shipment.weight} lbs</div>
                        <div>Value: ${shipment.value.toLocaleString()}</div>
                        <div>Carrier: {shipment.carrier}</div>
                      </div>
                      
                      {column.status !== 'delivered' && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {statusColumns
                            .filter((col) => col.status !== shipment.status)
                            .map((targetColumn) => (
                              <button
                                key={targetColumn.status}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(shipment.id, targetColumn.status);
                                }}
                                className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded transition-colors"
                              >
                                Move to {targetColumn.label}
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )) ?? null}

              {columnShipments?.length === 0 && (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                  <Icon size={32} className="mx-auto mb-2 opacity-50" />
                  <div className="text-sm">No shipments</div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
