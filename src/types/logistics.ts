export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  coordinates: Coordinates;
}

export interface ContactInfo {
  phone: string;
  email: string;
  emergencyContact: string;
}

export interface Exception {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  resolved: boolean;
  assignedTo: string | null;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  status: 'pending' | 'in-transit' | 'delivered' | 'exception' | 'cancelled';
  origin: Address;
  destination: Address;
  estimatedDelivery: Date;
  actualDelivery: Date | null;
  carrier: string;
  weight: number;
  value: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  exceptions: Exception[];
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  type: 'truck' | 'van' | 'trailer' | 'motorcycle';
  status: 'active' | 'maintenance' | 'idle' | 'out-of-service';
  currentLocation: Coordinates;
  driverId: string;
  capacity: number;
  fuelLevel: number;
  maintenanceStatus: 'good' | 'due' | 'overdue' | 'in-progress';
  lastMaintenance: Date;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  status: 'available' | 'on-route' | 'off-duty' | 'break';
  currentVehicleId: string | null;
  hoursWorked: number;
  rating: number;
  contactInfo: ContactInfo;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  reorderLevel: number;
  location: string;
  lastUpdated: Date;
}

export interface Zone {
  id: string;
  name: string;
  type: 'storage' | 'loading' | 'staging' | 'cold' | 'hazmat';
  capacity: number;
  currentStock: number;
  items: InventoryItem[];
  temperature: number | null;
}

export interface Warehouse {
  id: string;
  name: string;
  location: Address;
  zones: Zone[];
  capacity: number;
  utilization: number;
  manager: string;
}

export interface Route {
  id: string;
  name: string;
  waypoints: Coordinates[];
  estimatedDuration: number;
  estimatedDistance: number;
  cost: number;
  optimized: boolean;
}

export interface KPIData {
  onTimeDelivery: number;
  totalShipments: number;
  activeVehicles: number;
  averageDeliveryTime: number;
  costPerMile: number;
  fuelEfficiency: number;
}
