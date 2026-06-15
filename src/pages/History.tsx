import { useEffect, useState } from 'react';
import {
  History,
  Search,
  Download,
  AlertTriangle,
  TrendingUp,
  FileText,
  Filter,
  Calendar,
  User,
  Clock,
} from 'lucide-react';
import api from '@/services/api';
import StatusBadge from '@/components/StatusBadge';
import type { Alert, ScalingRecommendation, OperationLog } from '@shared/types';
import { cn } from '@/lib/utils';

type TabType = 'alerts' | 'scaling' | 'logs';

export default function HistoryPage() {
  const [activeTab, setActiveTab] = useState<TabType>('alerts');
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [scalingRecords, setScalingRecords] = useState<ScalingRecommendation[]>([]);
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'alerts') {
          const res = await api.get<{ list: Alert[]; total: number }>(
            '/history/alerts?pageSize=50'
          );
          if (res.success && res.data) {
            setAlerts(res.data.list || []);
          }
        } else if (activeTab === 'scaling') {
          const res = await api.get<{ list: ScalingRecommendation[]; total: number }>(
            '/history/scaling?pageSize=50'
          );
          if (res.success && res.data) {
            setScalingRecords(res.data.list || []);
          }
        } else if (activeTab === 'logs') {
          const res = await api.get<{ list: OperationLog[]; total: number }>(
            '/history/logs?pageSize=50'
          );
          if (res.success && res.data) {
            setLogs(res.data.list || []);
          }
        }
      } catch (error) {
        console.error('Failed to fetch history:', error);
      }
      setLoading(false);
    };
    fetchData();
  }, [activeTab]);

  const tabs = [
    { key: 'alerts', label: '预警历史', icon: AlertTriangle },
    { key: 'scaling', label: '扩容历史', icon: TrendingUp },
    { key: 'logs', label: '操作日志', icon: FileText },
  ];

  const toggleSelectAll = () => {
    const allItems =
      activeTab === 'alerts'
        ? alerts.map((a) => a.id)
        : activeTab === 'scaling'
        ? scalingRecords.map((s) => s.id)
        : logs.map((l) => l.id);

    if (selectedItems.length === allItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(allItems);
    }
  };

  const toggleSelectItem = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter((item) => item !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const handleBatchExport = () => {
    if (selectedItems.length === 0) {
      alert('请先选择要导出的记录');
      return;
    }
    alert(`已选择 ${selectedItems.length} 条记录，开始批量导出...`);
  };

  const handleExportAll = () => {
    alert('开始导出全部记录...');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* 页面标题和操作 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1 bg-dark-800 p-1 rounded-lg">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key as TabType);
                  setSelectedItems([]);
                }}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
                  activeTab === tab.key
                    ? 'bg-primary-500 text-white shadow-glow'
                    : 'text-dark-300 hover:text-white hover:bg-dark-700'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleBatchExport}
              className="flex items-center gap-2 px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              批量导出 ({selectedItems.length})
            </button>
            <button
              onClick={handleExportAll}
              className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              导出全部
            </button>
          </div>
        </div>

        {/* 筛选栏 */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="搜索记录..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-dark-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
            />
            <span className="text-dark-400">至</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-dark-300 hover:text-white hover:border-dark-500 transition-colors">
            <Filter className="w-4 h-4" />
            更多筛选
          </button>
        </div>
      </div>

      {/* 历史记录列表 */}
      <div className="flex-1 overflow-y-auto scrollbar-thin bg-dark-800 rounded-xl border border-dark-600">
        {activeTab === 'alerts' && (
          <table className="w-full">
            <thead className="sticky top-0 bg-dark-700 z-10">
              <tr className="text-left text-dark-300 text-sm">
                <th className="p-4 w-12">
                  <input
                    type="checkbox"
                    checked={selectedItems.length === alerts.length && alerts.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-dark-500 bg-dark-600 text-primary-500 focus:ring-primary-500"
                  />
                </th>
                <th className="p-4 font-medium">预警级别</th>
                <th className="p-4 font-medium">服务器</th>
                <th className="p-4 font-medium">资源类型</th>
                <th className="p-4 font-medium">预测值</th>
                <th className="p-4 font-medium">状态</th>
                <th className="p-4 font-medium">创建时间</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {alerts.map((alert) => (
                <tr
                  key={alert.id}
                  className="border-b border-dark-700 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(alert.id)}
                      onChange={() => toggleSelectItem(alert.id)}
                      className="rounded border-dark-500 bg-dark-600 text-primary-500 focus:ring-primary-500"
                    />
                  </td>
                  <td className="p-4">
                    <StatusBadge status={alert.level} size="sm" />
                  </td>
                  <td className="p-4 text-white font-medium">{alert.serverName}</td>
                  <td className="p-4 text-dark-300 uppercase">{alert.metricType}</td>
                  <td className="p-4 text-status-warning data-number">{alert.predictedValue}%</td>
                  <td className="p-4">
                    <StatusBadge status={alert.status} size="sm" />
                  </td>
                  <td className="p-4 text-dark-400">
                    {new Date(alert.createdAt).toLocaleString('zh-CN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'scaling' && (
          <table className="w-full">
            <thead className="sticky top-0 bg-dark-700 z-10">
              <tr className="text-left text-dark-300 text-sm">
                <th className="p-4 w-12">
                  <input
                    type="checkbox"
                    checked={
                      selectedItems.length === scalingRecords.length && scalingRecords.length > 0
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-dark-500 bg-dark-600 text-primary-500 focus:ring-primary-500"
                  />
                </th>
                <th className="p-4 font-medium">服务器</th>
                <th className="p-4 font-medium">资源类型</th>
                <th className="p-4 font-medium">规格变更</th>
                <th className="p-4 font-medium">预估成本</th>
                <th className="p-4 font-medium">优先级</th>
                <th className="p-4 font-medium">状态</th>
                <th className="p-4 font-medium">创建时间</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {scalingRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-dark-700 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(record.id)}
                      onChange={() => toggleSelectItem(record.id)}
                      className="rounded border-dark-500 bg-dark-600 text-primary-500 focus:ring-primary-500"
                    />
                  </td>
                  <td className="p-4 text-white font-medium">{record.serverName}</td>
                  <td className="p-4 text-dark-300 uppercase">{record.metricType}</td>
                  <td className="p-4 text-dark-200">
                    {record.currentSpec} →{' '}
                    <span className="text-status-success">{record.recommendedSpec}</span>
                  </td>
                  <td className="p-4 text-accent-orange font-medium data-number">
                    ¥{record.estimatedCost.toLocaleString()}/{record.costUnit.replace('元/', '')}
                  </td>
                  <td className="p-4">
                    <span
                      className={cn(
                        'px-2 py-1 rounded text-xs font-medium',
                        record.priority === 'high'
                          ? 'bg-status-critical/20 text-status-critical'
                          : record.priority === 'medium'
                          ? 'bg-status-warning/20 text-status-warning'
                          : 'bg-status-info/20 text-status-info'
                      )}
                    >
                      {record.priority === 'high' ? '高' : record.priority === 'medium' ? '中' : '低'}
                    </span>
                  </td>
                  <td className="p-4">
                    <StatusBadge status={record.status} size="sm" />
                  </td>
                  <td className="p-4 text-dark-400">
                    {new Date(record.createdAt).toLocaleString('zh-CN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'logs' && (
          <table className="w-full">
            <thead className="sticky top-0 bg-dark-700 z-10">
              <tr className="text-left text-dark-300 text-sm">
                <th className="p-4 w-12">
                  <input
                    type="checkbox"
                    checked={selectedItems.length === logs.length && logs.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-dark-500 bg-dark-600 text-primary-500 focus:ring-primary-500"
                  />
                </th>
                <th className="p-4 font-medium">操作人</th>
                <th className="p-4 font-medium">操作类型</th>
                <th className="p-4 font-medium">所属模块</th>
                <th className="p-4 font-medium">操作详情</th>
                <th className="p-4 font-medium">操作时间</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-dark-700 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(log.id)}
                      onChange={() => toggleSelectItem(log.id)}
                      className="rounded border-dark-500 bg-dark-600 text-primary-500 focus:ring-primary-500"
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-500/30 flex items-center justify-center text-primary-300 text-xs font-medium">
                        {log.operator.charAt(0)}
                      </div>
                      <span className="text-white">{log.operator}</span>
                    </div>
                  </td>
                  <td className="p-4 text-primary-300">{log.operationType}</td>
                  <td className="p-4 text-dark-300">{log.module}</td>
                  <td className="p-4 text-dark-400 max-w-md truncate">{log.detail}</td>
                  <td className="p-4 text-dark-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('zh-CN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
