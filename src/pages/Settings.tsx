import { useEffect, useState } from 'react';
import {
  Settings,
  Bell,
  Database,
  Users,
  Save,
  RefreshCw,
  AlertTriangle,
  Clock,
  Mail,
  MessageSquare,
  Smartphone,
} from 'lucide-react';
import api from '@/services/api';
import type { SystemConfig, ThresholdConfig } from '@shared/types';
import { cn } from '@/lib/utils';

type TabType = 'thresholds' | 'baseline' | 'notification' | 'suppliers';

const metricLabels: Record<string, string> = {
  cpu: 'CPU',
  memory: '内存',
  disk: '磁盘',
  network: '网络带宽',
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('thresholds');
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    const res = await api.get<SystemConfig>('/config');
    if (res.success && res.data) {
      setConfig(res.data);
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!config) return;
    setSaving(true);
    const res = await api.put<SystemConfig>('/config', config);
    if (res.success) {
      alert('配置保存成功');
    }
    setSaving(false);
  };

  const handleThresholdChange = (
    metric: keyof SystemConfig['thresholds'],
    level: 'warning' | 'critical',
    value: number
  ) => {
    if (!config) return;
    setConfig({
      ...config,
      thresholds: {
        ...config.thresholds,
        [metric]: {
          ...config.thresholds[metric],
          [level]: value,
        },
      },
    });
  };

  const handleBaselineChange = (
    key: keyof SystemConfig['baseline'],
    value: string | number
  ) => {
    if (!config) return;
    setConfig({
      ...config,
      baseline: {
        ...config.baseline,
        [key]: value,
      },
    });
  };

  const handleNotificationChange = (
    key: keyof SystemConfig['notification'],
    value: string[] | number
  ) => {
    if (!config) return;
    setConfig({
      ...config,
      notification: {
        ...config.notification,
        [key]: value,
      },
    });
  };

  const toggleChannel = (channel: string) => {
    if (!config) return;
    const channels = config.notification.channels;
    if (channels.includes(channel)) {
      handleNotificationChange(
        'channels',
        channels.filter((c) => c !== channel)
      );
    } else {
      handleNotificationChange('channels', [...channels, channel]);
    }
  };

  const tabs = [
    { key: 'thresholds', label: '阈值配置', icon: AlertTriangle },
    { key: 'baseline', label: '基线参数', icon: Database },
    { key: 'notification', label: '通知设置', icon: Bell },
    { key: 'suppliers', label: '供应商管理', icon: Users },
  ];

  if (loading || !config) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex gap-6">
      {/* 侧边设置菜单 */}
      <div className="w-56 flex-shrink-0">
        <div className="bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
          <div className="p-4 border-b border-dark-600">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary-400" />
              系统设置
            </h3>
          </div>
          <nav className="p-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabType)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all mb-1',
                  activeTab === tab.key
                    ? 'bg-primary-500/20 text-primary-300'
                    : 'text-dark-300 hover:bg-dark-700 hover:text-white'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* 设置内容区 */}
      <div className="flex-1 min-w-0 bg-dark-800 rounded-xl border border-dark-600 flex flex-col overflow-hidden">
        <div className="p-6 border-b border-dark-600 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {tabs.find((t) => t.key === activeTab)?.label}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={fetchConfig}
              className="flex items-center gap-2 px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              重置
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? '保存中...' : '保存配置'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
          {/* 阈值配置 */}
          {activeTab === 'thresholds' && (
            <div className="space-y-6">
              <p className="text-dark-400 text-sm mb-6">
                配置各资源类型的预警阈值，当资源使用率超过阈值时系统将自动生成预警。
              </p>

              {Object.entries(config.thresholds).map(([metric, thresholds]) => {
                const t = thresholds as ThresholdConfig;
                return (
                <div
                  key={metric}
                  className="bg-dark-700/50 rounded-xl p-5 border border-dark-600"
                >
                  <h3 className="text-white font-medium mb-4">{metricLabels[metric]}</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm text-dark-400 mb-2">
                        警告阈值 (%)
                      </label>
                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min="50"
                          max="100"
                          value={t.warning}
                          onChange={(e) =>
                            handleThresholdChange(
                              metric as keyof SystemConfig['thresholds'],
                              'warning',
                              parseInt(e.target.value)
                            )
                          }
                          className="flex-1 h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-status-warning"
                        />
                        <span className="text-status-warning font-bold w-16 text-right data-number">
                          {t.warning}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-dark-400 mb-2">
                        严重阈值 (%)
                      </label>
                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min="60"
                          max="100"
                          value={t.critical}
                          onChange={(e) =>
                            handleThresholdChange(
                              metric as keyof SystemConfig['thresholds'],
                              'critical',
                              parseInt(e.target.value)
                            )
                          }
                          className="flex-1 h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-status-critical"
                        />
                        <span className="text-status-critical font-bold w-16 text-right data-number">
                          {t.critical}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}

          {/* 基线参数 */}
          {activeTab === 'baseline' && (
            <div className="space-y-6">
              <p className="text-dark-400 text-sm mb-6">
                配置动态基线和预测算法的相关参数，影响容量预测的准确性。
              </p>

              <div className="bg-dark-700/50 rounded-xl p-5 border border-dark-600 space-y-6">
                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    历史数据天数
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="7"
                      max="90"
                      value={config.baseline.historyDays}
                      onChange={(e) =>
                        handleBaselineChange('historyDays', parseInt(e.target.value))
                      }
                      className="flex-1 h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                    <span className="text-primary-300 font-bold w-20 text-right data-number">
                      {config.baseline.historyDays} 天
                    </span>
                  </div>
                  <p className="text-xs text-dark-500 mt-2">
                    用于计算动态基线的历史数据天数，建议至少30天
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    预测天数
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="1"
                      max="30"
                      value={config.baseline.forecastDays}
                      onChange={(e) =>
                        handleBaselineChange('forecastDays', parseInt(e.target.value))
                      }
                      className="flex-1 h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                    <span className="text-primary-300 font-bold w-20 text-right data-number">
                      {config.baseline.forecastDays} 天
                    </span>
                  </div>
                  <p className="text-xs text-dark-500 mt-2">
                    预测未来多少天的资源需求，预测越远准确度越低
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">
                    基线更新频率
                  </label>
                  <select
                    value={config.baseline.updateFrequency}
                    onChange={(e) =>
                      handleBaselineChange('updateFrequency', e.target.value)
                    }
                    className="w-full px-4 py-2.5 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  >
                    <option value="hourly">每小时</option>
                    <option value="daily">每天</option>
                    <option value="weekly">每周</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 通知设置 */}
          {activeTab === 'notification' && (
            <div className="space-y-6">
              <p className="text-dark-400 text-sm mb-6">
                配置预警通知渠道和升级规则，确保重要预警及时处理。
              </p>

              <div className="bg-dark-700/50 rounded-xl p-5 border border-dark-600 mb-6">
                <h3 className="text-white font-medium mb-4">通知渠道</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { key: 'email', label: '邮件通知', icon: Mail },
                    { key: 'sms', label: '短信通知', icon: Smartphone },
                    { key: 'wechat', label: '企业微信', icon: MessageSquare },
                  ].map((channel) => (
                    <button
                      key={channel.key}
                      onClick={() => toggleChannel(channel.key)}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all text-left',
                        config.notification.channels.includes(channel.key)
                          ? 'border-primary-500 bg-primary-500/10'
                          : 'border-dark-600 bg-dark-700/50 hover:border-dark-500'
                      )}
                    >
                      <channel.icon
                        className={cn(
                          'w-6 h-6 mb-2',
                          config.notification.channels.includes(channel.key)
                            ? 'text-primary-400'
                            : 'text-dark-400'
                        )}
                      />
                      <p
                        className={cn(
                          'text-sm font-medium',
                          config.notification.channels.includes(channel.key)
                            ? 'text-white'
                            : 'text-dark-300'
                        )}
                      >
                        {channel.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-dark-700/50 rounded-xl p-5 border border-dark-600">
                <h3 className="text-white font-medium mb-4">升级规则</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm text-dark-400 mb-2">
                      超时升级时间 (小时)
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="1"
                        max="72"
                        value={config.notification.escalationTimeout}
                        onChange={(e) =>
                          handleNotificationChange(
                            'escalationTimeout',
                            parseInt(e.target.value)
                          )
                        }
                        className="flex-1 h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-status-critical"
                      />
                      <span className="text-status-critical font-bold w-20 text-right data-number">
                        {config.notification.escalationTimeout} 小时
                      </span>
                    </div>
                    <p className="text-xs text-dark-500 mt-2">
                      预警超时未处理时，自动升级通知到IT管理群
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm text-dark-400 mb-2">
                      通知群组
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {config.notification.notificationGroups.map((group, index) => (
                        <span
                          key={index}
                          className="px-3 py-1.5 bg-dark-600 text-dark-200 text-sm rounded-lg"
                        >
                          {group === 'admin' ? '管理员组' : 'IT管理组'}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 供应商管理 */}
          {activeTab === 'suppliers' && (
            <div className="space-y-4">
              <p className="text-dark-400 text-sm mb-6">
                管理供应商信息，用于采购工单的创建和跟踪。
              </p>

              <div className="flex justify-end">
                <button className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
                  <Users className="w-4 h-4" />
                  添加供应商
                </button>
              </div>

              <div className="space-y-3">
                {[
                  {
                    name: '华为云服务商',
                    contact: '张经理',
                    phone: '13800138001',
                    products: ['云服务器', '云数据库', '对象存储'],
                    rating: 4.8,
                    status: 'active',
                  },
                  {
                    name: '阿里云服务商',
                    contact: '李经理',
                    phone: '13900139002',
                    products: ['ECS服务器', 'RDS数据库', 'OSS存储'],
                    rating: 4.9,
                    status: 'active',
                  },
                  {
                    name: '戴尔硬件供应商',
                    contact: '王经理',
                    phone: '13700137003',
                    products: ['物理服务器', '存储设备', '网络设备'],
                    rating: 4.5,
                    status: 'active',
                  },
                ].map((supplier, index) => (
                  <div
                    key={index}
                    className="bg-dark-700/50 rounded-xl p-5 border border-dark-600 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{supplier.name}</h4>
                        <p className="text-sm text-dark-400">
                          联系人：{supplier.contact} · {supplier.phone}
                        </p>
                        <div className="flex gap-1 mt-1">
                          {supplier.products.map((product, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-dark-600 text-dark-300 text-xs rounded"
                            >
                              {product}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-yellow-400">
                          <span className="font-bold">{supplier.rating}</span>
                          <span className="text-sm">分</span>
                        </div>
                        <span
                          className={cn(
                            'text-xs px-2 py-0.5 rounded',
                            supplier.status === 'active'
                              ? 'bg-status-success/20 text-status-success'
                              : 'bg-dark-500 text-dark-300'
                          )}
                        >
                          {supplier.status === 'active' ? '合作中' : '已停用'}
                        </span>
                      </div>
                      <button className="p-2 text-dark-400 hover:text-white hover:bg-dark-600 rounded-lg transition-colors">
                        <Settings className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
