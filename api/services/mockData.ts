import {
  Server,
  Alert,
  ScalingRecommendation,
  PurchaseOrder,
  Supplier,
  HealthReport,
  OperationLog,
  SystemConfig,
  MetricDataPoint,
  ForecastData,
  Baseline,
  DashboardSummary,
  TrendDataPoint,
  ServerReportDetail,
} from '../../shared/types.js';

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function formatDate(date: Date): string {
  return date.toISOString();
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function randomInRange(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

const now = new Date();

export const mockServers: Server[] = [
  {
    id: 'srv-001',
    name: '生产服务器-01',
    ip: '192.168.1.101',
    type: 'server',
    os: 'CentOS 7.9',
    status: 'running',
    cpuUsage: 65,
    memoryUsage: 72,
    diskUsage: 58,
    networkUsage: 45,
    createdAt: formatDate(daysAgo(90)),
    updatedAt: formatDate(now),
  },
  {
    id: 'srv-002',
    name: '生产服务器-02',
    ip: '192.168.1.102',
    type: 'server',
    os: 'CentOS 7.9',
    status: 'running',
    cpuUsage: 45,
    memoryUsage: 58,
    diskUsage: 62,
    networkUsage: 38,
    createdAt: formatDate(daysAgo(90)),
    updatedAt: formatDate(now),
  },
  {
    id: 'srv-003',
    name: '数据库服务器-01',
    ip: '192.168.1.103',
    type: 'server',
    os: 'Ubuntu 20.04',
    status: 'warning',
    cpuUsage: 78,
    memoryUsage: 85,
    diskUsage: 71,
    networkUsage: 52,
    createdAt: formatDate(daysAgo(120)),
    updatedAt: formatDate(now),
  },
  {
    id: 'srv-004',
    name: 'Web应用-前端',
    ip: '192.168.1.104',
    type: 'application',
    os: 'Docker',
    status: 'running',
    cpuUsage: 35,
    memoryUsage: 42,
    diskUsage: 28,
    networkUsage: 65,
    createdAt: formatDate(daysAgo(60)),
    updatedAt: formatDate(now),
  },
  {
    id: 'srv-005',
    name: 'API网关服务',
    ip: '192.168.1.105',
    type: 'application',
    os: 'Kubernetes',
    status: 'critical',
    cpuUsage: 88,
    memoryUsage: 91,
    diskUsage: 45,
    networkUsage: 82,
    createdAt: formatDate(daysAgo(45)),
    updatedAt: formatDate(now),
  },
  {
    id: 'srv-006',
    name: '缓存服务-Redis',
    ip: '192.168.1.106',
    type: 'application',
    os: 'Docker',
    status: 'running',
    cpuUsage: 52,
    memoryUsage: 68,
    diskUsage: 15,
    networkUsage: 30,
    createdAt: formatDate(daysAgo(75)),
    updatedAt: formatDate(now),
  },
  {
    id: 'srv-007',
    name: '消息队列-RabbitMQ',
    ip: '192.168.1.107',
    type: 'application',
    os: 'CentOS 7.9',
    status: 'running',
    cpuUsage: 48,
    memoryUsage: 55,
    diskUsage: 35,
    networkUsage: 42,
    createdAt: formatDate(daysAgo(80)),
    updatedAt: formatDate(now),
  },
  {
    id: 'srv-008',
    name: '文件存储服务器',
    ip: '192.168.1.108',
    type: 'server',
    os: 'CentOS 8',
    status: 'warning',
    cpuUsage: 38,
    memoryUsage: 45,
    diskUsage: 92,
    networkUsage: 55,
    createdAt: formatDate(daysAgo(100)),
    updatedAt: formatDate(now),
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 'alert-001',
    serverId: 'srv-005',
    serverName: 'API网关服务',
    metricType: 'cpu',
    level: 'critical',
    threshold: 90,
    currentValue: 88,
    predictedValue: 95.2,
    predictedDate: formatDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)),
    status: 'pending',
    message: '预测未来3天CPU使用率将达到95.2%，超过90%的严重告警阈值，请及时处理。',
    createdAt: formatDate(daysAgo(0)),
  },
  {
    id: 'alert-002',
    serverId: 'srv-005',
    serverName: 'API网关服务',
    metricType: 'memory',
    level: 'critical',
    threshold: 90,
    currentValue: 91,
    predictedValue: 96.8,
    predictedDate: formatDate(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)),
    status: 'processing',
    message: '内存使用率已达91%，预测2天内将达96.8%，存在OOM风险。',
    createdAt: formatDate(daysAgo(1)),
    assignee: '张工',
  },
  {
    id: 'alert-003',
    serverId: 'srv-003',
    serverName: '数据库服务器-01',
    metricType: 'memory',
    level: 'warning',
    threshold: 75,
    currentValue: 85,
    predictedValue: 88.5,
    predictedDate: formatDate(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)),
    status: 'pending',
    message: '数据库内存使用率持续走高，预测5天内将达88.5%，建议关注。',
    createdAt: formatDate(daysAgo(2)),
  },
  {
    id: 'alert-004',
    serverId: 'srv-008',
    serverName: '文件存储服务器',
    metricType: 'disk',
    level: 'warning',
    threshold: 80,
    currentValue: 92,
    predictedValue: 94.2,
    predictedDate: formatDate(new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)),
    status: 'processing',
    message: '磁盘使用率已达92%，预测4天内将达94.2%，需尽快扩容。',
    createdAt: formatDate(daysAgo(1)),
    assignee: '李工',
  },
  {
    id: 'alert-005',
    serverId: 'srv-004',
    serverName: 'Web应用-前端',
    metricType: 'network',
    level: 'info',
    threshold: 70,
    currentValue: 65,
    predictedValue: 72.3,
    predictedDate: formatDate(new Date(Date.now() + 6 * 24 * 60 * 60 * 1000)),
    status: 'ignored',
    message: '网络带宽使用率接近阈值，预测下周将略超70%。',
    createdAt: formatDate(daysAgo(3)),
  },
  {
    id: 'alert-006',
    serverId: 'srv-003',
    serverName: '数据库服务器-01',
    metricType: 'cpu',
    level: 'warning',
    threshold: 70,
    currentValue: 78,
    predictedValue: 82.1,
    predictedDate: formatDate(new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)),
    status: 'resolved',
    message: 'CPU使用率较高，已通过SQL优化降低负载。',
    createdAt: formatDate(daysAgo(7)),
    resolvedAt: formatDate(daysAgo(3)),
  },
];

export const mockScalingRecommendations: ScalingRecommendation[] = [
  {
    id: 'scale-001',
    alertId: 'alert-002',
    serverId: 'srv-005',
    serverName: 'API网关服务',
    metricType: 'memory',
    currentSpec: '8C16G',
    recommendedSpec: '16C32G',
    quantity: 2,
    estimatedCost: 12800,
    costUnit: '元/月',
    priority: 'high',
    description: 'API网关服务内存使用率已超过90%，存在严重的OOM风险。建议将实例规格从8C16G升级到16C32G，并增加2台实例实现负载均衡。预计可支撑未来6个月业务增长。',
    status: 'pending_approval',
    createdAt: formatDate(daysAgo(1)),
    updatedAt: formatDate(daysAgo(1)),
  },
  {
    id: 'scale-002',
    alertId: 'alert-004',
    serverId: 'srv-008',
    serverName: '文件存储服务器',
    metricType: 'disk',
    currentSpec: '2TB SAS',
    recommendedSpec: '8TB SAS',
    quantity: 4,
    estimatedCost: 15600,
    costUnit: '元',
    priority: 'high',
    description: '文件存储服务器磁盘使用率已达92%，存储空间严重不足。建议新增4块8TB SAS硬盘，配置RAID5，总可用容量约24TB。',
    status: 'approved',
    createdAt: formatDate(daysAgo(5)),
    updatedAt: formatDate(daysAgo(2)),
  },
  {
    id: 'scale-003',
    alertId: 'alert-003',
    serverId: 'srv-003',
    serverName: '数据库服务器-01',
    metricType: 'memory',
    currentSpec: '64GB',
    recommendedSpec: '128GB',
    quantity: 1,
    estimatedCost: 8500,
    costUnit: '元',
    priority: 'medium',
    description: '数据库服务器内存使用率持续走高，建议将内存从64GB升级到128GB，提升数据库性能和并发处理能力。',
    status: 'draft',
    createdAt: formatDate(daysAgo(2)),
    updatedAt: formatDate(daysAgo(2)),
  },
  {
    id: 'scale-004',
    serverId: 'srv-001',
    serverName: '生产服务器-01',
    metricType: 'cpu',
    currentSpec: '8核',
    recommendedSpec: '16核',
    quantity: 1,
    estimatedCost: 5200,
    costUnit: '元/月',
    priority: 'low',
    description: '生产服务器CPU使用率呈缓慢上升趋势，预计3个月后可能达到警戒线。建议提前规划扩容。',
    status: 'implemented',
    createdAt: formatDate(daysAgo(30)),
    updatedAt: formatDate(daysAgo(10)),
  },
  {
    id: 'scale-005',
    serverId: 'srv-006',
    serverName: '缓存服务-Redis',
    metricType: 'memory',
    currentSpec: '16GB',
    recommendedSpec: '32GB',
    quantity: 1,
    estimatedCost: 3200,
    costUnit: '元/月',
    priority: 'medium',
    description: 'Redis缓存命中率略有下降，建议扩容内存以提升缓存效果。',
    status: 'rejected',
    createdAt: formatDate(daysAgo(15)),
    updatedAt: formatDate(daysAgo(12)),
  },
];

export const mockSuppliers: Supplier[] = [
  {
    id: 'sup-001',
    name: '华为云服务商',
    contactPerson: '张经理',
    contactPhone: '13800138001',
    contactEmail: 'zhang@huawei-cloud.com',
    products: ['云服务器', '云数据库', '对象存储'],
    rating: 4.8,
    status: 'active',
    createdAt: formatDate(daysAgo(180)),
  },
  {
    id: 'sup-002',
    name: '阿里云服务商',
    contactPerson: '李经理',
    contactPhone: '13900139002',
    contactEmail: 'li@aliyun.com',
    products: ['ECS服务器', 'RDS数据库', 'OSS存储'],
    rating: 4.9,
    status: 'active',
    createdAt: formatDate(daysAgo(200)),
  },
  {
    id: 'sup-003',
    name: '戴尔硬件供应商',
    contactPerson: '王经理',
    contactPhone: '13700137003',
    contactEmail: 'wang@dell.com',
    products: ['物理服务器', '存储设备', '网络设备'],
    rating: 4.5,
    status: 'active',
    createdAt: formatDate(daysAgo(365)),
  },
];

export const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'po-001',
    orderNo: 'PO-2024-0615-001',
    recommendationId: 'scale-002',
    supplierId: 'sup-003',
    supplierName: '戴尔硬件供应商',
    items: [
      { name: 'SAS硬盘', spec: '8TB 7200RPM', quantity: 4, unitPrice: 3900 },
    ],
    totalAmount: 15600,
    status: 'delivering',
    deliveryDeadline: formatDate(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)),
    createdAt: formatDate(daysAgo(2)),
    updatedAt: formatDate(daysAgo(1)),
  },
  {
    id: 'po-002',
    orderNo: 'PO-2024-0610-002',
    recommendationId: 'scale-004',
    supplierId: 'sup-001',
    supplierName: '华为云服务商',
    items: [
      { name: '云服务器升级', spec: '8核→16核', quantity: 1, unitPrice: 5200 },
    ],
    totalAmount: 5200,
    status: 'completed',
    deliveryDeadline: formatDate(daysAgo(5)),
    deliveredAt: formatDate(daysAgo(10)),
    createdAt: formatDate(daysAgo(20)),
    updatedAt: formatDate(daysAgo(10)),
  },
  {
    id: 'po-003',
    orderNo: 'PO-2024-0612-003',
    supplierId: 'sup-002',
    supplierName: '阿里云服务商',
    items: [
      { name: 'OSS存储包', spec: '100TB', quantity: 1, unitPrice: 8800 },
    ],
    totalAmount: 8800,
    status: 'ordered',
    deliveryDeadline: formatDate(new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)),
    createdAt: formatDate(daysAgo(0)),
    updatedAt: formatDate(daysAgo(0)),
  },
];

export const mockHealthReports: HealthReport[] = [
  {
    id: 'report-001',
    reportDate: formatDate(daysAgo(0)).split('T')[0],
    title: '2024年6月15日容量健康报告',
    summary: {
      totalServers: 8,
      avgCpuUsage: 56.1,
      avgMemoryUsage: 64.5,
      avgDiskUsage: 50.8,
      avgNetworkUsage: 51.1,
      alertCount: 6,
      criticalAlertCount: 2,
      scalingCount: 5,
      scalingCompletionRate: 60,
      healthScore: 72,
    },
    serverDetails: mockServers.map((s, i) => ({
      serverId: s.id,
      serverName: s.name,
      cpuUsage: s.cpuUsage,
      memoryUsage: s.memoryUsage,
      diskUsage: s.diskUsage,
      networkUsage: s.networkUsage,
      alertCount: i < 3 ? 2 : i < 5 ? 1 : 0,
    })),
    createdAt: formatDate(daysAgo(0)),
  },
  {
    id: 'report-002',
    reportDate: formatDate(daysAgo(1)).split('T')[0],
    title: '2024年6月14日容量健康报告',
    summary: {
      totalServers: 8,
      avgCpuUsage: 54.8,
      avgMemoryUsage: 63.2,
      avgDiskUsage: 50.2,
      avgNetworkUsage: 50.5,
      alertCount: 5,
      criticalAlertCount: 1,
      scalingCount: 5,
      scalingCompletionRate: 55,
      healthScore: 75,
    },
    serverDetails: mockServers.map((s, i) => ({
      serverId: s.id,
      serverName: s.name,
      cpuUsage: s.cpuUsage - 2,
      memoryUsage: s.memoryUsage - 2,
      diskUsage: s.diskUsage - 1,
      networkUsage: s.networkUsage - 1,
      alertCount: i < 2 ? 2 : i < 5 ? 1 : 0,
    })),
    createdAt: formatDate(daysAgo(1)),
  },
  {
    id: 'report-003',
    reportDate: formatDate(daysAgo(2)).split('T')[0],
    title: '2024年6月13日容量健康报告',
    summary: {
      totalServers: 8,
      avgCpuUsage: 53.5,
      avgMemoryUsage: 62.0,
      avgDiskUsage: 49.5,
      avgNetworkUsage: 49.8,
      alertCount: 4,
      criticalAlertCount: 1,
      scalingCount: 4,
      scalingCompletionRate: 50,
      healthScore: 78,
    },
    serverDetails: mockServers.map((s, i) => ({
      serverId: s.id,
      serverName: s.name,
      cpuUsage: s.cpuUsage - 4,
      memoryUsage: s.memoryUsage - 4,
      diskUsage: s.diskUsage - 2,
      networkUsage: s.networkUsage - 2,
      alertCount: i < 2 ? 1 : i < 4 ? 1 : 0,
    })),
    createdAt: formatDate(daysAgo(2)),
  },
];

export const mockOperationLogs: OperationLog[] = [
  {
    id: 'log-001',
    operator: '管理员',
    operationType: '创建预警',
    module: '容量预警',
    targetId: 'alert-001',
    detail: '系统自动生成CPU严重预警：API网关服务预测3天内CPU使用率将达95.2%',
    ipAddress: '127.0.0.1',
    createdAt: formatDate(daysAgo(0)),
  },
  {
    id: 'log-002',
    operator: '张工',
    operationType: '处理预警',
    module: '容量预警',
    targetId: 'alert-002',
    detail: '将预警状态更新为处理中，负责人：张工',
    ipAddress: '192.168.1.50',
    createdAt: formatDate(daysAgo(0)),
  },
  {
    id: 'log-003',
    operator: '系统自动',
    operationType: '生成扩容建议',
    module: '扩容管理',
    targetId: 'scale-001',
    detail: '基于预警alert-002自动生成扩容建议：API网关服务内存扩容',
    ipAddress: '127.0.0.1',
    createdAt: formatDate(daysAgo(1)),
  },
  {
    id: 'log-004',
    operator: '王总监',
    operationType: '审批通过',
    module: '扩容管理',
    targetId: 'scale-002',
    detail: '审批通过文件存储服务器磁盘扩容建议，预算15600元',
    ipAddress: '192.168.1.55',
    createdAt: formatDate(daysAgo(2)),
  },
  {
    id: 'log-005',
    operator: '系统自动',
    operationType: '生成采购工单',
    module: '采购工单',
    targetId: 'po-001',
    detail: '根据扩容建议scale-002自动生成采购工单PO-2024-0615-001',
    ipAddress: '127.0.0.1',
    createdAt: formatDate(daysAgo(2)),
  },
  {
    id: 'log-006',
    operator: '系统自动',
    operationType: '生成健康报告',
    module: '报告中心',
    targetId: 'report-001',
    detail: '每日定时生成容量健康报告',
    ipAddress: '127.0.0.1',
    createdAt: formatDate(daysAgo(0)),
  },
  {
    id: 'log-007',
    operator: '李工',
    operationType: '修改配置',
    module: '系统设置',
    detail: '修改内存预警阈值：警告75%→70%，严重90%→85%',
    ipAddress: '192.168.1.51',
    createdAt: formatDate(daysAgo(3)),
  },
  {
    id: 'log-008',
    operator: '系统自动',
    operationType: '升级通知',
    module: '通知服务',
    targetId: 'alert-002',
    detail: '预警超时未处理，已升级通知到IT管理群',
    ipAddress: '127.0.0.1',
    createdAt: formatDate(daysAgo(0)),
  },
];

export const mockSystemConfig: SystemConfig = {
  thresholds: {
    cpu: { warning: 70, critical: 90 },
    memory: { warning: 75, critical: 90 },
    disk: { warning: 80, critical: 95 },
    network: { warning: 70, critical: 90 },
  },
  baseline: {
    historyDays: 30,
    forecastDays: 7,
    updateFrequency: 'daily',
  },
  notification: {
    channels: ['email', 'sms', 'wechat'],
    escalationTimeout: 24,
    notificationGroups: ['admin', 'it-management'],
  },
};

export function generateMetrics(serverId: string, days: number = 30): MetricDataPoint[] {
  const data: MetricDataPoint[] = [];
  const server = mockServers.find(s => s.id === serverId);
  
  if (!server) return data;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    
    for (let h = 0; h < 24; h += 6) {
      const hourDate = new Date(date);
      hourDate.setHours(h);
      
      const baseCpu = server.cpuUsage;
      const baseMem = server.memoryUsage;
      const baseDisk = server.diskUsage;
      const baseNet = server.networkUsage;
      
      const trendFactor = 1 + (days - i) * 0.003;
      
      data.push({
        timestamp: formatDate(hourDate),
        cpuUsage: Math.min(100, Math.max(5, baseCpu * trendFactor + randomInRange(-10, 10))),
        memoryUsage: Math.min(100, Math.max(10, baseMem * trendFactor + randomInRange(-8, 8))),
        diskUsage: Math.min(100, Math.max(20, baseDisk + randomInRange(-3, 3))),
        networkUsage: Math.min(100, Math.max(5, baseNet * trendFactor + randomInRange(-15, 15))),
      });
    }
  }
  
  return data;
}

export function generateForecast(serverId: string, metricType: string, days: number = 7): ForecastData[] {
  const data: ForecastData[] = [];
  const server = mockServers.find(s => s.id === serverId);
  
  if (!server) return data;
  
  const usageKey = `${metricType}Usage` as keyof Server;
  const currentValue = server[usageKey] as number;
  
  for (let i = 1; i <= days; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    
    const growthRate = 0.02 + Math.random() * 0.03;
    const predicted = Math.min(100, currentValue * (1 + growthRate * i));
    const variance = predicted * 0.1;
    
    data.push({
      serverId,
      metricType: metricType as ForecastData['metricType'],
      forecastDate: formatDate(date),
      predictedValue: Math.round(predicted * 10) / 10,
      lowerBound: Math.round((predicted - variance) * 10) / 10,
      upperBound: Math.round((predicted + variance) * 10) / 10,
      confidence: Math.round((0.95 - i * 0.05) * 100) / 100,
    });
  }
  
  return data;
}

export function generateBaselines(serverId: string): Baseline[] {
  const server = mockServers.find(s => s.id === serverId);
  if (!server) return [];
  
  const metrics: Array<{ key: string; value: number }> = [
    { key: 'cpu', value: server.cpuUsage },
    { key: 'memory', value: server.memoryUsage },
    { key: 'disk', value: server.diskUsage },
    { key: 'network', value: server.networkUsage },
  ];
  
  return metrics.map(m => ({
    serverId,
    metricType: m.key as Baseline['metricType'],
    avgValue: Math.round(m.value * 0.85 * 10) / 10,
    maxValue: Math.round(m.value * 1.1 * 10) / 10,
    p95Value: Math.round(m.value * 1.05 * 10) / 10,
    p99Value: Math.round(m.value * 1.08 * 10) / 10,
    stdDev: Math.round(m.value * 0.12 * 10) / 10,
    periodDays: 30,
    updatedAt: formatDate(now),
  }));
}

export function generateTrendData(days: number = 30): TrendDataPoint[] {
  const data: TrendDataPoint[] = [];
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const baseAlerts = 3 + Math.random() * 3;
    const critical = Math.floor(baseAlerts * 0.2);
    const warning = Math.floor(baseAlerts * 0.5);
    
    data.push({
      date: date.toISOString().split('T')[0],
      alertCount: Math.floor(baseAlerts),
      criticalCount: critical,
      warningCount: warning,
    });
  }
  
  return data;
}

export function getDashboardSummary(): DashboardSummary {
  const servers = mockServers;
  const alerts = mockAlerts;
  
  const runningServers = servers.filter(s => s.status === 'running').length;
  const warningServers = servers.filter(s => s.status === 'warning').length;
  const criticalServers = servers.filter(s => s.status === 'critical').length;
  
  const avgCpuUsage = Math.round(servers.reduce((sum, s) => sum + s.cpuUsage, 0) / servers.length * 10) / 10;
  const avgMemoryUsage = Math.round(servers.reduce((sum, s) => sum + s.memoryUsage, 0) / servers.length * 10) / 10;
  const avgDiskUsage = Math.round(servers.reduce((sum, s) => sum + s.diskUsage, 0) / servers.length * 10) / 10;
  const avgNetworkUsage = Math.round(servers.reduce((sum, s) => sum + s.networkUsage, 0) / servers.length * 10) / 10;
  
  const pendingAlerts = alerts.filter(a => a.status === 'pending').length;
  const criticalAlerts = alerts.filter(a => a.level === 'critical').length;
  const warningAlerts = alerts.filter(a => a.level === 'warning').length;
  const infoAlerts = alerts.filter(a => a.level === 'info').length;
  const todayNewAlerts = alerts.filter(a => {
    const alertDate = new Date(a.createdAt).toDateString();
    return alertDate === new Date().toDateString();
  }).length;
  
  const inProgressScaling = mockScalingRecommendations.filter(s => 
    ['pending_approval', 'approved'].includes(s.status)
  ).length;
  const pendingApproval = mockScalingRecommendations.filter(s => s.status === 'pending_approval').length;
  const inPurchasing = mockPurchaseOrders.filter(p => ['ordered', 'delivering'].includes(p.status)).length;
  const inDelivery = mockPurchaseOrders.filter(p => p.status === 'delivering').length;
  
  const healthScore = Math.round(
    (100 - (criticalAlerts * 10 + warningAlerts * 5 + infoAlerts * 2)) * 
    (1 - (criticalServers / servers.length) * 0.3)
  );
  
  return {
    totalServers: servers.length,
    runningServers,
    warningServers,
    criticalServers,
    avgCpuUsage,
    avgMemoryUsage,
    avgDiskUsage,
    avgNetworkUsage,
    pendingAlerts,
    criticalAlerts,
    warningAlerts,
    infoAlerts,
    todayNewAlerts,
    inProgressScaling,
    pendingApproval,
    inPurchasing,
    inDelivery,
    healthScore: Math.max(0, Math.min(100, healthScore)),
  };
}

export { generateId, formatDate };
