import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Monitor,
  AlertTriangle,
  TrendingUp,
  FileBarChart,
  History,
  Settings,
  Server,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  {
    path: '/dashboard',
    label: '总览仪表盘',
    icon: LayoutDashboard,
  },
  {
    path: '/monitor',
    label: '资源监控',
    icon: Monitor,
  },
  {
    path: '/alerts',
    label: '容量预警',
    icon: AlertTriangle,
  },
  {
    path: '/scaling',
    label: '扩容管理',
    icon: TrendingUp,
  },
  {
    path: '/reports',
    label: '报告中心',
    icon: FileBarChart,
  },
  {
    path: '/history',
    label: '历史记录',
    icon: History,
  },
  {
    path: '/settings',
    label: '系统设置',
    icon: Settings,
  },
];

interface SidebarProps {
  collapsed?: boolean;
}

export default function Sidebar({ collapsed = false }: SidebarProps) {
  return (
    <aside
      className={cn(
        'h-screen bg-dark-800 border-r border-dark-600 flex flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="h-16 flex items-center justify-center border-b border-dark-600 px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-glow">
            <Server className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-white font-bold display-font text-sm tracking-wider">
                CAPACITY
              </span>
              <span className="text-dark-400 text-xs">容量管理系统</span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary-500/20 text-primary-300 shadow-glow border border-primary-500/30'
                  : 'text-dark-300 hover:bg-dark-700 hover:text-white'
              )
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="p-4 border-t border-dark-600">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-teal to-primary-500 flex items-center justify-center text-white text-sm font-bold">
              管
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">系统管理员</p>
              <p className="text-xs text-dark-400 truncate">admin@company.com</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
