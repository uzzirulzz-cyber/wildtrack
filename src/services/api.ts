import {
  Employee,
  Device,
  AttendanceRecord,
  LeaveRequest,
  AuditLog,
  TrackingPolicy,
  DashboardStats,
  LocationHistoryPoint,
  Role
} from '../types';

export async function fetchStats(): Promise<DashboardStats> {
  const res = await fetch('/api/stats');
  if (!res.ok) throw new Error('Failed to fetch dashboard stats');
  return res.json();
}

export async function fetchEmployees(params?: { department?: string; search?: string; role?: string }): Promise<Employee[]> {
  const query = new URLSearchParams();
  if (params?.department) query.set('department', params.department);
  if (params?.search) query.set('search', params.search);
  if (params?.role) query.set('role', params.role);

  const res = await fetch(`/api/employees?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch employees');
  return res.json();
}

export async function createEmployee(data: Partial<Employee>): Promise<Employee> {
  const res = await fetch('/api/employees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create employee');
  return res.json();
}

export async function updateEmployee(id: string, data: Partial<Employee>): Promise<Employee> {
  const res = await fetch(`/api/employees/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update employee');
  return res.json();
}

export async function deleteEmployee(id: string): Promise<void> {
  const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete employee');
}

export async function fetchDevices(params?: { type?: string; status?: string; search?: string }): Promise<Device[]> {
  const query = new URLSearchParams();
  if (params?.type) query.set('type', params.type);
  if (params?.status) query.set('status', params.status);
  if (params?.search) query.set('search', params.search);

  const res = await fetch(`/api/devices?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch devices');
  return res.json();
}

export async function createDevice(data: Partial<Device>): Promise<Device> {
  const res = await fetch('/api/devices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create device');
  return res.json();
}

export async function assignDevice(deviceId: string, employeeId: string | null): Promise<Device> {
  const res = await fetch(`/api/devices/${deviceId}/assign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employeeId })
  });
  if (!res.ok) throw new Error('Failed to assign device');
  return res.json();
}

export async function pingDevice(deviceId: string): Promise<{ message: string; device: Device }> {
  const res = await fetch(`/api/devices/${deviceId}/ping`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to ping device');
  return res.json();
}

export async function updateDevice(id: string, data: Partial<Device>): Promise<Device> {
  const res = await fetch(`/api/devices/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update device');
  return res.json();
}

export async function fetchTrackingPolicy(): Promise<TrackingPolicy> {
  const res = await fetch('/api/tracking/policy');
  if (!res.ok) throw new Error('Failed to fetch tracking policy');
  return res.json();
}

export async function updateTrackingPolicy(policy: Partial<TrackingPolicy>): Promise<TrackingPolicy> {
  const res = await fetch('/api/tracking/policy', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(policy)
  });
  if (!res.ok) throw new Error('Failed to update tracking policy');
  return res.json();
}

export async function fetchDeviceTracking(id: string): Promise<{ device: Device; history: LocationHistoryPoint[] }> {
  const res = await fetch(`/api/tracking/device/${id}`);
  if (!res.ok) throw new Error('Failed to fetch device tracking details');
  return res.json();
}

export async function sendHeartbeat(data: {
  deviceId: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  batteryLevel?: number;
  speedKmh?: number;
}): Promise<{ success: boolean; device: Device }> {
  const res = await fetch('/api/tracking/heartbeat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to send device heartbeat');
  return res.json();
}

export async function fetchAttendance(params?: { employeeId?: string; date?: string }): Promise<AttendanceRecord[]> {
  const query = new URLSearchParams();
  if (params?.employeeId) query.set('employeeId', params.employeeId);
  if (params?.date) query.set('date', params.date);

  const res = await fetch(`/api/attendance?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch attendance');
  return res.json();
}

export async function checkIn(employeeId: string, locationName?: string): Promise<AttendanceRecord> {
  const res = await fetch('/api/attendance/checkin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employeeId, locationName })
  });
  if (!res.ok) throw new Error('Failed to check in');
  return res.json();
}

export async function checkOut(employeeId: string): Promise<AttendanceRecord> {
  const res = await fetch('/api/attendance/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employeeId })
  });
  if (!res.ok) throw new Error('Failed to check out');
  return res.json();
}

export async function fetchLeaves(): Promise<LeaveRequest[]> {
  const res = await fetch('/api/leaves');
  if (!res.ok) throw new Error('Failed to fetch leaves');
  return res.json();
}

export async function applyLeave(data: Partial<LeaveRequest>): Promise<LeaveRequest> {
  const res = await fetch('/api/leaves', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to apply for leave');
  return res.json();
}

export async function updateLeaveStatus(id: string, status: 'Approved' | 'Rejected', approvedBy: string): Promise<LeaveRequest> {
  const res = await fetch(`/api/leaves/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, approvedBy })
  });
  if (!res.ok) throw new Error('Failed to update leave status');
  return res.json();
}

export async function fetchAuditLogs(params?: { severity?: string; module?: string }): Promise<AuditLog[]> {
  const query = new URLSearchParams();
  if (params?.severity) query.set('severity', params.severity);
  if (params?.module) query.set('module', params.module);

  const res = await fetch(`/api/audit-logs?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch audit logs');
  return res.json();
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const res = await fetch('/api/auth/verify-admin-pin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin })
  });
  if (!res.ok) return false;
  const data = await res.json();
  return data.success === true;
}

export async function loginUser(email: string): Promise<{ user: { id: string; name: string; email: string; role: Role; department: string; designation: string }; token: string }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  if (!res.ok) throw new Error('Login failed');
  return res.json();
}
