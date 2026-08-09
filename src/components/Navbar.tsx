import React, { useState } from 'react';
import {
  Shield,
  Search,
  Bell,
  Clock,
  UserCheck,
  ChevronDown,
  Laptop,
  AlertTriangle,
  Lock,
  Unlock,
  KeyRound
} from 'lucide-react';
import { Role } from '../types';
import { RoleBadge } from './Badge';

interface NavbarProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeEmployeeName: string;
  isCheckedIn: boolean;
  onToggleCheckIn: () => void;
  pendingLeavesCount: number;
  isAdminUnlocked: boolean;
  onLockAdmin: () => void;
  onRequestAdminAccess: (targetRole?: Role) => void;
}

export function Navbar({
  currentRole,
  onRoleChange,
  searchQuery,
  onSearchChange,
  activeEmployeeName,
  isCheckedIn,
  onToggleCheckIn,
  pendingLeavesCount,
  isAdminUnlocked,
  onLockAdmin,
  onRequestAdminAccess
}: NavbarProps) {
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const roles: Role[] = ['Admin', 'HR', 'Manager', 'Employee'];

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10 px-4 lg:px-8 py-3.5 transition-colors">
      <div className="flex items-center justify-between gap-4">
        {/* Left Brand */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 text-white font-black text-sm tracking-tighter flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tighter italic text-white uppercase leading-none">
                WILD TRACK <span className="text-emerald-400 font-mono text-xs not-italic font-bold tracking-normal ml-1">HUBSTAFF OS</span>
              </h1>
              <span className="hidden sm:inline-block text-[10px] uppercase tracking-widest font-mono font-bold px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                PROD_v5.0
              </span>
            </div>
            <p className="text-[10px] uppercase tracking-widest font-bold text-white/40 hidden sm:block mt-0.5">
              Workforce Time Tracking, Activity Score & Hardware Telemetry
            </p>
          </div>
        </div>

        {/* Center Search */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="SEARCH ASSET ID, SERIAL, OR STAFF..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs font-mono bg-white/5 border border-white/10 focus:border-blue-500 focus:outline-none text-white placeholder:text-white/30 uppercase tracking-wider transition-all"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Attendance Check-in Button */}
          <button
            onClick={onToggleCheckIn}
            className={`flex items-center gap-2 px-4 py-2 font-black uppercase text-xs tracking-wider transition-all ${
              isCheckedIn
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                : 'bg-white text-black hover:bg-blue-500 hover:text-white'
            }`}
            title={isCheckedIn ? 'Click to Check Out' : 'Click to Check In'}
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isCheckedIn ? 'CHECKED IN' : 'CLOCK IN'}</span>
          </button>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 bg-white/5 border border-white/10 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {pendingLeavesCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              )}
            </button>

            {/* Notification Drawer */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-[#121212] border border-white/10 p-4 z-50 text-xs space-y-3 shadow-2xl">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="font-black uppercase tracking-wider text-white">System Feed</span>
                  <span className="text-[10px] font-mono font-bold text-blue-500 uppercase tracking-widest">REALTIME</span>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-amber-300 uppercase text-[11px]">BATTERY CRITICAL</p>
                      <p className="text-amber-200/80 text-[10px] font-mono">
                        AST-9025 dropped below 15% charge.
                      </p>
                    </div>
                  </div>
                  {pendingLeavesCount > 0 && (
                    <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 flex items-start gap-2">
                      <UserCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-blue-300 uppercase text-[11px]">LEAVE REQUESTS</p>
                        <p className="text-blue-200/80 text-[10px] font-mono">
                          {pendingLeavesCount} employee request(s) pending.
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="p-2.5 bg-white/5 border border-white/10 flex items-start gap-2">
                    <Laptop className="w-4 h-4 text-white/60 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white uppercase text-[11px]">HEARTBEAT NORMAL</p>
                      <p className="text-white/50 text-[10px] font-mono">
                        Active nodes responding on mesh network.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Admin PIN Status & Lock Control */}
          {isAdminUnlocked ? (
            <button
              onClick={onLockAdmin}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 font-black text-xs hover:bg-rose-500/30 transition-colors uppercase"
              title="Click to lock admin panel"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">LOCK ADMIN</span>
            </button>
          ) : (
            <button
              onClick={() => onRequestAdminAccess()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 font-black text-xs hover:bg-amber-500/30 transition-colors uppercase"
              title="Admin Panel Locked. Enter Security Password to access"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">UNLOCK ADMIN</span>
            </button>
          )}

          {/* Role Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2.5 px-3 py-1.5 bg-white/5 border border-white/10 hover:border-white/20 transition-colors text-xs"
            >
              <div className="text-left hidden sm:block">
                <div className="text-[9px] uppercase tracking-widest text-white/40 font-bold leading-none">Persona</div>
                <div className="font-black uppercase tracking-wider text-white leading-tight mt-0.5">{currentRole}</div>
              </div>
              <RoleBadge role={currentRole} />
              <ChevronDown className="w-3.5 h-3.5 text-white/40" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-[#121212] border border-white/10 py-2 z-50 text-xs shadow-2xl font-mono">
                <div className="px-3 py-1 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  Switch Persona
                </div>
                {roles.map((r) => {
                  const needsPin = (r === 'Admin' || r === 'HR' || r === 'Manager') && !isAdminUnlocked;
                  return (
                    <button
                      key={r}
                      onClick={() => {
                        setShowRoleMenu(false);
                        if (needsPin) {
                          onRequestAdminAccess(r);
                        } else {
                          onRoleChange(r);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-white/5 transition-colors ${
                        currentRole === r ? 'font-black text-blue-400 bg-blue-500/10' : 'text-white/80'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {needsPin && <Lock className="w-3 h-3 text-amber-400" />}
                        <span className="uppercase text-[11px] font-bold">{r}</span>
                      </div>
                      <RoleBadge role={r} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
