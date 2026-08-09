import React from 'react';
import { Role, DeviceStatus, HeartbeatStatus, AttendanceStatus, LeaveStatus, AuditSeverity } from '../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'amber' | 'slate';
  className?: string;
  icon?: React.ReactNode;
}

export function Badge({ children, variant = 'default', className = '', icon }: BadgeProps) {
  const variantStyles = {
    default: 'bg-white/5 text-white/50 border-white/10',
    success: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    danger: 'bg-red-500/20 text-red-500 border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    purple: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    amber: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    slate: 'bg-white/10 text-white/70 border-white/10'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border rounded whitespace-nowrap transition-colors ${variantStyles[variant]} ${className}`}
    >
      {icon && <span className="w-2.5 h-2.5 shrink-0">{icon}</span>}
      {children}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const map: Record<Role, 'purple' | 'info' | 'amber' | 'slate'> = {
    Admin: 'purple',
    HR: 'amber',
    Manager: 'info',
    Employee: 'slate'
  };
  return <Badge variant={map[role] || 'slate'}>{role}</Badge>;
}

export function DeviceStatusBadge({ status }: { status: DeviceStatus }) {
  const map: Record<DeviceStatus, 'success' | 'slate' | 'warning' | 'danger' | 'default'> = {
    Assigned: 'success',
    Unassigned: 'slate',
    Maintenance: 'warning',
    Lost: 'danger',
    Retired: 'default'
  };
  return <Badge variant={map[status]}>{status}</Badge>;
}

export function HeartbeatBadge({ heartbeat }: { heartbeat: HeartbeatStatus }) {
  if (heartbeat === 'Online') {
    return (
      <Badge variant="success" icon={<span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}>
        Online
      </Badge>
    );
  }
  if (heartbeat === 'Idle') {
    return (
      <Badge variant="warning" icon={<span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}>
        Idle
      </Badge>
    );
  }
  return (
    <Badge variant="slate" icon={<span className="w-1.5 h-1.5 rounded-full bg-white/40" />}>
      Offline
    </Badge>
  );
}

export function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  const map: Record<AttendanceStatus, 'success' | 'amber' | 'purple' | 'danger'> = {
    Present: 'success',
    Late: 'amber',
    'Half Day': 'purple',
    Absent: 'danger'
  };
  return <Badge variant={map[status]}>{status}</Badge>;
}

export function LeaveStatusBadge({ status }: { status: LeaveStatus }) {
  const map: Record<LeaveStatus, 'warning' | 'success' | 'danger'> = {
    Pending: 'warning',
    Approved: 'success',
    Rejected: 'danger'
  };
  return <Badge variant={map[status]}>{status}</Badge>;
}

export function SeverityBadge({ severity }: { severity: AuditSeverity }) {
  const map: Record<AuditSeverity, 'info' | 'warning' | 'danger'> = {
    Info: 'info',
    Warning: 'warning',
    Critical: 'danger'
  };
  return <Badge variant={map[severity]}>{severity}</Badge>;
}
