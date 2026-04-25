import { useState } from 'react';
import { AlertTriangle, Clock, MapPin, CheckCircle, User } from 'lucide-react';
import type { Exception, Shipment } from '../types/logistics';
import { formatDateTime } from '../utils/formatters';

interface ExceptionsPanelProps {
  exceptions: Exception[];
  shipments: Shipment[];
  onResolveException: (exceptionId: string) => void;
  onAssignException: (exceptionId: string, assignedTo: string) => void;
}

export function ExceptionsPanel({ exceptions, shipments, onResolveException, onAssignException }: ExceptionsPanelProps) {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showResolved, setShowResolved] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'high':
        return 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'low':
        return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
      default:
        return 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'delay':
        return <Clock size={16} />;
      case 'route deviation':
        return <MapPin size={16} />;
      case 'damage':
        return <AlertTriangle size={16} />;
      default:
        return <AlertTriangle size={16} />;
    }
  };

  const getShipmentForException = (exceptionId: string) => {
    return shipments?.find(shipment => 
      shipment.exceptions?.some(exc => exc.id === exceptionId)
    );
  };

  const filteredExceptions = exceptions
    ?.filter(exception => {
      const matchesSeverity = selectedSeverity === 'all' || exception.severity === selectedSeverity;
      const matchesType = selectedType === 'all' || exception.type === selectedType;
      const matchesResolved = showResolved || !exception.resolved;
      
      return matchesSeverity && matchesType && matchesResolved;
    })
    ?.sort((a, b) => {
      // Sort by severity (critical first), then by timestamp (newest first)
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      const aSeverity = severityOrder[a.severity as keyof typeof severityOrder] ?? 4;
      const bSeverity = severityOrder[b.severity as keyof typeof severityOrder] ?? 4;
      
      if (aSeverity !== bSeverity) {
        return aSeverity - bSeverity;
      }
      
      return b.timestamp.getTime() - a.timestamp.getTime();
    }) ?? [];

  const unresolvedCount = exceptions?.filter(exc => !exc.resolved)?.length ?? 0;
  const criticalCount = exceptions?.filter(exc => exc.severity === 'critical' && !exc.resolved)?.length ?? 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle size={20} className="text-red-600 dark:text-red-400" />
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Exceptions
            </h3>
            {unresolvedCount > 0 && (
              <span className="px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-medium rounded-full">
                {unresolvedCount} active
              </span>
            )}
            {criticalCount > 0 && (
              <span className="px-2 py-1 bg-red-600 text-white text-xs font-medium rounded-full animate-pulse">
                {criticalCount} critical
              </span>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
          >
            <option value="all">All Types</option>
            <option value="Delay">Delay</option>
            <option value="Route Deviation">Route Deviation</option>
            <option value="Damage">Damage</option>
            <option value="Weather">Weather</option>
            <option value="Mechanical">Mechanical</option>
          </select>

          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600"
            />
            <span className="text-sm text-slate-600 dark:text-slate-400">Show resolved</span>
          </label>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {filteredExceptions.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {filteredExceptions.map((exception) => {
              const shipment = getShipmentForException(exception.id);
              
              return (
                <div
                  key={exception.id}
                  className={`p-4 border-l-4 ${getSeverityColor(exception.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(exception.type)}
                        <span className="font-medium text-slate-900 dark:text-white">
                          {exception.type}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(exception.severity)}`}>
                          {exception.severity}
                        </span>
                        {exception.resolved && (
                          <span className="flex items-center space-x-1 text-green-600 dark:text-green-400">
                            <CheckCircle size={14} />
                            <span className="text-xs">Resolved</span>
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        {exception.description}
                      </p>

                      {shipment && (
                        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          Shipment: {shipment.trackingNumber} ({shipment.origin.city} → {shipment.destination.city})
                        </div>
                      )}

                      <div className="mt-2 flex items-center space-x-4 text-xs text-slate-500 dark:text-slate-400">
                        <span>{formatDateTime(exception.timestamp)}</span>
                        {exception.assignedTo && (
                          <span className="flex items-center space-x-1">
                            <User size={12} />
                            <span>Assigned to {exception.assignedTo}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {!exception.resolved && (
                      <div className="flex items-center space-x-2 ml-4">
                        {!exception.assignedTo && (
                          <button
                            onClick={() => onAssignException(exception.id, 'dispatcher-1')}
                            className="px-3 py-1 text-xs bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded transition-colors"
                          >
                            Assign
                          </button>
                        )}
                        <button
                          onClick={() => onResolveException(exception.id)}
                          className="px-3 py-1 text-xs bg-green-100 hover:bg-green-200 dark:bg-green-900/20 dark:hover:bg-green-900/30 text-green-700 dark:text-green-400 rounded transition-colors"
                        >
                          Resolve
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400">
            {showResolved ? (
              <div>
                <CheckCircle size={32} className="mx-auto mb-2 opacity-50" />
                <div>No exceptions match your filters</div>
              </div>
            ) : (
              <div>
                <CheckCircle size={32} className="mx-auto mb-2 text-green-500 opacity-50" />
                <div>No active exceptions</div>
                <div className="text-sm mt-1">All systems operating normally</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Summary */}
      {exceptions && exceptions.length > 0 && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-red-600 dark:text-red-400">
                {exceptions.filter(exc => exc.severity === 'critical' && !exc.resolved).length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Critical</div>
            </div>
            <div>
              <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                {exceptions.filter(exc => exc.severity === 'high' && !exc.resolved).length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">High</div>
            </div>
            <div>
              <div className="text-lg font-bold text-yellow-600 dark:text-yellow-400">
                {exceptions.filter(exc => exc.severity === 'medium' && !exc.resolved).length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Medium</div>
            </div>
            <div>
              <div className="text-lg font-bold text-green-600 dark:text-green-400">
                {exceptions.filter(exc => exc.resolved).length}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Resolved</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
