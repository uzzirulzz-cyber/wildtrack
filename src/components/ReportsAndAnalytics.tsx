import React, { useState } from 'react';
import {
  Download,
  Printer,
  Users,
  Laptop,
  CalendarCheck,
} from 'lucide-react';
import { Employee, Device, AttendanceRecord } from '../types';

interface ReportsAndAnalyticsProps {
  employees: Employee[];
  devices: Device[];
  attendanceRecords: AttendanceRecord[];
}

export function ReportsAndAnalytics({
  employees,
  devices,
  attendanceRecords
}: ReportsAndAnalyticsProps) {
  const [activeReport, setActiveReport] = useState<'employees' | 'devices' | 'attendance'>('devices');

  const handleDownloadCSV = (type: 'employees' | 'devices' | 'attendance') => {
    window.open(`/api/reports/export?type=${type}`, '_blank');
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 font-mono">
      {/* Header Banner */}
      <div className="border-b border-white/10 pb-4">
        <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase text-white font-sans">
          EXPORT REPORTS
        </h2>
        <p className="text-xs font-mono text-blue-400 font-bold uppercase mt-1">
          CSV DATA GENERATOR & PRINTABLE AUDIT SHEETS
        </p>
      </div>

      {/* Top Report Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Hardware Asset Inventory Report */}
        <div
          onClick={() => setActiveReport('devices')}
          className={`p-5 border cursor-pointer transition-all ${
            activeReport === 'devices'
              ? 'bg-blue-600 border-blue-500 text-white shadow-xl'
              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`p-2.5 ${activeReport === 'devices' ? 'bg-white text-black' : 'bg-blue-600 text-white'} font-bold`}>
              <Laptop className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeReport === 'devices' ? 'text-white' : 'text-blue-400'}`}>
              CSV READY
            </span>
          </div>
          <h4 className="font-black uppercase text-sm mt-3">DEVICE INVENTORY REPORT</h4>
          <p className="text-xs opacity-80 mt-1">Serials, OS versions, allocation, and heartbeat status.</p>
        </div>

        {/* Employee Directory Report */}
        <div
          onClick={() => setActiveReport('employees')}
          className={`p-5 border cursor-pointer transition-all ${
            activeReport === 'employees'
              ? 'bg-blue-600 border-blue-500 text-white shadow-xl'
              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`p-2.5 ${activeReport === 'employees' ? 'bg-white text-black' : 'bg-blue-600 text-white'} font-bold`}>
              <Users className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeReport === 'employees' ? 'text-white' : 'text-blue-400'}`}>
              CSV READY
            </span>
          </div>
          <h4 className="font-black uppercase text-sm mt-3">WORKFORCE HARDWARE ALLOCATION</h4>
          <p className="text-xs opacity-80 mt-1">Staff directory mapped to assigned hardware counts.</p>
        </div>

        {/* Attendance Summary Report */}
        <div
          onClick={() => setActiveReport('attendance')}
          className={`p-5 border cursor-pointer transition-all ${
            activeReport === 'attendance'
              ? 'bg-blue-600 border-blue-500 text-white shadow-xl'
              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`p-2.5 ${activeReport === 'attendance' ? 'bg-white text-black' : 'bg-blue-600 text-white'} font-bold`}>
              <CalendarCheck className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeReport === 'attendance' ? 'text-white' : 'text-blue-400'}`}>
              CSV READY
            </span>
          </div>
          <h4 className="font-black uppercase text-sm mt-3">ATTENDANCE & SHIFT HOURS</h4>
          <p className="text-xs opacity-80 mt-1">Daily clock-in logs, calculated shift hours, and locations.</p>
        </div>
      </div>

      {/* Report Preview & Download Bar */}
      <div className="p-6 bg-white/5 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="font-black text-white text-base uppercase">
              LIVE PREVIEW: {activeReport.toUpperCase()} REPORT
            </h3>
            <p className="text-xs text-white/40">Ready for instant CSV export or printable format</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintReport}
              className="px-4 py-2 bg-white/10 text-white font-black uppercase text-xs hover:bg-white/20 transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              PRINT REPORT
            </button>
            <button
              onClick={() => handleDownloadCSV(activeReport)}
              className="px-5 py-2 bg-white text-black font-black uppercase text-xs hover:bg-blue-500 hover:text-white transition-all flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              EXPORT CSV FILE
            </button>
          </div>
        </div>

        {/* Live Data Preview Table */}
        <div className="overflow-x-auto">
          {activeReport === 'devices' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-white/40 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3 pl-4">ASSET ID</th>
                  <th className="p-3">DEVICE NAME</th>
                  <th className="p-3">TYPE</th>
                  <th className="p-3">SERIAL NO</th>
                  <th className="p-3">ASSIGNED USER</th>
                  <th className="p-3 pr-4 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/80">
                {devices.map((d) => (
                  <tr key={d.id} className="hover:bg-white/5">
                    <td className="p-3 pl-4 font-black text-blue-400">#{d.assetId}</td>
                    <td className="p-3 font-bold text-white uppercase">{d.name}</td>
                    <td className="p-3 uppercase">{d.deviceType}</td>
                    <td className="p-3 text-white/50">{d.serialNumber}</td>
                    <td className="p-3 uppercase">{d.assignedEmployeeName || 'UNASSIGNED'}</td>
                    <td className="p-3 pr-4 text-right font-bold uppercase">{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'employees' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-white/40 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3 pl-4">STAFF ID</th>
                  <th className="p-3">EMPLOYEE NAME</th>
                  <th className="p-3">DEPARTMENT</th>
                  <th className="p-3">DESIGNATION</th>
                  <th className="p-3">ROLE</th>
                  <th className="p-3 pr-4 text-right">ASSIGNED ASSETS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/80">
                {employees.map((e) => (
                  <tr key={e.id} className="hover:bg-white/5">
                    <td className="p-3 pl-4 font-bold text-white">#{e.employeeId}</td>
                    <td className="p-3 font-bold text-white uppercase">{e.name}</td>
                    <td className="p-3 uppercase">{e.department}</td>
                    <td className="p-3 text-white/50 uppercase">{e.designation}</td>
                    <td className="p-3 font-bold text-blue-400 uppercase">{e.role}</td>
                    <td className="p-3 pr-4 text-right font-black">{e.assignedDeviceIds.length} ASSET(S)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'attendance' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-white/40 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3 pl-4">STAFF NAME</th>
                  <th className="p-3">DATE</th>
                  <th className="p-3">CLOCK IN</th>
                  <th className="p-3">CLOCK OUT</th>
                  <th className="p-3">WORKING HOURS</th>
                  <th className="p-3 pr-4 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/80">
                {attendanceRecords.map((a) => (
                  <tr key={a.id} className="hover:bg-white/5">
                    <td className="p-3 pl-4 font-bold text-white uppercase">{a.employeeName}</td>
                    <td className="p-3">{a.date}</td>
                    <td className="p-3 text-emerald-400 font-bold">{a.checkInTime || '-'}</td>
                    <td className="p-3 text-rose-400 font-bold">{a.checkOutTime || '-'}</td>
                    <td className="p-3 font-bold">{a.workingHours ? `${a.workingHours} HRS` : '-'}</td>
                    <td className="p-3 pr-4 text-right font-bold uppercase">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
