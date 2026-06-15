import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  Cpu,
  HardDrive,
  MemoryStick,
  Wifi,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  Server as ServerIcon,
  CheckCircle,
  Clock,
  Package,
} from 'lucide-react';
import api from '@/services/api';
import ProgressRing from '@/components/ProgressRing';
import StatusBadge from '@/components/StatusBadge';
import type { DashboardSummary, TrendDataPoint, Alert, Server } from '@shared/types';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: number;
  color?: string;
  subtitle?: string;
}

function StatCard({ title, value, icon: Icon, trend, color = '#1A73E8', subtitle }: StatCardProps) {
  return (
    <div className="bg-dark-800 rounded-xl p-5 border border-dark-600 card-hover">
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
        {trend !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 text-sm font-medium',
              trend >= 0 ? 'text-status-critical' : 'text-status-success'
            )}
          >
            {trend >= 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-dark-400 text-sm mb-1">{title}</p>
      <p className="text-2xl font-bold text-white data-number">{value}</p>
      {subtitle && <p className="text-xs text-dark-500 mt-1">{subtitle}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trends, setTrends] = useState<TrendDataPoint[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, trendsRes, alertsRes, serversRes] = await Promise.all([
          api.get<DashboardSummary>('/dashboard/summary'),
          api.get<TrendDataPoint[]>('/dashboard/trends?days=30'),
          api.get<Alert[]>('/alerts?status=pending'),
          api.get<Server[]>('/servers'),
        ]);

        if (summaryRes.success && summaryRes.data) {
          setSummary(summaryRes.data);
        }
        if (trendsRes.success && trendsRes.data) {
          setTrends(trendsRes.data);
        }
        if (alertsRes.success && alertsRes.data) {
          setAlerts(alertsRes.data.slice(0, 5));
        }
        if (serversRes.success && serversRes.data) {
          setServers(serversRes.data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const resourceMetrics = [
    { name: 'CPU使用率', value: summary?.avgCpuUsage || 0, icon: Cpu, color: '#1A73E8' },
    { name: '内存使用率', value: summary?.avgMemoryUsage || 0, icon: MemoryStick, color: '#8B5CF6' },
    { name: '磁盘使用率', value: summary?.avgDiskUsage || 0, icon: HardDrive, color: '#F39C12' },
    { name: '网络带宽', value: summary?.avgNetworkUsage || 0, icon: Wifi, color: '#2DD4BF' },
  ];

  const getMetricColor = (value: number) => {
    if (value >= 90) return '#E74C3C';
    if (value >= 75) return '#F39C12';
    return '#1A73E8';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 欢迎横幅 */}
      <div className="bg-gradient-to-r from-primary-600 via-primary-500 to-accent-teal rounded-xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-2">欢迎回来，管理员</h2>
          <p className="text-white/80">
            系统共监控 <span className="font-bold">{summary?.totalServers || 0}</span> 台服务器/应用，
            当前有 <span className="font-bold">{summary?.pendingAlerts || 0}</span> 条预警待处理，
            <span className="font-bold">{summary?.inProgressScaling || 0}</span> 个扩容项目进行中。
          </p>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="服务器总数"
          value={summary?.totalServers || 0}
          icon={ServerIcon}
          color="#1A73E8"
          subtitle={`运行中 ${summary?.runningServers || 0} 台`}
        />
        <StatCard
          title="待处理预警"
          value={summary?.pendingAlerts || 0}
          icon={AlertTriangle}
          color="#E74C3C"
          trend={12}
          subtitle={`严重 ${summary?.criticalAlerts || 0} 条`}
        />
        <StatCard
          title="进行中扩容"
          value={summary?.inProgressScaling || 0}
          icon={TrendingUp}
          color="#F39C12"
          subtitle={`待审批 ${summary?.pendingApproval || 0} 个`}
        />
        <StatCard
          title="健康评分"
          value={`${summary?.healthScore || 0}分`}
          icon={Activity}
          color="#2ECC71"
          trend={-3}
          subtitle="较昨日下降3分"
        />
      </div>

      {/* 资源使用率概览 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-dark-800 rounded-xl p-6 border border-dark-600">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">资源使用率概览</h3>
            <span className="text-sm text-dark-400">实时数据</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {resourceMetrics.map((metric) => (
              <div key={metric.name} className="flex flex-col items-center">
                <ProgressRing
                  value={metric.value}
                  size={100}
                  strokeWidth={6}
                  color={getMetricColor(metric.value)}
                  label=""
                />
                <p className="text-sm text-dark-300 mt-3 flex items-center gap-2">
                  <metric.icon className="w-4 h-4" style={{ color: metric.color }} />
                  {metric.name}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 预警级别分布 */}
        <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
          <h3 className="text-lg font-semibold text-white mb-6">预警分布</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-status-critical status-pulse" />
                <span className="text-dark-200 text-sm">严重预警</span>
              </div>
              <span className="text-status-critical font-bold data-number">
                {summary?.criticalAlerts || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-status-warning" />
                <span className="text-dark-200 text-sm">警告预警</span>
              </div>
              <span className="text-status-warning font-bold data-number">
                {summary?.warningAlerts || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-status-info" />
                <span className="text-dark-200 text-sm">提示预警</span>
              </div>
              <span className="text-status-info font-bold data-number">
                {summary?.infoAlerts || 0}
              </span>
            </div>
            <div className="pt-4 border-t border-dark-600">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-dark-400" />
                  <span className="text-dark-200 text-sm">今日新增</span>
                </div>
                <span className="text-white font-bold data-number">
                  {summary?.todayNewAlerts || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-dark-600">
            <h4 className="text-sm font-medium text-dark-300 mb-4">扩容项目进度</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-status-warning" />
                <span className="text-sm text-dark-300 flex-1">待审批</span>
                <span className="text-sm text-white font-medium">{summary?.pendingApproval || 0}</span>
              </div>
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 text-primary-400" />
                <span className="text-sm text-dark-300 flex-1">采购中</span>
                <span className="text-sm text-white font-medium">{summary?.inPurchasing || 0}</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-4 h-4 text-status-success" />
                <span className="text-sm text-dark-300 flex-1">已完成</span>
                <span className="text-sm text-white font-medium">2</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 预警趋势图和服务器状态 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-dark-800 rounded-xl p-6 border border-dark-600">
          <h3 className="text-lg font-semibold text-white mb-6">近30天预警趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E74C3C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#E74C3C" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorWarning" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F39C12" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F39C12" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="date"
                  stroke="#718096"
                  fontSize={12}
                  tickFormatter={(value) => value.slice(5)}
                />
                <YAxis stroke="#718096" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1A2332',
                    border: '1px solid #2D3748',
                    borderRadius: '8px',
                    color: '#E2E8F0',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="alertCount"
                  name="预警总数"
                  stroke="#1A73E8"
                  fill="url(#colorAlerts)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="criticalCount"
                  name="严重预警"
                  stroke="#E74C3C"
                  fill="url(#colorWarning)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 最新预警 */}
        <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">最新预警</h3>
            <span className="text-xs text-primary-400 cursor-pointer hover:text-primary-300">
              查看全部
            </span>
          </div>
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="p-3 rounded-lg bg-dark-700/50 border border-dark-600 hover:border-dark-500 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-sm font-medium text-white truncate flex-1 mr-2">
                    {alert.serverName}
                  </span>
                  <StatusBadge status={alert.level} size="sm" />
                </div>
                <p className="text-xs text-dark-400 line-clamp-2">{alert.message}</p>
                <p className="text-xs text-dark-500 mt-2">
                  {new Date(alert.createdAt).toLocaleString('zh-CN')}
                </p>
              </div>
            ))}
            {alerts.length === 0 && (
              <div className="text-center py-8 text-dark-500">
                <AlertTriangle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无预警</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 服务器状态列表 */}
      <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">服务器状态</h3>
          <span className="text-xs text-primary-400 cursor-pointer hover:text-primary-300">
            查看全部
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-dark-400 text-sm border-b border-dark-600">
                <th className="pb-3 font-medium">服务器名称</th>
                <th className="pb-3 font-medium">IP地址</th>
                <th className="pb-3 font-medium">状态</th>
                <th className="pb-3 font-medium">CPU</th>
                <th className="pb-3 font-medium">内存</th>
                <th className="pb-3 font-medium">磁盘</th>
                <th className="pb-3 font-medium">网络</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {servers.slice(0, 6).map((server) => (
                <tr
                  key={server.id}
                  className="border-b border-dark-700 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center',
                          server.type === 'server'
                            ? 'bg-primary-500/20 text-primary-400'
                            : 'bg-accent-purple/20 text-accent-purple'
                        )}
                      >
                        <ServerIcon className="w-4 h-4" />
                      </div>
                      <span className="text-white font-medium">{server.name}</span>
                    </div>
                  </td>
                  <td className="py-4 text-dark-300 font-mono text-xs">{server.ip}</td>
                  <td className="py-4">
                    <StatusBadge status={server.status} size="sm" />
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-dark-600 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${server.cpuUsage}%`,
                            backgroundColor: getMetricColor(server.cpuUsage),
                          }}
                        />
                      </div>
                      <span className="text-dark-300 text-xs w-12 data-number">
                        {server.cpuUsage}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-dark-600 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${server.memoryUsage}%`,
                            backgroundColor: getMetricColor(server.memoryUsage),
                          }}
                        />
                      </div>
                      <span className="text-dark-300 text-xs w-12 data-number">
                        {server.memoryUsage}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-dark-600 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${server.diskUsage}%`,
                            backgroundColor: getMetricColor(server.diskUsage),
                          }}
                        />
                      </div>
                      <span className="text-dark-300 text-xs w-12 data-number">
                        {server.diskUsage}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-dark-600 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${server.networkUsage}%`,
                            backgroundColor: getMetricColor(server.networkUsage),
                          }}
                        />
                      </div>
                      <span className="text-dark-300 text-xs w-12 data-number">
                        {server.networkUsage}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
