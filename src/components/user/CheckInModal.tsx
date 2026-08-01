import React, { useState, useEffect } from 'react';
import type { User, AttendanceRecord } from '../../types/attendance';
import { createCheckIn } from '../../services/storage';
import { getCurrentLocationWithAccuracy } from '../../services/location';
import { getDeviceInfo } from '../../services/device';
import { MapPin, X, CheckCircle2, AlertCircle, Compass, Target } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CheckInModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newRecord: AttendanceRecord) => void;
}

const WORK_CATEGORIES = [
  'Field Operations',
  'Health Camp Campaign',
  'Women SHG Community Meeting',
  'School Visit & Youth Education',
  'Disaster Relief Distribution',
  'Administrative / Office Work',
  'Stakeholder Meeting'
];

export const CheckInModal: React.FC<CheckInModalProps> = ({ user, isOpen, onClose, onSuccess }) => {
  const [workCategory, setWorkCategory] = useState(WORK_CATEGORIES[0]);
  const [workDescription, setWorkDescription] = useState('');
  const [projectName, setProjectName] = useState('');
  const [remarks, setRemarks] = useState('');

  // Location & GPS State
  const [locationLoading, setLocationLoading] = useState(true);
  const [gps, setGps] = useState({ latitude: 0, longitude: 0 });
  const [address, setAddress] = useState('');
  const [accuracyMeters, setAccuracyMeters] = useState(10);
  const [deviceInfo, setDeviceInfo] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [currentTimeStr, setCurrentTimeStr] = useState('');
  const [todayStr, setTodayStr] = useState('');

  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      setTodayStr(now.toISOString().split('T')[0]);
      setCurrentTimeStr(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }));
      setDeviceInfo(getDeviceInfo());
      setErrorMsg('');

      // Fetch High Accuracy Location
      setLocationLoading(true);
      getCurrentLocationWithAccuracy().then((res) => {
        setGps(res.gps);
        setAddress(res.address);
        setAccuracyMeters(res.accuracyMeters);
        setLocationLoading(false);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!workCategory || !workDescription.trim()) {
      setErrorMsg('Please select a work category and enter a work description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newRecord = await createCheckIn({
        userId: user.userId,
        name: user.fullName,
        department: user.department,
        date: todayStr,
        checkInTime: currentTimeStr,
        workCategory,
        workDescription: workDescription.trim(),
        projectName: projectName.trim() || undefined,
        remarks: remarks.trim() || undefined,
        checkInGps: gps,
        checkInAddress: address,
        deviceInfo
      });

      confetti({ particleCount: 80, spread: 90, origin: { y: 0.6 } });
      onSuccess(newRecord);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Check-in submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="neo-box w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative bg-white dark:bg-slate-900 shadow-[8px_8px_0px_0px_#000]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b-[2.5px] border-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-400 border-[2px] border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black italic uppercase text-black dark:text-white">
                MARK DAILY CHECK-IN
              </h3>
              <p className="text-xs font-mono font-bold text-slate-500">
                Shift Start Registration • High Precision GPS
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border-[2px] border-black bg-slate-100 flex items-center justify-center hover:bg-slate-200"
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-200 border-[2px] border-black text-rose-900 text-xs font-black shadow-[2px_2px_0px_0px_#000]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          
          {/* Readonly Auto-Filled Fields */}
          <div className="neo-box p-4 bg-slate-100 dark:bg-slate-800 grid grid-cols-2 gap-3 text-xs font-mono font-bold">
            <div>
              <span className="text-[10px] text-slate-500 uppercase block">User ID</span>
              <span className="text-[#3b82f6] font-black">{user.userId}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase block">Staff Name</span>
              <span className="text-black dark:text-white">{user.fullName}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase block">Department</span>
              <span className="text-black dark:text-white">{user.department}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase block">Check-In Time</span>
              <span className="text-emerald-600 font-black">{currentTimeStr}</span>
            </div>
          </div>

          {/* GPS Location & High Accuracy Radius Badge */}
          <div className="neo-box p-4 bg-emerald-50 dark:bg-emerald-950/40 border-[2px] border-black space-y-2 text-xs">
            <div className="flex items-center justify-between font-mono font-black text-emerald-800 dark:text-emerald-300">
              <span className="flex items-center gap-1.5 uppercase">
                <MapPin className="w-4 h-4 text-black" />
                AUTOMATIC GPS CAPTURE
              </span>
              <span className="inline-flex items-center gap-1 bg-white border border-black px-2 py-0.5 rounded text-[10px] shadow-[1px_1px_0px_0px_#000]">
                <Target className="w-3 h-3 text-emerald-600" />
                Accurate: ± {accuracyMeters}m
              </span>
            </div>

            {locationLoading ? (
              <div className="flex items-center gap-2 text-slate-600 font-mono text-xs">
                <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Acquiring satellite GPS coordinates...</span>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="font-mono text-slate-800 dark:text-slate-200 font-bold">{address}</div>
                <div className="text-[10px] font-mono text-slate-500">
                  Lat: {gps.latitude.toFixed(5)}, Lon: {gps.longitude.toFixed(5)}
                </div>
              </div>
            )}
          </div>

          {/* Work Category */}
          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
              WORK CATEGORY <span className="text-rose-600">*</span>
            </label>
            <select
              value={workCategory}
              onChange={(e) => setWorkCategory(e.target.value)}
              className="w-full neo-input text-xs font-bold"
              required
            >
              {WORK_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Work Description */}
          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
              TODAY'S PLANNED ACTIVITIES <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={3}
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              placeholder="Describe planned field tasks, villages visiting, SHG meetings, etc."
              className="w-full neo-input text-xs"
              required
            />
          </div>

          {/* Optional Project Name & Remarks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
                PROJECT NAME (OPTIONAL)
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Project Roshni"
                className="w-full neo-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-black dark:text-slate-300 mb-1">
                REMARKS (OPTIONAL)
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Any special notes..."
                className="w-full neo-input text-xs"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t-[2.5px] border-black">
            <button
              type="button"
              onClick={onClose}
              className="neo-pill-btn bg-white text-black py-2 px-4 text-xs"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={isSubmitting || locationLoading}
              className="neo-pill-btn neo-pill-teal py-2.5 px-6 text-xs flex items-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>CONFIRM & SUBMIT CHECK-IN</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
