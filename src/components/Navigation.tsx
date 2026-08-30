import React from 'react';
import {
  LayoutDashboard,
  QrCode,
  TrendingDown,
  Clock,
  ArrowLeftRight,
  Settings
} from 'lucide-react';
import { TabType } from '../types';

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  lowStockCount?: number;
  expiringCount?: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  lowStockCount = 0,
  expiringCount = 0,
}) => {
  const tabs = [
    {
      id: 'dashboard' as TabType,
      label: 'الرئيسية',
      icon: LayoutDashboard,
    },
    {
      id: 'low_stock' as TabType,
      label: 'نواقص',
      icon: TrendingDown,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'scanner' as TabType,
      label: 'المسح',
      icon: QrCode,
      isPrimary: true,
    },
    {
      id: 'expiring' as TabType,
      label: 'الصلاحية',
      icon: Clock,
      badge: expiringCount > 0 ? expiringCount : undefined,
      badgeColor: 'bg-rose-500 text-white',
    },
    {
      id: 'transactions' as TabType,
      label: 'الحركات',
      icon: ArrowLeftRight,
    },
    {
      id: 'settings' as TabType,
      label: 'الإعدادات',
      icon: Settings,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 shadow-lg">
      <div className="max-w-lg mx-auto grid grid-cols-6 gap-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          if (tab.isPrimary) {
            return (
              <button
                key={tab.id}
                id="nav-scan-primary-btn"
                onClick={() => onTabChange(tab.id)}
                className="flex flex-col items-center justify-center -mt-5 group"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform ${
                  isActive
                    ? 'bg-emerald-600 text-white scale-110 shadow-emerald-500/40'
                    : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20 group-hover:scale-105'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold mt-1 text-emerald-600 dark:text-emerald-400">
                  {tab.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 font-black'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
              }`}
            >
              {tab.badge !== undefined && (
                <span className={`absolute top-1 left-2 sm:left-3 px-1.5 py-0.2 rounded-full text-[9px] font-black ${tab.badgeColor}`}>
                  {tab.badge > 9 ? '9+' : tab.badge}
                </span>
              )}
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px] leading-tight truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
