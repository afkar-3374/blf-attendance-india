import React, { useState, useEffect } from 'react';
import type { User, AttendanceRecord } from '../../types/attendance';
import { getTodayAttendanceByUser, getAttendanceRecords } from '../../services/storage';
import { CheckInModal } from './CheckInModal';
import { CheckOutModal } from './CheckOutModal';
import {
  Calendar,
  User as UserIcon,
  Building2,
  CheckCircle2,
  LogOut,
  MapPin,
  FileText,
  Sparkles,
  History
} from 'lucide-react';

interface UserDashboardProps {
  user: User;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [historyRecords, setHistoryRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isCheckOutOpen, setIsCheckOutOpen] = useState(false);

  // Live time clock state
  const [now, setNow] = useState(new Date());

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const loadAttendanceData = async () => {
    setIsLoading(true);
    const today = await getTodayAttendanceByUser(user.userId);
    setTodayRecord(today);

    const allUserRecords = await getAttendanceRecords({ userId: user.userId });
    setHistoryRecords(allUserRecords.slice(0, 5));
    setIsLoading(false);
  };

  useEffect(() => {
    loadAttendanceData();

    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, [user.userId]);

  const handleCheckInSuccess = (newRecord: AttendanceRecord) => {
    setTodayRecord(newRecord);
    loadAttendanceData();
  };

  const handleCheckOutSuccess = (updatedRecord: AttendanceRecord) => {
    setTodayRecord(updatedRecord);
    loadAttendanceData();
  };

  const getStatusBadge = () => {
    if (!todayRecord) {
      return {
        label: 'NOT CHECKED IN TODAY',
        color: 'bg-amber-300 text-black border-[2px] border-black shadow-[2px_2px_0px_0px_#000]'
      };
    }
    if (todayRecord.status === 'Checked In') {
      return {
        label: 'CHECKED IN & WORKING',
        color: 'bg-emerald-400 text-black border-[2px] border-black shadow-[2px_2px_0px_0px_#000]'
      };
    }
    return {
      label: 'CHECKED OUT TODAY',
      color: 'bg-blue-400 text-black border-[2px] border-black shadow-[2px_2px_0px_0px_#000]'
    };
  };

  const statusBadge = getStatusBadge();

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 px-2">
      
      {/* Welcome Neo Card */}
      <div className="neo-box-blue p-6 sm:p-8 relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* User Details */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-black border-[2px] border-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
              <Sparkles className="w-3.5 h-3.5" />
              FIELD OPERATIONS PORTAL
            </div>
            
            <h2 className="text-2xl sm:text-4xl font-black italic tracking-tight uppercase text-white">
              WELCOME BACK, {user.fullName}!
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono font-bold text-blue-100">
              <span className="flex items-center gap-1.5 bg-black/30 px-2.5 py-1 rounded-lg border border-black/40">
                <UserIcon className="w-3.5 h-3.5 text-blue-200" />
                USER ID: {user.userId}
              </span>
              <span className="flex items-center gap-1.5 bg-black/30 px-2.5 py-1 rounded-lg border border-black/40">
                <Building2 className="w-3.5 h-3.5 text-blue-200" />
                {user.department} ({user.designation})
              </span>
            </div>
          </div>

          {/* Live Clock Card */}
          <div className="neo-box p-4 bg-white text-black text-center md:text-right min-w-[220px]">
            <div className="text-2xl sm:text-3xl font-black font-mono tracking-wider text-black">
              {formattedTime}
            </div>
            <div className="text-xs font-mono font-bold text-slate-700 flex items-center justify-center md:justify-end gap-1 mt-1">
              <Calendar className="w-3.5 h-3.5 text-black" />
              {formattedDate}
            </div>
          </div>

        </div>
      </div>

      {/* Main Attendance Card */}
      <div className="neo-box p-6 sm:p-8 space-y-6 bg-white dark:bg-slate-900">
        
        {/* Status Indicator Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-[2.5px] border-black">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              TODAY'S ATTENDANCE STATUS
            </span>
            <div className="mt-1">
              <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-black uppercase ${statusBadge.color}`}>
                {statusBadge.label}
              </span>
            </div>
          </div>

          {todayRecord && (
            <div className="text-xs text-black dark:text-white font-mono font-bold space-y-0.5">
              <div>CHECK-IN TIME: <span className="text-[#2563eb] dark:text-[#60a5fa] font-black">{todayRecord.checkInTime}</span></div>
              {todayRecord.checkOutTime && (
                <div>CHECK-OUT TIME: <span className="text-emerald-600 dark:text-emerald-400 font-black">{todayRecord.checkOutTime}</span></div>
              )}
            </div>
          )}
        </div>

        {/* Action Button Section */}
        <div className="py-4 text-center">
          {isLoading ? (
            <div className="py-8 flex justify-center">
              <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin" />
            </div>
          ) : !todayRecord ? (
            /* Check In Button */
            <div className="space-y-3">
              <button
                onClick={() => setIsCheckInOpen(true)}
                className="w-full sm:w-auto neo-pill-btn neo-pill-teal py-4 px-10 text-base shadow-[6px_6px_0px_0px_#000]"
              >
                <CheckCircle2 className="w-6 h-6" />
                <span>MARK CHECK-IN NOW</span>
              </button>
              <p className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
                Captures real-time GPS location, address, and timestamp automatically.
              </p>
            </div>
          ) : todayRecord.status === 'Checked In' ? (
            /* Check Out Button */
            <div className="space-y-3">
              <button
                onClick={() => setIsCheckOutOpen(true)}
                className="w-full sm:w-auto neo-pill-btn neo-pill-primary py-4 px-10 text-base shadow-[6px_6px_0px_0px_#000]"
              >
                <LogOut className="w-6 h-6" />
                <span>MARK CHECK-OUT NOW</span>
              </button>
              <p className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
                Shift started at <span className="font-mono font-black text-black dark:text-white">{todayRecord.checkInTime}</span>. Click above to complete your day.
              </p>
            </div>
          ) : (
            /* Completed Today Message */
            <div className="neo-box-mint p-6 text-center space-y-2 max-w-lg mx-auto">
              <CheckCircle2 className="w-8 h-8 text-black dark:text-white mx-auto" />
              <h4 className="font-black text-base uppercase text-black dark:text-white">
                ATTENDANCE RECORDED FOR TODAY!
              </h4>
              <p className="text-xs font-mono font-bold text-black dark:text-slate-200">
                Shift completed. Total hours logged: <strong>{todayRecord.totalWorkingHours} hrs</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Current Active Record Summary Card */}
        {todayRecord && (
          <div className="neo-box p-5 bg-slate-100 dark:bg-slate-800 space-y-3 border-[2px] border-black">
            <h4 className="text-xs font-black uppercase text-black dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-black dark:text-white" />
              TODAY'S FIELD ACTIVITY LOG
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-700 dark:text-slate-300 font-mono font-black text-[10px] uppercase block">Work Category</span>
                <span className="text-black dark:text-white font-black text-sm block mt-0.5">{todayRecord.workCategory}</span>
              </div>
              <div>
                <span className="text-slate-700 dark:text-slate-300 font-mono font-black text-[10px] uppercase block">Project Name</span>
                <span className="text-black dark:text-white font-black text-sm block mt-0.5">{todayRecord.projectName || 'N/A'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-700 dark:text-slate-300 font-mono font-black text-[10px] uppercase block mb-1">Work Description</span>
                <div className="p-3 bg-white dark:bg-slate-900 border-[2px] border-black rounded-xl text-black dark:text-white font-bold text-sm shadow-[2px_2px_0px_0px_#000]">
                  {todayRecord.workDescription}
                </div>
              </div>
              {todayRecord.workCompleted && (
                <div className="sm:col-span-2 pt-2">
                  <span className="text-slate-700 dark:text-slate-300 font-mono font-black text-[10px] uppercase block mb-1">Work Completed</span>
                  <div className="p-3 bg-white dark:bg-slate-900 border-[2px] border-black rounded-xl text-black dark:text-white font-bold text-sm shadow-[2px_2px_0px_0px_#000]">
                    {todayRecord.workCompleted}
                  </div>
                </div>
              )}
              <div className="sm:col-span-2 flex items-start gap-1.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-200 mt-1">
                <MapPin className="w-4 h-4 text-[#2563eb] dark:text-[#60a5fa] shrink-0 mt-0.5" />
                <span>{todayRecord.checkInAddress}</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Recent Personal Logs Table */}
      <div className="neo-box p-6 space-y-4 bg-white dark:bg-slate-900">
        <h3 className="font-black text-base uppercase text-black dark:text-white flex items-center gap-2">
          <History className="w-4 h-4 text-black dark:text-white" />
          YOUR RECENT ATTENDANCE LOGS
        </h3>

        {historyRecords.length === 0 ? (
          <div className="text-center py-6 text-xs font-mono font-bold text-slate-600 dark:text-slate-400">No previous records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] font-black uppercase bg-black text-white">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Check-In</th>
                  <th className="p-3">Check-Out</th>
                  <th className="p-3">Total Hours</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/20">
                {historyRecords.map(r => (
                  <tr key={r.id} className="font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-black dark:text-white">
                    <td className="p-3 font-mono">{r.date}</td>
                    <td className="p-3 font-mono text-[#2563eb] dark:text-[#60a5fa] font-black">{r.checkInTime}</td>
                    <td className="p-3 font-mono">{r.checkOutTime || '-'}</td>
                    <td className="p-3 font-mono">
                      {r.totalWorkingHours ? `${r.totalWorkingHours.toFixed(1)} hrs` : '-'}
                    </td>
                    <td className="p-3">{r.workCategory}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-md border border-black text-[10px] font-black uppercase ${
                          r.status === 'Checked In'
                            ? 'bg-emerald-400 text-black'
                            : 'bg-blue-300 text-black'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <CheckInModal
        user={user}
        isOpen={isCheckInOpen}
        onClose={() => setIsCheckInOpen(false)}
        onSuccess={handleCheckInSuccess}
      />

      {todayRecord && (
        <CheckOutModal
          user={user}
          activeRecord={todayRecord}
          isOpen={isCheckOutOpen}
          onClose={() => setIsCheckOutOpen(false)}
          onSuccess={handleCheckOutSuccess}
        />
      )}

    </div>
  );
};
