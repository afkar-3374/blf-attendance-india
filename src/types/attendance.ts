export type UserRole = 'admin' | 'user';
export type UserStatus = 'Active' | 'Inactive';
export type AttendanceStatus = 'Checked In' | 'Checked Out';

export interface User {
  id: string;
  userId: string; // e.g. BLF001, BLF002, BLF-ADMIN
  fullName: string;
  phone: string;
  department: string;
  designation: string;
  address: string;
  dateJoined: string;
  status: UserStatus;
  role: UserRole;
  profilePhoto?: string;
  createdAt: string;
}

export interface GpsLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface AttendanceRecord {
  id: string;
  attendanceId: string; // e.g. ATT-20260801-001
  userId: string;
  name: string;
  department: string;
  date: string; // YYYY-MM-DD
  checkInTime: string; // HH:mm:ss
  checkOutTime?: string; // HH:mm:ss
  totalWorkingHours?: number; // float hours (e.g., 7.5)
  workCategory: string;
  workDescription: string;
  workCompleted?: string;
  tasksPerformed?: string;
  projectName?: string;
  remarks?: string;
  checkInGps: GpsLocation;
  checkOutGps?: GpsLocation;
  checkInAddress: string;
  checkOutAddress?: string;
  deviceInfo: string;
  status: AttendanceStatus;
}

export interface AdminStats {
  totalUsers: number;
  presentToday: number;
  currentlyWorking: number;
  checkedOutToday: number;
  totalAttendanceToday: number;
  averageWorkingHours: number;
}

export interface DailyAttendanceChartData {
  date: string;
  presentCount: number;
  checkedOutCount: number;
}

export interface MonthlyAttendanceChartData {
  month: string;
  attendanceCount: number;
  totalHours: number;
}

export interface DepartmentAttendanceChartData {
  department: string;
  count: number;
}

export interface AttendanceFilterOptions {
  searchQuery?: string;
  department?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  userId?: string;
}
