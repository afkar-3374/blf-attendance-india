import React from 'react';
import type { AttendanceRecord } from '../../types/attendance';
import { FileText, MapPin, Smartphone, CheckCircle2, LogOut, X } from 'lucide-react';

interface AttendanceDetailModalProps {
  record: AttendanceRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AttendanceDetailModal: React.FC<AttendanceDetailModalProps> = ({ record, isOpen, onClose }) => {
  if (!isOpen || !record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                  Attendance Details
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 border border-slate-200 dark:border-slate-700">
                  {record.attendanceId}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Better Life Foundation India • Verified Attendance Entry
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

        {/* User Card Header */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-500/10 via-emerald-500/5 to-transparent border border-teal-500/20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center text-lg font-black shadow-md">
              {record.userId.slice(-3)}
            </div>
            <div>
              <h4 className="font-bold text-base text-slate-800 dark:text-white">
                {record.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span className="text-teal-600 dark:text-teal-400 font-mono font-bold">{record.userId}</span> • {record.department}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase block">Shift Date</span>
              <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">{record.date}</span>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                record.status === 'Checked In'
                  ? 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
                  : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
              }`}
            >
              {record.status}
            </span>
          </div>
        </div>

        {/* Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Check-In Card */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Check-In Information
              </span>
              <span className="font-mono font-bold text-xs text-teal-600 dark:text-teal-400">
                {record.checkInTime}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Work Category</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{record.workCategory}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px]">Work Description</span>
                <p className="text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-200/40 dark:border-slate-800">
                  {record.workDescription}
                </p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px]">Check-In Location & GPS</span>
                <div className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
                  <span>{record.checkInAddress}</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 pl-5 mt-0.5">
                  Lat: {record.checkInGps.latitude}, Long: {record.checkInGps.longitude}
                </div>
              </div>
            </div>
          </div>

          {/* Check-Out Card */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <LogOut className="w-4 h-4" /> Check-Out Information
              </span>
              <span className="font-mono font-bold text-xs text-blue-600 dark:text-blue-400">
                {record.checkOutTime || 'Pending'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Total Hours Logged</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                  {record.totalWorkingHours ? `${record.totalWorkingHours.toFixed(2)} hrs` : 'Still Working'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px]">Work Completed</span>
                <p className="text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-200/40 dark:border-slate-800">
                  {record.workCompleted || 'No check-out summary submitted yet.'}
                </p>
              </div>

              {record.checkOutAddress && (
                <div>
                  <span className="text-slate-400 block text-[10px]">Check-Out Location & GPS</span>
                  <div className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                    <span>{record.checkOutAddress}</span>
                  </div>
                  {record.checkOutGps && (
                    <div className="text-[10px] font-mono text-slate-400 pl-5 mt-0.5">
                      Lat: {record.checkOutGps.latitude}, Long: {record.checkOutGps.longitude}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Additional Project & Device Audit */}
        <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
          <h4 className="font-bold text-slate-700 dark:text-slate-300 text-[11px] uppercase tracking-wider">
            Audit Metadata & Device Trace
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
            <div>
              <span className="font-bold text-slate-700 dark:text-slate-300">Project: </span>
              {record.projectName || 'General Field Operations'}
            </div>
            <div>
              <span className="font-bold text-slate-700 dark:text-slate-300">Remarks: </span>
              {record.remarks || 'None'}
            </div>
            <div className="sm:col-span-2 flex items-center gap-1.5 pt-1 border-t border-slate-200 dark:border-slate-700">
              <Smartphone className="w-3.5 h-3.5 text-teal-500" />
              <span className="font-mono text-[11px]">{record.deviceInfo}</span>
            </div>
          </div>
        </div>

        {/* Action */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
          >
            Close Details
          </button>
        </div>

      </div>
    </div>
  );
};
