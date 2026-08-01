import React, { useState, useEffect, useMemo } from 'react';
import type { User, AttendanceRecord, AdminStats } from '../../types/attendance';
import { getUsers, getAttendanceRecords, getAdminStats, deleteUser, updateUser } from '../../services/storage';
import { exportToCSV, exportToExcel, exportToPDF, printAttendanceRecords } from '../../services/export';
import { UserManagementModal } from './UserManagementModal';
import { AttendanceDetailModal } from './AttendanceDetailModal';
import {
  Users,
  UserCheck,
  Clock,
  Briefcase,
  TrendingUp,
  BarChart3,
  Search,
  Download,
  Printer,
  FileSpreadsheet,
  FileText,
  UserPlus,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Shield,
  Building2,
  Calendar,
  Power
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'attendance' | 'reports'>('overview');
  
  // Data State
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  
  // User Search in User Tab
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  const [selectedDetailRecord, setSelectedDetailRecord] = useState<AttendanceRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Custom Report Generator State
  const [reportUser, setReportUser] = useState('All');
  const [reportDept, setReportDept] = useState('All');
  const [reportRange, setReportRange] = useState('month');
  const [reportCustomStart, setReportCustomStart] = useState('');
  const [reportCustomEnd, setReportCustomEnd] = useState('');

  const loadData = async () => {
    const [s, u, a] = await Promise.all([
      getAdminStats(),
      getUsers(),
      getAttendanceRecords()
    ]);
    setStats(s);
    setUsersList(u);
    setAttendanceList(a);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Attendance List
  const filteredAttendance = useMemo(() => {
    return attendanceList.filter(r => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          r.name.toLowerCase().includes(q) ||
          r.userId.toLowerCase().includes(q) ||
          r.department.toLowerCase().includes(q) ||
          r.workCategory.toLowerCase().includes(q) ||
          r.workDescription.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (selectedDepartment !== 'All' && r.department !== selectedDepartment) return false;
      if (selectedStatus !== 'All' && r.status !== selectedStatus) return false;
      if (startDateFilter && r.date < startDateFilter) return false;
      if (endDateFilter && r.date > endDateFilter) return false;

      return true;
    });
  }, [attendanceList, searchQuery, selectedDepartment, selectedStatus, startDateFilter, endDateFilter]);

  // Paginated Attendance
  const totalPages = Math.ceil(filteredAttendance.length / itemsPerPage) || 1;
  const paginatedAttendance = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAttendance.slice(start, start + itemsPerPage);
  }, [filteredAttendance, currentPage]);

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    if (!userSearchQuery.trim()) return usersList;
    const q = userSearchQuery.toLowerCase().trim();
    return usersList.filter(
      u =>
        u.fullName.toLowerCase().includes(q) ||
        u.userId.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.designation.toLowerCase().includes(q)
    );
  }, [usersList, userSearchQuery]);

  // User Actions
  const handleOpenCreateUser = () => {
    setUserToEdit(null);
    setIsUserModalOpen(true);
  };

  const handleOpenEditUser = (user: User) => {
    setUserToEdit(user);
    setIsUserModalOpen(true);
  };

  const handleToggleUserStatus = async (user: User) => {
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    await updateUser(user.id, { status: newStatus });
    loadData();
  };

  const handleDeleteUser = async (user: User) => {
    if (window.confirm(`Are you sure you want to delete user ${user.fullName} (${user.userId})?`)) {
      await deleteUser(user.id);
      loadData();
    }
  };

  // Chart Data Preparation
  const dailyAttendanceData = useMemo(() => {
    const dateMap: { [date: string]: { date: string; present: number } } = {};
    attendanceList.forEach(r => {
      if (!dateMap[r.date]) {
        dateMap[r.date] = { date: r.date.slice(5), present: 0 };
      }
      dateMap[r.date].present += 1;
    });
    return Object.values(dateMap).reverse().slice(-7);
  }, [attendanceList]);

  const departmentData = useMemo(() => {
    const deptMap: { [dept: string]: number } = {};
    attendanceList.forEach(r => {
      deptMap[r.department] = (deptMap[r.department] || 0) + 1;
    });
    return Object.entries(deptMap).map(([name, value]) => ({ name, value }));
  }, [attendanceList]);

  const monthlyAttendanceData = useMemo(() => {
    const monthMap: { [m: string]: { month: string; records: number } } = {};
    attendanceList.forEach(r => {
      const month = r.date.slice(0, 7);
      if (!monthMap[month]) {
        monthMap[month] = { month, records: 0 };
      }
      monthMap[month].records += 1;
    });
    return Object.values(monthMap);
  }, [attendanceList]);

  const PIE_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];

  // Custom Report Generator Filter
  const generatedReportRecords = useMemo(() => {
    return attendanceList.filter(r => {
      if (reportUser !== 'All' && r.userId !== reportUser) return false;
      if (reportDept !== 'All' && r.department !== reportDept) return false;

      const recordDate = new Date(r.date);
      const now = new Date();

      if (reportRange === 'day') {
        const todayStr = now.toISOString().split('T')[0];
        if (r.date !== todayStr) return false;
      } else if (reportRange === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 86400000);
        if (recordDate < weekAgo) return false;
      } else if (reportRange === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 86400000);
        if (recordDate < monthAgo) return false;
      } else if (reportRange === 'custom') {
        if (reportCustomStart && r.date < reportCustomStart) return false;
        if (reportCustomEnd && r.date > reportCustomEnd) return false;
      }

      return true;
    });
  }, [attendanceList, reportUser, reportDept, reportRange, reportCustomStart, reportCustomEnd]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16 px-2">
      
      {/* Header Banner */}
      <div className="neo-box-blue p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-black text-xs font-black uppercase mb-2 border border-black shadow-[2px_2px_0px_0px_#000]">
            <Shield className="w-3.5 h-3.5" />
            ADMIN EXECUTIVE CONTROL
          </div>
          <h2 className="text-2xl sm:text-4xl font-black italic tracking-tight uppercase text-white">
            ADMIN DASHBOARD & ANALYTICS
          </h2>
          <p className="text-xs font-mono font-bold text-blue-100">
            Real-time Field Operations, User Management & Multi-Format Reports
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-2 border-[2.5px] border-black rounded-2xl bg-white p-1.5 shadow-[4px_4px_0px_0px_#000]">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
              activeTab === 'overview'
                ? 'bg-black text-white'
                : 'text-black hover:bg-slate-100'
            }`}
          >
            Analytics Overview
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
              activeTab === 'users'
                ? 'bg-black text-white'
                : 'text-black hover:bg-slate-100'
            }`}
          >
            User Directory ({usersList.length})
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
              activeTab === 'attendance'
                ? 'bg-black text-white'
                : 'text-black hover:bg-slate-100'
            }`}
          >
            Attendance Logs
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
              activeTab === 'reports'
                ? 'bg-black text-white'
                : 'text-black hover:bg-slate-100'
            }`}
          >
            Report Generator
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="neo-box p-4 bg-white dark:bg-slate-900 space-y-1">
            <div className="flex items-center justify-between text-slate-500 font-black text-[10px] uppercase">
              <span>Total Users</span>
              <Users className="w-4 h-4 text-black dark:text-white" />
            </div>
            <div className="text-2xl font-black font-mono text-black dark:text-white">{stats.totalUsers}</div>
            <span className="text-[10px] font-bold text-slate-500">Active Directory</span>
          </div>

          <div className="neo-box p-4 bg-emerald-400 text-black space-y-1">
            <div className="flex items-center justify-between text-black font-black text-[10px] uppercase">
              <span>Present Today</span>
              <UserCheck className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-black font-mono text-black">{stats.presentToday}</div>
            <span className="text-[10px] font-bold text-black/80">Checked In</span>
          </div>

          <div className="neo-box p-4 bg-teal-300 text-black space-y-1">
            <div className="flex items-center justify-between text-black font-black text-[10px] uppercase">
              <span>Working Now</span>
              <Clock className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-black font-mono text-black">{stats.currentlyWorking}</div>
            <span className="text-[10px] font-bold text-black/80">Active Shift</span>
          </div>

          <div className="neo-box p-4 bg-blue-300 text-black space-y-1">
            <div className="flex items-center justify-between text-black font-black text-[10px] uppercase">
              <span>Checked Out</span>
              <UserCheck className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-black font-mono text-black">{stats.checkedOutToday}</div>
            <span className="text-[10px] font-bold text-black/80">Completed Shift</span>
          </div>

          <div className="neo-box p-4 bg-indigo-300 text-black space-y-1">
            <div className="flex items-center justify-between text-black font-black text-[10px] uppercase">
              <span>Total Logs</span>
              <Briefcase className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-black font-mono text-black">{stats.totalAttendanceToday}</div>
            <span className="text-[10px] font-bold text-black/80">Shift Logs Today</span>
          </div>

          <div className="neo-box p-4 bg-amber-300 text-black space-y-1">
            <div className="flex items-center justify-between text-black font-black text-[10px] uppercase">
              <span>Avg Work Hours</span>
              <TrendingUp className="w-4 h-4 text-black" />
            </div>
            <div className="text-2xl font-black font-mono text-black">{stats.averageWorkingHours}h</div>
            <span className="text-[10px] font-bold text-black/80">Per Employee</span>
          </div>
        </div>
      )}

      {/* TAB 1: ANALYTICS OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Daily Attendance Trend Visualizer */}
            <div className="neo-box p-6 lg:col-span-2 space-y-4 bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-base uppercase text-black dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#3b82f6]" />
                    DAILY ATTENDANCE TREND (PAST WEEK)
                  </h3>
                  <p className="text-xs font-mono font-bold text-slate-500">Daily staff check-ins volume</p>
                </div>
              </div>

              <div className="h-64 w-full flex items-end justify-between gap-3 pt-6 pb-2 px-4 bg-slate-50 dark:bg-slate-800 border-[2px] border-black rounded-xl">
                {dailyAttendanceData.map((d) => {
                  const maxVal = Math.max(...dailyAttendanceData.map(x => x.present), 5);
                  const heightPercent = Math.round((d.present / maxVal) * 100);
                  return (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      <span className="text-[11px] font-black font-mono text-black dark:text-white">
                        {d.present}
                      </span>
                      <div className="w-full max-w-[44px] bg-slate-200 dark:bg-slate-700 border-[2px] border-black rounded-t-lg overflow-hidden h-full flex items-end">
                        <div
                          style={{ height: `${Math.max(heightPercent, 15)}%` }}
                          className="w-full bg-[#3b82f6] border-t border-black transition-all group-hover:bg-emerald-400"
                        />
                      </div>
                      <span className="text-[10px] font-bold font-mono text-slate-600 dark:text-slate-400">
                        {d.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Department Breakdown Visualizer */}
            <div className="neo-box p-6 space-y-4 bg-white dark:bg-slate-900">
              <div>
                <h3 className="font-black text-base uppercase text-black dark:text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  DEPARTMENT BREAKDOWN
                </h3>
                <p className="text-xs font-mono font-bold text-slate-500">Log distribution by program</p>
              </div>

              <div className="space-y-3 pt-2">
                {departmentData.map((dept, idx) => {
                  const total = departmentData.reduce((acc, curr) => acc + curr.value, 0) || 1;
                  const pct = Math.round((dept.value / total) * 100);
                  const color = PIE_COLORS[idx % PIE_COLORS.length];
                  return (
                    <div key={dept.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-black text-black dark:text-white">
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 border border-black rounded-sm" style={{ backgroundColor: color }} />
                          {dept.name}
                        </span>
                        <span className="font-mono">{dept.value} ({pct}%)</span>
                      </div>
                      <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 border-[2px] border-black rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%`, backgroundColor: color }}
                          className="h-full rounded-full transition-all"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Monthly Attendance Chart */}
          <div className="neo-box p-6 space-y-4 bg-white dark:bg-slate-900">
            <div>
              <h3 className="font-black text-base uppercase text-black dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                MONTHLY ATTENDANCE VOLUME
              </h3>
              <p className="text-xs font-mono font-bold text-slate-500">Monthly total attendance logs recorded</p>
            </div>

            <div className="h-44 w-full flex items-end justify-start gap-6 pt-4 pb-2 px-6 bg-slate-50 dark:bg-slate-800 border-[2px] border-black rounded-xl">
              {monthlyAttendanceData.map((m) => {
                const maxVal = Math.max(...monthlyAttendanceData.map(x => x.records), 10);
                const pct = Math.round((m.records / maxVal) * 100);
                return (
                  <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="text-[11px] font-mono font-black text-black dark:text-white">
                      {m.records} logs
                    </span>
                    <div className="w-16 bg-slate-200 dark:bg-slate-700 border-[2px] border-black rounded-t-lg overflow-hidden h-full flex items-end">
                      <div
                        style={{ height: `${Math.max(pct, 20)}%` }}
                        className="w-full bg-[#10b981] transition-all"
                      />
                    </div>
                    <span className="text-[11px] font-mono font-black text-black dark:text-white">
                      {m.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: USER DIRECTORY */}
      {activeTab === 'users' && (
        <div className="neo-box p-6 space-y-6 bg-white dark:bg-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-lg uppercase text-black dark:text-white">
                USER MANAGEMENT DIRECTORY
              </h3>
              <p className="text-xs font-mono font-bold text-slate-500">
                Create, edit, activate/disable, or remove registered foundation staff.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-black" />
                <input
                  type="text"
                  placeholder="Search user name or ID..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="neo-input pl-9 text-xs py-2 w-48 sm:w-64"
                />
              </div>

              <button
                onClick={handleOpenCreateUser}
                className="neo-pill-btn neo-pill-teal py-2 px-4 text-xs"
              >
                <UserPlus className="w-4 h-4" />
                CREATE USER
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] font-black uppercase bg-black text-white">
                <tr>
                  <th className="p-3">User ID</th>
                  <th className="p-3">Full Name</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Designation</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Joined</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/20">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="font-bold hover:bg-slate-100 dark:hover:bg-slate-800">
                    <td className="p-3 font-mono font-black text-[#3b82f6]">{u.userId}</td>
                    <td className="p-3 font-black text-black dark:text-white flex items-center gap-2">
                      {u.profilePhoto ? (
                        <img src={u.profilePhoto} alt={u.fullName} className="w-6 h-6 rounded-full border border-black object-cover" />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center font-black text-[10px]">
                          {u.fullName.charAt(0)}
                        </div>
                      )}
                      {u.fullName}
                      {u.role === 'admin' && (
                        <span className="px-1.5 py-0.5 border border-black rounded bg-amber-300 text-black text-[9px] font-black">
                          ADMIN
                        </span>
                      )}
                    </td>
                    <td className="p-3">{u.department}</td>
                    <td className="p-3">{u.designation}</td>
                    <td className="p-3 font-mono">{u.phone}</td>
                    <td className="p-3 font-mono">{u.dateJoined}</td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-1 rounded-md border border-black text-[10px] font-black uppercase ${
                          u.status === 'Active'
                            ? 'bg-emerald-400 text-black'
                            : 'bg-rose-400 text-black'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className="p-1 rounded-md border border-black bg-white hover:bg-slate-200 text-black font-black"
                          title={u.status === 'Active' ? 'Disable User' : 'Activate User'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleOpenEditUser(u)}
                          className="p-1 rounded-md border border-black bg-white hover:bg-slate-200 text-black font-black"
                          title="Edit User Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="p-1 rounded-md border border-black bg-rose-400 text-black font-black"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ATTENDANCE LOGS */}
      {activeTab === 'attendance' && (
        <div className="neo-box p-6 space-y-6 bg-white dark:bg-slate-900">
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-black text-lg uppercase text-black dark:text-white">
                  SEARCHABLE ATTENDANCE RECORDS
                </h3>
                <p className="text-xs font-mono font-bold text-slate-500">
                  Matching records: <strong className="text-black dark:text-white">{filteredAttendance.length}</strong>
                </p>
              </div>

              {/* Export Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => exportToCSV(filteredAttendance)}
                  className="neo-pill-btn text-xs py-1.5 px-3 bg-white text-black"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
                <button
                  onClick={() => exportToExcel(filteredAttendance)}
                  className="neo-pill-btn text-xs py-1.5 px-3 bg-emerald-400 text-black"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> EXCEL
                </button>
                <button
                  onClick={() => exportToPDF(filteredAttendance)}
                  className="neo-pill-btn text-xs py-1.5 px-3 bg-rose-400 text-black"
                >
                  <FileText className="w-3.5 h-3.5" /> PDF
                </button>
                <button
                  onClick={() => printAttendanceRecords(filteredAttendance)}
                  className="neo-pill-btn text-xs py-1.5 px-3 bg-black text-white"
                >
                  <Printer className="w-3.5 h-3.5" /> PRINT
                </button>
              </div>
            </div>

            {/* Filters Toolbar */}
            <div className="neo-box p-4 bg-slate-50 dark:bg-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Search</label>
                <input
                  type="text"
                  placeholder="Name, ID..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="neo-input py-1 text-xs w-full"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Department</label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => { setSelectedDepartment(e.target.value); setCurrentPage(1); }}
                  className="neo-input py-1 text-xs w-full font-bold"
                >
                  <option value="All">All Departments</option>
                  {Array.from(new Set(attendanceList.map(a => a.department))).map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
                  className="neo-input py-1 text-xs w-full font-bold"
                >
                  <option value="All">All Statuses</option>
                  <option value="Checked In">Checked In</option>
                  <option value="Checked Out">Checked Out</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDateFilter}
                  onChange={(e) => { setStartDateFilter(e.target.value); setCurrentPage(1); }}
                  className="neo-input py-1 text-xs w-full font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDateFilter}
                  onChange={(e) => { setEndDateFilter(e.target.value); setCurrentPage(1); }}
                  className="neo-input py-1 text-xs w-full font-mono font-bold"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] font-black uppercase bg-black text-white">
                <tr>
                  <th className="p-3">User ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Check-In</th>
                  <th className="p-3">Check-Out</th>
                  <th className="p-3">Total Hours</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/20">
                {paginatedAttendance.map(r => (
                  <tr key={r.id} className="font-bold hover:bg-slate-100 dark:hover:bg-slate-800">
                    <td className="p-3 font-mono font-black text-[#3b82f6]">{r.userId}</td>
                    <td className="p-3 font-black text-black dark:text-white">{r.name}</td>
                    <td className="p-3">{r.department}</td>
                    <td className="p-3 font-mono">{r.date}</td>
                    <td className="p-3 font-mono text-[#3b82f6]">{r.checkInTime}</td>
                    <td className="p-3 font-mono text-emerald-600">{r.checkOutTime || '-'}</td>
                    <td className="p-3 font-mono font-black">
                      {r.totalWorkingHours ? `${r.totalWorkingHours.toFixed(1)} hrs` : '-'}
                    </td>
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
                    <td className="p-3 text-right">
                      <button
                        onClick={() => { setSelectedDetailRecord(r); setIsDetailModalOpen(true); }}
                        className="neo-pill-btn py-1 px-2.5 text-[10px] bg-white text-black ml-auto"
                      >
                        <Eye className="w-3 h-3" /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-4 border-t-[2.5px] border-black text-xs font-mono font-bold">
            <span>Page {currentPage} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="neo-pill-btn py-1 px-3 text-xs disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="neo-pill-btn py-1 px-3 text-xs disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: CUSTOM REPORTS GENERATOR */}
      {activeTab === 'reports' && (
        <div className="neo-box p-6 space-y-6 bg-white dark:bg-slate-900">
          <div>
            <h3 className="font-black text-lg uppercase text-black dark:text-white">
              CUSTOM REPORT GENERATOR
            </h3>
            <p className="text-xs font-mono font-bold text-slate-500">
              Generate and export attendance reports by user, department, or date range.
            </p>
          </div>

          <div className="neo-box p-6 bg-slate-50 dark:bg-slate-800 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Target User</label>
                <select
                  value={reportUser}
                  onChange={(e) => setReportUser(e.target.value)}
                  className="neo-input text-xs w-full"
                >
                  <option value="All">All Foundation Users</option>
                  {usersList.map(u => (
                    <option key={u.userId} value={u.userId}>{u.userId} - {u.fullName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Target Department</label>
                <select
                  value={reportDept}
                  onChange={(e) => setReportDept(e.target.value)}
                  className="neo-input text-xs w-full"
                >
                  <option value="All">All Departments</option>
                  {Array.from(new Set(usersList.map(u => u.department))).map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Time Period</label>
                <select
                  value={reportRange}
                  onChange={(e) => setReportRange(e.target.value)}
                  className="neo-input text-xs w-full"
                >
                  <option value="day">Today</option>
                  <option value="week">Past 7 Days</option>
                  <option value="month">Past 30 Days</option>
                  <option value="custom">Custom Date Range</option>
                </select>
              </div>
            </div>

            {reportRange === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 font-bold">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={reportCustomStart}
                    onChange={(e) => setReportCustomStart(e.target.value)}
                    className="neo-input text-xs w-full font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 mb-1">End Date</label>
                  <input
                    type="date"
                    value={reportCustomEnd}
                    onChange={(e) => setReportCustomEnd(e.target.value)}
                    className="neo-input text-xs w-full font-mono"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t-[2.5px] border-black">
              <span className="text-xs font-mono font-bold">
                Matching Records: <strong className="text-black dark:text-white">{generatedReportRecords.length}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportToCSV(generatedReportRecords, 'custom_report.csv')}
                  className="neo-pill-btn text-xs py-2 px-4 bg-white text-black"
                >
                  <Download className="w-4 h-4" /> CSV Report
                </button>
                <button
                  onClick={() => exportToExcel(generatedReportRecords, 'custom_report.xlsx')}
                  className="neo-pill-btn text-xs py-2 px-4 bg-emerald-400 text-black"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Excel Report
                </button>
                <button
                  onClick={() => exportToPDF(generatedReportRecords, 'custom_report.pdf', 'Custom Attendance Report')}
                  className="neo-pill-btn text-xs py-2 px-4 bg-rose-400 text-black"
                >
                  <FileText className="w-4 h-4" /> PDF Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <UserManagementModal
        userToEdit={userToEdit}
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSuccess={loadData}
      />

      <AttendanceDetailModal
        record={selectedDetailRecord}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />

    </div>
  );
};
