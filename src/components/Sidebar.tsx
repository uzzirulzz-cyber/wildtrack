import React from 'react';
import {
  LayoutDashboard,
  Users,
  Laptop,
  MapPin,
  CalendarCheck,
  ShieldAlert,
  FileText,
  UserCheck,
  Building2,
  Lock
} from 'lucide-react';
import { Role } from '../types';

export type TabType =
  | 'overview'
  | 'employees'
  | 'devices'
  | 'tracking'
  | 'attendance'
  | 'security'
  | 'reports'
  | 'portal';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  currentRole: Role;
  isAdminUnlocked: boolean;
  onRequestAdminAccess: (tab: TabType) => void;
}

export function Sidebar({
  activeTab,
  onTabChange,
  currentRole,
  isAdminUnlocked,
  onRequestAdminAccess
}: SidebarProps) {
  const isEmployeeRole = currentRole === 'Employee';

  const menuItems = [
    {
      id: 'overview' as TabType,
      label: 'Overview',
      icon: LayoutDashboard,
      adminOnly: false,
      badge: null
    },
    {
      id: 'employees' as TabType,
      label: 'Employees',
      icon: Users,
      adminOnly: true,
      badge: null
    },
    {
      id: 'devices' as TabType,
      label: 'Device Registry',
      icon: Laptop,
      adminOnly: false,
      badge: null
    },
    {
      id: 'tracking' as TabType,
      label: 'Telemetry Map',
      icon: MapPin,
      adminOnly: false,
      badge: 'LIVE'
    },
    {
      id: 'attendance' as TabType,
      label: 'Attendance',
      icon: CalendarCheck,
      adminOnly: false,
      badge: null
    },
    {
      id: 'security' as TabType,
      label: 'Audit & RBAC',
      icon: ShieldAlert,
      adminOnly: true,
      badge: null
    },
    {
      id: 'reports' as TabType,
      label: 'Export Reports',
      icon: FileText,
      adminOnly: false,
      badge: null
    },
    {
      id: 'portal' as TabType,
      label: 'Employee Portal',
      icon: UserCheck,
      adminOnly: false,
      badge: 'SELF'
    }
  ];

  return (
    <aside className="w-full lg:w-64 bg-[#0A0A0A] text-white border-r border-white/10 flex flex-col shrink-0 p-5 space-y-6">
      {/* Category Eyebrow */}
      <div>
        <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-3 font-mono">
          System Modules
        </div>

        {/* Navigation List */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isProtectedAdminTab = (item.id === 'overview' || item.id === 'employees' || item.id === 'security' || item.id === 'devices' || item.id === 'reports') && !isAdminUnlocked;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (isProtectedAdminTab) {
                    onRequestAdminAccess(item.id);
                  } else {
                    onTabChange(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 font-bold uppercase tracking-wider text-xs transition-all text-left ${
                  isActive
                    ? 'bg-blue-600 text-white font-black shadow-lg shadow-blue-600/30'
                    : isProtectedAdminTab
                    ? 'text-white/50 hover:text-white hover:bg-white/5'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-white/50'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      isActive ? 'bg-white text-blue-600' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {isProtectedAdminTab && <Lock className="w-3 h-3 text-amber-400 ml-auto" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Status / User Card Footer */}
      <div className="pt-5 border-t border-white/10 space-y-3 mt-auto">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-black text-sm text-white shrink-0">
            {currentRole.slice(0, 2).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-black uppercase text-white truncate">{currentRole} User</p>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
              JWT Node Active
            </p>
          </div>
        </div>

        <div className="p-2.5 bg-white/5 border border-white/10 text-[10px] font-mono text-white/50 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-blue-400 font-bold uppercase">Node Sync</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ONLINE
            </span>
          </div>
          <p className="text-[9px] text-white/40">LATENCY: 14ms // TLS 1.3</p>
        </div>
      </div>
    </aside>
  );
}
