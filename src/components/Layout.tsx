import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const pageTitles: Record<string, string> = {
  '/dashboard': '总览仪表盘',
  '/monitor': '资源监控',
  '/alerts': '容量预警',
  '/scaling': '扩容管理',
  '/reports': '报告中心',
  '/history': '历史记录',
  '/settings': '系统设置',
};

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const currentPath = Object.keys(pageTitles).find(
    (path) => location.pathname.startsWith(path)
  );
  const pageTitle = currentPath ? pageTitles[currentPath] : 'IT容量管理系统';

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      <div className="hidden lg:block">
        <Sidebar collapsed={sidebarCollapsed} />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <Header title={pageTitle} onMenuClick={() => setSidebarCollapsed(!sidebarCollapsed)} />

        <main className="flex-1 overflow-auto p-6 scrollbar-thin">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
