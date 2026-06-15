import { cn } from '@/lib/utils';

type StatusType = 'running' | 'warning' | 'critical' | 'offline' | 'pending' | 'processing' | 'resolved' | 'ignored' | 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'implemented' | 'ordered' | 'delivering' | 'delivered' | 'completed' | 'cancelled' | 'high' | 'medium' | 'low' | 'info' | 'active' | 'inactive';

const statusConfig: Record<StatusType, { label: string; color: string; bg: string; dot?: boolean }> = {
  running: { label: '运行中', color: 'text-status-success', bg: 'bg-status-success/10 border-status-success/30', dot: true },
  warning: { label: '警告', color: 'text-status-warning', bg: 'bg-status-warning/10 border-status-warning/30', dot: true },
  critical: { label: '严重', color: 'text-status-critical', bg: 'bg-status-critical/10 border-status-critical/30', dot: true },
  offline: { label: '离线', color: 'text-dark-400', bg: 'bg-dark-600 border-dark-500', dot: true },
  pending: { label: '待处理', color: 'text-status-critical', bg: 'bg-status-critical/10 border-status-critical/30' },
  processing: { label: '处理中', color: 'text-status-warning', bg: 'bg-status-warning/10 border-status-warning/30' },
  resolved: { label: '已解决', color: 'text-status-success', bg: 'bg-status-success/10 border-status-success/30' },
  ignored: { label: '已忽略', color: 'text-dark-400', bg: 'bg-dark-600 border-dark-500' },
  draft: { label: '草稿', color: 'text-dark-400', bg: 'bg-dark-600 border-dark-500' },
  pending_approval: { label: '待审批', color: 'text-status-warning', bg: 'bg-status-warning/10 border-status-warning/30' },
  approved: { label: '已通过', color: 'text-status-success', bg: 'bg-status-success/10 border-status-success/30' },
  rejected: { label: '已驳回', color: 'text-status-critical', bg: 'bg-status-critical/10 border-status-critical/30' },
  implemented: { label: '已实施', color: 'text-status-success', bg: 'bg-status-success/10 border-status-success/30' },
  ordered: { label: '已下单', color: 'text-primary-300', bg: 'bg-primary-500/10 border-primary-500/30' },
  delivering: { label: '配送中', color: 'text-status-warning', bg: 'bg-status-warning/10 border-status-warning/30' },
  delivered: { label: '已送达', color: 'text-accent-teal', bg: 'bg-accent-teal/10 border-accent-teal/30' },
  completed: { label: '已完成', color: 'text-status-success', bg: 'bg-status-success/10 border-status-success/30' },
  cancelled: { label: '已取消', color: 'text-dark-400', bg: 'bg-dark-600 border-dark-500' },
  high: { label: '高优先级', color: 'text-status-critical', bg: 'bg-status-critical/10 border-status-critical/30' },
  medium: { label: '中优先级', color: 'text-status-warning', bg: 'bg-status-warning/10 border-status-warning/30' },
  low: { label: '低优先级', color: 'text-status-info', bg: 'bg-status-info/10 border-status-info/30' },
  info: { label: '提示', color: 'text-status-info', bg: 'bg-status-info/10 border-status-info/30' },
  active: { label: '合作中', color: 'text-status-success', bg: 'bg-status-success/10 border-status-success/30', dot: true },
  inactive: { label: '已停用', color: 'text-dark-400', bg: 'bg-dark-600 border-dark-500', dot: true },
};

interface StatusBadgeProps {
  status: StatusType;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
}

export default function StatusBadge({ status, size = 'md', showDot = false, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;
  const dotColor = config.color.replace('text-', 'bg-');

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border rounded-full font-medium',
        config.color,
        config.bg,
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        className
      )}
    >
      {(showDot || config.dot) && (
        <span className={cn('w-2 h-2 rounded-full', dotColor, status === 'critical' || status === 'running' ? 'status-pulse' : '')} />
      )}
      {config.label}
    </span>
  );
}
