export type Role = 'Admin' | 'HR' | 'Manager' | 'Employee';

export type DeviceType = 'Laptop' | 'Smartphone' | 'Tablet' | 'Desktop' | 'Smartwatch';

export type DeviceStatus = 'Assigned' | 'Unassigned' | 'Maintenance' | 'Lost' | 'Retired';

export type HeartbeatStatus = 'Online' | 'Idle' | 'Offline';

export type AttendanceStatus = 'Present' | 'Late' | 'Half Day' | 'Absent';

export type LeaveType = 'Casual' | 'Sick' | 'Annual' | 'Unpaid';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export type AuditSeverity = 'Info' | 'Warning' | 'Critical';

export interface Employee {
  id: string;
  employeeId: string; // e.g. EMP-1001
  name: string;
  email: string;
  avatar?: string;
  department: string;
  designation: string;
  role: Role;
  joiningDate: string; // YYYY-MM-DD
  status: 'Active' | 'On Leave' | 'Terminated';
  phone: string;
  location: string;
  assignedDeviceIds: string[];
}

export interface UsbCapturedDevice {
  id: string;
  name: string;
  type: 'Storage' | 'Security Key' | 'Input Peripheral' | 'Display' | 'Serial/Network Adapter';
  vendor: string;
  serialNumber?: string;
  pluggedAt: string;
  status: 'Allowed' | 'Captured & Monitored' | 'Blocked by Security Policy';
}

export interface Device {
  id: string;
  assetId: string; // e.g. AST-8821
  name: string;
  deviceType: DeviceType;
  manufacturer: string;
  model: string;
  serialNumber: string;
  os: string;
  osVersion: string;
  status: DeviceStatus;
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  lastCheckIn: string; // ISO string
  heartbeat: HeartbeatStatus;
  batteryLevel: number; // 0 - 100
  networkStatus: 'WiFi' | '5G' | 'Ethernet' | 'Disconnected';
  wifiSsid?: string;
  wifiBssid?: string;
  ipAddress: string;
  specs: {
    processor: string;
    ram: string;
    storage: string;
  };
  usbDevices?: UsbCapturedDevice[];
  lastLocation?: {
    latitude: number;
    longitude: number;
    address: string;
    city: string;
    timestamp: string;
    accuracyMeters: number;
  };
  authorized: boolean;
  trackingConsentGranted: boolean;
}

export interface LocationHistoryPoint {
  id: string;
  deviceId: string;
  latitude: number;
  longitude: number;
  address: string;
  timestamp: string;
  batteryLevel: number;
  speedKmh?: number;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  checkInTime?: string; // HH:mm
  checkOutTime?: string; // HH:mm
  workingHours?: number;
  status: AttendanceStatus;
  locationName?: string;
  ipAddress?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedDate: string;
  approvedBy?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: Role;
  action: string;
  targetModule: string;
  severity: AuditSeverity;
  details: string;
  ipAddress: string;
}

export interface TrackingPolicy {
  policyAccepted: boolean;
  retentionDays: number; // e.g., 30
  autoPurgeEnabled: boolean;
  disclosedToEmployees: boolean;
  lastUpdated: string;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  assignedDevices: number;
  unassignedDevices: number;
  pendingLeaves: number;
  criticalAlertsCount: number;
  departmentDistribution: { name: string; count: number }[];
  deviceTypeDistribution: { name: string; count: number }[];
  attendanceToday: { present: number; late: number; absent: number; onLeave: number };
}
