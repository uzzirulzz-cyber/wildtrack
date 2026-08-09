import { Employee, Device, LocationHistoryPoint, AttendanceRecord, LeaveRequest, AuditLog, TrackingPolicy } from '../types';

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    employeeId: 'EMP-1001',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@corp.com',
    department: 'Engineering',
    designation: 'Principal Software Engineer',
    role: 'Admin',
    joiningDate: '2021-03-15',
    status: 'Active',
    phone: '+92 300 2345678',
    location: 'Main HQ Campus, Abbottabad',
    assignedDeviceIds: ['dev-1', 'dev-4']
  },
  {
    id: 'emp-2',
    employeeId: 'EMP-1002',
    name: 'Marcus Vance',
    email: 'marcus.vance@corp.com',
    department: 'IT Operations',
    designation: 'Senior Systems Administrator',
    role: 'Manager',
    joiningDate: '2020-08-01',
    status: 'Active',
    phone: '+92 300 3456789',
    location: 'Main HQ Campus, Abbottabad',
    assignedDeviceIds: ['dev-2']
  },
  {
    id: 'emp-3',
    employeeId: 'EMP-1003',
    name: 'Elena Rostova',
    email: 'elena.rostova@corp.com',
    department: 'Human Resources',
    designation: 'HR Business Partner',
    role: 'HR',
    joiningDate: '2022-01-10',
    status: 'Active',
    phone: '+92 300 4567890',
    location: 'Main HQ Campus, Abbottabad',
    assignedDeviceIds: ['dev-3']
  },
  {
    id: 'emp-4',
    employeeId: 'EMP-1004',
    name: 'David Kim',
    email: 'david.kim@corp.com',
    department: 'Product & Design',
    designation: 'Lead UX Architect',
    role: 'Employee',
    joiningDate: '2022-06-20',
    status: 'Active',
    phone: '+92 300 5678901',
    location: 'Tech Park Field Site, Abbottabad',
    assignedDeviceIds: ['dev-5']
  },
  {
    id: 'emp-5',
    employeeId: 'EMP-1005',
    name: 'Aisha Patel',
    email: 'aisha.patel@corp.com',
    department: 'Engineering',
    designation: 'DevOps Specialist',
    role: 'Employee',
    joiningDate: '2023-02-01',
    status: 'Active',
    phone: '+92 300 6789012',
    location: 'Main HQ Campus, Abbottabad',
    assignedDeviceIds: ['dev-6']
  },
  {
    id: 'emp-6',
    employeeId: 'EMP-1006',
    name: 'Robert Miller',
    email: 'robert.miller@corp.com',
    department: 'Finance',
    designation: 'Financial Analyst',
    role: 'Employee',
    joiningDate: '2023-09-12',
    status: 'On Leave',
    phone: '+92 300 7890123',
    location: 'Main HQ Campus, Abbottabad',
    assignedDeviceIds: []
  }
];

export const INITIAL_DEVICES: Device[] = [
  {
    id: 'dev-1',
    assetId: 'AST-9021',
    name: "Sarah's MacBook Pro 16",
    deviceType: 'Laptop',
    manufacturer: 'Apple',
    model: 'MacBook Pro M3 Max',
    serialNumber: 'C02G4101Q05D',
    os: 'macOS Sequoia',
    osVersion: '15.1',
    status: 'Assigned',
    assignedEmployeeId: 'emp-1',
    assignedEmployeeName: 'Sarah Jenkins',
    lastCheckIn: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    heartbeat: 'Online',
    batteryLevel: 92,
    networkStatus: 'WiFi',
    wifiSsid: 'WILDTRACK-HQ-5G',
    wifiBssid: '70:3A:0E:8F:21:04',
    ipAddress: '192.168.1.104',
    specs: {
      processor: 'Apple M3 Max 16-Core',
      ram: '36 GB Unified',
      storage: '1 TB NVMe SSD'
    },
    usbDevices: [
      {
        id: 'usb-101',
        name: 'SanDisk Extreme PRO USB 3.2 128GB',
        type: 'Storage',
        vendor: 'SanDisk Corp',
        serialNumber: 'SD-9941-88A',
        pluggedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        status: 'Captured & Monitored'
      },
      {
        id: 'usb-102',
        name: 'YubiKey 5 NFC Hardware Security Key',
        type: 'Security Key',
        vendor: 'Yubico AB',
        serialNumber: 'YK-551029',
        pluggedAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
        status: 'Allowed'
      }
    ],
    lastLocation: {
      latitude: 34.171913,
      longitude: 73.238533,
      address: 'Main Field HQ Building, Block A',
      city: 'Abbottabad, KP',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      accuracyMeters: 5
    },
    authorized: true,
    trackingConsentGranted: true
  },
  {
    id: 'dev-2',
    assetId: 'AST-9022',
    name: "Marcus's ThinkPad X1 Carbon",
    deviceType: 'Laptop',
    manufacturer: 'Lenovo',
    model: 'ThinkPad X1 Gen 11',
    serialNumber: 'L3N99827A1',
    os: 'Ubuntu Linux',
    osVersion: '24.04 LTS',
    status: 'Assigned',
    assignedEmployeeId: 'emp-2',
    assignedEmployeeName: 'Marcus Vance',
    lastCheckIn: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    heartbeat: 'Online',
    batteryLevel: 68,
    networkStatus: 'Ethernet',
    wifiSsid: 'WILDTRACK-HQ-5G',
    wifiBssid: '70:3A:0E:8F:21:04',
    ipAddress: '10.0.4.12',
    specs: {
      processor: 'Intel Core i7-1370P',
      ram: '32 GB LPDDR5',
      storage: '512 GB SSD'
    },
    usbDevices: [
      {
        id: 'usb-201',
        name: 'FTDI USB-to-RS232 Serial Debugger',
        type: 'Serial/Network Adapter',
        vendor: 'FTDI Chip Ltd',
        serialNumber: 'FT-881920',
        pluggedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
        status: 'Captured & Monitored'
      }
    ],
    lastLocation: {
      latitude: 34.172500,
      longitude: 73.239100,
      address: 'IT Operations Hub, Block C',
      city: 'Abbottabad, KP',
      timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
      accuracyMeters: 8
    },
    authorized: true,
    trackingConsentGranted: true
  },
  {
    id: 'dev-3',
    assetId: 'AST-9023',
    name: "Elena's Dell XPS 15",
    deviceType: 'Laptop',
    manufacturer: 'Dell',
    model: 'XPS 15 9530',
    serialNumber: 'DL77421190',
    os: 'Windows 11 Enterprise',
    osVersion: '23H2 (Build 22631)',
    status: 'Assigned',
    assignedEmployeeId: 'emp-3',
    assignedEmployeeName: 'Elena Rostova',
    lastCheckIn: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    heartbeat: 'Idle',
    batteryLevel: 45,
    networkStatus: 'WiFi',
    wifiSsid: 'NYC-BRANCH-SECURE',
    wifiBssid: '44:12:90:3A:11:88',
    ipAddress: '172.16.2.88',
    specs: {
      processor: 'Intel Core i9-13900H',
      ram: '32 GB DDR5',
      storage: '1 TB SSD'
    },
    usbDevices: [
      {
        id: 'usb-301',
        name: 'Logitech Unifying USB Receiver',
        type: 'Input Peripheral',
        vendor: 'Logitech Inc',
        serialNumber: 'LOGI-99812',
        pluggedAt: new Date(Date.now() - 300 * 60 * 1000).toISOString(),
        status: 'Allowed'
      }
    ],
    lastLocation: {
      latitude: 34.171100,
      longitude: 73.237800,
      address: 'HR Executive Suite, Campus North',
      city: 'Abbottabad, KP',
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      accuracyMeters: 10
    },
    authorized: true,
    trackingConsentGranted: true
  },
  {
    id: 'dev-4',
    assetId: 'AST-9024',
    name: 'Company iPhone 15 Pro (Sarah)',
    deviceType: 'Smartphone',
    manufacturer: 'Apple',
    model: 'iPhone 15 Pro',
    serialNumber: 'F2L882910M',
    os: 'iOS',
    osVersion: '18.0',
    status: 'Assigned',
    assignedEmployeeId: 'emp-1',
    assignedEmployeeName: 'Sarah Jenkins',
    lastCheckIn: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    heartbeat: 'Online',
    batteryLevel: 88,
    networkStatus: '5G',
    ipAddress: '172.56.21.90',
    specs: {
      processor: 'A17 Pro',
      ram: '8 GB',
      storage: '256 GB'
    },
    lastLocation: {
      latitude: 34.172100,
      longitude: 73.238800,
      address: 'Main Gate & Perimeter Fence',
      city: 'Abbottabad, KP',
      timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      accuracyMeters: 4
    },
    authorized: true,
    trackingConsentGranted: true
  },
  {
    id: 'dev-5',
    assetId: 'AST-9025',
    name: "David's iPad Pro 12.9",
    deviceType: 'Tablet',
    manufacturer: 'Apple',
    model: 'iPad Pro 12.9 M2',
    serialNumber: 'DMP8920199',
    os: 'iPadOS',
    osVersion: '17.5',
    status: 'Assigned',
    assignedEmployeeId: 'emp-4',
    assignedEmployeeName: 'David Kim',
    lastCheckIn: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    heartbeat: 'Offline',
    batteryLevel: 15,
    networkStatus: 'Disconnected',
    ipAddress: '192.168.0.50',
    specs: {
      processor: 'Apple M2',
      ram: '16 GB',
      storage: '512 GB'
    },
    lastLocation: {
      latitude: 34.173200,
      longitude: 73.240500,
      address: 'Tech Park Annex, Abbottabad',
      city: 'Abbottabad, KP',
      timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      accuracyMeters: 15
    },
    authorized: true,
    trackingConsentGranted: true
  },
  {
    id: 'dev-6',
    assetId: 'AST-9026',
    name: "Aisha's MacBook Air 15",
    deviceType: 'Laptop',
    manufacturer: 'Apple',
    model: 'MacBook Air M2',
    serialNumber: 'C02G5510Q10A',
    os: 'macOS Sonoma',
    osVersion: '14.6',
    status: 'Assigned',
    assignedEmployeeId: 'emp-5',
    assignedEmployeeName: 'Aisha Patel',
    lastCheckIn: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    heartbeat: 'Online',
    batteryLevel: 79,
    networkStatus: 'WiFi',
    wifiSsid: 'WILDTRACK-HQ-5G',
    wifiBssid: '70:3A:0E:8F:21:04',
    ipAddress: '192.168.1.180',
    specs: {
      processor: 'Apple M2 8-Core',
      ram: '16 GB Unified',
      storage: '512 GB SSD'
    },
    usbDevices: [
      {
        id: 'usb-601',
        name: 'Corsair GTX Flash Voyager 256GB USB Drive',
        type: 'Storage',
        vendor: 'Corsair Memory',
        serialNumber: 'COR-771890',
        pluggedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        status: 'Blocked by Security Policy'
      }
    ],
    lastLocation: {
      latitude: 34.171800,
      longitude: 73.238200,
      address: 'DevOps Server Lab, Block B',
      city: 'Abbottabad, KP',
      timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      accuracyMeters: 6
    },
    authorized: true,
    trackingConsentGranted: true
  },
  {
    id: 'dev-7',
    assetId: 'AST-9027',
    name: 'Unassigned Test Surface Pro 9',
    deviceType: 'Tablet',
    manufacturer: 'Microsoft',
    model: 'Surface Pro 9',
    serialNumber: 'MS9001827A',
    os: 'Windows 11 Pro',
    osVersion: '23H2',
    status: 'Unassigned',
    lastCheckIn: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    heartbeat: 'Offline',
    batteryLevel: 100,
    networkStatus: 'Disconnected',
    ipAddress: '0.0.0.0',
    specs: {
      processor: 'Intel Core i5-1235U',
      ram: '16 GB',
      storage: '256 GB SSD'
    },
    lastLocation: {
      latitude: 37.3382,
      longitude: -121.8863,
      address: 'IT Headquarters Storage Room B',
      city: 'San Jose, CA',
      timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
      accuracyMeters: 2
    },
    authorized: true,
    trackingConsentGranted: false
  }
];

export const INITIAL_LOCATION_HISTORY: LocationHistoryPoint[] = [
  {
    id: 'loc-101',
    deviceId: 'dev-1',
    latitude: 37.7749,
    longitude: -122.4194,
    address: '500 Howard St, Financial District, San Francisco',
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    batteryLevel: 94,
    speedKmh: 0
  },
  {
    id: 'loc-102',
    deviceId: 'dev-1',
    latitude: 37.776,
    longitude: -122.4172,
    address: '2nd St & Howard St, San Francisco',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    batteryLevel: 96,
    speedKmh: 12
  },
  {
    id: 'loc-103',
    deviceId: 'dev-1',
    latitude: 37.7812,
    longitude: -122.411,
    address: 'Market St & 3rd St, San Francisco',
    timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    batteryLevel: 100,
    speedKmh: 0
  },
  {
    id: 'loc-201',
    deviceId: 'dev-2',
    latitude: 37.3382,
    longitude: -121.8863,
    address: '225 W Santa Clara St, San Jose',
    timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    batteryLevel: 68,
    speedKmh: 0
  },
  {
    id: 'loc-202',
    deviceId: 'dev-2',
    latitude: 37.3351,
    longitude: -121.892,
    address: 'S Market St, San Jose',
    timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    batteryLevel: 75,
    speedKmh: 25
  },
  {
    id: 'loc-301',
    deviceId: 'dev-4',
    latitude: 37.7755,
    longitude: -122.4182,
    address: 'Mission St & 1st St, San Francisco',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    batteryLevel: 88,
    speedKmh: 3
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att-1',
    employeeId: 'emp-1',
    employeeName: 'Sarah Jenkins',
    date: new Date().toISOString().split('T')[0],
    checkInTime: '08:52 AM',
    checkOutTime: '05:30 PM',
    workingHours: 8.6,
    status: 'Present',
    locationName: 'San Francisco HQ (Verified IP)',
    ipAddress: '192.168.1.104'
  },
  {
    id: 'att-2',
    employeeId: 'emp-2',
    employeeName: 'Marcus Vance',
    date: new Date().toISOString().split('T')[0],
    checkInTime: '09:05 AM',
    workingHours: 7.2,
    status: 'Present',
    locationName: 'San Jose Tech Campus',
    ipAddress: '10.0.4.12'
  },
  {
    id: 'att-3',
    employeeId: 'emp-3',
    employeeName: 'Elena Rostova',
    date: new Date().toISOString().split('T')[0],
    checkInTime: '09:42 AM',
    workingHours: 6.5,
    status: 'Late',
    locationName: 'Remote - New York City',
    ipAddress: '172.16.2.88'
  },
  {
    id: 'att-4',
    employeeId: 'emp-4',
    employeeName: 'David Kim',
    date: new Date().toISOString().split('T')[0],
    checkInTime: '08:30 AM',
    checkOutTime: '04:45 PM',
    workingHours: 8.25,
    status: 'Present',
    locationName: 'Austin Innovation Hub',
    ipAddress: '192.168.0.50'
  },
  {
    id: 'att-5',
    employeeId: 'emp-5',
    employeeName: 'Aisha Patel',
    date: new Date().toISOString().split('T')[0],
    checkInTime: '09:00 AM',
    workingHours: 7.5,
    status: 'Present',
    locationName: 'Seattle Branch Office',
    ipAddress: '192.168.1.180'
  },
  {
    id: 'att-6',
    employeeId: 'emp-6',
    employeeName: 'Robert Miller',
    date: new Date().toISOString().split('T')[0],
    status: 'Absent',
    locationName: 'On Approved Leave'
  }
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'leave-1',
    employeeId: 'emp-6',
    employeeName: 'Robert Miller',
    leaveType: 'Annual',
    startDate: '2026-08-08',
    endDate: '2026-08-12',
    days: 5,
    reason: 'Family vacation and personal downtime.',
    status: 'Approved',
    appliedDate: '2026-08-01',
    approvedBy: 'Elena Rostova (HR)'
  },
  {
    id: 'leave-2',
    employeeId: 'emp-4',
    employeeName: 'David Kim',
    leaveType: 'Casual',
    startDate: '2026-08-15',
    endDate: '2026-08-16',
    days: 2,
    reason: 'Attending regional UI/UX design summit.',
    status: 'Pending',
    appliedDate: '2026-08-06'
  },
  {
    id: 'leave-3',
    employeeId: 'emp-5',
    employeeName: 'Aisha Patel',
    leaveType: 'Sick',
    startDate: '2026-08-04',
    endDate: '2026-08-04',
    days: 1,
    reason: 'Medical appointment.',
    status: 'Approved',
    appliedDate: '2026-08-03',
    approvedBy: 'Sarah Jenkins (Admin)'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    actorName: 'Sarah Jenkins',
    actorRole: 'Admin',
    action: 'DEVICE_PING_CHECK',
    targetModule: 'Device Tracking',
    severity: 'Info',
    details: 'Triggered diagnostic heartbeat ping for AST-9021 (MacBook Pro 16).',
    ipAddress: '192.168.1.104'
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    actorName: 'Marcus Vance',
    actorRole: 'Manager',
    action: 'DEVICE_ASSIGNMENT_UPDATE',
    targetModule: 'Device Management',
    severity: 'Info',
    details: 'Assigned ThinkPad X1 Carbon (AST-9022) to Marcus Vance.',
    ipAddress: '10.0.4.12'
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    actorName: 'Elena Rostova',
    actorRole: 'HR',
    action: 'LEAVE_APPROVAL',
    targetModule: 'Leave Management',
    severity: 'Info',
    details: 'Approved 5-day Annual Leave request for Robert Miller (EMP-1006).',
    ipAddress: '172.16.2.88'
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    actorName: 'System Monitor',
    actorRole: 'Admin',
    action: 'LOW_BATTERY_ALERT',
    targetModule: 'Device Tracking',
    severity: 'Warning',
    details: 'Device AST-9025 (iPad Pro 12.9) dropped below 15% battery threshold.',
    ipAddress: '127.0.0.1'
  },
  {
    id: 'log-5',
    timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    actorName: 'System Security',
    actorRole: 'Admin',
    action: 'GEOPERIMETER_CHECK',
    targetModule: 'Security',
    severity: 'Info',
    details: 'Device compliance check verified location consent policy active.',
    ipAddress: '127.0.0.1'
  }
];

export const DEFAULT_TRACKING_POLICY: TrackingPolicy = {
  policyAccepted: true,
  retentionDays: 30,
  autoPurgeEnabled: true,
  disclosedToEmployees: true,
  lastUpdated: new Date().toISOString()
};
