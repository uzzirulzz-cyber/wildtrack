import React, { useState } from 'react';
import {
  Laptop,
  Clock,
  Calendar,
  Plus,
  Battery,
  Wifi,
  Keyboard,
  MousePointer,
  Activity,
  Zap,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';
import { Employee, Device, AttendanceRecord, LeaveRequest } from '../types';
import { LeaveStatusBadge, HeartbeatBadge } from './Badge';
import { Modal } from './Modal';

interface EmployeePortalProps {
  currentEmployee: Employee;
  assignedDevices: Device[];
  myAttendance: AttendanceRecord[];
  myLeaves: LeaveRequest[];
  onCheckIn: (employeeId: string, location?: string) => Promise<void>;
  onCheckOut: (employeeId: string) => Promise<void>;
  onApplyLeave: (data: Partial<LeaveRequest>) => Promise<void>;
}

export function EmployeePortal({
  currentEmployee,
  assignedDevices,
  myAttendance,
  myLeaves,
  onCheckIn,
  onCheckOut,
  onApplyLeave
}: EmployeePortalProps) {
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveData, setLeaveData] = useState<Partial<LeaveRequest>>({
    leaveType: 'Casual',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    days: 1,
    reason: 'Personal leave request'
  });

  const [trackedSeconds, setTrackedSeconds] = useState(27738); // 7h 42m 18s initial
  const [activityScore, setActivityScore] = useState(91);
  const [keystrokesCount, setKeystrokesCount] = useState(28450);
  const [mouseClicksCount, setMouseClicksCount] = useState(14210);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = myAttendance.find((a) => a.date === todayStr);
  const isTracking = Boolean(todayRecord?.checkInTime && !todayRecord?.checkOutTime);

  React.useEffect(() => {
    let interval: any = null;
    if (isTracking) {
      interval = setInterval(() => {
        setTrackedSeconds((prev) => prev + 1);
        if (Math.random() > 0.3) {
          setKeystrokesCount((prev) => prev + Math.floor(Math.random() * 4 + 1));
          setMouseClicksCount((prev) => prev + Math.floor(Math.random() * 2));
        }
        if (Math.random() > 0.85) {
          setActivityScore(Math.floor(88 + Math.random() * 8));
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTracking]);

  const gaugeData = [
    {
      name: 'Activity Score',
      value: activityScore,
      fill: activityScore >= 90 ? '#10b981' : activityScore >= 75 ? '#3b82f6' : '#f59e0b',
    },
  ];

  const telemetryIntervals = [
    { time: '09:00', keystrokes: 340, mouse: 180, score: 88 },
    { time: '09:15', keystrokes: 420, mouse: 210, score: 94 },
    { time: '09:30', keystrokes: 390, mouse: 195, score: 91 },
    { time: '09:45', keystrokes: 480, mouse: 240, score: 96 },
    { time: '10:00', keystrokes: 310, mouse: 160, score: 85 },
    { time: '10:15', keystrokes: 450, mouse: 220, score: 92 },
    { time: '10:30', keystrokes: 410, mouse: 200, score: 90 },
    { time: '10:45', keystrokes: 430, mouse: 215, score: activityScore },
  ];

  const formatTrackedTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onApplyLeave({
      ...leaveData,
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.name
    });
    setIsLeaveModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 font-mono">
      {/* Welcome & Hubstaff Activity Timer Banner */}
      <div className="p-6 bg-white/5 border border-white/10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500 font-black text-xl text-black flex items-center justify-center border border-white/20 shrink-0">
            {currentEmployee.name
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              WILD TRACK // HUBSTAFF FIELD TELEMETRY
            </div>
            <h2 className="text-2xl font-black uppercase font-sans tracking-tight">{currentEmployee.name}</h2>
            <p className="text-xs text-white/50 uppercase font-mono mt-0.5">
              {currentEmployee.designation} • {currentEmployee.department} (#{currentEmployee.employeeId})
            </p>
          </div>
        </div>

        {/* Hubstaff Live Timer Widget */}
        <div className="p-4 bg-black/60 border border-emerald-500/30 flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          <div className="text-center sm:text-left">
            <span className="text-[9px] uppercase tracking-widest text-emerald-400 font-bold block">
              TODAY'S TRACKED TIME
            </span>
            <span className="text-2xl font-black text-white font-mono tracking-tight">{formatTrackedTime(trackedSeconds)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold text-[10px] uppercase">
              91% ACTIVITY SCORE
            </span>
            {todayRecord?.checkInTime && !todayRecord?.checkOutTime ? (
              <button
                onClick={() => onCheckOut(currentEmployee.id)}
                className="px-5 py-2.5 bg-rose-600 text-white font-black uppercase text-xs hover:bg-rose-500 transition-colors flex items-center gap-2"
              >
                <Clock className="w-4 h-4" /> STOP TRACKER
              </button>
            ) : (
              <button
                onClick={() => onCheckIn(currentEmployee.id, currentEmployee.location)}
                className="px-5 py-2.5 bg-emerald-500 text-black font-black uppercase text-xs hover:bg-emerald-400 transition-all flex items-center gap-2"
              >
                <Clock className="w-4 h-4" /> START TRACKER
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Hubstaff Telemetry Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white/5 border border-white/10 space-y-1">
          <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">ACTIVITY TELEMETRY</span>
          <div className="text-xl font-black text-emerald-400">91% SCORE</div>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
            <div className="bg-emerald-400 h-full w-[91%]" />
          </div>
          <span className="text-[9px] text-white/40 block pt-1">Keyboard & Mouse strokes monitored</span>
        </div>

        <div className="p-4 bg-white/5 border border-white/10 space-y-1">
          <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">BILLABLE RATE</span>
          <div className="text-xl font-black text-white">$65.00 / HR</div>
          <span className="text-[10px] text-emerald-400 font-bold">EST. EARNINGS TODAY: $500.50</span>
          <span className="text-[9px] text-white/40 block">Project: Wild Track Core v5</span>
        </div>

        <div className="p-4 bg-white/5 border border-white/10 space-y-1">
          <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">SCREENSHOT INTERVAL</span>
          <div className="text-xl font-black text-sky-400">EVERY 10 MIN</div>
          <span className="text-[10px] text-white/70">PRIVACY: BLUR ON SENSITIVE</span>
          <span className="text-[9px] text-white/40 block">Last capture: 3 mins ago</span>
        </div>

        <div className="p-4 bg-white/5 border border-white/10 space-y-1">
          <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">GPS GEOFENCE SITE</span>
          <div className="text-xl font-black text-amber-400">HQ TECH PARK</div>
          <span className="text-[10px] text-emerald-400 font-bold">AUTO CLOCK-IN VERIFIED</span>
          <span className="text-[9px] text-white/40 block">Location accuracy: 8 meters</span>
        </div>
      </div>

      {/* Real-time Productivity Gauge & Telemetry Feed */}
      <div className="p-6 bg-white/5 border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-widest">
              <Activity className="w-4 h-4 animate-pulse" />
              TELEMETRY SENSOR MESH
            </div>
            <h3 className="text-xl font-black text-white font-sans uppercase tracking-tight mt-0.5">
              REAL-TIME PRODUCTIVITY GAUGE
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-emerald-400" />
              {isTracking ? 'ACTIVE TELEMETRY STREAM' : 'PAUSED (STOPWATCH OFF)'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* RadialBar Gauge Meter */}
          <div className="lg:col-span-1 p-5 bg-black/60 border border-emerald-500/30 relative flex flex-col items-center justify-center">
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest self-start mb-2">
              ACTIVITY SCORE GAUGE
            </span>
            <div className="w-full h-48 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="70%"
                  innerRadius="70%"
                  outerRadius="100%"
                  barSize={18}
                  data={gaugeData}
                  startAngle={180}
                  endAngle={0}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar
                    background={{ fill: 'rgba(255, 255, 255, 0.1)' }}
                    dataKey="value"
                    cornerRadius={10}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute bottom-2 inset-x-0 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-black text-white font-mono tracking-tight">{activityScore}%</span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mt-0.5">
                  {activityScore >= 90 ? 'OPTIMAL PRODUCTIVITY' : 'ACTIVE TELEMETRY'}
                </span>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-2 pt-4 mt-2 border-t border-white/10 text-center font-mono text-xs">
              <div className="p-2 bg-white/5 border border-white/10">
                <span className="text-[9px] text-white/40 block font-bold uppercase">KEYSTROKE INTENSITY</span>
                <span className="text-emerald-400 font-black text-sm">{(keystrokesCount / 300).toFixed(1)} / MIN</span>
              </div>
              <div className="p-2 bg-white/5 border border-white/10">
                <span className="text-[9px] text-white/40 block font-bold uppercase">MOUSE ACTIVITY</span>
                <span className="text-sky-400 font-black text-sm">{(mouseClicksCount / 300).toFixed(1)} / MIN</span>
              </div>
            </div>
          </div>

          {/* 15-Min Interval Telemetry Bar Chart */}
          <div className="lg:col-span-2 p-5 bg-black/60 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest block">
                  15-MINUTE TELEMETRY INTERVALS
                </span>
                <span className="text-xs text-white/80 font-bold uppercase">
                  KEYSTROKES VS MOUSE CLICKS
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase">
                <span className="flex items-center gap-1 text-emerald-400">
                  <Keyboard className="w-3 h-3" /> KEYSTROKES
                </span>
                <span className="flex items-center gap-1 text-sky-400">
                  <MousePointer className="w-3 h-3" /> MOUSE CLICKS
                </span>
              </div>
            </div>

            <div className="h-48 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={telemetryIntervals} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                  <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '0px', color: '#fff', fontSize: '12px' }}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Bar dataKey="keystrokes" fill="#10b981" radius={[2, 2, 0, 0]} name="Keystrokes" />
                  <Bar dataKey="mouse" fill="#3b82f6" radius={[2, 2, 0, 0]} name="Mouse Clicks" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-[10px] text-white/50 pt-2 border-t border-white/10 font-mono">
              <span className="flex items-center gap-1 font-bold text-white">
                <TrendingUp className="w-3 h-3 text-emerald-400" /> TOTAL STROKES TODAY: {keystrokesCount.toLocaleString()}
              </span>
              <span>TOTAL MOUSE CLICKS: {mouseClicksCount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: My Assigned Devices & Time-Off Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Assigned Devices */}
        <div className="p-6 bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-black text-white text-sm uppercase flex items-center gap-2">
              <Laptop className="w-4 h-4 text-blue-400" />
              ASSIGNED HARDWARE ({assignedDevices.length})
            </h3>
            <span className="text-[10px] text-white/40 uppercase font-bold">ACTIVE INVENTORY</span>
          </div>

          {assignedDevices.length === 0 ? (
            <div className="p-8 text-center text-white/40 text-xs italic uppercase">
              No company hardware assigned to your account.
            </div>
          ) : (
            <div className="space-y-3">
              {assignedDevices.map((dev) => (
                <div
                  key={dev.id}
                  className="p-4 bg-white/5 border border-white/10 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-blue-400">#{dev.assetId}</span>
                    <HeartbeatBadge heartbeat={dev.heartbeat} />
                  </div>
                  <h4 className="font-black text-white text-sm uppercase">{dev.name}</h4>
                  <p className="text-white/50 text-[11px] uppercase">
                    {dev.manufacturer} {dev.model} • OS: {dev.os}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-white/70">
                    <span className="flex items-center gap-1 font-bold uppercase">
                      <Battery className="w-3.5 h-3.5 text-emerald-400" /> {dev.batteryLevel}% CHARGE
                    </span>
                    <span className="flex items-center gap-1 font-bold uppercase">
                      <Wifi className="w-3.5 h-3.5 text-sky-400" /> {dev.networkStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Leave Requests & Time-Off Application */}
        <div className="p-6 bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-black text-white text-sm uppercase flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              MY LEAVE HISTORY
            </h3>
            <button
              onClick={() => setIsLeaveModalOpen(true)}
              className="px-3.5 py-1.5 bg-white text-black font-black uppercase text-xs hover:bg-blue-500 hover:text-white transition-all flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> APPLY LEAVE
            </button>
          </div>

          {myLeaves.length === 0 ? (
            <div className="p-8 text-center text-white/40 text-xs italic uppercase">No leave applications submitted yet.</div>
          ) : (
            <div className="space-y-3">
              {myLeaves.map((leave) => (
                <div
                  key={leave.id}
                  className="p-3.5 bg-white/5 border border-white/10 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-white uppercase">{leave.leaveType} LEAVE</span>
                    <LeaveStatusBadge status={leave.status} />
                  </div>
                  <p className="text-white/70 text-[11px] italic">"{leave.reason}"</p>
                  <div className="flex items-center justify-between text-[10px] text-white/40 pt-1 uppercase">
                    <span>
                      {leave.startDate} TO {leave.endDate} ({leave.days} DAYS)
                    </span>
                    {leave.approvedBy && <span>BY: {leave.approvedBy}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Apply Leave Modal */}
      <Modal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        title="APPLY FOR LEAVE"
        subtitle="Submit a leave application for approval"
      >
        <form onSubmit={handleLeaveSubmit} className="space-y-4 text-xs font-mono">
          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Leave Type</label>
            <select
              value={leaveData.leaveType}
              onChange={(e) => setLeaveData({ ...leaveData, leaveType: e.target.value as any })}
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
                value={leaveData.startDate}
                onChange={(e) => setLeaveData({ ...leaveData, startDate: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-white/80 uppercase mb-1">End Date</label>
              <input
                type="date"
                required
                value={leaveData.endDate}
                onChange={(e) => setLeaveData({ ...leaveData, endDate: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Total Days</label>
            <input
              type="number"
              min="1"
              value={leaveData.days}
              onChange={(e) => setLeaveData({ ...leaveData, days: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Reason for Request</label>
            <textarea
              required
              rows={3}
              value={leaveData.reason}
              onChange={(e) => setLeaveData({ ...leaveData, reason: e.target.value })}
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
              SUBMIT APPLICATION
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
