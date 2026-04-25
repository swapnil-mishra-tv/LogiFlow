import { useState } from 'react';
import { Search, Filter, Download, Eye, Edit, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import type { Shipment } from '../types/logistics';
import { formatDate, formatCurrency, formatWeight, getStatusColor, getPriorityColor } from '../utils/formatters';

interface ShipmentTableProps {
  shipments: Shipment[];
  onShipmentUpdate: (shipmentId: string, updates: Partial<Shipment>) => void;
  onShipmentDelete: (shipmentId: string) => void;
}

type SortField = 'trackingNumber' | 'status' | 'priority' | 'estimatedDelivery' | 'value' | 'weight';
type SortDirection = 'asc' | 'desc';

export function ShipmentTable({ shipments, onShipmentUpdate, onShipmentDelete }: ShipmentTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('estimatedDelivery');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedShipments, setSelectedShipments] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = () => {
    if (selectedShipments.length === filteredShipments.length) {
      setSelectedShipments([]);
    } else {
      setSelectedShipments(filteredShipments.map(s => s.id));
    }
  };

  const handleSelectShipment = (shipmentId: string) => {
    setSelectedShipments(prev => 
      prev.includes(shipmentId)
        ? prev.filter(id => id !== shipmentId)
        : [...prev, shipmentId]
    );
  };

  const handleBulkStatusUpdate = (newStatus: Shipment['status']) => {
    selectedShipments.forEach(shipmentId => {
      onShipmentUpdate(shipmentId, { status: newStatus });
    });
    setSelectedShipments([]);
  };

  const handleExport = () => {
    const csvContent = [
      ['Tracking Number', 'Status', 'Priority', 'Origin', 'Destination', 'Estimated Delivery', 'Weight', 'Value', 'Carrier'].join(','),
      ...filteredShipments.map(shipment => [
        shipment.trackingNumber,
        shipment.status,
        shipment.priority,
        `"${shipment.origin.city}, ${shipment.origin.state}"`,
        `"${shipment.destination.city}, ${shipment.destination.state}"`,
        formatDate(shipment.estimatedDelivery),
        shipment.weight,
        shipment.value,
        shipment.carrier
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shipments.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter and sort shipments
  const filteredShipments = shipments
    ?.filter(shipment => {
      const matchesSearch = searchQuery === '' || 
        shipment.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shipment.origin.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shipment.destination.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shipment.carrier.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || shipment.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || shipment.priority === priorityFilter;
      
      return matchesSearch && matchesStatus && matchesPriority;
    })
    ?.sort((a, b) => {
      let aValue: string | number | Date;
      let bValue: string | number | Date;

      switch (sortField) {
        case 'trackingNumber':
          aValue = a.trackingNumber;
          bValue = b.trackingNumber;
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        case 'priority':
          aValue = a.priority;
          bValue = b.priority;
          break;
        case 'estimatedDelivery':
          aValue = a.estimatedDelivery;
          bValue = b.estimatedDelivery;
          break;
        case 'value':
          aValue = a.value;
          bValue = b.value;
          break;
        case 'weight':
          aValue = a.weight;
          bValue = b.weight;
          break;
        default:
          aValue = a.trackingNumber;
          bValue = b.trackingNumber;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    }) ?? [];

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? 
      <ChevronUp size={16} className="text-blue-600 dark:text-blue-400" /> : 
      <ChevronDown size={16} className="text-blue-600 dark:text-blue-400" />;
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Shipments ({filteredShipments.length})
          </h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Filter size={20} />
            </button>
            <button
              onClick={handleExport}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Download size={20} />
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mt-4 space-y-4">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search shipments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
            />
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in-transit">In Transit</option>
                <option value="delivered">Delivered</option>
                <option value="exception">Exception</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        {selectedShipments.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-700 dark:text-blue-400">
                {selectedShipments.length} shipment{selectedShipments.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleBulkStatusUpdate('in-transit')}
                  className="px-3 py-1 text-xs bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900/20 dark:hover:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded"
                >
                  Mark In Transit
                </button>
                <button
                  onClick={() => handleBulkStatusUpdate('delivered')}
                  className="px-3 py-1 text-xs bg-green-100 hover:bg-green-200 dark:bg-green-900/20 dark:hover:bg-green-900/30 text-green-700 dark:text-green-400 rounded"
                >
                  Mark Delivered
                </button>
                <button
                  onClick={() => setSelectedShipments([])}
                  className="px-3 py-1 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 dark:bg-slate-900/50">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedShipments.length === filteredShipments.length && filteredShipments.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-slate-300 dark:border-slate-600"
                />
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-300"
                onClick={() => handleSort('trackingNumber')}
              >
                <div className="flex items-center space-x-1">
                  <span>Tracking</span>
                  <SortIcon field="trackingNumber" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-300"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center space-x-1">
                  <span>Status</span>
                  <SortIcon field="status" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-300"
                onClick={() => handleSort('priority')}
              >
                <div className="flex items-center space-x-1">
                  <span>Priority</span>
                  <SortIcon field="priority" />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Route
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-300"
                onClick={() => handleSort('estimatedDelivery')}
              >
                <div className="flex items-center space-x-1">
                  <span>ETA</span>
                  <SortIcon field="estimatedDelivery" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-300"
                onClick={() => handleSort('weight')}
              >
                <div className="flex items-center space-x-1">
                  <span>Weight</span>
                  <SortIcon field="weight" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-700 dark:hover:text-slate-300"
                onClick={() => handleSort('value')}
              >
                <div className="flex items-center space-x-1">
                  <span>Value</span>
                  <SortIcon field="value" />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {filteredShipments.map((shipment) => (
              <tr key={shipment.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="px-4 py-4">
                  <input
                    type="checkbox"
                    checked={selectedShipments.includes(shipment.id)}
                    onChange={() => handleSelectShipment(shipment.id)}
                    className="rounded border-slate-300 dark:border-slate-600"
                  />
                </td>
                <td className="px-4 py-4">
                  <div className="font-medium text-slate-900 dark:text-white">
                    {shipment.trackingNumber}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    {shipment.carrier}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(shipment.status)}`}>
                    {shipment.status}
                  </span>
                  {shipment.exceptions?.length > 0 && (
                    <div className="mt-1">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                        {shipment.exceptions.length} issue{shipment.exceptions.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(shipment.priority)}`}>
                    {shipment.priority}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="text-sm text-slate-900 dark:text-white">
                    {shipment.origin.city}, {shipment.origin.state}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    → {shipment.destination.city}, {shipment.destination.state}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="text-sm text-slate-900 dark:text-white">
                    {formatDate(shipment.estimatedDelivery)}
                  </div>
                  {shipment.actualDelivery && (
                    <div className="text-sm text-green-600 dark:text-green-400">
                      Delivered: {formatDate(shipment.actualDelivery)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-4 text-sm text-slate-900 dark:text-white">
                  {formatWeight(shipment.weight)}
                </td>
                <td className="px-4 py-4 text-sm text-slate-900 dark:text-white">
                  {formatCurrency(shipment.value)}
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center space-x-2">
                    <button className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">
                      <Eye size={16} />
                    </button>
                    <button className="p-1 text-slate-400 hover:text-green-600 dark:hover:text-green-400">
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => onShipmentDelete(shipment.id)}
                      className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredShipments.length === 0 && (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            <div className="text-lg font-medium">No shipments found</div>
            <div className="text-sm">Try adjusting your search or filter criteria</div>
          </div>
        )}
      </div>
    </div>
  );
}
