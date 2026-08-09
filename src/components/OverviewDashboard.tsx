import React from 'react';
import {
  Users,
  Laptop,
  Wifi,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  MapPin
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { DashboardStats, AuditLog, Device } from '../types';
import { SeverityBadge, HeartbeatBadge } from './Badge';

interface OverviewDashboardProps {
  stats: DashboardStats | null;
  auditLogs: AuditLog[];
  recentDevices: Device[];
  onNavigate: (tab: any) => void;
  onPingDevice: (id: string) => void;
}

const COLORS = ['#3b82f6', '#60a5fa', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export function OverviewDashboard({
  stats,
  auditLogs,
  recentDevices,
  onNavigate,
  onPingDevice
}: OverviewDashboardProps) {
  if (!stats) {
    return (
      <div className="p-12 flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-3 text-white/60 font-mono text-sm uppercase font-bold tracking-widest">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          INITIALIZING ENTERPRISE TELEMETRY NODE...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Massive Bold Header Section */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter leading-none uppercase text-white">
            WILD TRACK <span className="text-emerald-400 font-mono text-2xl sm:text-3xl block sm:inline font-bold">// HUBSTAFF OS</span>
          </h1>
          <p className="text-emerald-400 font-mono text-xs sm:text-sm mt-2 font-bold tracking-wider">
            WORKFORCE TELEMETRY: OPTIMAL // {stats.onlineDevices} ACTIVE BEACONS • AVERAGE ACTIVITY: 88.4%
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block font-mono">
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Node Time</p>
            <p className="text-xs text-white/90 font-bold">{new Date().toLocaleTimeString()} UTC</p>
          </div>
          <button
            onClick={() => onNavigate('devices')}
            className="bg-emerald-500 text-black px-6 py-2.5 font-black uppercase text-xs tracking-wider hover:bg-emerald-400 transition-all shadow-lg"
          >
            + REGISTER ASSET
          </button>
        </div>
      </header>

      {/* Top Banner Alert if pending items */}
      {stats.pendingLeaves > 0 && (
        <div className="p-4 bg-blue-600/20 border border-blue-500/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 text-white font-black shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-white">
                ACTION REQUIRED: {stats.pendingLeaves} LEAVE REQUEST(S) PENDING REVIEW
              </h4>
              <p className="text-xs font-mono text-blue-300/80 mt-0.5">
                Staff time-off requests require manager authorization in the Attendance module.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('attendance')}
            className="px-4 py-2 bg-white text-black text-xs font-black uppercase tracking-wider hover:bg-blue-500 hover:text-white transition-all shrink-0"
          >
            REVIEW REQUESTS
          </button>
        </div>
      )}

      {/* KPI Cards Grid with Bold Typography */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Workforce */}
        <div className="bg-white/5 border border-white/10 p-6 flex flex-col justify-between hover:border-white/20 transition-colors">
          <div>
            <p className="text-[10px] uppercase font-bold text-white/40 mb-1 tracking-widest font-mono">
              TOTAL EMPLOYEES
            </p>
            <p className="text-4xl sm:text-5xl font-black italic tracking-tighter text-white">
              {stats.totalEmployees}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
            <span className="text-emerald-400 font-bold flex items-center">
              <TrendingUp className="w-3.5 h-3.5 mr-1" /> {stats.activeEmployees} ACTIVE
            </span>
            <span className="text-white/40 text-[10px]">4 DEPTS</span>
          </div>
        </div>

        {/* Assigned Devices */}
        <div className="bg-white/5 border border-white/10 p-6 flex flex-col justify-between hover:border-white/20 transition-colors">
          <div>
            <p className="text-[10px] uppercase font-bold text-white/40 mb-1 tracking-widest font-mono">
              ASSIGNED DEVICES
            </p>
            <p className="text-4xl sm:text-5xl font-black italic tracking-tighter text-white">
              {stats.assignedDevices}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
            <span className="text-blue-400 font-bold flex items-center">
              <Wifi className="w-3.5 h-3.5 mr-1" /> {stats.onlineDevices} ONLINE
            </span>
            <span className="text-white/40 text-[10px]">{stats.unassignedDevices} POOL</span>
          </div>
        </div>

        {/* Highlighted Featured Card - Alerts */}
        <div className="bg-blue-600 p-6 text-white flex flex-col justify-between shadow-xl">
          <div>
            <p className="text-[10px] uppercase font-bold text-white/90 mb-1 tracking-widest font-mono">
              SYSTEM ALERTS
            </p>
            <p className="text-4xl sm:text-5xl font-black italic tracking-tighter">
              {stats.criticalAlertsCount < 10 ? `0${stats.criticalAlertsCount}` : stats.criticalAlertsCount}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs font-mono font-bold">
            <span className="flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> AUDIT POLICY ACTIVE
            </span>
            <span className="bg-white text-blue-600 px-1.5 py-0.5 text-[9px]">ENFORCED</span>
          </div>
        </div>

        {/* Headquarters Location Banner */}
      <div className="p-4 bg-white/5 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white uppercase text-xs">HEADQUARTERS FIELD CAMPUS</span>
              <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold">
                PRIMARY GEOFENCE
              </span>
            </div>
            <p className="text-white/70 text-xs mt-0.5 font-bold">
              34.171913° N, 73.238533° E • Wild Track Main Field Campus, Abbottabad, KP
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('tracking')}
          className="px-4 py-2 bg-emerald-500 text-black font-black uppercase text-xs hover:bg-emerald-400 transition-colors shrink-0"
        >
          VIEW HQ MAP & DEVICES
        </button>
      </div>
        <div className="bg-white/5 border border-white/10 p-6 flex flex-col justify-between hover:border-white/20 transition-colors">
          <div>
            <p className="text-[10px] uppercase font-bold text-white/40 mb-1 tracking-widest font-mono">
              TODAY'S SHIFT CHECK-IN
            </p>
            <p className="text-4xl sm:text-5xl font-black italic tracking-tighter text-white">
              {stats.attendanceToday.present + stats.attendanceToday.late}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
            <span className="text-amber-400 font-bold">
              {stats.attendanceToday.late} LATE
            </span>
            <span className="text-white/40 text-[10px]">
              {stats.attendanceToday.onLeave} ON LEAVE
            </span>
          </div>
        </div>
      </section>

      {/* Analytics Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Workforce Chart */}
        <div className="border border-white/10 bg-white/[0.02] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                WORKFORCE BY DEPARTMENT
              </h3>
              <p className="text-xs font-mono text-white/40">Headcount distribution matrix</p>
            </div>
            <button
              onClick={() => onNavigate('employees')}
              className="text-xs font-mono font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 uppercase"
            >
              DIRECTORY <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.departmentDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                <YAxis allowDecimals={false} stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: 'rgba(255,255,255,0.2)',
                    color: '#fff',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Device Category Mix */}
        <div className="border border-white/10 bg-white/[0.02] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                DEVICE INVENTORY MIX
              </h3>
              <p className="text-xs font-mono text-white/40">Deployed hardware classification</p>
            </div>
            <button
              onClick={() => onNavigate('devices')}
              className="text-xs font-mono font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 uppercase"
            >
              REGISTRY <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.deviceTypeDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                >
                  {stats.deviceTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: 'rgba(255,255,255,0.2)',
                    color: '#fff',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Live Device Heartbeat Feed & Security Audit Stream */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Tracked Devices Table */}
        <div className="lg:col-span-2 border border-white/10 bg-white/[0.02] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-500" />
                LIVE DEVICE HEARTBEAT TELEMETRY
              </h3>
              <p className="text-xs font-mono text-white/40">Realtime diagnostic beacon feeds</p>
            </div>
            <button
              onClick={() => onNavigate('tracking')}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors"
            >
              TELEMETRY MAP
            </button>
          </div>

          <div className="space-y-2">
            {recentDevices.slice(0, 4).map((device) => (
              <div
                key={device.id}
                className="p-3.5 bg-white/5 border border-white/10 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="px-2 py-1 bg-blue-600 text-white font-mono font-black text-xs">
                    #{device.assetId}
                  </div>
                  <div>
                    <div className="font-bold text-white uppercase text-xs">{device.name}</div>
                    <div className="text-[11px] font-mono text-white/50">
                      USER: <span className="text-white/80">{device.assignedEmployeeName || 'UNASSIGNED'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <HeartbeatBadge heartbeat={device.heartbeat} />
                  <span className="font-mono text-[11px] text-white/40 hidden sm:inline">
                    {device.lastLocation?.city || 'HQ NODE'}
                  </span>
                  <button
                    onClick={() => onPingDevice(device.id)}
                    className="px-2.5 py-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 border border-blue-500/30 font-mono font-bold text-[10px] uppercase transition-colors"
                  >
                    PING
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log Stream */}
        <div className="border border-white/10 bg-white/[0.02] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-white">AUDIT TRAIL LOG</h3>
            <button
              onClick={() => onNavigate('security')}
              className="text-xs font-mono font-bold text-blue-400 hover:text-blue-300 uppercase"
            >
              ALL LOGS
            </button>
          </div>

          <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
            {auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="p-3 bg-white/5 border border-white/10 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-blue-400 text-[11px] uppercase">{log.action}</span>
                  <SeverityBadge severity={log.severity} />
                </div>
                <p className="text-white/70 text-[11px] line-clamp-2 font-mono">{log.details}</p>
                <div className="text-[10px] font-mono text-white/40 flex items-center justify-between pt-1 border-t border-white/5">
                  <span>ACTOR: {log.actorName}</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
