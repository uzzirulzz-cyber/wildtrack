import React, { useState } from 'react';
import {
  Laptop,
  Smartphone,
  Tablet,
  Monitor,
  Watch,
  Plus,
  Search,
  Cpu,
  Wifi,
  Battery,
  UserCheck,
  RefreshCw,
  Usb,
  HardDrive,
  ShieldAlert,
  CheckCircle2,
  Radio,
  KeyRound,
  Sliders,
  AlertTriangle
} from 'lucide-react';
import { Device, DeviceType, DeviceStatus, Employee, UsbCapturedDevice } from '../types';
import { DeviceStatusBadge, HeartbeatBadge } from './Badge';
import { Modal } from './Modal';

interface DeviceManagementProps {
  devices: Device[];
  employees: Employee[];
  onCreateDevice: (data: Partial<Device>) => Promise<void>;
  onAssignDevice: (deviceId: string, employeeId: string | null) => Promise<void>;
  onPingDevice: (deviceId: string) => Promise<void>;
  onUpdateDevice: (id: string, data: Partial<Device>) => Promise<void>;
  canEdit: boolean;
}

export function DeviceManagement({
  devices,
  employees,
  onCreateDevice,
  onAssignDevice,
  onPingDevice,
  onUpdateDevice,
  canEdit
}: DeviceManagementProps) {
  const [selectedType, setSelectedType] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedWifi, setSelectedWifi] = useState('All');
  const [search, setSearch] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [assigningDevice, setAssigningDevice] = useState<Device | null>(null);
  const [inspectingDevice, setInspectingDevice] = useState<Device | null>(null);

  // New Device Form state
  const [formData, setFormData] = useState<Partial<Device>>({
    name: '',
    deviceType: 'Laptop',
    manufacturer: 'Apple',
    model: 'MacBook Pro 14',
    serialNumber: '',
    os: 'macOS',
    osVersion: '14.5',
    wifiSsid: 'WILDTRACK-HQ-5G',
    wifiBssid: '70:3A:0E:8F:21:04',
    specs: {
      processor: 'Apple M3 Pro',
      ram: '18 GB Unified',
      storage: '512 GB SSD'
    }
  });

  const deviceTypes: DeviceType[] = ['Laptop', 'Smartphone', 'Tablet', 'Desktop', 'Smartwatch'];
  const statusOptions: DeviceStatus[] = ['Assigned', 'Unassigned', 'Maintenance', 'Lost', 'Retired'];

  // Extract unique WiFi SSIDs
  const wifiSsids = Array.from(new Set(devices.map((d) => d.wifiSsid).filter(Boolean))) as string[];

  // Find WiFi SSIDs shared by 2+ devices
  const wifiCounts: Record<string, number> = {};
  devices.forEach((d) => {
    if (d.wifiSsid) {
      wifiCounts[d.wifiSsid] = (wifiCounts[d.wifiSsid] || 0) + 1;
    }
  });

  const filtered = devices.filter((d) => {
    const matchesType = selectedType === 'All' || d.deviceType === selectedType;
    const matchesStatus = selectedStatus === 'All' || d.status === selectedStatus;
    const matchesWifi = selectedWifi === 'All' || d.wifiSsid === selectedWifi;
    const matchesSearch =
      !search ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.assetId.toLowerCase().includes(search.toLowerCase()) ||
      d.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
      d.assignedEmployeeName?.toLowerCase().includes(search.toLowerCase()) ||
      d.wifiSsid?.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesStatus && matchesWifi && matchesSearch;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateDevice(formData);
    setIsAddModalOpen(false);
    setFormData({
      name: '',
      deviceType: 'Laptop',
      manufacturer: 'Apple',
      model: 'MacBook Pro 14',
      serialNumber: '',
      os: 'macOS',
      osVersion: '14.5',
      wifiSsid: 'WILDTRACK-HQ-5G',
      wifiBssid: '70:3A:0E:8F:21:04',
      specs: {
        processor: 'Apple M3 Pro',
        ram: '18 GB Unified',
        storage: '512 GB SSD'
      }
    });
  };

  const handleAddUsbToDevice = async (device: Device) => {
    const newUsb: UsbCapturedDevice = {
      id: `usb-${Date.now()}`,
      name: 'Kingston DataTraveler 64GB USB',
      type: 'Storage',
      vendor: 'Kingston Technology',
      serialNumber: `KT-${Math.floor(Math.random() * 899999 + 100000)}`,
      pluggedAt: new Date().toISOString(),
      status: 'Captured & Monitored'
    };
    const updatedUsb = [...(device.usbDevices || []), newUsb];
    await onUpdateDevice(device.id, { usbDevices: updatedUsb });
    if (inspectingDevice?.id === device.id) {
      setInspectingDevice({ ...inspectingDevice, usbDevices: updatedUsb });
    }
  };

  const getDeviceIcon = (type: DeviceType) => {
    switch (type) {
      case 'Laptop':
        return <Laptop className="w-5 h-5 text-blue-400" />;
      case 'Smartphone':
        return <Smartphone className="w-5 h-5 text-emerald-400" />;
      case 'Tablet':
        return <Tablet className="w-5 h-5 text-sky-400" />;
      case 'Desktop':
        return <Monitor className="w-5 h-5 text-purple-400" />;
      case 'Smartwatch':
        return <Watch className="w-5 h-5 text-amber-400" />;
      default:
        return <Laptop className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="border-b border-white/10 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase text-white font-sans">
            WILD TRACK <span className="text-emerald-400 font-mono text-2xl sm:text-3xl font-bold block sm:inline">// HARDWARE MESH</span>
          </h2>
          <p className="text-xs font-mono text-emerald-400 font-bold uppercase mt-1">
            SAME-WIFI CLUSTER DETECTION & USB CAPTURE TELEMETRY // {filtered.length} NODES INDEXED
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-500 text-black font-black uppercase text-xs tracking-wider hover:bg-emerald-400 transition-all shrink-0 font-mono"
          >
            <Plus className="w-4 h-4" />
            + REGISTER ASSET
          </button>
        )}
      </div>

      {/* Same-WiFi Network Cluster Summary Bar */}
      <div className="p-4 bg-white/5 border border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-500/10 border border-sky-500/30 text-sky-400 shrink-0">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] text-white/40 uppercase font-bold block">SAME-WIFI AP CLUSTER</span>
            <span className="text-sm font-black text-white uppercase">WILDTRACK-HQ-5G</span>
            <span className="text-[10px] text-emerald-400 font-bold block">
              {wifiCounts['WILDTRACK-HQ-5G'] || 0} DEVICES CO-LOCATED
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
            <Usb className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-white/40 uppercase font-bold block">USB CAPTURE MONITORS</span>
            <span className="text-sm font-black text-white uppercase">5 PERIPHERALS DETECTED</span>
            <span className="text-[10px] text-rose-400 font-bold block">1 STORAGE BLOCKED BY POLICY</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-white/40 uppercase font-bold block">SECURITY POLICY</span>
            <span className="text-sm font-black text-emerald-400 uppercase">ENFORCED // ACTIVE</span>
            <span className="text-[10px] text-white/60 font-bold block">AUTO-LOG UNRECOGNIZED USB</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white/5 p-4 border border-white/10 font-mono">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search bar */}
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="SEARCH ASSET, SSID, USB..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white/5 border border-white/10 text-white placeholder:text-white/30 uppercase focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* WiFi Filter Dropdown */}
          <select
            value={selectedWifi}
            onChange={(e) => setSelectedWifi(e.target.value)}
            className="px-3 py-2 text-xs bg-black border border-emerald-500/40 text-emerald-300 font-bold uppercase focus:border-emerald-500 focus:outline-none"
          >
            <option value="All">WIFI AP: ALL NETWORKS</option>
            {wifiSsids.map((ssid) => (
              <option key={ssid} value={ssid}>
                WIFI: {ssid} ({wifiCounts[ssid]} NODES)
              </option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 text-xs bg-black border border-white/10 text-white uppercase focus:border-emerald-500 focus:outline-none"
          >
            <option value="All">TYPE: ALL HARDWARE</option>
            {deviceTypes.map((t) => (
              <option key={t} value={t}>
                {t.toUpperCase()}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-black border border-white/10 text-white uppercase focus:border-emerald-500 focus:outline-none"
          >
            <option value="All">STATUS: ALL</option>
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hardware Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((device) => {
          const isSameWifiCluster = Boolean(device.wifiSsid && (wifiCounts[device.wifiSsid] || 0) > 1);
          const usbCount = device.usbDevices?.length || 0;
          const hasBlockedUsb = device.usbDevices?.some((u) => u.status === 'Blocked by Security Policy');

          return (
            <div
              key={device.id}
              className={`p-5 bg-white/5 border transition-all flex flex-col justify-between space-y-4 ${
                isSameWifiCluster ? 'border-emerald-500/30' : 'border-white/10'
              } hover:border-white/30`}
            >
              {/* Asset Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white/5 border border-white/10 shrink-0">
                    {getDeviceIcon(device.deviceType)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs text-blue-400 uppercase">
                        #{device.assetId}
                      </span>
                      <HeartbeatBadge heartbeat={device.heartbeat} />
                    </div>
                    <h4 className="font-black text-white text-sm uppercase mt-0.5">{device.name}</h4>
                    <p className="text-[11px] font-mono text-white/50 uppercase">
                      {device.manufacturer} {device.model}
                    </p>
                  </div>
                </div>
                <DeviceStatusBadge status={device.status} />
              </div>

              {/* Same WiFi & Network telemetry bar */}
              {device.wifiSsid && (
                <div className="p-2.5 bg-black/40 border border-sky-500/20 text-xs font-mono flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-sky-300 font-bold text-[11px]">
                    <Wifi className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="truncate max-w-[150px]">{device.wifiSsid}</span>
                  </div>
                  {isSameWifiCluster && (
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-black uppercase">
                      SAME WIFI ({wifiCounts[device.wifiSsid]} NODES)
                    </span>
                  )}
                </div>
              )}

              {/* USB Capture Telemetry Bar */}
              <div className={`p-2.5 border text-xs font-mono flex items-center justify-between ${
                hasBlockedUsb ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' : 'bg-white/5 border-white/10 text-white/80'
              }`}>
                <div className="flex items-center gap-1.5 font-bold text-[11px]">
                  <Usb className={`w-3.5 h-3.5 ${hasBlockedUsb ? 'text-rose-400' : 'text-amber-400'}`} />
                  <span>USB CAPTURE: {usbCount} DETECTED</span>
                </div>
                {hasBlockedUsb ? (
                  <span className="text-[9px] font-black text-rose-400 uppercase flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> BLOCKED USB
                  </span>
                ) : usbCount > 0 ? (
                  <span className="text-[9px] font-bold text-emerald-400 uppercase">MONITORED</span>
                ) : (
                  <span className="text-[9px] text-white/40">NO PERIPHERALS</span>
                )}
              </div>

              {/* Quick Specs & Status Row */}
              <div className="p-3 bg-white/5 border border-white/10 font-mono text-xs space-y-2">
                <div className="flex items-center justify-between text-white/70">
                  <span className="flex items-center gap-1.5 text-blue-400 font-bold uppercase text-[10px]">
                    <UserCheck className="w-3.5 h-3.5" />
                    USER
                  </span>
                  <span className="font-bold text-white uppercase truncate max-w-[140px] text-[11px]">
                    {device.assignedEmployeeName || 'UNASSIGNED STOCK'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-white/50 text-[10px] pt-1 border-t border-white/5">
                  <span className="flex items-center gap-1">
                    <Battery className="w-3 h-3 text-emerald-400" />
                    BATT: {device.batteryLevel}%
                  </span>
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3 text-sky-400" />
                    {device.networkStatus}
                  </span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-mono">
                <button
                  onClick={() => setInspectingDevice(device)}
                  className="text-emerald-400 font-bold uppercase hover:underline text-[11px] flex items-center gap-1"
                >
                  <Usb className="w-3 h-3" />
                  SPECS & USB CAPTURE
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onPingDevice(device.id)}
                    className="p-1.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                    title="Send Diagnostic Ping"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  {canEdit && (
                    <button
                      onClick={() => setAssigningDevice(device)}
                      className="px-3 py-1 bg-white text-black font-black uppercase text-[10px] tracking-wider hover:bg-emerald-400 transition-all"
                    >
                      ASSIGN
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Diagnostics & USB Capture Inspection Modal */}
      {inspectingDevice && (
        <Modal
          isOpen={true}
          onClose={() => setInspectingDevice(null)}
          title={`ASSET INSPECTION: ${inspectingDevice.name}`}
          subtitle={`ASSET ID: #${inspectingDevice.assetId} • WIFI: ${inspectingDevice.wifiSsid || 'N/A'}`}
          maxWidth="xl"
        >
          <div className="space-y-5 text-xs font-mono">
            {/* Status overview banner */}
            <div className="p-4 bg-white/5 border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-white/40 text-[10px] uppercase block">Assigned User</span>
                <span className="font-black text-sm text-white uppercase">
                  {inspectingDevice.assignedEmployeeName || 'UNASSIGNED POOL STOCK'}
                </span>
              </div>
              <DeviceStatusBadge status={inspectingDevice.status} />
            </div>

            {/* Same WiFi Network Telemetry */}
            <div className="p-3 bg-sky-500/10 border border-sky-500/30 space-y-1">
              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" /> SAME-WIFI ACCESS POINT TELEMETRY
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white font-bold">
                <span>SSID: {inspectingDevice.wifiSsid || 'HQ-WILDTRACK-5G'}</span>
                <span className="text-white/60">BSSID: {inspectingDevice.wifiBssid || '70:3A:0E:8F:21:04'}</span>
              </div>
            </div>

            {/* USB Capture Telemetry Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h4 className="font-bold text-white flex items-center gap-1.5 uppercase text-xs">
                  <Usb className="w-4 h-4 text-amber-400" />
                  USB PERIPHERAL CAPTURE TELEMETRY
                </h4>
                {canEdit && (
                  <button
                    onClick={() => handleAddUsbToDevice(inspectingDevice)}
                    className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold uppercase hover:bg-amber-500/30 transition-colors"
                  >
                    + SIMULATE USB CAPTURE EVENT
                  </button>
                )}
              </div>

              {(!inspectingDevice.usbDevices || inspectingDevice.usbDevices.length === 0) ? (
                <div className="p-4 bg-white/5 border border-white/10 text-center text-white/40 uppercase">
                  NO EXTERNAL USB PERIPHERALS CAPTURED
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {inspectingDevice.usbDevices.map((usb) => (
                    <div
                      key={usb.id}
                      className="p-3 bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-white uppercase flex items-center gap-1.5">
                          <HardDrive className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>{usb.name}</span>
                        </div>
                        <div className="text-[10px] text-white/50 mt-0.5">
                          TYPE: {usb.type} • VENDOR: {usb.vendor} • SN: {usb.serialNumber || 'N/A'}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-1 text-[9px] font-black uppercase shrink-0 ${
                          usb.status === 'Blocked by Security Policy'
                            ? 'bg-rose-600 text-white'
                            : usb.status === 'Allowed'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-600 text-white'
                        }`}
                      >
                        {usb.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Hardware specifications */}
            <div>
              <h4 className="font-bold text-white mb-2 flex items-center gap-1.5 uppercase text-xs">
                <Cpu className="w-4 h-4 text-blue-400" />
                HARDWARE SPECIFICATIONS
              </h4>
              <div className="grid grid-cols-2 gap-3 p-3 bg-white/5 border border-white/10">
                <div>
                  <span className="text-white/40 block text-[10px] uppercase">OS & Version</span>
                  <span className="font-bold text-white">
                    {inspectingDevice.os} {inspectingDevice.osVersion}
                  </span>
                </div>
                <div>
                  <span className="text-white/40 block text-[10px] uppercase">Processor</span>
                  <span className="font-bold text-white">
                    {inspectingDevice.specs.processor}
                  </span>
                </div>
                <div>
                  <span className="text-white/40 block text-[10px] uppercase">System Memory</span>
                  <span className="font-bold text-white">
                    {inspectingDevice.specs.ram}
                  </span>
                </div>
                <div>
                  <span className="text-white/40 block text-[10px] uppercase">Storage Drive</span>
                  <span className="font-bold text-white">
                    {inspectingDevice.specs.storage}
                  </span>
                </div>
              </div>
            </div>

            {/* Status & Maintenance Controls */}
            {canEdit && (
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      await onUpdateDevice(inspectingDevice.id, { status: 'Maintenance' });
                      setInspectingDevice(null);
                    }}
                    className="px-3 py-1.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold uppercase hover:bg-amber-500/30 transition-colors"
                  >
                    MAINTENANCE
                  </button>
                  <button
                    onClick={async () => {
                      await onUpdateDevice(inspectingDevice.id, { status: 'Lost' });
                      setInspectingDevice(null);
                    }}
                    className="px-3 py-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold uppercase hover:bg-rose-500/30 transition-colors"
                  >
                    REPORT LOST
                  </button>
                </div>
                <button
                  onClick={async () => {
                    await onUpdateDevice(inspectingDevice.id, { status: 'Retired' });
                    setInspectingDevice(null);
                  }}
                  className="px-3 py-1.5 bg-white/10 text-white font-bold uppercase hover:bg-white/20 transition-colors"
                >
                  RETIRE ASSET
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Register Asset Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsAddModalOpen(false)}
          title="+ REGISTER ASSET // HARDWARE TELEMETRY NODE"
          subtitle="ENTERPRISE ASSET INDEXING & MESH REGISTRATION"
          maxWidth="lg"
        >
          <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs font-mono">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  Asset / Node Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MacBook Pro M3 Node"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  Device Category *
                </label>
                <select
                  value={formData.deviceType || 'Laptop'}
                  onChange={(e) => setFormData({ ...formData, deviceType: e.target.value as DeviceType })}
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:border-emerald-500 focus:outline-none"
                >
                  {deviceTypes.map((t) => (
                    <option key={t} value={t}>
                      {t.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  Manufacturer *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Apple, Dell, Lenovo, HP"
                  value={formData.manufacturer || ''}
                  onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  Model Designation
                </label>
                <input
                  type="text"
                  placeholder="MacBook Pro 14 / ThinkPad X1"
                  value={formData.model || ''}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  Serial Number (S/N)
                </label>
                <input
                  type="text"
                  placeholder="SN-9821034"
                  value={formData.serialNumber || ''}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  Operating System
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="macOS / Windows 11"
                    value={formData.os || ''}
                    onChange={(e) => setFormData({ ...formData, os: e.target.value })}
                    className="w-2/3 px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="v14.5"
                    value={formData.osVersion || ''}
                    onChange={(e) => setFormData({ ...formData, osVersion: e.target.value })}
                    className="w-1/3 px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  Same-WiFi SSID
                </label>
                <input
                  type="text"
                  placeholder="WILDTRACK-HQ-5G"
                  value={formData.wifiSsid || ''}
                  onChange={(e) => setFormData({ ...formData, wifiSsid: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-white/60 uppercase font-bold text-[10px] mb-1">
                  WiFi AP BSSID
                </label>
                <input
                  type="text"
                  placeholder="70:3A:0E:8F:21:04"
                  value={formData.wifiBssid || ''}
                  onChange={(e) => setFormData({ ...formData, wifiBssid: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Specs detail section */}
            <div className="p-3 bg-white/5 border border-white/10 space-y-3">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                HARDWARE SPECIFICATIONS
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-white/40 text-[9px] uppercase mb-1">Processor</label>
                  <input
                    type="text"
                    placeholder="Apple M3 Pro / i7"
                    value={formData.specs?.processor || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        specs: { ...formData.specs, processor: e.target.value, ram: formData.specs?.ram || '', storage: formData.specs?.storage || '' }
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-black border border-white/10 text-white text-[11px] focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-white/40 text-[9px] uppercase mb-1">RAM</label>
                  <input
                    type="text"
                    placeholder="16 GB"
                    value={formData.specs?.ram || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        specs: { ...formData.specs, ram: e.target.value, processor: formData.specs?.processor || '', storage: formData.specs?.storage || '' }
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-black border border-white/10 text-white text-[11px] focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-white/40 text-[9px] uppercase mb-1">Storage</label>
                  <input
                    type="text"
                    placeholder="512 GB SSD"
                    value={formData.specs?.storage || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        specs: { ...formData.specs, storage: e.target.value, processor: formData.specs?.processor || '', ram: formData.specs?.ram || '' }
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-black border border-white/10 text-white text-[11px] focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 bg-white/10 text-white hover:bg-white/20 uppercase font-bold"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-500 text-black hover:bg-emerald-400 uppercase font-black tracking-wider"
              >
                + REGISTER ASSET
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign Device Modal */}
      {assigningDevice && (
        <Modal
          isOpen={true}
          onClose={() => setAssigningDevice(null)}
          title={`ASSIGN ASSET: ${assigningDevice.name}`}
          subtitle={`ASSET ID: #${assigningDevice.assetId}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-xs font-mono">
            <div className="p-3 bg-white/5 border border-white/10">
              <span className="text-white/40 text-[10px] uppercase block">CURRENT ASSIGNED USER</span>
              <span className="font-bold text-white uppercase">
                {assigningDevice.assignedEmployeeName || 'UNASSIGNED STOCK POOL'}
              </span>
            </div>

            <div>
              <label className="block text-white/60 uppercase font-bold text-[10px] mb-1.5">
                SELECT EMPLOYEE FOR ASSIGNMENT
              </label>
              <select
                defaultValue={assigningDevice.assignedEmployeeId || 'unassigned'}
                onChange={async (e) => {
                  const val = e.target.value === 'unassigned' ? null : e.target.value;
                  await onAssignDevice(assigningDevice.id, val);
                  setAssigningDevice(null);
                }}
                className="w-full px-3 py-2.5 bg-black border border-emerald-500/50 text-emerald-300 font-bold uppercase focus:border-emerald-400 focus:outline-none"
              >
                <option value="unassigned">-- UNASSIGNED (RETURN TO STOCK POOL) --</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name.toUpperCase()} ({emp.employeeId}) - {emp.department.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setAssigningDevice(null)}
                className="px-4 py-2 bg-white/10 text-white uppercase font-bold"
              >
                CLOSE
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
