import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_EMPLOYEES,
  INITIAL_DEVICES,
  INITIAL_LOCATION_HISTORY,
  INITIAL_ATTENDANCE,
  INITIAL_LEAVES,
  INITIAL_AUDIT_LOGS,
  DEFAULT_TRACKING_POLICY
} from './src/data/mockData';
import {
  Employee,
  Device,
  LocationHistoryPoint,
  AttendanceRecord,
  LeaveRequest,
  AuditLog,
  TrackingPolicy,
  AuditSeverity,
  Role
} from './src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface Database {
  employees: Employee[];
  devices: Device[];
  locationHistory: LocationHistoryPoint[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  auditLogs: AuditLog[];
  trackingPolicy: TrackingPolicy;
}

function loadDatabase(): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error('Failed to parse db.json, re-initializing with mock data', err);
    }
  }

  const initialDb: Database = {
    employees: INITIAL_EMPLOYEES,
    devices: INITIAL_DEVICES,
    locationHistory: INITIAL_LOCATION_HISTORY,
    attendance: INITIAL_ATTENDANCE,
    leaves: INITIAL_LEAVES,
    auditLogs: INITIAL_AUDIT_LOGS,
    trackingPolicy: DEFAULT_TRACKING_POLICY
  };

  saveDatabase(initialDb);
  return initialDb;
}

function saveDatabase(db: Database) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

function addAuditLog(
  db: Database,
  actorName: string,
  actorRole: Role,
  action: string,
  targetModule: string,
  severity: AuditSeverity,
  details: string,
  ipAddress: string = '127.0.0.1'
) {
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    actorName,
    actorRole,
    action,
    targetModule,
    severity,
    details,
    ipAddress
  };
  db.auditLogs.unshift(newLog);
  saveDatabase(db);
  return newLog;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  let db = loadDatabase();

  // Helper middleware to reload fresh db if needed
  app.use((req, res, next) => {
    // Ensure db is loaded
    if (!db) db = loadDatabase();
    next();
  });

  // --- API ROUTES ---

  // Auth / Current Role session endpoint
  app.post('/api/auth/verify-admin-pin', (req, res) => {
    const { pin } = req.body;
    if (pin === '11225544') {
      addAuditLog(
        db,
        'Admin Access System',
        'Admin',
        'ADMIN_PIN_VERIFIED',
        'Security',
        'Info',
        'Admin panel authorization code (11225544) verified successfully.',
        req.ip || '127.0.0.1'
      );
      return res.json({ success: true, message: 'Admin authorization granted.' });
    } else {
      addAuditLog(
        db,
        'Unauthorized Access Attempt',
        'Employee',
        'ADMIN_PIN_FAILED',
        'Security',
        'Warning',
        'Invalid admin PIN entry attempt rejected.',
        req.ip || '127.0.0.1'
      );
      return res.status(401).json({ success: false, error: 'Invalid admin pincode.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const { email } = req.body;
    const employee = db.employees.find((e) => e.email.toLowerCase() === email?.toLowerCase());

    if (!employee) {
      // Fallback default admin if unknown email
      return res.json({
        user: {
          id: 'emp-1',
          name: 'Sarah Jenkins',
          email: 'sarah.jenkins@corp.com',
          role: 'Admin',
          department: 'Engineering',
          designation: 'Principal Software Engineer'
        },
        token: 'mock-jwt-token-admin'
      });
    }

    addAuditLog(
      db,
      employee.name,
      employee.role,
      'USER_LOGIN',
      'Security',
      'Info',
      `User ${employee.name} logged in successfully as ${employee.role}.`,
      req.ip || '127.0.0.1'
    );

    return res.json({
      user: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        designation: employee.designation
      },
      token: `mock-jwt-token-${employee.id}`
    });
  });

  // Stats / Dashboard overview summary
  app.get('/api/stats', (req, res) => {
    const totalEmployees = db.employees.length;
    const activeEmployees = db.employees.filter((e) => e.status === 'Active').length;
    const totalDevices = db.devices.length;
    const onlineDevices = db.devices.filter((d) => d.heartbeat === 'Online').length;
    const offlineDevices = db.devices.filter((d) => d.heartbeat === 'Offline').length;
    const assignedDevices = db.devices.filter((d) => d.status === 'Assigned').length;
    const unassignedDevices = db.devices.filter((d) => d.status === 'Unassigned').length;
    const pendingLeaves = db.leaves.filter((l) => l.status === 'Pending').length;
    const criticalAlertsCount = db.auditLogs.filter((a) => a.severity === 'Critical' || a.severity === 'Warning').length;

    // Dept distribution
    const deptMap: Record<string, number> = {};
    db.employees.forEach((e) => {
      deptMap[e.department] = (deptMap[e.department] || 0) + 1;
    });
    const departmentDistribution = Object.entries(deptMap).map(([name, count]) => ({ name, count }));

    // Device type distribution
    const typeMap: Record<string, number> = {};
    db.devices.forEach((d) => {
      typeMap[d.deviceType] = (typeMap[d.deviceType] || 0) + 1;
    });
    const deviceTypeDistribution = Object.entries(typeMap).map(([name, count]) => ({ name, count }));

    // Attendance today summary
    const todayStr = new Date().toISOString().split('T')[0];
    const todayRecords = db.attendance.filter((a) => a.date === todayStr);
    const present = todayRecords.filter((a) => a.status === 'Present').length;
    const late = todayRecords.filter((a) => a.status === 'Late').length;
    const absent = todayRecords.filter((a) => a.status === 'Absent').length;
    const onLeave = db.employees.filter((e) => e.status === 'On Leave').length;

    res.json({
      totalEmployees,
      activeEmployees,
      totalDevices,
      onlineDevices,
      offlineDevices,
      assignedDevices,
      unassignedDevices,
      pendingLeaves,
      criticalAlertsCount,
      departmentDistribution,
      deviceTypeDistribution,
      attendanceToday: { present, late, absent, onLeave }
    });
  });

  // EMPLOYEES CRUD
  app.get('/api/employees', (req, res) => {
    const { department, search, role } = req.query;
    let list = [...db.employees];

    if (department && department !== 'All') {
      list = list.filter((e) => e.department.toLowerCase() === (department as string).toLowerCase());
    }

    if (role && role !== 'All') {
      list = list.filter((e) => e.role.toLowerCase() === (role as string).toLowerCase());
    }

    if (search) {
      const q = (search as string).toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q)
      );
    }

    res.json(list);
  });

  app.post('/api/employees', (req, res) => {
    const { name, email, department, designation, role, phone, location } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }

    const newEmp: Employee = {
      id: `emp-${Date.now()}`,
      employeeId: `EMP-${1000 + db.employees.length + 1}`,
      name,
      email,
      department: department || 'Engineering',
      designation: designation || 'Staff Member',
      role: role || 'Employee',
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      phone: phone || '+1 (555) 000-0000',
      location: location || 'Headquarters',
      assignedDeviceIds: []
    };

    db.employees.unshift(newEmp);
    addAuditLog(
      db,
      'Admin User',
      'Admin',
      'EMPLOYEE_CREATED',
      'Employee Management',
      'Info',
      `Created new employee record: ${newEmp.name} (${newEmp.employeeId}).`
    );
    saveDatabase(db);

    res.status(201).json(newEmp);
  });

  app.put('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    const index = db.employees.findIndex((e) => e.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    db.employees[index] = {
      ...db.employees[index],
      ...req.body
    };

    addAuditLog(
      db,
      'Admin User',
      'Admin',
      'EMPLOYEE_UPDATED',
      'Employee Management',
      'Info',
      `Updated employee details for ${db.employees[index].name} (${db.employees[index].employeeId}).`
    );
    saveDatabase(db);

    res.json(db.employees[index]);
  });

  app.delete('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    const emp = db.employees.find((e) => e.id === id);

    if (!emp) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    // Unassign all devices assigned to this employee
    db.devices.forEach((d) => {
      if (d.assignedEmployeeId === id) {
        d.status = 'Unassigned';
        d.assignedEmployeeId = undefined;
        d.assignedEmployeeName = undefined;
      }
    });

    db.employees = db.employees.filter((e) => e.id !== id);

    addAuditLog(
      db,
      'Admin User',
      'Admin',
      'EMPLOYEE_DELETED',
      'Employee Management',
      'Warning',
      `Removed employee record for ${emp.name} (${emp.employeeId}).`
    );
    saveDatabase(db);

    res.json({ message: 'Employee deleted successfully.' });
  });

  // DEVICES CRUD
  app.get('/api/devices', (req, res) => {
    const { type, status, search } = req.query;
    let list = [...db.devices];

    if (type && type !== 'All') {
      list = list.filter((d) => d.deviceType.toLowerCase() === (type as string).toLowerCase());
    }

    if (status && status !== 'All') {
      list = list.filter((d) => d.status.toLowerCase() === (status as string).toLowerCase());
    }

    if (search) {
      const q = (search as string).toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.assetId.toLowerCase().includes(q) ||
          d.serialNumber.toLowerCase().includes(q) ||
          d.assignedEmployeeName?.toLowerCase().includes(q)
      );
    }

    res.json(list);
  });

  app.post('/api/devices', (req, res) => {
    const { name, deviceType, manufacturer, model, serialNumber, os, osVersion, specs } = req.body;

    if (!name || !deviceType || !manufacturer) {
      return res.status(400).json({ error: 'Device name, type, and manufacturer are required.' });
    }

    const newDev: Device = {
      id: `dev-${Date.now()}`,
      assetId: `AST-${9000 + db.devices.length + 1}`,
      name,
      deviceType: deviceType || 'Laptop',
      manufacturer,
      model: model || 'Enterprise Spec',
      serialNumber: serialNumber || `SN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      os: os || 'Windows 11',
      osVersion: osVersion || '23H2',
      status: 'Unassigned',
      lastCheckIn: new Date().toISOString(),
      heartbeat: 'Online',
      batteryLevel: 100,
      networkStatus: 'WiFi',
      ipAddress: '192.168.1.50',
      specs: specs || {
        processor: 'Intel Core i7 / Apple M-series',
        ram: '16 GB',
        storage: '512 GB SSD'
      },
      lastLocation: {
        latitude: 37.7749,
        longitude: -122.4194,
        address: 'HQ Storage Unit A',
        city: 'San Francisco, CA',
        timestamp: new Date().toISOString(),
        accuracyMeters: 5
      },
      authorized: true,
      trackingConsentGranted: true
    };

    db.devices.unshift(newDev);
    addAuditLog(
      db,
      'IT Manager',
      'Manager',
      'DEVICE_CREATED',
      'Device Management',
      'Info',
      `Registered new company asset: ${newDev.name} (${newDev.assetId}).`
    );
    saveDatabase(db);

    res.status(201).json(newDev);
  });

  app.post('/api/devices/:id/assign', (req, res) => {
    const { id } = req.params;
    const { employeeId } = req.body;

    const device = db.devices.find((d) => d.id === id);
    if (!device) return res.status(404).json({ error: 'Device not found.' });

    if (!employeeId) {
      // Unassign
      const prevOwner = device.assignedEmployeeName;
      device.status = 'Unassigned';
      device.assignedEmployeeId = undefined;
      device.assignedEmployeeName = undefined;

      // Update employee's assigned device list
      db.employees.forEach((e) => {
        e.assignedDeviceIds = e.assignedDeviceIds.filter((devId) => devId !== id);
      });

      addAuditLog(
        db,
        'IT Operations',
        'Manager',
        'DEVICE_UNASSIGNED',
        'Device Management',
        'Info',
        `Unassigned asset ${device.assetId} from ${prevOwner || 'previous user'}.`
      );
    } else {
      const emp = db.employees.find((e) => e.id === employeeId);
      if (!emp) return res.status(404).json({ error: 'Employee not found.' });

      device.status = 'Assigned';
      device.assignedEmployeeId = emp.id;
      device.assignedEmployeeName = emp.name;

      if (!emp.assignedDeviceIds.includes(device.id)) {
        emp.assignedDeviceIds.push(device.id);
      }

      addAuditLog(
        db,
        'IT Operations',
        'Manager',
        'DEVICE_ASSIGNED',
        'Device Management',
        'Info',
        `Assigned asset ${device.assetId} (${device.name}) to ${emp.name} (${emp.employeeId}).`
      );
    }

    saveDatabase(db);
    res.json(device);
  });

  app.post('/api/devices/:id/ping', (req, res) => {
    const { id } = req.params;
    const device = db.devices.find((d) => d.id === id);
    if (!device) return res.status(404).json({ error: 'Device not found.' });

    device.lastCheckIn = new Date().toISOString();
    device.heartbeat = 'Online';
    saveDatabase(db);

    addAuditLog(
      db,
      'Admin / IT System',
      'Admin',
      'DEVICE_DIAGNOSTIC_PING',
      'Device Tracking',
      'Info',
      `Manual diagnostic ping sent to ${device.name} (${device.assetId}). Heartbeat OK.`
    );

    res.json({ message: 'Ping successful', device });
  });

  app.put('/api/devices/:id', (req, res) => {
    const { id } = req.params;
    const index = db.devices.findIndex((d) => d.id === id);
    if (index === -1) return res.status(404).json({ error: 'Device not found.' });

    db.devices[index] = { ...db.devices[index], ...req.body };
    saveDatabase(db);
    res.json(db.devices[index]);
  });

  // DEVICE TRACKING & LOCATION
  app.get('/api/tracking/policy', (req, res) => {
    res.json(db.trackingPolicy);
  });

  app.put('/api/tracking/policy', (req, res) => {
    db.trackingPolicy = { ...db.trackingPolicy, ...req.body, lastUpdated: new Date().toISOString() };
    addAuditLog(
      db,
      'Admin User',
      'Admin',
      'POLICY_UPDATE',
      'Compliance & Tracking',
      'Warning',
      `Updated device tracking policy & retention rules (Retention: ${db.trackingPolicy.retentionDays} days).`
    );
    saveDatabase(db);
    res.json(db.trackingPolicy);
  });

  app.get('/api/tracking/device/:id', (req, res) => {
    const { id } = req.params;
    const device = db.devices.find((d) => d.id === id);
    if (!device) return res.status(404).json({ error: 'Device not found.' });

    const history = db.locationHistory.filter((lh) => lh.deviceId === id);
    res.json({ device, history });
  });

  app.post('/api/tracking/heartbeat', (req, res) => {
    const { deviceId, latitude, longitude, address, batteryLevel, speedKmh } = req.body;
    const device = db.devices.find((d) => d.id === deviceId);

    if (!device) return res.status(404).json({ error: 'Device not found.' });

    const timestamp = new Date().toISOString();
    device.lastCheckIn = timestamp;
    device.heartbeat = 'Online';
    if (batteryLevel !== undefined) device.batteryLevel = batteryLevel;

    if (latitude && longitude) {
      device.lastLocation = {
        latitude,
        longitude,
        address: address || 'Current Location',
        city: 'Verified Location',
        timestamp,
        accuracyMeters: 8
      };

      const historyPt: LocationHistoryPoint = {
        id: `loc-${Date.now()}`,
        deviceId,
        latitude,
        longitude,
        address: address || 'Reported Location',
        timestamp,
        batteryLevel: device.batteryLevel,
        speedKmh: speedKmh || 0
      };

      db.locationHistory.unshift(historyPt);
    }

    saveDatabase(db);
    res.json({ success: true, device });
  });

  // ATTENDANCE & LEAVE
  app.get('/api/attendance', (req, res) => {
    const { employeeId, date } = req.query;
    let list = [...db.attendance];

    if (employeeId) {
      list = list.filter((a) => a.employeeId === employeeId);
    }

    if (date) {
      list = list.filter((a) => a.date === date);
    }

    res.json(list);
  });

  app.post('/api/attendance/checkin', (req, res) => {
    const { employeeId, locationName } = req.body;
    const emp = db.employees.find((e) => e.id === employeeId);

    if (!emp) return res.status(404).json({ error: 'Employee not found.' });

    const todayStr = new Date().toISOString().split('T')[0];
    const nowTimeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    let existing = db.attendance.find((a) => a.employeeId === employeeId && a.date === todayStr);

    if (existing) {
      existing.checkInTime = nowTimeStr;
      existing.status = 'Present';
      existing.locationName = locationName || 'Office / Verified Remote IP';
    } else {
      existing = {
        id: `att-${Date.now()}`,
        employeeId: emp.id,
        employeeName: emp.name,
        date: todayStr,
        checkInTime: nowTimeStr,
        workingHours: 0,
        status: 'Present',
        locationName: locationName || 'Office / Verified Remote IP',
        ipAddress: req.ip || '192.168.1.100'
      };
      db.attendance.unshift(existing);
    }

    addAuditLog(
      db,
      emp.name,
      emp.role,
      'ATTENDANCE_CHECKIN',
      'Attendance',
      'Info',
      `Employee ${emp.name} checked in at ${nowTimeStr}.`
    );

    saveDatabase(db);
    res.json(existing);
  });

  app.post('/api/attendance/checkout', (req, res) => {
    const { employeeId } = req.body;
    const todayStr = new Date().toISOString().split('T')[0];
    const nowTimeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const record = db.attendance.find((a) => a.employeeId === employeeId && a.date === todayStr);

    if (!record) {
      return res.status(400).json({ error: 'No active check-in found for today.' });
    }

    record.checkOutTime = nowTimeStr;
    record.workingHours = 8.0; // default estimated full shift

    addAuditLog(
      db,
      record.employeeName,
      'Employee',
      'ATTENDANCE_CHECKOUT',
      'Attendance',
      'Info',
      `Employee ${record.employeeName} checked out at ${nowTimeStr}.`
    );

    saveDatabase(db);
    res.json(record);
  });

  app.get('/api/leaves', (req, res) => {
    res.json(db.leaves);
  });

  app.post('/api/leaves', (req, res) => {
    const { employeeId, leaveType, startDate, endDate, days, reason } = req.body;
    const emp = db.employees.find((e) => e.id === employeeId);

    if (!emp) return res.status(404).json({ error: 'Employee not found.' });

    const newLeave: LeaveRequest = {
      id: `leave-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      leaveType: leaveType || 'Casual',
      startDate,
      endDate,
      days: Number(days) || 1,
      reason: reason || 'Personal request',
      status: 'Pending',
      appliedDate: new Date().toISOString().split('T')[0]
    };

    db.leaves.unshift(newLeave);
    addAuditLog(
      db,
      emp.name,
      emp.role,
      'LEAVE_APPLICATION',
      'Leave Management',
      'Info',
      `Submitted ${newLeave.leaveType} Leave request for ${newLeave.days} day(s).`
    );

    saveDatabase(db);
    res.status(201).json(newLeave);
  });

  app.put('/api/leaves/:id/status', (req, res) => {
    const { id } = req.params;
    const { status, approvedBy } = req.body;

    const leave = db.leaves.find((l) => l.id === id);
    if (!leave) return res.status(404).json({ error: 'Leave request not found.' });

    leave.status = status;
    leave.approvedBy = approvedBy || 'HR Admin';

    if (status === 'Approved') {
      const emp = db.employees.find((e) => e.id === leave.employeeId);
      if (emp) emp.status = 'On Leave';
    }

    addAuditLog(
      db,
      approvedBy || 'HR Manager',
      'HR',
      `LEAVE_${status.toUpperCase()}`,
      'Leave Management',
      'Info',
      `Leave request for ${leave.employeeName} was ${status.toLowerCase()} by ${approvedBy || 'HR'}.`
    );

    saveDatabase(db);
    res.json(leave);
  });

  // AUDIT LOGS
  app.get('/api/audit-logs', (req, res) => {
    const { severity, module: mod } = req.query;
    let list = [...db.auditLogs];

    if (severity && severity !== 'All') {
      list = list.filter((l) => l.severity.toLowerCase() === (severity as string).toLowerCase());
    }

    if (mod && mod !== 'All') {
      list = list.filter((l) => l.targetModule.toLowerCase() === (mod as string).toLowerCase());
    }

    res.json(list);
  });

  // EXPORT REPORTS CSV
  app.get('/api/reports/export', (req, res) => {
    const { type } = req.query;

    if (type === 'devices') {
      let csv = 'Asset ID,Device Name,Type,Manufacturer,Model,Serial Number,OS,Status,Assigned Employee,Heartbeat,Battery,Last CheckIn\n';
      db.devices.forEach((d) => {
        csv += `"${d.assetId}","${d.name}","${d.deviceType}","${d.manufacturer}","${d.model}","${d.serialNumber}","${d.os}","${d.status}","${d.assignedEmployeeName || 'Unassigned'}","${d.heartbeat}","${d.batteryLevel}%","${d.lastCheckIn}"\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=device_inventory_report.csv');
      return res.send(csv);
    }

    if (type === 'employees') {
      let csv = 'Employee ID,Name,Email,Department,Designation,Role,Status,Joining Date,Phone,Assigned Devices Count\n';
      db.employees.forEach((e) => {
        csv += `"${e.employeeId}","${e.name}","${e.email}","${e.department}","${e.designation}","${e.role}","${e.status}","${e.joiningDate}","${e.phone}","${e.assignedDeviceIds.length}"\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=employee_directory_report.csv');
      return res.send(csv);
    }

    if (type === 'attendance') {
      let csv = 'Record ID,Employee Name,Date,Check In,Check Out,Working Hours,Status,Location\n';
      db.attendance.forEach((a) => {
        csv += `"${a.id}","${a.employeeName}","${a.date}","${a.checkInTime || '-'}","${a.checkOutTime || '-'}","${a.workingHours || 0}","${a.status}","${a.locationName || '-'}"\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=attendance_history_report.csv');
      return res.send(csv);
    }

    return res.status(400).json({ error: 'Invalid report type specified.' });
  });

  // VITE SERVING MIDDLEWARE
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DeviceTrack Enterprise Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
