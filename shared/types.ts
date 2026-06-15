export type ServerStatus = 'running' | 'warning' | 'critical' | 'offline';
export type ServerType = 'server' | 'application';
export type MetricType = 'cpu' | 'memory' | 'disk' | 'network';
export type AlertLevel = 'info' | 'warning' | 'critical';
export type AlertStatus = 'pending' | 'processing' | 'resolved' | 'ignored';
export type ScalingStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'implemented';
export type Priority = 'high' | 'medium' | 'low';
export type POStatus = 'draft' | 'ordered' | 'delivering' | 'delivered' | 'completed' | 'cancelled';
export type SupplierStatus = 'active' | 'inactive';

export interface Server {
  id: string;
  name: string;
  ip: string;
  type: ServerType;
  os?: string;
  status: ServerStatus;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkUsage: number;
  createdAt: string;
  updatedAt: string;
}

export interface MetricDataPoint {
  timestamp: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkUsage: number;
}

export interface Baseline {
  serverId: string;
  metricType: MetricType;
  avgValue: number;
  maxValue: number;
  p95Value: number;
  p99Value: number;
  stdDev: number;
  periodDays: number;
  updatedAt: string;
}

export interface ForecastData {
  serverId: string;
  metricType: MetricType;
  forecastDate: string;
  predictedValue: number;
  lowerBound: number;
  upperBound: number;
  confidence: number;
}

export interface Alert {
  id: string;
  serverId: string;
  serverName: string;
  metricType: MetricType;
  level: AlertLevel;
  threshold: number;
  currentValue: number;
  predictedValue: number;
  predictedDate: string;
  status: AlertStatus;
  message: string;
  createdAt: string;
  resolvedAt?: string;
  assignee?: string;
}

export interface ScalingRecommendation {
  id: string;
  alertId?: string;
  serverId: string;
  serverName: string;
  metricType: MetricType;
  currentSpec: string;
  recommendedSpec: string;
  quantity: number;
  estimatedCost: number;
  costUnit: string;
  priority: Priority;
  description: string;
  status: ScalingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalRecord {
  id: string;
  recommendationId: string;
  approver: string;
  status: 'pending' | 'approved' | 'rejected';
  comment?: string;
  createdAt: string;
}

export interface PurchaseOrderItem {
  name: string;
  spec: string;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string;
  orderNo: string;
  recommendationId?: string;
  supplierId?: string;
  supplierName: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  status: POStatus;
  deliveryDeadline: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  products: string[];
  rating: number;
  status: SupplierStatus;
  createdAt: string;
}

export interface HealthReportSummary {
  totalServers: number;
  avgCpuUsage: number;
  avgMemoryUsage: number;
  avgDiskUsage: number;
  avgNetworkUsage: number;
  alertCount: number;
  criticalAlertCount: number;
  scalingCount: number;
  scalingCompletionRate: number;
  healthScore: number;
}

export interface ServerReportDetail {
  serverId: string;
  serverName: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkUsage: number;
  alertCount: number;
}

export interface HealthReport {
  id: string;
  reportDate: string;
  title: string;
  summary: HealthReportSummary;
  serverDetails: ServerReportDetail[];
  createdAt: string;
}

export interface OperationLog {
  id: string;
  operator: string;
  operationType: string;
  module: string;
  targetId?: string;
  detail: string;
  ipAddress?: string;
  createdAt: string;
}

export interface ThresholdConfig {
  warning: number;
  critical: number;
}

export interface SystemConfig {
  thresholds: {
    cpu: ThresholdConfig;
    memory: ThresholdConfig;
    disk: ThresholdConfig;
    network: ThresholdConfig;
  };
  baseline: {
    historyDays: number;
    forecastDays: number;
    updateFrequency: string;
  };
  notification: {
    channels: string[];
    escalationTimeout: number;
    notificationGroups: string[];
  };
}

export interface DashboardSummary {
  totalServers: number;
  runningServers: number;
  warningServers: number;
  criticalServers: number;
  avgCpuUsage: number;
  avgMemoryUsage: number;
  avgDiskUsage: number;
  avgNetworkUsage: number;
  pendingAlerts: number;
  criticalAlerts: number;
  warningAlerts: number;
  infoAlerts: number;
  todayNewAlerts: number;
  inProgressScaling: number;
  pendingApproval: number;
  inPurchasing: number;
  inDelivery: number;
  healthScore: number;
}

export interface TrendDataPoint {
  date: string;
  alertCount: number;
  criticalCount: number;
  warningCount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
