import { useEffect, useState } from 'react';
import {
  TrendingUp,
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  Search,
  Filter,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  Package,
  Truck,
  Calendar,
  DollarSign,
  User,
  FileText,
  ChevronRight,
  Star,
  Phone,
  Mail,
  Building2,
} from 'lucide-react';
import api from '@/services/api';
import StatusBadge from '@/components/StatusBadge';
import type {
  ScalingRecommendation,
  PurchaseOrder,
  Supplier,
} from '@shared/types';
import { cn } from '@/lib/utils';

type TabType = 'recommendations' | 'orders' | 'suppliers';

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

export default function Scaling() {
  const [activeTab, setActiveTab] = useState<TabType>('recommendations');
  const [recommendations, setRecommendations] = useState<ScalingRecommendation[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'recommendations') {
          let url = '/scaling/recommendations';
          if (statusFilter !== 'all') {
            url += `?status=${statusFilter}`;
          }
          const res = await api.get<ScalingRecommendation[]>(url);
          if (res.success && res.data) {
            setRecommendations(res.data);
          }
        } else if (activeTab === 'orders') {
          let url = '/purchase-orders';
          if (statusFilter !== 'all') {
            url += `?status=${statusFilter}`;
          }
          const res = await api.get<PurchaseOrder[]>(url);
          if (res.success && res.data) {
            setOrders(res.data);
          }
        } else if (activeTab === 'suppliers') {
          const res = await api.get<Supplier[]>('/suppliers');
          if (res.success && res.data) {
            setSuppliers(res.data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
      setLoading(false);
    };
    fetchData();
  }, [activeTab, statusFilter]);

  const handleSubmitApproval = async (id: string) => {
    const res = await api.post(`/scaling/recommendations/${id}/submit`);
    if (res.success) {
      const updated = recommendations.map((r) =>
        r.id === id ? { ...r, status: 'pending_approval' as const } : r
      );
      setRecommendations(updated);
    }
  };

  const handleApprove = async (id: string) => {
    const res = await api.post(`/scaling/recommendations/${id}/approve`);
    if (res.success) {
      const updated = recommendations.map((r) =>
        r.id === id ? { ...r, status: 'approved' as const } : r
      );
      setRecommendations(updated);
    }
  };

  const handleReject = async (id: string) => {
    const res = await api.post(`/scaling/recommendations/${id}/reject`);
    if (res.success) {
      const updated = recommendations.map((r) =>
        r.id === id ? { ...r, status: 'rejected' as const } : r
      );
      setRecommendations(updated);
    }
  };

  const tabs = [
    { key: 'recommendations', label: '扩容建议', icon: TrendingUp },
    { key: 'orders', label: '采购工单', icon: Package },
    { key: 'suppliers', label: '供应商管理', icon: Building2 },
  ];

  const filteredRecommendations = recommendations.filter(
    (r) =>
      r.serverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrders = orders.filter(
    (o) =>
      o.orderNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.supplierName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.contactPerson.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-status-critical bg-status-critical/10';
      case 'medium':
        return 'text-status-warning bg-status-warning/10';
      default:
        return 'text-status-info bg-status-info/10';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return '高';
      case 'medium':
        return '中';
      default:
        return '低';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* 标签页和筛选 */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1 bg-dark-800 p-1 rounded-lg">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabType)}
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

          {activeTab !== 'suppliers' && (
            <button className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors">
              <Plus className="w-4 h-4" />
              {activeTab === 'recommendations' ? '新建建议' : '新建工单'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder={`搜索${tabs.find((t) => t.key === activeTab)?.label}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500"
            />
          </div>
          {activeTab !== 'suppliers' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-sm text-white focus:outline-none focus:border-primary-500"
            >
              <option value="all">全部状态</option>
              {activeTab === 'recommendations' ? (
                <>
                  <option value="draft">草稿</option>
                  <option value="pending_approval">待审批</option>
                  <option value="approved">已通过</option>
                  <option value="rejected">已驳回</option>
                  <option value="implemented">已实施</option>
                </>
              ) : (
                <>
                  <option value="draft">草稿</option>
                  <option value="ordered">已下单</option>
                  <option value="delivering">配送中</option>
                  <option value="delivered">已送达</option>
                  <option value="completed">已完成</option>
                  <option value="cancelled">已取消</option>
                </>
              )}
            </select>
          )}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {activeTab === 'recommendations' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredRecommendations.map((rec) => {
              const MetricIcon = metricIcons[rec.metricType];
              return (
                <div
                  key={rec.id}
                  className="bg-dark-800 rounded-xl border border-dark-600 p-5 card-hover"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary-500/20 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-primary-400" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{rec.serverName}</h4>
                        <p className="text-sm text-dark-400 flex items-center gap-1">
                          <MetricIcon className="w-3.5 h-3.5" />
                          {metricLabels[rec.metricType]}扩容
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={cn(
                          'px-2.5 py-1 rounded-md text-xs font-medium',
                          getPriorityColor(rec.priority)
                        )}
                      >
                        {getPriorityLabel(rec.priority)}优先级
                      </span>
                      <StatusBadge status={rec.status} size="sm" />
                    </div>
                  </div>

                  <p className="text-sm text-dark-300 line-clamp-2 mb-4">{rec.description}</p>

                  <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-dark-700/50 rounded-lg">
                    <div>
                      <p className="text-xs text-dark-400 mb-1">当前规格</p>
                      <p className="text-sm text-white font-medium">{rec.currentSpec}</p>
                    </div>
                    <div className="flex items-center justify-center">
                      <ChevronRight className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="text-xs text-dark-400 mb-1">建议规格</p>
                      <p className="text-sm text-status-success font-medium">
                        {rec.recommendedSpec}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm mb-4">
                    <div className="flex items-center gap-1 text-dark-400">
                      <Package className="w-4 h-4" />
                      <span>数量: {rec.quantity} 台</span>
                    </div>
                    <div className="flex items-center gap-1 text-accent-orange">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-bold data-number">
                        ¥{rec.estimatedCost.toLocaleString()}/{rec.costUnit.replace('元/', '')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-dark-600">
                    <span className="text-xs text-dark-500">
                      创建于 {new Date(rec.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                    <div className="flex gap-2">
                      {rec.status === 'draft' && (
                        <button
                          onClick={() => handleSubmitApproval(rec.id)}
                          className="px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white text-xs font-medium rounded-lg transition-colors"
                        >
                          提交审批
                        </button>
                      )}
                      {rec.status === 'pending_approval' && (
                        <>
                          <button
                            onClick={() => handleApprove(rec.id)}
                            className="px-3 py-1.5 bg-status-success/20 hover:bg-status-success/30 text-status-success text-xs font-medium rounded-lg transition-colors"
                          >
                            通过
                          </button>
                          <button
                            onClick={() => handleReject(rec.id)}
                            className="px-3 py-1.5 bg-status-critical/20 hover:bg-status-critical/30 text-status-critical text-xs font-medium rounded-lg transition-colors"
                          >
                            驳回
                          </button>
                        </>
                      )}
                      {rec.status === 'approved' && (
                        <button className="px-3 py-1.5 bg-accent-orange/20 hover:bg-accent-orange/30 text-accent-orange text-xs font-medium rounded-lg transition-colors">
                          创建工单
                        </button>
                      )}
                      {rec.status === 'implemented' && (
                        <span className="px-3 py-1.5 bg-status-success/10 text-status-success text-xs font-medium rounded-lg">
                          已完成
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-dark-800 rounded-xl border border-dark-600 p-5 card-hover"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-accent-purple/20 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-accent-purple" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">{order.orderNo}</h4>
                      <p className="text-sm text-dark-400">{order.supplierName}</p>
                    </div>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="p-3 bg-dark-700/50 rounded-lg">
                    <p className="text-xs text-dark-400 mb-1">物品数量</p>
                    <p className="text-sm text-white font-medium">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} 件
                    </p>
                  </div>
                  <div className="p-3 bg-dark-700/50 rounded-lg">
                    <p className="text-xs text-dark-400 mb-1">总金额</p>
                    <p className="text-sm text-accent-orange font-bold data-number">
                      ¥{order.totalAmount.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 bg-dark-700/50 rounded-lg">
                    <p className="text-xs text-dark-400 mb-1">交付截止</p>
                    <p className="text-sm text-white font-medium">
                      {new Date(order.deliveryDeadline).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  <div className="p-3 bg-dark-700/50 rounded-lg">
                    <p className="text-xs text-dark-400 mb-1">创建时间</p>
                    <p className="text-sm text-white font-medium">
                      {new Date(order.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>

                <div className="border-t border-dark-600 pt-4">
                  <p className="text-xs text-dark-400 mb-2">物品清单</p>
                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm py-2 px-3 bg-dark-700/30 rounded-lg"
                      >
                        <div>
                          <span className="text-white">{item.name}</span>
                          <span className="text-dark-400 ml-2">{item.spec}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-dark-300">x{item.quantity}</span>
                          <span className="text-accent-orange data-number">
                            ¥{item.unitPrice.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'suppliers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSuppliers.map((supplier) => (
              <div
                key={supplier.id}
                className="bg-dark-800 rounded-xl border border-dark-600 p-5 card-hover"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow">
                    <Building2 className="w-7 h-7 text-white" />
                  </div>
                  <StatusBadge status={supplier.status} size="sm" />
                </div>

                <h4 className="text-lg font-semibold text-white mb-1">{supplier.name}</h4>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        'w-4 h-4',
                        i < Math.floor(supplier.rating)
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-dark-600'
                      )}
                    />
                  ))}
                  <span className="text-sm text-dark-400 ml-1">{supplier.rating}</span>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2 text-dark-300">
                    <User className="w-4 h-4 text-dark-500" />
                    <span>{supplier.contactPerson}</span>
                  </div>
                  <div className="flex items-center gap-2 text-dark-300">
                    <Phone className="w-4 h-4 text-dark-500" />
                    <span>{supplier.contactPhone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-dark-300">
                    <Mail className="w-4 h-4 text-dark-500" />
                    <span className="truncate">{supplier.contactEmail}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-dark-600">
                  <p className="text-xs text-dark-400 mb-2">主营产品</p>
                  <div className="flex flex-wrap gap-1">
                    {supplier.products.map((product, index) => (
                      <span
                        key={index}
                        className="px-2 py-0.5 bg-dark-700 text-dark-300 text-xs rounded-md"
                      >
                        {product}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
