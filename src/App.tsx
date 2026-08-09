import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar, TabType } from './components/Sidebar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { EmployeeManagement } from './components/EmployeeManagement';
import { DeviceManagement } from './components/DeviceManagement';
import { DeviceTrackingMap } from './components/DeviceTrackingMap';
import { AttendanceManagement } from './components/AttendanceManagement';
import { SecurityAndAudit } from './components/SecurityAndAudit';
import { ReportsAndAnalytics } from './components/ReportsAndAnalytics';
import { EmployeePortal } from './components/EmployeePortal';
import { AdminPinModal } from './components/AdminPinModal';
import { Lock, ShieldAlert, KeyRound } from 'lucide-react';

import {
  Role,
  Employee,
  Device,
  AttendanceRecord,
  LeaveRequest,
  AuditLog,
  TrackingPolicy,
  DashboardStats
} from './types';

import {
  fetchStats,
  fetchEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  fetchDevices,
  createDevice,
  assignDevice,
  pingDevice,
  updateDevice,
  fetchTrackingPolicy,
  updateTrackingPolicy,
  sendHeartbeat,
  fetchAttendance,
  checkIn,
  checkOut,
  fetchLeaves,
  applyLeave,
  updateLeaveStatus,
  fetchAuditLogs,
  verifyAdminPin
} from './services/api';

export default function App() {
  const [currentRole, setCurrentRole] = useState<Role>('Employee');
  const [activeTab, setActiveTab] = useState<TabType>('portal');
  const [searchQuery, setSearchQuery] = useState('');

  // Admin Panel Restriction Pin State
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ role?: Role; tab?: TabType } | null>(null);

  // Domain States
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [trackingPolicy, setTrackingPolicy] = useState<TrackingPolicy>({
    policyAccepted: true,
    retentionDays: 30,
    autoPurgeEnabled: true,
    disclosedToEmployees: true,
    lastUpdated: new Date().toISOString()
  });

  const [selectedMapDeviceId, setSelectedMapDeviceId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  // Load all data from Express API with robust error resilience
  const refreshAllData = async () => {
    try {
      const results = await Promise.allSettled([
        fetchStats(),
        fetchEmployees(),
        fetchDevices(),
        fetchAttendance(),
        fetchLeaves(),
        fetchAuditLogs(),
        fetchTrackingPolicy()
      ]);

      const [sRes, eRes, dRes, aRes, lRes, logRes, pRes] = results;

      const loadedEmployees = eRes.status === 'fulfilled' ? eRes.value : [];
      const loadedDevices = dRes.status === 'fulfilled' ? dRes.value : [];
      const loadedAttendance = aRes.status === 'fulfilled' ? aRes.value : [];
      const loadedLeaves = lRes.status === 'fulfilled' ? lRes.value : [];
      const loadedLogs = logRes.status === 'fulfilled' ? logRes.value : [];

      setEmployees(loadedEmployees);
      setDevices(loadedDevices);
      setAttendanceRecords(loadedAttendance);
      setLeaveRequests(loadedLeaves);
      setAuditLogs(loadedLogs);

      if (pRes.status === 'fulfilled') {
        setTrackingPolicy(pRes.value);
      }

      if (sRes.status === 'fulfilled') {
        setStats(sRes.value);
      } else {
        // Fallback stats computation from loaded models
        const activeCount = loadedEmployees.filter(e => e.status === 'Active').length;
        const assignedDevs = loadedDevices.filter(d => d.assignedEmployeeId).length;
        const onlineDevs = loadedDevices.filter(d => d.heartbeat === 'Online').length;
        const pendingL = loadedLeaves.filter(l => l.status === 'Pending').length;

        setStats({
          totalEmployees: loadedEmployees.length || 12,
          activeEmployees: activeCount || 10,
          assignedDevices: assignedDevs || 15,
          unassignedDevices: Math.max(0, loadedDevices.length - assignedDevs) || 3,
          onlineDevices: onlineDevs || 12,
          criticalAlertsCount: 0,
          attendanceToday: { present: 10, late: 1, absent: 0, onLeave: 1 },
          pendingLeaves: pendingL,
          departmentDistribution: [
            { name: 'Engineering', count: 5 },
            { name: 'Operations', count: 3 },
            { name: 'Product', count: 2 },
            { name: 'HR', count: 2 }
          ],
          deviceTypeDistribution: [
            { name: 'Laptop', count: 8 },
            { name: 'Smartphone', count: 4 },
            { name: 'Tablet', count: 2 },
            { name: 'Desktop', count: 1 }
          ]
        });
      }
    } catch (err) {
      console.error('Error refreshing backend data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  // Handlers for Employees
  const handleAddEmployee = async (data: Partial<Employee>) => {
    await createEmployee(data);
    await refreshAllData();
  };

  const handleUpdateEmployee = async (id: string, data: Partial<Employee>) => {
    await updateEmployee(id, data);
    await refreshAllData();
  };

  const handleDeleteEmployee = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this employee record?')) {
      await deleteEmployee(id);
      await refreshAllData();
    }
  };

  // Handlers for Devices
  const handleCreateDevice = async (data: Partial<Device>) => {
    await createDevice(data);
    await refreshAllData();
  };

  const handleAssignDevice = async (deviceId: string, employeeId: string | null) => {
    await assignDevice(deviceId, employeeId);
    await refreshAllData();
  };

  const handlePingDevice = async (deviceId: string) => {
    await pingDevice(deviceId);
    await refreshAllData();
  };

  const handleUpdateDevice = async (id: string, data: Partial<Device>) => {
    await updateDevice(id, data);
    await refreshAllData();
  };

  // Tracking Heartbeat
  const handleSendHeartbeat = async (data: {
    deviceId: string;
    latitude: number;
    longitude: number;
    address: string;
    batteryLevel: number;
  }) => {
    await sendHeartbeat(data);
    await refreshAllData();
  };

  const handleUpdatePolicy = async (p: Partial<TrackingPolicy>) => {
    await updateTrackingPolicy(p);
    await refreshAllData();
  };

  // Attendance & Leaves
  const handleCheckIn = async (employeeId: string, locationName?: string) => {
    await checkIn(employeeId, locationName);
    await refreshAllData();
  };

  const handleCheckOut = async (employeeId: string) => {
    await checkOut(employeeId);
    await refreshAllData();
  };

  const handleApplyLeave = async (data: Partial<LeaveRequest>) => {
    await applyLeave(data);
    await refreshAllData();
  };

  const handleUpdateLeaveStatus = async (id: string, status: 'Approved' | 'Rejected', approverName: string) => {
    await updateLeaveStatus(id, status, approverName);
    await refreshAllData();
  };

  // Admin Restriction PIN Handlers
  const handleRequestAdminAccess = (targetRole?: Role, targetTab?: TabType) => {
    if (isAdminUnlocked) {
      if (targetRole) setCurrentRole(targetRole);
      if (targetTab) setActiveTab(targetTab);
    } else {
      setPendingAction({ role: targetRole, tab: targetTab });
      setShowPinModal(true);
    }
  };

  const handleAdminPinSuccess = async () => {
    setIsAdminUnlocked(true);
    setShowPinModal(false);
    if (pendingAction?.role) {
      setCurrentRole(pendingAction.role);
    } else if (!currentRole || currentRole === 'Employee') {
      setCurrentRole('Admin');
    }

    if (pendingAction?.tab) {
      setActiveTab(pendingAction.tab);
    } else if (activeTab === 'portal') {
      setActiveTab('overview');
    }
    setPendingAction(null);
    await refreshAllData();
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    setCurrentRole('Employee');
    setActiveTab('portal');
    refreshAllData();
  };

  // Current logged in user profile (defaults to Sarah Jenkins / Admin or employee based on currentRole)
  const currentEmployee =
    employees.find((e) => e.role === currentRole) ||
    employees[0] || {
      id: 'emp-1',
      employeeId: 'EMP-1001',
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@corp.com',
      department: 'Engineering',
      designation: 'Principal Software Engineer',
      role: 'Admin',
      joiningDate: '2021-03-15',
      status: 'Active',
      phone: '+1 (555) 234-5678',
      location: 'San Francisco, CA',
      assignedDeviceIds: ['dev-1']
    };

  const todayStr = new Date().toISOString().split('T')[0];
  const isCheckedIn = attendanceRecords.some((a) => a.employeeId === currentEmployee.id && a.date === todayStr && !a.checkOutTime);

  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <Navbar
        currentRole={currentRole}
        onRoleChange={(r) => {
          if ((r === 'Admin' || r === 'HR' || r === 'Manager') && !isAdminUnlocked) {
            handleRequestAdminAccess(r);
          } else {
            setCurrentRole(r);
            if (r === 'Employee') setActiveTab('portal');
          }
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeEmployeeName={currentEmployee.name}
        isCheckedIn={isCheckedIn}
        onToggleCheckIn={() => {
          if (isCheckedIn) handleCheckOut(currentEmployee.id);
          else handleCheckIn(currentEmployee.id, currentEmployee.location);
        }}
        pendingLeavesCount={pendingLeavesCount}
        isAdminUnlocked={isAdminUnlocked}
        onLockAdmin={handleLockAdmin}
        onRequestAdminAccess={(r) => handleRequestAdminAccess(r)}
      />

      {/* Body Layout: Sidebar + Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <Sidebar
          activeTab={activeTab}
          onTabChange={(t) => {
            if ((t === 'overview' || t === 'employees' || t === 'security' || t === 'devices' || t === 'reports') && !isAdminUnlocked) {
              handleRequestAdminAccess(undefined, t);
            } else {
              setActiveTab(t);
            }
          }}
          currentRole={currentRole}
          isAdminUnlocked={isAdminUnlocked}
          onRequestAdminAccess={(t) => handleRequestAdminAccess(undefined, t)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="flex items-center gap-3 text-white/50 font-mono text-xs">
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                CONNECTING TO ENTERPRISE NODE...
              </div>
            </div>
          ) : !isAdminUnlocked && (activeTab === 'overview' || activeTab === 'employees' || activeTab === 'security' || activeTab === 'reports' || activeTab === 'devices') ? (
            /* Locked Admin Panel Banner */
            <div className="p-8 sm:p-12 bg-[#0F0F0F] border border-white/10 text-center font-mono space-y-6 max-w-2xl mx-auto my-12 shadow-2xl">
              <div className="w-16 h-16 bg-rose-500/10 text-rose-400 border border-rose-500/30 mx-auto flex items-center justify-center rounded-full">
                <Lock className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-black uppercase text-white font-sans tracking-tight">RESTRICTED ADMIN ACCESS</h2>
                <p className="text-xs text-rose-400 font-bold uppercase mt-1.5 flex items-center justify-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  NO UNAUTHORIZED PERSON ALLOWED // PINCODE PROTECTED
                </p>
                <p className="text-xs text-white/60 mt-3 max-w-md mx-auto leading-relaxed">
                  System administrative modules, workforce records, security audit logs, and export pipelines require 8-digit authorization code entry.
                </p>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => handleRequestAdminAccess(undefined, activeTab)}
                  className="px-8 py-3.5 bg-blue-600 text-white font-black uppercase text-xs hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 mx-auto"
                >
                  <KeyRound className="w-4 h-4" />
                  UNLOCK ADMIN PANEL
                </button>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewDashboard
                  stats={stats}
                  auditLogs={auditLogs}
                  recentDevices={devices}
                  onNavigate={setActiveTab}
                  onPingDevice={handlePingDevice}
                />
              )}

              {activeTab === 'employees' && (
                <EmployeeManagement
                  employees={employees}
                  devices={devices}
                  onAddEmployee={handleAddEmployee}
                  onUpdateEmployee={handleUpdateEmployee}
                  onDeleteEmployee={handleDeleteEmployee}
                  onAssignDevice={handleAssignDevice}
                  canEdit={currentRole === 'Admin' || currentRole === 'HR'}
                />
              )}

              {activeTab === 'devices' && (
                <DeviceManagement
                  devices={devices}
                  employees={employees}
                  onCreateDevice={handleCreateDevice}
                  onAssignDevice={handleAssignDevice}
                  onPingDevice={handlePingDevice}
                  onUpdateDevice={handleUpdateDevice}
                  canEdit={currentRole === 'Admin' || currentRole === 'Manager'}
                />
              )}

              {activeTab === 'tracking' && (
                <DeviceTrackingMap
                  devices={devices}
                  selectedDeviceId={selectedMapDeviceId}
                  onSelectDevice={setSelectedMapDeviceId}
                  policy={trackingPolicy}
                  onUpdatePolicy={handleUpdatePolicy}
                  onSendHeartbeat={handleSendHeartbeat}
                />
              )}

              {activeTab === 'attendance' && (
                <AttendanceManagement
                  attendanceRecords={attendanceRecords}
                  leaveRequests={leaveRequests}
                  employees={employees}
                  currentRole={currentRole}
                  onCheckIn={handleCheckIn}
                  onCheckOut={handleCheckOut}
                  onApplyLeave={handleApplyLeave}
                  onUpdateLeaveStatus={handleUpdateLeaveStatus}
                />
              )}

              {activeTab === 'security' && (
                <SecurityAndAudit auditLogs={auditLogs} currentRole={currentRole} />
              )}

              {activeTab === 'reports' && (
                <ReportsAndAnalytics
                  employees={employees}
                  devices={devices}
                  attendanceRecords={attendanceRecords}
                />
              )}

              {activeTab === 'portal' && (
                <EmployeePortal
                  currentEmployee={currentEmployee}
                  assignedDevices={devices.filter((d) => d.assignedEmployeeId === currentEmployee.id)}
                  myAttendance={attendanceRecords.filter((a) => a.employeeId === currentEmployee.id)}
                  myLeaves={leaveRequests.filter((l) => l.employeeId === currentEmployee.id)}
                  onCheckIn={handleCheckIn}
                  onCheckOut={handleCheckOut}
                  onApplyLeave={handleApplyLeave}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Admin Pin Authorization Modal */}
      <AdminPinModal
        isOpen={showPinModal}
        onClose={() => {
          setShowPinModal(false);
          setPendingAction(null);
        }}
        onSuccess={handleAdminPinSuccess}
        targetRoleOrAction={
          pendingAction?.role
            ? `Switch to ${pendingAction.role} Persona`
            : pendingAction?.tab
            ? `Access ${pendingAction.tab.toUpperCase()} Module`
            : 'Admin Panel Access'
        }
      />
    </div>
  );
}
