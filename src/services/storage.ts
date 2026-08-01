import type { User, AttendanceRecord, AdminStats, AttendanceFilterOptions } from '../types/attendance';
import { getSupabaseClient, isSupabaseConnected } from './supabase';

const USERS_STORAGE_KEY = 'blf_attendance_users_clean_v3';
const ATTENDANCE_STORAGE_KEY = 'blf_attendance_records_clean_v3';

// Minimal Default Admin Account if starting fresh locally
const DEFAULT_INITIAL_ADMIN: User = {
  id: 'usr-admin',
  userId: 'BLF-ADMIN',
  fullName: 'Dr. Sunita Sharma',
  phone: '+91 98765 43210',
  department: 'Management',
  designation: 'Executive Director',
  address: 'Vasant Kunj, New Delhi',
  dateJoined: '2023-01-01',
  status: 'Active',
  role: 'admin',
  profilePhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  createdAt: new Date().toISOString()
};

function initializeLocalBackup() {
  if (!localStorage.getItem(USERS_STORAGE_KEY)) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([DEFAULT_INITIAL_ADMIN]));
  }
  if (!localStorage.getItem(ATTENDANCE_STORAGE_KEY)) {
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify([]));
  }
}

// User Mapper Helpers
function mapUserFromDb(row: any): User {
  return {
    id: row.id,
    userId: row.user_id || row.userId,
    fullName: row.full_name || row.fullName,
    phone: row.phone,
    department: row.department,
    designation: row.designation,
    address: row.address || '',
    dateJoined: row.date_joined || row.dateJoined,
    status: row.status || 'Active',
    role: row.role || 'user',
    profilePhoto: row.profile_photo || row.profilePhoto || '',
    createdAt: row.created_at || row.createdAt || new Date().toISOString()
  };
}

function mapUserToDb(user: any) {
  return {
    user_id: user.userId,
    full_name: user.fullName,
    phone: user.phone,
    department: user.department,
    designation: user.designation,
    address: user.address,
    date_joined: user.dateJoined,
    status: user.status,
    role: user.role,
    profile_photo: user.profilePhoto
  };
}

// Attendance Mapper Helpers
function mapAttendanceFromDb(row: any): AttendanceRecord {
  return {
    id: row.id,
    attendanceId: row.attendance_id || row.attendanceId,
    userId: row.user_id || row.userId,
    name: row.name,
    department: row.department,
    date: row.date,
    checkInTime: row.check_in_time || row.checkInTime,
    checkOutTime: row.check_out_time || row.checkOutTime,
    totalWorkingHours: row.total_working_hours !== undefined ? Number(row.total_working_hours) : row.totalWorkingHours,
    workCategory: row.work_category || row.workCategory,
    workDescription: row.work_description || row.workDescription,
    workCompleted: row.work_completed || row.workCompleted,
    tasksPerformed: row.tasks_performed || row.tasksPerformed,
    projectName: row.project_name || row.projectName,
    remarks: row.remarks,
    checkInGps: typeof row.check_in_gps === 'string' ? JSON.parse(row.check_in_gps) : (row.check_in_gps || row.checkInGps),
    checkOutGps: typeof row.check_out_gps === 'string' ? JSON.parse(row.check_out_gps) : (row.check_out_gps || row.checkOutGps),
    checkInAddress: row.check_in_address || row.checkInAddress,
    checkOutAddress: row.check_out_address || row.checkOutAddress,
    deviceInfo: row.device_info || row.deviceInfo,
    status: row.status
  };
}

function mapAttendanceToDb(att: AttendanceRecord) {
  return {
    attendance_id: att.attendanceId,
    user_id: att.userId,
    name: att.name,
    department: att.department,
    date: att.date,
    check_in_time: att.checkInTime,
    check_out_time: att.checkOutTime || null,
    total_working_hours: att.totalWorkingHours || null,
    work_category: att.workCategory,
    work_description: att.workDescription,
    work_completed: att.workCompleted || null,
    tasks_performed: att.tasksPerformed || null,
    project_name: att.projectName || null,
    remarks: att.remarks || null,
    check_in_gps: att.checkInGps,
    check_out_gps: att.checkOutGps || null,
    check_in_address: att.checkInAddress,
    check_out_address: att.checkOutAddress || null,
    device_info: att.deviceInfo,
    status: att.status
  };
}

// User CRUD Operations
export async function getUsers(): Promise<User[]> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client.from('users').select('*').order('user_id');
      if (!error && data) {
        return data.map(mapUserFromDb);
      }
      if (error) console.warn('Supabase getUsers error:', error.message);
    } catch (e) {
      console.warn('Supabase fetch exception:', e);
    }
  }

  initializeLocalBackup();
  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  return raw ? JSON.parse(raw) : [DEFAULT_INITIAL_ADMIN];
}

export async function getUserById(userId: string): Promise<User | null> {
  const trimmed = userId.trim().toUpperCase();
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('users')
        .select('*')
        .eq('user_id', trimmed)
        .maybeSingle();

      if (!error && data) {
        return mapUserFromDb(data);
      }
    } catch {
      // Fallback
    }
  }

  const users = await getUsers();
  return users.find(u => u.userId.toUpperCase() === trimmed) || null;
}

export async function createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  const trimmedUserId = userData.userId.trim().toUpperCase();
  const existing = await getUserById(trimmedUserId);
  if (existing) {
    throw new Error(`User ID '${trimmedUserId}' is already registered. Please choose a unique ID.`);
  }

  const newUser: User = {
    ...userData,
    id: `usr-${Date.now()}`,
    userId: trimmedUserId,
    createdAt: new Date().toISOString()
  };

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client.from('users').insert([mapUserToDb(newUser)]).select().single();
      if (error) throw new Error(error.message);
      if (data) return mapUserFromDb(data);
    } catch (e: any) {
      throw new Error(e.message || 'Supabase creation error');
    }
  }

  const users = await getUsers();
  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  return newUser;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const dbUpdates: any = {};
      if (updates.fullName) dbUpdates.full_name = updates.fullName;
      if (updates.phone) dbUpdates.phone = updates.phone;
      if (updates.department) dbUpdates.department = updates.department;
      if (updates.designation) dbUpdates.designation = updates.designation;
      if (updates.address) dbUpdates.address = updates.address;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.role) dbUpdates.role = updates.role;
      if (updates.profilePhoto) dbUpdates.profile_photo = updates.profilePhoto;

      const { data, error } = await client
        .from('users')
        .update(dbUpdates)
        .or(`id.eq.${id},user_id.eq.${id}`)
        .select()
        .single();

      if (!error && data) return mapUserFromDb(data);
    } catch {
      // Fallback
    }
  }

  const users = await getUsers();
  const index = users.findIndex(u => u.id === id || u.userId === id);
  if (index === -1) throw new Error('User not found');

  const updated = { ...users[index], ...updates };
  users[index] = updated;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  return updated;
}

export async function deleteUser(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('users').delete().or(`id.eq.${id},user_id.eq.${id}`);
    } catch (e) {
      console.warn('Supabase delete error:', e);
    }
  }

  const users = await getUsers();
  const filtered = users.filter(u => u.id !== id && u.userId !== id);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(filtered));
}

// Attendance Operations
export async function getAttendanceRecords(filterOptions?: AttendanceFilterOptions): Promise<AttendanceRecord[]> {
  let records: AttendanceRecord[] = [];
  const client = getSupabaseClient();

  if (client) {
    try {
      const { data, error } = await client
        .from('attendance')
        .select('*')
        .order('date', { ascending: false });

      if (!error && data) {
        records = data.map(mapAttendanceFromDb);
      }
    } catch {
      // Fallback
    }
  }

  if (!isSupabaseConnected() || records.length === 0) {
    initializeLocalBackup();
    const raw = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (raw) records = JSON.parse(raw);
  }

  if (!filterOptions) return records;

  let filtered = [...records];

  if (filterOptions.searchQuery) {
    const q = filterOptions.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      r =>
        r.name.toLowerCase().includes(q) ||
        r.userId.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.workCategory.toLowerCase().includes(q) ||
        r.workDescription.toLowerCase().includes(q)
    );
  }

  if (filterOptions.department && filterOptions.department !== 'All') {
    filtered = filtered.filter(r => r.department === filterOptions.department);
  }

  if (filterOptions.status && filterOptions.status !== 'All') {
    filtered = filtered.filter(r => r.status === filterOptions.status);
  }

  if (filterOptions.userId) {
    filtered = filtered.filter(r => r.userId.toUpperCase() === filterOptions.userId?.toUpperCase());
  }

  if (filterOptions.startDate) {
    filtered = filtered.filter(r => r.date >= filterOptions.startDate!);
  }

  if (filterOptions.endDate) {
    filtered = filtered.filter(r => r.date <= filterOptions.endDate!);
  }

  return filtered;
}

export async function getTodayAttendanceByUser(userId: string): Promise<AttendanceRecord | null> {
  const today = new Date().toISOString().split('T')[0];
  const records = await getAttendanceRecords({ userId, startDate: today, endDate: today });
  return records.length > 0 ? records[0] : null;
}

export async function createCheckIn(record: Omit<AttendanceRecord, 'id' | 'attendanceId' | 'status'>): Promise<AttendanceRecord> {
  const today = new Date().toISOString().split('T')[0];
  const existingToday = await getTodayAttendanceByUser(record.userId);
  
  if (existingToday) {
    throw new Error(`User ${record.userId} has already checked in today (${today}). Duplicate check-in prevented.`);
  }

  const attId = `ATT-${today.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;
  const newRecord: AttendanceRecord = {
    ...record,
    id: `att-${Date.now()}`,
    attendanceId: attId,
    status: 'Checked In'
  };

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('attendance')
        .insert([mapAttendanceToDb(newRecord)])
        .select()
        .single();

      if (!error && data) return mapAttendanceFromDb(data);
    } catch (e: any) {
      console.warn('Supabase check-in error:', e);
    }
  }

  const records = await getAttendanceRecords();
  records.unshift(newRecord);
  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(records));
  return newRecord;
}

export async function createCheckOut(
  attendanceId: string,
  checkOutData: {
    checkOutTime: string;
    totalWorkingHours: number;
    workCompleted: string;
    tasksPerformed?: string;
    remarks?: string;
    checkOutGps?: { latitude: number; longitude: number };
    checkOutAddress?: string;
  }
): Promise<AttendanceRecord> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const dbUpdates = {
        check_out_time: checkOutData.checkOutTime,
        total_working_hours: checkOutData.totalWorkingHours,
        work_completed: checkOutData.workCompleted,
        tasks_performed: checkOutData.tasksPerformed || null,
        remarks: checkOutData.remarks || null,
        check_out_gps: checkOutData.checkOutGps || null,
        check_out_address: checkOutData.checkOutAddress || null,
        status: 'Checked Out'
      };

      const { data, error } = await client
        .from('attendance')
        .update(dbUpdates)
        .or(`attendance_id.eq.${attendanceId},id.eq.${attendanceId}`)
        .select()
        .single();

      if (!error && data) return mapAttendanceFromDb(data);
    } catch {
      // Fallback
    }
  }

  const records = await getAttendanceRecords();
  const index = records.findIndex(r => r.id === attendanceId || r.attendanceId === attendanceId);

  if (index === -1) {
    throw new Error('Attendance record not found for check-out');
  }

  const updatedRecord: AttendanceRecord = {
    ...records[index],
    ...checkOutData,
    status: 'Checked Out'
  };

  records[index] = updatedRecord;
  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(records));
  return updatedRecord;
}

export async function getAdminStats(): Promise<AdminStats> {
  const users = await getUsers();
  const records = await getAttendanceRecords();
  const today = new Date().toISOString().split('T')[0];

  const todayRecords = records.filter(r => r.date === today);
  const presentToday = todayRecords.length;
  const currentlyWorking = todayRecords.filter(r => r.status === 'Checked In').length;
  const checkedOutToday = todayRecords.filter(r => r.status === 'Checked Out').length;

  const completedRecordsWithHours = records.filter(r => r.totalWorkingHours && r.totalWorkingHours > 0);
  const totalHours = completedRecordsWithHours.reduce((acc, curr) => acc + (curr.totalWorkingHours || 0), 0);
  const averageWorkingHours = completedRecordsWithHours.length > 0 ? Number((totalHours / completedRecordsWithHours.length).toFixed(2)) : 8.0;

  return {
    totalUsers: users.length,
    presentToday,
    currentlyWorking,
    checkedOutToday,
    totalAttendanceToday: todayRecords.length,
    averageWorkingHours
  };
}
