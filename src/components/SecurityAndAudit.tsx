import React, { useState } from 'react';
import {
  ShieldAlert,
  Shield,
  Check,
  X,
  AlertTriangle,
  Radio,
} from 'lucide-react';
import { AuditLog, Role } from '../types';
import { SeverityBadge, RoleBadge } from './Badge';

interface SecurityAndAuditProps {
  auditLogs: AuditLog[];
  currentRole: Role;
}

export function SecurityAndAudit({ auditLogs, currentRole }: SecurityAndAuditProps) {
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [selectedModule, setSelectedModule] = useState('All');
  const [search, setSearch] = useState('');
  const [remoteAlertSent, setRemoteAlertSent] = useState(false);

  const modules = ['All', 'Device Management', 'Device Tracking', 'Employee Management', 'Leave Management', 'Security'];

  const filtered = auditLogs.filter((l) => {
    const matchSev = selectedSeverity === 'All' || l.severity === selectedSeverity;
    const matchMod = selectedModule === 'All' || l.targetModule === selectedModule;
    const matchSearch =
      !search ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.details.toLowerCase().includes(search.toLowerCase()) ||
      l.actorName.toLowerCase().includes(search.toLowerCase());
    return matchSev && matchMod && matchSearch;
  });

  const rbacMatrix = [
    {
      feature: 'Employee Directory & Profiles',
      admin: true,
      hr: true,
      manager: true,
      employee: 'Read-Only Self'
    },
    {
      feature: 'Hardware Inventory & Spec Inspection',
      admin: true,
      hr: false,
      manager: true,
      employee: 'Read Assigned Only'
    },
    {
      feature: 'Live Device Location Map & Heartbeat',
      admin: true,
      hr: false,
      manager: true,
      employee: false
    },
    {
      feature: 'Attendance & Clock-In/Out',
      admin: true,
      hr: true,
      manager: true,
      employee: true
    },
    {
      feature: 'Leave Requests Approval',
      admin: true,
      hr: true,
      manager: true,
      employee: false
    },
    {
      feature: 'Security Policy & Audit Logs',
      admin: true,
      hr: false,
      manager: false,
      employee: false
    }
  ];

  const handleTriggerRemoteAlert = () => {
    setRemoteAlertSent(true);
    setTimeout(() => setRemoteAlertSent(false), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 font-mono">
      {/* Header Banner */}
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase text-white font-sans">
          AUDIT & RBAC MATRIX
        </h2>
        <p className="text-xs font-mono text-blue-400 font-bold uppercase mt-1">
          SYSTEM COMPLIANCE // ROLE POLICIES & EVENT STREAM
        </p>
      </div>

      {/* Remote Emergency Signal Banner */}
      {remoteAlertSent && (
        <div className="p-4 bg-rose-600 text-white font-mono flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <div>
              <h4 className="font-black uppercase text-sm">EMERGENCY SIGNAL BROADCAST INITIATED</h4>
              <p className="text-xs text-white/80">
                Remote diagnostic chime & hardware lock flag dispatched to node #AST-9025.
              </p>
            </div>
          </div>
          <span className="text-xs font-black uppercase px-3 py-1 bg-white text-black">DISPATCHED</span>
        </div>
      )}

      {/* Top Security Controls & RBAC Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Role-Based Access Control Matrix (2 cols) */}
        <div className="lg:col-span-2 p-6 bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="font-black text-white text-sm uppercase flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-400" />
                ROLE-BASED ACCESS CONTROL (RBAC) MATRIX
              </h3>
              <p className="text-xs text-white/40">Enforced via JWT middleware & role claims</p>
            </div>
            <RoleBadge role={currentRole} />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-white/40 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-2.5">MODULE FEATURE</th>
                  <th className="p-2.5 text-center">ADMIN</th>
                  <th className="p-2.5 text-center">HR</th>
                  <th className="p-2.5 text-center">MANAGER</th>
                  <th className="p-2.5 text-center">EMPLOYEE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/80">
                {rbacMatrix.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5">
                    <td className="p-2.5 font-bold text-white uppercase">{row.feature}</td>
                    <td className="p-2.5 text-center">
                      <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                    </td>
                    <td className="p-2.5 text-center">
                      {row.hr ? (
                        <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-white/20 mx-auto" />
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {row.manager ? (
                        <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-white/20 mx-auto" />
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {typeof row.employee === 'boolean' ? (
                        row.employee ? (
                          <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                        ) : (
                          <X className="w-4 h-4 text-white/20 mx-auto" />
                        )
                      ) : (
                        <span className="text-[10px] font-bold text-amber-400 uppercase">
                          {row.employee}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Remote Security Actions Box (1 col) */}
        <div className="p-6 bg-white/5 border border-white/10 space-y-4">
          <h3 className="font-black text-white text-sm uppercase flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-400" />
            DEVICE REMOTE SAFEGUARDS
          </h3>
          <p className="text-xs text-white/50">
            Emergency remote triggers for lost hardware or compromised sessions.
          </p>

          <div className="space-y-3 pt-2">
            <button
              onClick={handleTriggerRemoteAlert}
              className="w-full py-2.5 px-3 bg-rose-600/20 text-rose-400 border border-rose-500/30 font-black text-xs hover:bg-rose-600/30 transition-colors uppercase flex items-center justify-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" />
              BROADCAST REMOTE LOCK
            </button>

            <div className="p-3 bg-white/5 border border-white/10 text-xs space-y-1">
              <div className="font-bold text-white uppercase">SECURITY PROTOCOL</div>
              <div className="text-[11px] text-white/50">
                • BCRYPT CIPHER: ROUNDS 10
                <br />
                • SESSION TOKEN: JWT HS256
                <br />• AUDIT TRAIL: IMMUTABLE LOG
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Audit Trail Viewer */}
      <div className="p-6 bg-white/5 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-black text-white text-base uppercase">SYSTEM AUDIT LOG TRAIL</h3>
            <p className="text-xs text-white/40">Real-time stream of administrative and telemetric events</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-3 py-1.5 text-xs bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
            >
              <option value="All">SEVERITY: ALL</option>
              <option value="Info">INFO</option>
              <option value="Warning">WARNING</option>
              <option value="Critical">CRITICAL</option>
            </select>

            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="px-3 py-1.5 text-xs bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
            >
              {modules.map((m) => (
                <option key={m} value={m}>
                  MODULE: {m.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-white/10 text-white/40 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3 pl-4">TIMESTAMP</th>
                <th className="p-3">ACTOR / USER</th>
                <th className="p-3">ACTION</th>
                <th className="p-3">MODULE</th>
                <th className="p-3">DETAILS</th>
                <th className="p-3 pr-4 text-right">SEVERITY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-white/80">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 pl-4 text-white/50 text-[11px]">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="p-3 font-bold text-white uppercase">
                    {log.actorName} <span className="text-[10px] text-white/40">({log.actorRole})</span>
                  </td>
                  <td className="p-3 font-bold text-blue-400 uppercase">{log.action}</td>
                  <td className="p-3 text-white/60 uppercase">{log.targetModule}</td>
                  <td className="p-3 text-white/80 max-w-xs truncate">{log.details}</td>
                  <td className="p-3 pr-4 text-right">
                    <SeverityBadge severity={log.severity} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
