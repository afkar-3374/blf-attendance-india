import React, { useState, useEffect } from 'react';
import type { User, AttendanceRecord } from '../../types/attendance';
import { getCurrentLocation } from '../../services/geolocation';
import type { LocationResult } from '../../services/geolocation';
import { createCheckOut } from '../../services/storage';
import { LogOut, CheckCircle2, X, Navigation } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CheckOutModalProps {
  user: User;
  activeRecord: AttendanceRecord;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (record: AttendanceRecord) => void;
}

export const CheckOutModal: React.FC<CheckOutModalProps> = ({
  user,
  activeRecord,
  isOpen,
  onClose,
  onSuccess
}) => {
  const [currentTime, setCurrentTime] = useState(() => new Date().toLocaleTimeString('en-IN', { hour12: false }));
  const [locationResult, setLocationResult] = useState<LocationResult | null>(null);
  const [isLocating, setIsLocating] = useState(true);

  const [workCompleted, setWorkCompleted] = useState('');
  const [tasksPerformed, setTasksPerformed] = useState('');
  const [remarks, setRemarks] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const calculateTotalHours = (): number => {
    try {
      const now = new Date();
      const [inH, inM, inS] = activeRecord.checkInTime.split(':').map(Number);
      const checkInDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), inH, inM, inS || 0);

      const diffMs = now.getTime() - checkInDate.getTime();
      const hours = diffMs / (1000 * 60 * 60);
      return hours > 0 ? Number(hours.toFixed(2)) : 0.1;
    } catch {
      return 8.0;
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-IN', { hour12: false }));
    }, 1000);

    setIsLocating(true);
    getCurrentLocation().then(res => {
      setLocationResult(res);
      setIsLocating(false);
    });

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const totalWorkingHours = calculateTotalHours();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!workCompleted.trim()) {
      setErrorMsg('Please summarize the work completed during your shift.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await createCheckOut(activeRecord.id, {
        checkOutTime: currentTime,
        totalWorkingHours,
        workCompleted,
        tasksPerformed,
        remarks,
        checkOutGps: locationResult?.location,
        checkOutAddress: locationResult?.address
      });

      confetti({ particleCount: 80, spread: 80, origin: { y: 0.5 } });
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to check out.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <LogOut className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                Check-Out & Daily Work Summary
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Complete your shift for {activeRecord.date}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          
          {/* Summary Box */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50/80 to-teal-50/80 dark:from-blue-950/30 dark:to-teal-950/30 border border-blue-200/60 dark:border-blue-800/40 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="block text-[10px] text-slate-400 font-semibold">User ID & Name</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{user.userId}</span>
              <span className="block text-[10px] text-slate-500 truncate">{user.fullName}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 font-semibold">Check-In Time</span>
              <span className="font-mono font-semibold text-teal-600 dark:text-teal-400">{activeRecord.checkInTime}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 font-semibold">Check-Out Time</span>
              <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{currentTime}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 font-semibold">Total Hours Worked</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                {totalWorkingHours} hrs
              </span>
            </div>
          </div>

          {/* Captured Location */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs flex items-start gap-2.5">
            <Navigation className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">Check-Out Location: </span>
              <span className="text-slate-600 dark:text-slate-300">
                {isLocating ? 'Capturing GPS coordinates...' : locationResult?.address}
              </span>
            </div>
          </div>

          {/* Form Inputs */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Work Completed Today <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={workCompleted}
                onChange={(e) => setWorkCompleted(e.target.value)}
                placeholder="Summarize key achievements, completed field visits, beneficiaries met, or documents finalized..."
                className="w-full glass-input text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Tasks Performed <span className="text-slate-400">(Bullet points or list)</span>
              </label>
              <textarea
                rows={2}
                value={tasksPerformed}
                onChange={(e) => setTasksPerformed(e.target.value)}
                placeholder="1. Conducted 3 household surveys&#10;2. Distributed education supplies&#10;3. Verified field registers"
                className="w-full glass-input text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Closing Remarks <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Follow-up needed tomorrow morning"
                className="w-full glass-input text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200/60 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Check-Out</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
