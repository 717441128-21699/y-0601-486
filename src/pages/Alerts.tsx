import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  Search,
  Filter,
  Clock,
  User,
  CheckCircle,
  XCircle,
  TrendingUp,
  ArrowRight,
  Plus,
  Eye,
} from 'lucide-react';
import api from '@/services/api';
import StatusBadge from '@/components/StatusBadge';
import type { Alert } from '@shared/types';
import { cn } from '@/lib/utils';

const metricIcons: Record<string, React.ElementType> = {
  cpu: Cpu,
  memory: MemoryStick,
  disk: HardDrive,
  network: Wifi,
};

const metricLabels: Record<string, string> = {
  cpu: 'CPU',
  memory: '内存',
  disk: '磁盘',
  network: '网络',
};

const levelColors: Record<string, string> = {
  critical: 'border-status-critical bg-status-critical/5',
  warning: 'border-status-warning bg-status-warning/5',
  info: 'border-status-info bg-status-info/5',
};

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchAlerts();
  }, [levelFilter, statusFilter]);

  const fetchAlerts = async () => {
    setLoading(true);
    let url = '/alerts';
    const params = new URLSearchParams();
    if (levelFilter !== 'all') params.append('level', levelFilter);
    if (statusFilter !== 'all') params.append('status', statusFilter);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await api.get<Alert[]>(url);
    if (res.success && res.data) {
      setAlerts(res.data);
      if (res.data.length > 0 && !selectedAlert) {
        setSelectedAlert(res.data[0]);
      }
    }
    setLoading(false);
  };

  const handleAlertAction = async (alertId: string, action: string) => {
    const res = await api.post(`/alerts/${alertId}/handle`, {
      status: action === 'resolve' ? 'resolved' : action === 'ignore' ? 'ignored' : 'processing',
    });
    if (res.success) {
      fetchAlerts();
    }
  };

  const filteredAlerts = alerts.filter(
    (a) =>
      a.serverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: alerts.length,
    pending: alerts.filter((a) => a.status === 'pending').length,
    processing: alerts.filter((a) => a.status === 'processing').length,
    critical: alerts.filter((a) => a.level === 'critical').length,
  };

  if (loading && alerts.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex gap-6">
      {/* 预警列表 */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* 筛选和统计 */}
        <div className="mb-6 space-y-4">
          {/* 统计卡片 */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-dark-800 rounded-xl p-4 border border-dark-600">
              <p className="text-dark-400 text-sm mb-1">预警总数</p>
              <p className="text-2xl font-bold text-white data-number">{stats.total}</p>
            </div>
            <div className="bg-dark-800 rounded-xl p-4 border border-status-critical/30 bg-status-critical/5">
              <p className="text-status-critical text-sm mb-1">严重预警</p>
              <p className="text-2xl font-bold text-status-critical data-number">{stats.critical}</p>
            </div>
            <div className="bg-dark-800 rounded-xl p-4 border border-status-warning/30 bg-status-warning/5">
              <p className="text-status-warning text-sm mb-1">待处理</p>
              <p className="text-2xl font-bold text-status-warning data-number">{stats.pending}</p>
            </div>
            <div className="bg-dark-800 rounded-xl p-4 border border-primary-500/30 bg-primary-500/5">
              <p className="text-primary-300 text-sm mb-1">处理中</p>
              <p className="text-2xl font-bold text-primary-300 data-number">{stats.processing}</p>
            </div>
          </div>

          {/* 筛选栏 */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
                <input
                  type="text"
                  placeholder="搜索预警..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500"
                />
              </div>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
              >
                <option value="all">全部级别</option>
                <option value="critical">严重</option>
                <option value="warning">警告</option>
                <option value="info">提示</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
              >
                <option value="all">全部状态</option>
                <option value="pending">待处理</option>
                <option value="processing">处理中</option>
                <option value="resolved">已解决</option>
                <option value="ignored">已忽略</option>
              </select>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
              <Plus className="w-4 h-4" />
              手动预警
            </button>
          </div>
        </div>

        {/* 预警列表 */}
        <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3">
          {filteredAlerts.map((alert) => {
            const MetricIcon = metricIcons[alert.metricType];
            return (
              <div
                key={alert.id}
                onClick={() => setSelectedAlert(alert)}
                className={cn(
                  'p-5 rounded-xl border cursor-pointer transition-all card-hover',
                  levelColors[alert.level],
                  selectedAlert?.id === alert.id
                    ? 'border-primary-500 shadow-glow'
                    : 'border-dark-600 bg-dark-800'
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0',
                      alert.level === 'critical'
                        ? 'bg-status-critical/20 text-status-critical'
                        : alert.level === 'warning'
                        ? 'bg-status-warning/20 text-status-warning'
                        : 'bg-status-info/20 text-status-info'
                    )}
                  >
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-white truncate">{alert.serverName}</h4>
                      <StatusBadge status={alert.level} size="sm" />
                      <StatusBadge status={alert.status} size="sm" />
                    </div>
                    <p className="text-sm text-dark-300 line-clamp-2 mb-3">{alert.message}</p>
                    <div className="flex items-center gap-6 text-xs text-dark-400">
                      <span className="flex items-center gap-1">
                        <MetricIcon className="w-3.5 h-3.5" />
                        {metricLabels[alert.metricType]}: {alert.predictedValue}%
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        阈值: {alert.threshold}%
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(alert.createdAt).toLocaleString('zh-CN')}
                      </span>
                      {alert.assignee && (
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {alert.assignee}
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-dark-500 flex-shrink-0" />
                </div>
              </div>
            );
          })}

          {filteredAlerts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-dark-500">
              <AlertTriangle className="w-16 h-16 mb-4 opacity-50" />
              <p className="text-lg">暂无预警记录</p>
              <p className="text-sm mt-1">所有系统运行正常</p>
            </div>
          )}
        </div>
      </div>

      {/* 预警详情 */}
      <div className="w-96 flex-shrink-0 bg-dark-800 rounded-xl border border-dark-600 overflow-hidden flex flex-col">
        {selectedAlert ? (
          <>
            <div className="p-5 border-b border-dark-600">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">预警详情</h3>
                <StatusBadge status={selectedAlert.level} />
              </div>
              <p className="text-dark-300 text-sm">{selectedAlert.message}</p>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-6">
              {/* 基本信息 */}
              <div>
                <h4 className="text-sm font-medium text-white mb-3">基本信息</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">预警ID</span>
                    <span className="text-white font-mono">{selectedAlert.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">服务器</span>
                    <span className="text-white">{selectedAlert.serverName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">资源类型</span>
                    <span className="text-white">{metricLabels[selectedAlert.metricType]}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">当前值</span>
                    <span className="text-white data-number">{selectedAlert.currentValue}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">预测值</span>
                    <span className="text-status-warning font-semibold data-number">
                      {selectedAlert.predictedValue}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">预警阈值</span>
                    <span className="text-white data-number">{selectedAlert.threshold}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">预测时间</span>
                    <span className="text-white">
                      {new Date(selectedAlert.predictedDate).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">创建时间</span>
                    <span className="text-white">
                      {new Date(selectedAlert.createdAt).toLocaleString('zh-CN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* 处理状态 */}
              <div>
                <h4 className="text-sm font-medium text-white mb-3">处理状态</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-400">当前状态</span>
                    <StatusBadge status={selectedAlert.status} size="sm" />
                  </div>
                  {selectedAlert.assignee && (
                    <div className="flex justify-between text-sm">
                      <span className="text-dark-400">负责人</span>
                      <span className="text-white">{selectedAlert.assignee}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 处理建议 */}
              <div>
                <h4 className="text-sm font-medium text-white mb-3">处理建议</h4>
                <div className="p-3 bg-dark-700/50 rounded-lg text-sm text-dark-300 space-y-2">
                  <p>• 立即检查相关服务运行状态</p>
                  <p>• 分析近期资源使用趋势</p>
                  <p>• 评估是否需要扩容</p>
                  <p>• 考虑优化应用性能</p>
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="p-5 border-t border-dark-600 space-y-3">
              {selectedAlert.status === 'pending' && (
                <button
                  onClick={() => handleAlertAction(selectedAlert.id, 'processing')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  标记为处理中
                </button>
              )}
              <button
                onClick={() => handleAlertAction(selectedAlert.id, 'resolve')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-status-success/20 hover:bg-status-success/30 text-status-success text-sm font-medium rounded-lg transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                标记已解决
              </button>
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent-orange/20 hover:bg-accent-orange/30 text-accent-orange text-sm font-medium rounded-lg transition-colors">
                <TrendingUp className="w-4 h-4" />
                生成扩容建议
              </button>
              <button
                onClick={() => handleAlertAction(selectedAlert.id, 'ignore')}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-dark-700 hover:bg-dark-600 text-dark-300 text-sm font-medium rounded-lg transition-colors"
              >
                <XCircle className="w-4 h-4" />
                忽略预警
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-dark-500 p-8">
            <AlertTriangle className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">选择一条预警查看详情</p>
          </div>
        )}
      </div>
    </div>
  );
}
