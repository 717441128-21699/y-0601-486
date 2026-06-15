import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Legend,
} from 'recharts';
import {
  Server,
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  Search,
  Filter,
  ChevronRight,
  Activity,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import api from '@/services/api';
import StatusBadge from '@/components/StatusBadge';
import ProgressRing from '@/components/ProgressRing';
import type { Server as ServerType, MetricDataPoint, ForecastData, Baseline } from '@shared/types';
import { cn } from '@/lib/utils';

const metricColors: Record<string, string> = {
  cpuUsage: '#1A73E8',
  memoryUsage: '#8B5CF6',
  diskUsage: '#F39C12',
  networkUsage: '#2DD4BF',
};

const metricLabels: Record<string, string> = {
  cpuUsage: 'CPU',
  memoryUsage: '内存',
  diskUsage: '磁盘',
  networkUsage: '网络',
};

export default function Monitor() {
  const [servers, setServers] = useState<ServerType[]>([]);
  const [selectedServer, setSelectedServer] = useState<ServerType | null>(null);
  const [metrics, setMetrics] = useState<MetricDataPoint[]>([]);
  const [forecast, setForecast] = useState<ForecastData[]>([]);
  const [baselines, setBaselines] = useState<Baseline[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeRange, setTimeRange] = useState('7');
  const [activeMetric, setActiveMetric] = useState('cpuUsage');

  useEffect(() => {
    const fetchServers = async () => {
      const res = await api.get<ServerType[]>('/servers');
      if (res.success && res.data) {
        setServers(res.data);
        if (res.data.length > 0) {
          setSelectedServer(res.data[0]);
        }
      }
      setLoading(false);
    };
    fetchServers();
  }, []);

  useEffect(() => {
    if (!selectedServer) return;

    const fetchDetails = async () => {
      const [metricsRes, forecastRes, baselineRes] = await Promise.all([
        api.get<MetricDataPoint[]>(`/servers/${selectedServer.id}/metrics?days=${timeRange}`),
        api.get<ForecastData[]>(`/servers/${selectedServer.id}/forecast?metric=cpu&days=7`),
        api.get<Baseline[]>(`/servers/${selectedServer.id}/baseline`),
      ]);

      if (metricsRes.success && metricsRes.data) {
        setMetrics(metricsRes.data);
      }
      if (forecastRes.success && forecastRes.data) {
        setForecast(forecastRes.data);
      }
      if (baselineRes.success && baselineRes.data) {
        setBaselines(baselineRes.data);
      }
    };

    fetchDetails();
  }, [selectedServer?.id, timeRange]);

  const filteredServers = servers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.ip.includes(searchTerm)
  );

  const getMetricColor = (value: number) => {
    if (value >= 90) return '#E74C3C';
    if (value >= 75) return '#F39C12';
    return '#1A73E8';
  };

  const chartData = metrics.map((m) => ({
    ...m,
    time: new Date(m.timestamp).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
    }),
  }));

  const combinedData = [
    ...chartData,
    ...forecast.map((f, i) => ({
      time: `预测+${i + 1}天`,
      [activeMetric]: f.predictedValue,
      predicted: true,
    })),
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex gap-6">
      {/* 服务器列表 */}
      <div className="w-80 flex-shrink-0 flex flex-col bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
        <div className="p-4 border-b border-dark-600">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="搜索服务器..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div className="flex items-center gap-2 mt-3">
            <button className="flex items-center gap-1 px-3 py-1.5 bg-dark-700 rounded-md text-xs text-dark-300 hover:text-white transition-colors">
              <Filter className="w-3 h-3" />
              筛选
            </button>
            <span className="text-xs text-dark-500">共 {filteredServers.length} 台</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {filteredServers.map((server) => (
            <div
              key={server.id}
              onClick={() => setSelectedServer(server)}
              className={cn(
                'p-4 border-b border-dark-700 cursor-pointer transition-colors',
                selectedServer?.id === server.id
                  ? 'bg-primary-500/10 border-l-2 border-l-primary-500'
                  : 'hover:bg-dark-700/50'
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    server.type === 'server'
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'bg-accent-purple/20 text-accent-purple'
                  )}
                >
                  <Server className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{server.name}</p>
                  <p className="text-xs text-dark-400 font-mono">{server.ip}</p>
                </div>
                <ChevronRight
                  className={cn(
                    'w-4 h-4 transition-colors',
                    selectedServer?.id === server.id
                      ? 'text-primary-400'
                      : 'text-dark-500'
                  )}
                />
              </div>
              <div className="flex items-center justify-between mt-3">
                <StatusBadge status={server.status} size="sm" />
                <div className="flex items-center gap-1 text-xs text-dark-400">
                  <Activity className="w-3 h-3" />
                  CPU {server.cpuUsage}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 服务器详情 */}
      <div className="flex-1 min-w-0 space-y-6 overflow-y-auto scrollbar-thin">
        {selectedServer && (
          <>
            {/* 服务器信息头 */}
            <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      'w-16 h-16 rounded-xl flex items-center justify-center',
                      selectedServer.type === 'server'
                        ? 'bg-primary-500/20 text-primary-400'
                        : 'bg-accent-purple/20 text-accent-purple'
                    )}
                  >
                    <Server className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{selectedServer.name}</h2>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-sm text-dark-400 font-mono">{selectedServer.ip}</span>
                      <span className="text-sm text-dark-400">{selectedServer.os}</span>
                      <StatusBadge status={selectedServer.status} />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
                  >
                    <option value="1">近24小时</option>
                    <option value="7">近7天</option>
                    <option value="30">近30天</option>
                    <option value="90">近90天</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 实时指标卡片 */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { key: 'cpu', label: 'CPU使用率', value: selectedServer.cpuUsage, icon: Cpu },
                { key: 'memory', label: '内存使用率', value: selectedServer.memoryUsage, icon: MemoryStick },
                { key: 'disk', label: '磁盘使用率', value: selectedServer.diskUsage, icon: HardDrive },
                { key: 'network', label: '网络带宽', value: selectedServer.networkUsage, icon: Wifi },
              ].map((item) => (
                <div
                  key={item.key}
                  className="bg-dark-800 rounded-xl p-5 border border-dark-600 card-hover"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${metricColors[item.key + 'Usage']}20` }}
                    >
                      <item.icon
                        className="w-5 h-5"
                        style={{ color: metricColors[item.key + 'Usage'] }}
                      />
                    </div>
                    <span className="text-dark-300 text-sm">{item.label}</span>
                  </div>
                  <div className="flex items-end justify-between">
                    <span
                      className="text-3xl font-bold data-number"
                      style={{ color: getMetricColor(item.value) }}
                    >
                      {item.value}%
                    </span>
                    <div className="flex items-center gap-1 text-xs text-status-critical">
                      <TrendingUp className="w-3 h-3" />
                      <span>+2.3%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 趋势图表 */}
            <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">资源使用趋势</h3>
                <div className="flex gap-2">
                  {Object.entries(metricLabels).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setActiveMetric(key)}
                      className={cn(
                        'px-3 py-1.5 text-xs font-medium rounded-lg transition-all',
                        activeMetric === key
                          ? 'bg-primary-500 text-white'
                          : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={metricColors[activeMetric]}
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor={metricColors[activeMetric]}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      dataKey="time"
                      stroke="#718096"
                      fontSize={12}
                      interval="preserveStartEnd"
                    />
                    <YAxis stroke="#718096" fontSize={12} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A2332',
                        border: '1px solid #2D3748',
                        borderRadius: '8px',
                        color: '#E2E8F0',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={activeMetric}
                      name={metricLabels[activeMetric]}
                      stroke={metricColors[activeMetric]}
                      fill="url(#colorMetric)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 基线与预测 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary-400" />
                  动态基线 (30天)
                </h3>
                <div className="space-y-4">
                  {baselines.map((baseline) => (
                    <div key={baseline.metricType} className="p-4 bg-dark-700/50 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-white">
                          {metricLabels[baseline.metricType + 'Usage']}
                        </span>
                        <span className="text-xs text-dark-400">
                          标准差: {baseline.stdDev}%
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div>
                          <p className="text-lg font-bold data-number text-primary-300">
                            {baseline.avgValue}%
                          </p>
                          <p className="text-xs text-dark-400">平均值</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold data-number text-status-warning">
                            {baseline.p95Value}%
                          </p>
                          <p className="text-xs text-dark-400">P95</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold data-number text-status-critical">
                            {baseline.p99Value}%
                          </p>
                          <p className="text-xs text-dark-400">P99</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold data-number text-accent-teal">
                            {baseline.maxValue}%
                          </p>
                          <p className="text-xs text-dark-400">最大值</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-accent-orange" />
                  未来7天预测
                </h3>
                <div className="h-48 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={forecast.map((f, i) => ({
                        day: `+${i + 1}天`,
                        predicted: f.predictedValue,
                        upper: f.upperBound,
                        lower: f.lowerBound,
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="day" stroke="#718096" fontSize={12} />
                      <YAxis stroke="#718096" fontSize={12} domain={[0, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1A2332',
                          border: '1px solid #2D3748',
                          borderRadius: '8px',
                          color: '#E2E8F0',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="predicted"
                        name="预测值"
                        stroke="#FF6B35"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ fill: '#FF6B35' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="p-4 bg-status-warning/10 border border-status-warning/30 rounded-lg">
                  <p className="text-sm text-status-warning">
                    <strong>风险提示：</strong> 预测第3天CPU使用率将达到
                    {forecast[2]?.predictedValue || '--'}%，超过预警阈值，建议提前扩容。
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
