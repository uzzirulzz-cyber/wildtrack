import React, { useState } from 'react';
import {
  Search,
  Plus,
  Mail,
  MapPin,
  Laptop,
  Edit2,
  Trash2,
  Building,
} from 'lucide-react';
import { Employee, Device, Role } from '../types';
import { RoleBadge } from './Badge';
import { Modal } from './Modal';

interface EmployeeManagementProps {
  employees: Employee[];
  devices: Device[];
  onAddEmployee: (data: Partial<Employee>) => Promise<void>;
  onUpdateEmployee: (id: string, data: Partial<Employee>) => Promise<void>;
  onDeleteEmployee: (id: string) => Promise<void>;
  onAssignDevice: (deviceId: string, employeeId: string | null) => Promise<void>;
  canEdit: boolean;
}

export function EmployeeManagement({
  employees,
  devices,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onAssignDevice,
  canEdit
}: EmployeeManagementProps) {
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedRole, setSelectedRole] = useState('All');
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [viewingEmp, setViewingEmp] = useState<Employee | null>(null);

  // Form states
  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    email: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    role: 'Employee',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA'
  });

  const departments = ['All', 'Engineering', 'IT Operations', 'Human Resources', 'Product & Design', 'Finance'];
  const roles: Role[] = ['Admin', 'HR', 'Manager', 'Employee'];

  const filtered = employees.filter((e) => {
    const matchesDept = selectedDept === 'All' || e.department === selectedDept;
    const matchesRole = selectedRole === 'All' || e.role === selectedRole;
    const matchesSearch =
      !search ||
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.employeeId.toLowerCase().includes(search.toLowerCase());
    return matchesDept && matchesRole && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEmp) {
      await onUpdateEmployee(editingEmp.id, formData);
      setEditingEmp(null);
    } else {
      await onAddEmployee(formData);
      setIsAddModalOpen(false);
    }
    setFormData({
      name: '',
      email: '',
      department: 'Engineering',
      designation: 'Software Engineer',
      role: 'Employee',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA'
    });
  };

  const startEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setFormData(emp);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="border-b border-white/10 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase text-white">
            WORKFORCE DIRECTORY
          </h2>
          <p className="text-xs font-mono text-blue-400 font-bold uppercase mt-1">
            EMPLOYEE MANAGEMENT // {filtered.length} STAFF PERSONNEL
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => {
              setEditingEmp(null);
              setFormData({
                name: '',
                email: '',
                department: 'Engineering',
                designation: 'Software Engineer',
                role: 'Employee',
                phone: '+1 (555) 123-4567',
                location: 'San Francisco, CA'
              });
              setIsAddModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-black font-black uppercase text-xs tracking-wider hover:bg-blue-500 hover:text-white transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            + ADD EMPLOYEE
          </button>
        )}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white/5 p-4 border border-white/10">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="SEARCH NAME, ID, EMAIL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-white/5 border border-white/10 text-white placeholder:text-white/30 uppercase focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Dept Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 text-xs font-mono bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                DEPT: {d.toUpperCase()}
              </option>
            ))}
          </select>

          {/* Role Filter */}
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 text-xs font-mono bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
          >
            <option value="All">ROLE: ALL ROLES</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((emp) => {
          const empDevices = devices.filter((d) => d.assignedEmployeeId === emp.id);

          return (
            <div
              key={emp.id}
              className="p-5 bg-white/5 border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between space-y-4"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 text-white font-black flex items-center justify-center text-sm shrink-0">
                    {emp.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <h4 className="font-black text-white text-sm uppercase">{emp.name}</h4>
                    <p className="text-xs font-mono text-blue-400 font-bold uppercase">{emp.designation}</p>
                    <span className="text-[10px] font-mono text-white/40 uppercase">#{emp.employeeId}</span>
                  </div>
                </div>
                <RoleBadge role={emp.role} />
              </div>

              {/* Meta details */}
              <div className="space-y-1.5 text-xs font-mono text-white/60 border-y border-white/10 py-3">
                <div className="flex items-center gap-2">
                  <Building className="w-3.5 h-3.5 text-white/40 shrink-0" />
                  <span className="font-bold text-white uppercase">{emp.department}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-white/40 shrink-0" />
                  <span className="truncate">{emp.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-white/40 shrink-0" />
                  <span className="uppercase">{emp.location}</span>
                </div>
              </div>

              {/* Assigned Hardware Pill List */}
              <div>
                <div className="text-[10px] font-mono font-bold text-white/40 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>ASSIGNED HARDWARE ({empDevices.length})</span>
                  <button
                    onClick={() => setViewingEmp(emp)}
                    className="text-blue-400 hover:underline text-[10px]"
                  >
                    MANAGE
                  </button>
                </div>
                {empDevices.length === 0 ? (
                  <p className="text-[11px] font-mono text-white/30 italic">No hardware assigned</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 font-mono">
                    {empDevices.map((d) => (
                      <span
                        key={d.id}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 bg-white/5 text-white/80 border border-white/10 uppercase"
                      >
                        <Laptop className="w-3 h-3 text-blue-400" />
                        #{d.assetId}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10 font-mono text-xs">
                <button
                  onClick={() => setViewingEmp(emp)}
                  className="text-blue-400 font-bold uppercase hover:underline text-[11px]"
                >
                  PROFILE & HARDWARE
                </button>

                {canEdit && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEdit(emp)}
                      className="p-1.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                      title="Edit Employee"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteEmployee(emp.id)}
                      className="p-1.5 bg-white/5 hover:bg-white/10 text-rose-400 hover:text-rose-300 transition-colors"
                      title="Delete Employee"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={isAddModalOpen || editingEmp !== null}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingEmp(null);
        }}
        title={editingEmp ? `EDIT PROFILE: ${editingEmp.name}` : 'REGISTER NEW EMPLOYEE'}
        subtitle="Staff organizational profile registration"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">Corporate Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-white/80 uppercase mb-1">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
              >
                {departments
                  .filter((d) => d !== 'All')
                  .map((d) => (
                    <option key={d} value={d}>
                      {d.toUpperCase()}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-white/80 uppercase mb-1">Designation</label>
              <input
                type="text"
                required
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-white/80 uppercase mb-1">Role Persona</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })}
                className="w-full px-3 py-2 bg-black border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-white/80 uppercase mb-1">Office Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white uppercase focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingEmp(null);
              }}
              className="px-4 py-2 bg-white/10 text-white font-black uppercase text-xs hover:bg-white/20 transition-colors"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white font-black uppercase text-xs hover:bg-blue-500 transition-colors"
            >
              SAVE RECORD
            </button>
          </div>
        </form>
      </Modal>

      {/* Detailed Profile & Hardware Drawer Modal */}
      {viewingEmp && (
        <Modal
          isOpen={true}
          onClose={() => setViewingEmp(null)}
          title={`EMPLOYEE PROFILE: ${viewingEmp.name}`}
          subtitle={`ID: #${viewingEmp.employeeId} • ${viewingEmp.department}`}
          maxWidth="xl"
        >
          <div className="space-y-4 text-xs font-mono">
            <div className="p-4 bg-white/5 border border-white/10 grid grid-cols-2 gap-3">
              <div>
                <span className="text-white/40 block text-[10px] uppercase">Email</span>
                <span className="font-bold text-white">{viewingEmp.email}</span>
              </div>
              <div>
                <span className="text-white/40 block text-[10px] uppercase">Phone</span>
                <span className="font-bold text-white">{viewingEmp.phone}</span>
              </div>
              <div>
                <span className="text-white/40 block text-[10px] uppercase">Designation</span>
                <span className="font-bold text-white">{viewingEmp.designation}</span>
              </div>
              <div>
                <span className="text-white/40 block text-[10px] uppercase">Joining Date</span>
                <span className="font-bold text-white">{viewingEmp.joiningDate}</span>
              </div>
            </div>

            {/* Hardware allocation control */}
            <div>
              <h4 className="font-bold text-white mb-2 uppercase">ASSIGNED HARDWARE INVENTORY</h4>
              <div className="space-y-2">
                {devices.filter((d) => d.assignedEmployeeId === viewingEmp.id).length === 0 ? (
                  <p className="p-3 bg-white/5 border border-white/10 text-white/40 text-center italic">
                    No hardware currently assigned to this employee.
                  </p>
                ) : (
                  devices
                    .filter((d) => d.assignedEmployeeId === viewingEmp.id)
                    .map((d) => (
                      <div
                        key={d.id}
                        className="p-3 bg-white/5 border border-white/10 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-white uppercase">
                            {d.name} (#{d.assetId})
                          </div>
                          <div className="text-[11px] text-white/50">
                            {d.manufacturer} {d.model} • {d.os}
                          </div>
                        </div>
                        {canEdit && (
                          <button
                            onClick={async () => {
                              await onAssignDevice(d.id, null);
                            }}
                            className="text-xs text-rose-400 hover:underline font-bold uppercase"
                          >
                            UNASSIGN
                          </button>
                        )}
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Unassigned Pool Quick Assign */}
            {canEdit && (
              <div className="pt-3 border-t border-white/10">
                <h4 className="font-bold text-white mb-2 uppercase">
                  ASSIGN HARDWARE FROM UNASSIGNED INVENTORY POOL
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {devices.filter((d) => d.status === 'Unassigned').length === 0 ? (
                    <p className="text-white/40 italic">No available unassigned devices in inventory pool.</p>
                  ) : (
                    devices
                      .filter((d) => d.status === 'Unassigned')
                      .map((d) => (
                        <div
                          key={d.id}
                          className="p-2.5 bg-white/5 border border-white/10 flex items-center justify-between"
                        >
                          <div>
                            <span className="font-bold text-white uppercase">
                              #{d.assetId} - {d.name}
                            </span>
                            <span className="text-[10px] text-white/40 ml-2">({d.deviceType})</span>
                          </div>
                          <button
                            onClick={async () => {
                              await onAssignDevice(d.id, viewingEmp.id);
                            }}
                            className="px-2.5 py-1 bg-blue-600 text-white font-bold uppercase text-[10px] hover:bg-blue-500 transition-colors"
                          >
                            ASSIGN
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
