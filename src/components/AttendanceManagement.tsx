import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
} from 'lucide-react';
import { AttendanceRecord, LeaveRequest, Employee, Role } from '../types';
import { AttendanceBadge, LeaveStatusBadge } from './Badge';
import { Modal } from './Modal';

interface AttendanceManagementProps {
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  employees: Employee[];
  currentRole: Role;
  onCheckIn: (employeeId: string, locationName?: string) => Promise<void>;
  onCheckOut: (employeeId: string) => Promise<void>;
  onApplyLeave: (data: Partial<LeaveRequest>) => Promise<void>;
  onUpdateLeaveStatus: (id: string, status: 'Approved' | 'Rejected', approverName: string) => Promise<void>;
}

export function AttendanceManagement({
  attendanceRecords,
  leaveRequests,
  employees,
  currentRole,
  onCheckIn,
  onCheckOut,
  onApplyLeave,
  onUpdateLeaveStatus
}: AttendanceManagementProps) {
  const [activeSubTab, setActiveSubTab] = useState<'attendance' | 'leaves'>('attendance');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(employees[0]?.id || 'emp-1');
  const [search, setSearch] = useState('');

  // Leave Form modal
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveFormData, setLeaveFormData] = useState<Partial<LeaveRequest>>({
    leaveType: 'Casual',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    days: 1,
    reason: 'Personal time-off request'
  });

  const canApprove = currentRole === 'Admin' || currentRole === 'HR' || currentRole === 'Manager';

  const selectedEmp = employees.find((e) => e.id === selectedEmployeeId);
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendanceRecords.find((a) => a.employeeId === selectedEmployeeId && a.date === todayStr);

  const filteredAttendance = attendanceRecords.filter((a) =>
    a.employeeName.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLeaves = leaveRequests.filter((l) =>
    l.employeeName.toLowerCase().includes(search.toLowerCase())
  );

  const handleApplyLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;
    await onApplyLeave({
      ...leaveFormData,
      employeeId: selectedEmp.id,
      employeeName: selectedEmp.name
    });
    setIsLeaveModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase text-white font-sans">
          ATTENDANCE & LEAVES
        </h2>
        <p className="text-xs font-mono text-blue-400 font-bold uppercase mt-1">
          WORKFORCE SHIFT TELEMETRY & TIME-OFF REQUESTS
        </p>
      </div>

      {/* Top Employee Clock-in Widget Bar */}
      <div className="p-5 bg-white/5 border border-white/10 text-white font-mono flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 text-white shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-blue-400">CLOCK-IN CONSOLE</div>
            <h3 className="font-black text-sm sm:text-base uppercase text-white">
              ACTIVE USER: {selectedEmp?.name} (#{selectedEmp?.employeeId})
            </h3>
            <p className="text-xs text-white/50">
              TODAY: {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            className="px-3 py-2 text-xs bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
          >
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                PERSONA: {e.name.toUpperCase()}
              </option>
            ))}
          </select>

          {todayRecord?.checkInTime && !todayRecord?.checkOutTime ? (
            <button
              onClick={() => onCheckOut(selectedEmployeeId)}
              className="px-5 py-2.5 bg-rose-600 text-white font-black uppercase text-xs hover:bg-rose-500 transition-colors shrink-0"
            >
              CLOCK OUT NOW
            </button>
          ) : (
            <button
              onClick={() => onCheckIn(selectedEmployeeId, `${selectedEmp?.location || 'HQ Office'}`)}
              className="px-5 py-2.5 bg-white text-black font-black uppercase text-xs hover:bg-blue-500 hover:text-white transition-all shrink-0"
            >
              CLOCK IN NOW
            </button>
          )}
        </div>
      </div>

      {/* Module Navigation Subtabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-b border-white/10 pb-3 gap-3">
        <div className="flex items-center gap-2 font-mono">
          <button
            onClick={() => setActiveSubTab('attendance')}
            className={`px-4 py-2 font-black uppercase text-xs tracking-wider transition-all ${
              activeSubTab === 'attendance'
                ? 'bg-blue-600 text-white'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            ATTENDANCE LOGS
          </button>
          <button
            onClick={() => setActiveSubTab('leaves')}
            className={`px-4 py-2 font-black uppercase text-xs tracking-wider transition-all ${
              activeSubTab === 'leaves'
                ? 'bg-blue-600 text-white'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            LEAVE REQUESTS ({leaveRequests.filter((l) => l.status === 'Pending').length} PENDING)
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative font-mono">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" />
            <input
              type="text"
              placeholder="SEARCH STAFF NAME..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-white/5 border border-white/10 text-white placeholder:text-white/30 uppercase focus:border-blue-500 focus:outline-none"
            />
          </div>

          {activeSubTab === 'leaves' && (
            <button
              onClick={() => setIsLeaveModalOpen(true)}
              className="px-4 py-2 bg-white text-black font-black uppercase text-xs hover:bg-blue-500 hover:text-white transition-all flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              APPLY LEAVE
            </button>
          )}
        </div>
      </div>

      {/* Attendance Log Table View */}
      {activeSubTab === 'attendance' && (
        <div className="border border-white/10 bg-white/[0.02] overflow-hidden font-mono">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 text-white/40 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3.5 pl-5">STAFF MEMBER</th>
                  <th className="p-3.5">DATE & PROJECT</th>
                  <th className="p-3.5">SHIFT TIMINGS</th>
                  <th className="p-3.5">BILLABLE HRS</th>
                  <th className="p-3.5">HUBSTAFF ACTIVITY</th>
                  <th className="p-3.5">EST. PAYOUT</th>
                  <th className="p-3.5 pr-5 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/80">
                {filteredAttendance.map((rec, idx) => {
                  const hrs = rec.workingHours || 8.0;
                  const activityScore = [89, 94, 91, 85, 92, 88][idx % 6];
                  const payout = (hrs * 65).toFixed(2);
                  const projects = ['Wild Track Core v5', 'API Mesh Service', 'Mobile App Client', 'Security Audit'][idx % 4];

                  return (
                    <tr key={rec.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3.5 pl-5 font-bold text-white uppercase">{rec.employeeName}</td>
                      <td className="p-3.5">
                        <div className="font-bold">{rec.date}</div>
                        <div className="text-[10px] text-emerald-400 font-bold uppercase">{projects}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="text-emerald-400 font-bold">{rec.checkInTime || '09:00 AM'}</div>
                        <div className="text-rose-400 font-bold">{rec.checkOutTime || '05:00 PM'}</div>
                      </td>
                      <td className="p-3.5 font-black text-white">{hrs} HRS</td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-400 text-xs">{activityScore}%</span>
                          <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full" style={{ width: `${activityScore}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 font-bold text-emerald-300">${payout}</td>
                      <td className="p-3.5 pr-5 text-right">
                        <AttendanceBadge status={rec.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Leave Requests Grid / Cards View */}
      {activeSubTab === 'leaves' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono">
          {filteredLeaves.map((leave) => (
            <div
              key={leave.id}
              className="p-5 bg-white/5 border border-white/10 hover:border-white/20 transition-all space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h4 className="font-black text-white text-sm uppercase">{leave.employeeName}</h4>
                    <span className="text-[10px] text-white/40">APPLIED: {leave.appliedDate}</span>
                  </div>
                  <LeaveStatusBadge status={leave.status} />
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-white/70">
                    <span className="font-bold text-blue-400 uppercase">{leave.leaveType} LEAVE</span>
                    <span className="font-black text-white">{leave.days} DAY(S)</span>
                  </div>

                  <div className="p-2.5 bg-white/5 border border-white/10 text-[11px] text-white/70">
                    <p className="font-bold text-white/40 uppercase mb-0.5 text-[9px]">REASON:</p>
                    <p className="italic">"{leave.reason}"</p>
                  </div>

                  <div className="text-[11px] text-white/50">
                    DURATION: {leave.startDate} TO {leave.endDate}
                  </div>
                </div>
              </div>

              {/* Approval controls */}
              {canApprove && leave.status === 'Pending' && (
                <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    onClick={() => onUpdateLeaveStatus(leave.id, 'Approved', `${selectedEmp?.name || 'Manager'}`)}
                    className="flex-1 py-2 bg-emerald-600 text-white font-black text-xs hover:bg-emerald-500 transition-colors uppercase flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> APPROVE
                  </button>
                  <button
                    onClick={() => onUpdateLeaveStatus(leave.id, 'Rejected', `${selectedEmp?.name || 'Manager'}`)}
                    className="flex-1 py-2 bg-rose-600 text-white font-black text-xs hover:bg-rose-500 transition-colors uppercase flex items-center justify-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> REJECT
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Apply Leave Modal */}
      <Modal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        title="APPLY FOR LEAVE / TIME-OFF"
        subtitle={`Request leave on behalf of ${selectedEmp?.name}`}
      >
        <form onSubmit={handleApplyLeaveSubmit} className="space-y-4 text-xs font-mono">
          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Leave Category</label>
            <select
              value={leaveFormData.leaveType}
              onChange={(e) => setLeaveFormData({ ...leaveFormData, leaveType: e.target.value as any })}
              className="w-full px-3 py-2 bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
            >
              <option value="Casual">Casual Leave</option>
              <option value="Sick">Sick Leave</option>
              <option value="Annual">Annual Leave</option>
              <option value="Unpaid">Unpaid Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-white/80 uppercase mb-1">Start Date</label>
              <input
                type="date"
                required
                value={leaveFormData.startDate}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, startDate: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-white/80 uppercase mb-1">End Date</label>
              <input
                type="date"
                required
                value={leaveFormData.endDate}
                onChange={(e) => setLeaveFormData({ ...leaveFormData, endDate: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Total Days</label>
            <input
              type="number"
              min="1"
              value={leaveFormData.days}
              onChange={(e) => setLeaveFormData({ ...leaveFormData, days: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Reason for Request</label>
            <textarea
              required
              rows={3}
              value={leaveFormData.reason}
              onChange={(e) => setLeaveFormData({ ...leaveFormData, reason: e.target.value })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsLeaveModalOpen(false)}
              className="px-4 py-2 bg-white/10 text-white font-black uppercase text-xs hover:bg-white/20 transition-colors"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white font-black uppercase text-xs hover:bg-blue-500 transition-colors"
            >
              SUBMIT REQUEST
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
