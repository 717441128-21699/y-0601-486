import { Bell, Search, Menu, RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onMenuClick?: () => void;
  title?: string;
}

export default function Header({ onMenuClick, title = '总览仪表盘' }: HeaderProps) {
  const [searchValue, setSearchValue] = useState('');

  return (
    <header className="h-16 bg-dark-800/80 backdrop-blur-sm border-b border-dark-600 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-dark-300 hover:bg-dark-700 hover:text-white transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            placeholder="搜索服务器、预警..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-64 pl-10 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-sm text-white placeholder-dark-400 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
          />
        </div>

        <button className="p-2 rounded-lg text-dark-300 hover:bg-dark-700 hover:text-white transition-colors">
          <RefreshCw className="w-5 h-5" />
        </button>

        <button className="relative p-2 rounded-lg text-dark-300 hover:bg-dark-700 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-status-critical rounded-full status-pulse" />
        </button>

        <div className="flex items-center gap-2 pl-4 border-l border-dark-600">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-white">管理员</p>
            <p className="text-xs text-dark-400">超级管理员</p>
          </div>
        </div>
      </div>
    </header>
  );
}
