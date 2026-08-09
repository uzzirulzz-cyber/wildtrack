import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  ShieldCheck,
  Battery,
  Wifi,
  RefreshCw,
  Clock,
  Settings
} from 'lucide-react';
import { Device, LocationHistoryPoint, TrackingPolicy } from '../types';
import { HeartbeatBadge } from './Badge';
import { Modal } from './Modal';

interface DeviceTrackingMapProps {
  devices: Device[];
  selectedDeviceId?: string;
  onSelectDevice: (id: string) => void;
  policy: TrackingPolicy;
  onUpdatePolicy: (policy: Partial<TrackingPolicy>) => Promise<void>;
  onSendHeartbeat: (data: {
    deviceId: string;
    latitude: number;
    longitude: number;
    address: string;
    batteryLevel: number;
  }) => Promise<void>;
}

export function DeviceTrackingMap({
  devices,
  selectedDeviceId,
  onSelectDevice,
  policy,
  onUpdatePolicy,
  onSendHeartbeat
}: DeviceTrackingMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});

  const [simulating, setSimulating] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  const activeTrackedDevices = devices.filter((d) => d.lastLocation && d.trackingConsentGranted);
  const currentDevice = devices.find((d) => d.id === selectedDeviceId) || activeTrackedDevices[0];

  // Initialize Leaflet Map
  const circleRef = useRef<L.Circle | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [34.171913, 73.238533],
        zoom: 15,
        zoomControl: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      // Draw Abbottabad HQ Geofence Perimeter Circle
      circleRef.current = L.circle([34.171913, 73.238533], {
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.12,
        radius: 500
      }).addTo(map);

      circleRef.current.bindPopup(
        '<div style="font-family: monospace; font-size: 11px; font-weight: bold;">HQ CAMPUS GEOFENCE<br/>34.171913, 73.238533 (Abbottabad)</div>'
      );

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear old markers
    (Object.values(markersRef.current) as L.Marker[]).forEach((m) => m.remove());
    markersRef.current = {};

    // Custom DivIcon generator for Bold Typography theme
    const createCustomIcon = (device: Device, isSelected: boolean) => {
      const isOnline = device.heartbeat === 'Online';
      const bg = isSelected ? '#3b82f6' : isOnline ? '#10b981' : '#64748b';

      return L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="
            background: ${bg};
            width: 32px;
            height: 32px;
            border: 2px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 10px;
            font-weight: 900;
            font-family: monospace;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5);
          ">
            ${device.assetId.substring(4)}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
    };

    // Add markers for tracked devices
    activeTrackedDevices.forEach((dev) => {
      if (dev.lastLocation) {
        const marker = L.marker([dev.lastLocation.latitude, dev.lastLocation.longitude], {
          icon: createCustomIcon(dev, dev.id === currentDevice?.id)
        }).addTo(map);

        marker.bindPopup(`
          <div style="font-family: monospace; font-size: 11px; padding: 2px; color: #0a0a0a;">
            <strong style="text-transform: uppercase;">${dev.name}</strong><br/>
            <span style="color: #3b82f6; font-weight: bold;">#${dev.assetId}</span> • ${dev.heartbeat}<br/>
            <span>${dev.lastLocation.address}</span>
          </div>
        `);

        marker.on('click', () => {
          onSelectDevice(dev.id);
        });

        markersRef.current[dev.id] = marker;
      }
    });

    // Center map on current selected device
    if (currentDevice?.lastLocation) {
      map.setView([currentDevice.lastLocation.latitude, currentDevice.lastLocation.longitude], 13);
    }
  }, [devices, selectedDeviceId, currentDevice]);

  // Handle Simulation movement check-in
  const handleSimulateMovement = async () => {
    if (!currentDevice || !currentDevice.lastLocation) return;

    setSimulating(true);
    const deltaLat = (Math.random() - 0.5) * 0.01;
    const deltaLng = (Math.random() - 0.5) * 0.01;

    const newLat = currentDevice.lastLocation.latitude + deltaLat;
    const newLng = currentDevice.lastLocation.longitude + deltaLng;
    const newBatt = Math.max(10, currentDevice.batteryLevel - 1);

    await onSendHeartbeat({
      deviceId: currentDevice.id,
      latitude: newLat,
      longitude: newLng,
      address: `Updated Geo-Coordinate Location (${newLat.toFixed(4)}, ${newLng.toFixed(4)})`,
      batteryLevel: newBatt
    });

    setSimulating(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 font-mono">
      {/* Top Banner */}
      <div className="border-b border-white/10 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase text-white font-sans">
            GPS TELEMETRY & GEOFENCE SITES
          </h2>
          <p className="text-xs text-emerald-400 font-bold uppercase mt-1">
            WILD TRACK // MAIN HQ CAMPUS: 34.171913, 73.238533 (Abbottabad) • {activeTrackedDevices.length} ACTIVE GPS BEACONS
          </p>
        </div>

        <button
          onClick={() => setShowPolicyModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white font-bold uppercase text-xs hover:bg-white/20 transition-all shrink-0"
        >
          <Settings className="w-3.5 h-3.5" />
          GEOFENCE & POLICY CONTROLS
        </button>
      </div>

      {/* Compliance Box */}
      <div className="p-4 bg-white/5 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-xs text-white uppercase">
                LEGITIMATE ASSET TRACKING & DISCLOSED CONSENT POLICY ACTIVE
              </h4>
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                ENFORCED
              </span>
            </div>
            <p className="text-xs text-white/50 mt-0.5">
              Device location telemetry is logged solely for corporate loss prevention. Retention threshold: {policy.retentionDays} Days.
            </p>
          </div>
        </div>
      </div>

      {/* Main Map + Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Canvas (2 cols) */}
        <div className="lg:col-span-2 bg-[#0A0A0A] border border-white/10 overflow-hidden flex flex-col min-h-[460px]">
          <div className="px-5 py-3 border-b border-white/10 bg-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-400" />
              <span className="font-bold text-xs text-white uppercase">
                REALTIME GEOGRAPHIC ASSET MESH
              </span>
            </div>
            <span className="text-[11px] text-white/50 font-bold">
              {activeTrackedDevices.length} BEACONS BROADCASTING
            </span>
          </div>

          <div className="relative flex-1">
            <div ref={mapContainerRef} className="w-full h-[400px] z-10" />
          </div>
        </div>

        {/* Selected Device Inspector Drawer (1 col) */}
        <div className="p-5 bg-white/5 border border-white/10 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-xs text-white uppercase">DEVICE TELEMETRY INSPECTOR</h3>
              {currentDevice && <HeartbeatBadge heartbeat={currentDevice.heartbeat} />}
            </div>

            {currentDevice ? (
              <div className="mt-4 space-y-4 text-xs">
                {/* Device info block */}
                <div className="p-3 bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-blue-400 text-xs">#{currentDevice.assetId}</span>
                    <span className="text-[10px] text-white/40 uppercase">{currentDevice.deviceType}</span>
                  </div>
                  <h4 className="font-black text-white text-sm uppercase">{currentDevice.name}</h4>
                  <p className="text-white/50 text-[11px] uppercase">
                    USER: <span className="text-white font-bold">{currentDevice.assignedEmployeeName || 'UNASSIGNED STOCK'}</span>
                  </p>
                </div>

                {/* Telemetry data */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-white/70">
                    <span className="flex items-center gap-1.5 font-bold uppercase text-[10px]">
                      <Battery className="w-3.5 h-3.5 text-emerald-400" /> BATTERY LEVEL
                    </span>
                    <span className="font-bold text-white">{currentDevice.batteryLevel}%</span>
                  </div>

                  <div className="flex items-center justify-between text-white/70">
                    <span className="flex items-center gap-1.5 font-bold uppercase text-[10px]">
                      <Wifi className="w-3.5 h-3.5 text-sky-400" /> NETWORK IP
                    </span>
                    <span className="text-[11px] text-white font-mono">{currentDevice.ipAddress}</span>
                  </div>

                  <div className="flex items-center justify-between text-white/70">
                    <span className="flex items-center gap-1.5 font-bold uppercase text-[10px]">
                      <Clock className="w-3.5 h-3.5 text-purple-400" /> LAST CHECK-IN
                    </span>
                    <span className="text-[11px] text-white/50">
                      {new Date(currentDevice.lastCheckIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {/* Last Address Box */}
                <div className="p-3 bg-blue-500/10 border border-blue-500/20 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-blue-400 block">
                    LAST DISCLOSED LOCATION
                  </span>
                  <p className="font-bold text-white text-xs uppercase">
                    {currentDevice.lastLocation?.address || 'SAN FRANCISCO HQ'}
                  </p>
                  <p className="text-[10px] text-white/40">
                    LAT: {currentDevice.lastLocation?.latitude.toFixed(4)} • LNG:{' '}
                    {currentDevice.lastLocation?.longitude.toFixed(4)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-white/40 text-xs italic py-8 text-center uppercase">SELECT DEVICE FROM MAP TO INSPECT BEACON.</p>
            )}
          </div>

          {/* Action Trigger Simulator */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <button
              onClick={handleSimulateMovement}
              disabled={simulating || !currentDevice}
              className="w-full py-2.5 bg-white text-black font-black uppercase text-xs hover:bg-blue-500 hover:text-white transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />
              {simulating ? 'TRANSMITTING BEACON...' : 'SIMULATE LOCATION HEARTBEAT'}
            </button>
          </div>
        </div>
      </div>

      {/* Policy Modal */}
      <Modal
        isOpen={showPolicyModal}
        onClose={() => setShowPolicyModal(false)}
        title="TRACKING COMPLIANCE & PRIVACY POLICY"
        subtitle="Manage disclosure terms and retention rules for hardware telemetry"
      >
        <div className="space-y-4 text-xs font-mono">
          <div className="p-3.5 bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase">DISCLOSED POLICY ACKNOWLEDGMENT</span>
              <input
                type="checkbox"
                checked={policy.policyAccepted}
                onChange={(e) => onUpdatePolicy({ policyAccepted: e.target.checked })}
                className="w-4 h-4 bg-black border-white/20 text-blue-600 focus:ring-0"
              />
            </div>
            <p className="text-[11px] text-white/50">
              Ensures employees have been explicitly notified of corporate location tracking for loss prevention.
            </p>
          </div>

          <div>
            <label className="block font-bold text-white/80 uppercase mb-1">
              DATA RETENTION PERIOD (DAYS)
            </label>
            <input
              type="number"
              min="7"
              max="365"
              value={policy.retentionDays}
              onChange={(e) => onUpdatePolicy({ retentionDays: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 text-white focus:border-blue-500 focus:outline-none"
            />
            <p className="text-[10px] text-white/40 mt-1 uppercase">Location history older than threshold is purged.</p>
          </div>

          <div className="flex justify-end pt-3 border-t border-white/10">
            <button
              onClick={() => setShowPolicyModal(false)}
              className="px-5 py-2 bg-blue-600 text-white font-black uppercase text-xs hover:bg-blue-500 transition-colors"
            >
              SAVE SETTINGS
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
