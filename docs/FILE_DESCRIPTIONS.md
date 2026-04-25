# File Descriptions

## `src/App.tsx`
Main application component with routing and layout structure for the LogiFlow logistics dashboard.

## `src/types/logistics.ts`
Type definitions for logistics domain models including shipments, vehicles, drivers, and warehouse data.

## `src/utils/formatters.ts`
Utility functions for formatting dates, numbers, and other data for display in the UI.

## `src/hooks/useLocalStorage.ts`
Custom hook for managing localStorage operations with type safety and automatic serialization.

## `src/data/mockData.ts`
Mock data for development and testing including sample shipments, vehicles, drivers, and warehouse information.

## `src/components/SidebarNav.tsx`
Main navigation sidebar with menu items, logo, and responsive mobile toggle functionality.

## `src/components/KPIStatRow.tsx`
Key performance indicator cards displaying logistics metrics like delivery rates and performance stats.

## `src/components/ShipmentStatusBoard.tsx`
Kanban-style board showing shipments organized by status lanes with drag-and-drop functionality.

## `src/components/FleetStatusCards.tsx`
Grid of cards displaying vehicle status, driver information, and maintenance alerts for fleet management.

## `src/components/MapPreview.tsx`
Interactive map component showing shipment locations, routes, and delivery zones with location markers.

## `src/components/WarehouseZoneMap.tsx`
Visual warehouse layout showing zone occupancy, inventory levels, and storage capacity with interactive zone selection.

## `src/components/PerformanceChart.tsx`
Chart component displaying performance metrics, delivery trends, and cost analysis with interactive data visualization.

## `src/components/ShipmentTable.tsx`
Detailed table of shipments with filtering, sorting, search functionality, and bulk action capabilities.

## `src/components/ExceptionsPanel.tsx`
Alert panel displaying delayed shipments, route deviations, and operational issues with resolution tracking.

## `src/components/InventoryAlerts.tsx`
Component showing reorder alerts and low stock notifications with action buttons for inventory management.

## `src/pages/Dashboard.tsx`
Main dashboard page displaying KPIs, shipment overview, fleet status, and key logistics metrics.

## `src/pages/Shipments.tsx`
Shipments page with detailed table view, filtering, and shipment management functionality.

## `src/pages/Fleet.tsx`
Fleet management page showing vehicle status, driver assignments, and maintenance tracking.

## `src/pages/Warehouse.tsx`
Warehouse operations page with zone maps, inventory levels, and reorder alerts management.

## `src/types/analytics.ts`
Type definitions for analytics data including performance trends, cost analysis, and operational insights.

## `src/data/mockAnalyticsData.ts`
Mock data file providing sample analytics data for performance trends, cost analysis, operational metrics, and insights with proper TypeScript typing.

## `src/components/AnalyticsChart.tsx`
Flexible chart component supporting line, bar, and area chart types with interactive features, trend indicators, and customizable styling.

## `src/components/CostAnalysisCard.tsx`
Component displaying cost analysis with breakdown visualization, supporting both pie chart and bar chart views with trend indicators.

## `src/components/PerformanceTrends.tsx`
Component displaying performance trend cards with metrics, values, and trend indicators for key logistics KPIs.

## `src/components/OperationalInsights.tsx`
Component displaying operational insights and metrics with filtering capabilities, showing opportunities, risks, achievements, and alerts.

## `src/pages/Analytics.tsx`
Main Analytics page component with performance trends, cost analysis, and operational insights dashboard.
