import { useEffect, useState } from 'react';
import {
  FileBarChart,
  FileText,
  Download,
  Plus,
  Calendar,
  Search,
  Filter,
  FileSpreadsheet,
  File as FileIcon,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import api from '@/services/api';
import type { HealthReport } from '@shared/types';
import { cn } from '@/lib/utils';

export default function Reports() {
  const [reports, setReports] = useState<HealthReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<HealthReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    const res = await api.get<HealthReport[]>('/reports');
    if (res.success && res.data) {
      setReports(res.data);
      if (res.data.length > 0) {
        setSelectedReport(res.data[0]);
      }
    }
    setLoading(false);
  };

  const handleGenerateReport = async () => {
    setGenerating(true);
    const res = await api.post('/reports/generate', {});
    if (res.success) {
      fetchReports();
    }
    setGenerating(false);
  };

  const handleExport = (reportId: string, format: string) => {
    api.get(`/reports/${reportId}/export?format=${format}`);
    alert(`报告导出成功，格式: ${format.toUpperCase()}`);
  };

  const filteredReports = reports.filter((r) =>
    r.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-status-success';
    if (score >= 60) return 'text-status-warning';
    return 'text-status-critical';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'from-status-success/20 to-status-success/5';
    if (score >= 60) return 'from-status-warning/20 to-status-warning/5';
    return 'from-status-critical/20 to-status-critical/5';
  };

  if (loading && reports.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex gap-6">
      {/* 报告列表 */}
      <div className="w-80 flex-shrink-0 flex flex-col bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
        <div className="p-4 border-b border-dark-600">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">报告列表</h3>
            <button
              onClick={handleGenerateReport}
              disabled={generating}
              className={cn(
                'flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                generating
                  ? 'bg-dark-600 text-dark-400 cursor-not-allowed'
                  : 'bg-primary-500 hover:bg-primary-600 text-white'
              )}
            >
              <Plus className="w-3.5 h-3.5" />
              {generating ? '生成中...' : '生成报告'}
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="搜索报告..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              onClick={() => setSelectedReport(report)}
              className={cn(
                'p-4 border-b border-dark-700 cursor-pointer transition-colors',
                selectedReport?.id === report.id
                  ? 'bg-primary-500/10 border-l-2 border-l-primary-500'
                  : 'hover:bg-dark-700/50'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-accent-teal flex items-center justify-center">
                  <FileBarChart className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{report.title}</p>
                  <p className="text-xs text-dark-400">
                    {new Date(report.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-1 text-xs text-dark-400">
                  <BarChart3 className="w-3.5 h-3.5" />
                  健康评分
                </div>
                <span
                  className={cn(
                    'text-sm font-bold data-number',
                    getScoreColor(report.summary.healthScore)
                  )}
                >
                  {report.summary.healthScore}分
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 报告详情 */}
      <div className="flex-1 min-w-0 flex flex-col bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
        {selectedReport ? (
          <>
            {/* 报告头部 */}
            <div className="p-6 border-b border-dark-600">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2">{selectedReport.title}</h2>
                  <p className="text-sm text-dark-400">
                    生成时间：{new Date(selectedReport.createdAt).toLocaleString('zh-CN')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleExport(selectedReport.id, 'pdf')}
                    className="flex items-center gap-2 px-4 py-2 bg-status-critical/20 hover:bg-status-critical/30 text-status-critical text-sm font-medium rounded-lg transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    导出PDF
                  </button>
                  <button
                    onClick={() => handleExport(selectedReport.id, 'excel')}
                    className="flex items-center gap-2 px-4 py-2 bg-status-success/20 hover:bg-status-success/30 text-status-success text-sm font-medium rounded-lg transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    导出Excel
                  </button>
                </div>
              </div>
            </div>

            {/* 报告内容 */}
            <div className="flex-1 overflow-y-auto scrollbar-thin p-6 space-y-6">
              {/* 健康评分 */}
              <div
                className={cn(
                  'p-6 rounded-xl bg-gradient-to-r',
                  getScoreBg(selectedReport.summary.healthScore)
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">容量健康评分</h3>
                    <p className="text-sm text-dark-300">综合评估系统容量健康状况</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={cn(
                        'text-5xl font-bold display-font',
                        getScoreColor(selectedReport.summary.healthScore)
                      )}
                    >
                      {selectedReport.summary.healthScore}
                    </span>
                    <span className="text-2xl text-dark-400">/100</span>
                  </div>
                </div>
              </div>

              {/* 核心指标 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-dark-700/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                      <FileIcon className="w-4 h-4 text-primary-400" />
                    </div>
                    <span className="text-sm text-dark-300">服务器总数</span>
                  </div>
                  <p className="text-2xl font-bold text-white data-number">
                    {selectedReport.summary.totalServers}
                  </p>
                </div>
                <div className="p-4 bg-dark-700/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-status-critical/20 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-status-critical" />
                    </div>
                    <span className="text-sm text-dark-300">预警总数</span>
                  </div>
                  <p className="text-2xl font-bold text-status-critical data-number">
                    {selectedReport.summary.alertCount}
                  </p>
                </div>
                <div className="p-4 bg-dark-700/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-accent-purple/20 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-accent-purple" />
                    </div>
                    <span className="text-sm text-dark-300">扩容项目</span>
                  </div>
                  <p className="text-2xl font-bold text-white data-number">
                    {selectedReport.summary.scalingCount}
                  </p>
                </div>
                <div className="p-4 bg-dark-700/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-status-success/20 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-status-success" />
                    </div>
                    <span className="text-sm text-dark-300">扩容完成率</span>
                  </div>
                  <p className="text-2xl font-bold text-status-success data-number">
                    {selectedReport.summary.scalingCompletionRate}%
                  </p>
                </div>
              </div>

              {/* 资源利用率 */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">平均资源利用率</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'CPU', value: selectedReport.summary.avgCpuUsage, color: '#1A73E8' },
                    { label: '内存', value: selectedReport.summary.avgMemoryUsage, color: '#8B5CF6' },
                    { label: '磁盘', value: selectedReport.summary.avgDiskUsage, color: '#F39C12' },
                    { label: '网络', value: selectedReport.summary.avgNetworkUsage, color: '#2DD4BF' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-4 bg-dark-700/50 rounded-xl text-center"
                    >
                      <div
                        className="text-3xl font-bold data-number mb-2"
                        style={{ color: item.color }}
                      >
                        {item.value}%
                      </div>
                      <p className="text-sm text-dark-400">{item.label}使用率</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 服务器详情 */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">各系统详情</h3>
                <div className="bg-dark-700/30 rounded-xl overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-dark-400 text-sm border-b border-dark-600">
                        <th className="p-4 font-medium">服务器名称</th>
                        <th className="p-4 font-medium">CPU</th>
                        <th className="p-4 font-medium">内存</th>
                        <th className="p-4 font-medium">磁盘</th>
                        <th className="p-4 font-medium">网络</th>
                        <th className="p-4 font-medium">预警数</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {selectedReport.serverDetails.map((server) => (
                        <tr
                          key={server.serverId}
                          className="border-b border-dark-700 last:border-0 hover:bg-dark-700/30"
                        >
                          <td className="p-4 text-white font-medium">{server.serverName}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-dark-600 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-primary-500"
                                  style={{ width: `${server.cpuUsage}%` }}
                                />
                              </div>
                              <span className="text-dark-300 text-xs w-10 data-number">
                                {server.cpuUsage}%
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-dark-600 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-accent-purple"
                                  style={{ width: `${server.memoryUsage}%` }}
                                />
                              </div>
                              <span className="text-dark-300 text-xs w-10 data-number">
                                {server.memoryUsage}%
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-dark-600 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-status-warning"
                                  style={{ width: `${server.diskUsage}%` }}
                                />
                              </div>
                              <span className="text-dark-300 text-xs w-10 data-number">
                                {server.diskUsage}%
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-dark-600 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-accent-teal"
                                  style={{ width: `${server.networkUsage}%` }}
                                />
                              </div>
                              <span className="text-dark-300 text-xs w-10 data-number">
                                {server.networkUsage}%
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span
                              className={cn(
                                'px-2 py-1 rounded-md text-xs font-medium',
                                server.alertCount > 0
                                  ? 'bg-status-critical/20 text-status-critical'
                                  : 'bg-status-success/20 text-status-success'
                              )}
                            >
                              {server.alertCount} 条
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-dark-500">
            <FileBarChart className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">选择一个报告查看详情</p>
          </div>
        )}
      </div>
    </div>
  );
}
