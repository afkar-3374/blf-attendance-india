import type { User, AttendanceRecord, AdminStats, AttendanceFilterOptions } from '../types/attendance';
import { getSupabaseClient } from './supabase';

const USERS_STORAGE_KEY = 'blf_attendance_users_v4';
const ATTENDANCE_STORAGE_KEY = 'blf_attendance_records_v4';

// Pre-seeded Foundation Staff Directory
const DEFAULT_SEED_USERS: User[] = [
  {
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
    createdAt: '2023-01-01T00:00:00.000Z'
  },
  {
    id: 'usr-101',
    userId: 'BLF101',
    fullName: 'Rajesh Sharma',
    phone: '+91 98123 45678',
    department: 'Rural Development',
    designation: 'Senior Field Officer',
    address: 'Sector 62, Noida, UP',
    dateJoined: '2023-03-15',
    status: 'Active',
    role: 'user',
    profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    createdAt: '2023-03-15T00:00:00.000Z'
  },
  {
    id: 'usr-102',
    userId: 'BLF102',
    fullName: 'Ananya Verma',
    phone: '+91 98987 65432',
    department: 'Women Empowerment',
    designation: 'Program Coordinator',
    address: 'Saket, New Delhi',
    dateJoined: '2023-06-01',
    status: 'Active',
    role: 'user',
    profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    createdAt: '2023-06-01T00:00:00.000Z'
  },
  {
    id: 'usr-103',
    userId: 'BLF103',
    fullName: 'Vikram Patel',
    phone: '+91 97111 22334',
    department: 'Healthcare',
    designation: 'Medical Field Inspector',
    address: 'Gurugram, Haryana',
    dateJoined: '2023-09-10',
    status: 'Active',
    role: 'user',
    profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    createdAt: '2023-09-10T00:00:00.000Z'
  }
];

function initializeLocalBackup(): void {
  if (!localStorage.getItem(USERS_STORAGE_KEY)) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_SEED_USERS));
  }
  if (!localStorage.getItem(ATTENDANCE_STORAGE_KEY)) {
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify([]));
  }
}

// User Row Mappers
function mapUserFromDb(row: any): User {
  return {
    id: String(row.id),
    userId: String(row.user_id || row.userId || '').toUpperCase(),
    fullName: String(row.full_name || row.fullName || ''),
    phone: String(row.phone || ''),
    department: String(row.department || 'Field Operations'),
    designation: String(row.designation || 'Staff'),
    address: String(row.address || ''),
    dateJoined: String(row.date_joined || row.dateJoined || new Date().toISOString().split('T')[0]),
    status: (row.status === 'Inactive' ? 'Inactive' : 'Active'),
    role: (row.role === 'admin' ? 'admin' : 'user'),
    profilePhoto: String(row.profile_photo || row.profilePhoto || ''),
    createdAt: String(row.created_at || row.createdAt || new Date().toISOString())
  };
}

function mapUserToDb(user: User) {
  return {
    user_id: user.userId.toUpperCase(),
    full_name: user.fullName,
    phone: user.phone,
    department: user.department,
    designation: user.designation,
    address: user.address || '',
    date_joined: user.dateJoined || new Date().toISOString().split('T')[0],
    status: user.status || 'Active',
    role: user.role || 'user',
    profile_photo: user.profilePhoto || ''
  };
}

// Attendance Row Mappers
function mapAttendanceFromDb(row: any): AttendanceRecord {
  let checkInGps = { latitude: 28.6139, longitude: 77.2090 };
  let checkOutGps: { latitude: number; longitude: number } | undefined = undefined;

  try {
    if (typeof row.check_in_gps === 'string') {
      checkInGps = JSON.parse(row.check_in_gps);
    } else if (row.check_in_gps && typeof row.check_in_gps === 'object') {
      checkInGps = row.check_in_gps;
    } else if (row.checkInGps) {
      checkInGps = row.checkInGps;
    }
  } catch {
    // fallback
  }

  try {
    if (typeof row.check_out_gps === 'string') {
      checkOutGps = JSON.parse(row.check_out_gps);
    } else if (row.check_out_gps && typeof row.check_out_gps === 'object') {
      checkOutGps = row.check_out_gps;
    } else if (row.checkOutGps) {
      checkOutGps = row.checkOutGps;
    }
  } catch {
    // fallback
  }

  return {
    id: String(row.id),
    attendanceId: String(row.attendance_id || row.attendanceId),
    userId: String(row.user_id || row.userId).toUpperCase(),
    name: String(row.name),
    department: String(row.department),
    date: String(row.date),
    checkInTime: String(row.check_in_time || row.checkInTime),
    checkOutTime: row.check_out_time || row.checkOutTime || undefined,
    totalWorkingHours: row.total_working_hours !== undefined && row.total_working_hours !== null 
      ? Number(row.total_working_hours) 
      : (row.totalWorkingHours ? Number(row.totalWorkingHours) : undefined),
    workCategory: String(row.work_category || row.workCategory || 'Field Work'),
    workDescription: String(row.work_description || row.workDescription || ''),
    workCompleted: row.work_completed || row.workCompleted || undefined,
    tasksPerformed: row.tasks_performed || row.tasksPerformed || undefined,
    projectName: row.project_name || row.projectName || undefined,
    remarks: row.remarks || undefined,
    checkInGps,
    checkOutGps,
    checkInAddress: String(row.check_in_address || row.checkInAddress || 'Recorded Location'),
    checkOutAddress: row.check_out_address || row.checkOutAddress || undefined,
    deviceInfo: String(row.device_info || row.deviceInfo || 'Web Browser'),
    status: row.status === 'Checked Out' ? 'Checked Out' : 'Checked In'
  };
}

function mapAttendanceToDb(att: AttendanceRecord) {
  return {
    attendance_id: att.attendanceId,
    user_id: att.userId.toUpperCase(),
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
  initializeLocalBackup();
  let localUsers: User[] = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');

  if (localUsers.length === 0) {
    localUsers = DEFAULT_SEED_USERS;
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(localUsers));
  }

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client.from('users').select('*').order('user_id');
      if (!error && data && data.length > 0) {
        const remoteUsers = data.map(mapUserFromDb);
        
        // Merge remote with local seed users if missing
        const mergedMap = new Map<string, User>();
        localUsers.forEach(u => mergedMap.set(u.userId.toUpperCase(), u));
        remoteUsers.forEach(u => mergedMap.set(u.userId.toUpperCase(), u));

        const merged = Array.from(mergedMap.values());
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn('Supabase getUsers exception, using local store:', e);
    }
  }

  return localUsers;
}

export async function getUserById(userId: string): Promise<User | null> {
  const trimmed = userId.trim().toUpperCase();
  const users = await getUsers();
  const localMatch = users.find(u => u.userId.toUpperCase() === trimmed);

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('users')
        .select('*')
        .eq('user_id', trimmed)
        .maybeSingle();

      if (!error && data) {
        const remoteUser = mapUserFromDb(data);
        // Sync local
        const index = users.findIndex(u => u.userId.toUpperCase() === trimmed);
        if (index >= 0) {
          users[index] = remoteUser;
        } else {
          users.push(remoteUser);
        }
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        return remoteUser;
      }
    } catch {
      // Fallback
    }
  }

  return localMatch || null;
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

  // Always save locally to ensure 100% data persistence
  const localUsers = await getUsers();
  localUsers.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(localUsers));

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client.from('users').insert([mapUserToDb(newUser)]).select().maybeSingle();
      if (!error && data) {
        return mapUserFromDb(data);
      }
      if (error) {
        console.warn('Supabase createUser warning:', error.message);
      }
    } catch (e: any) {
      console.warn('Supabase createUser exception:', e.message);
    }
  }

  return newUser;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  const users = await getUsers();
  const index = users.findIndex(u => u.id === id || u.userId.toUpperCase() === id.toUpperCase());
  if (index === -1) throw new Error('User not found');

  const updated: User = { ...users[index], ...updates };
  users[index] = updated;
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  const client = getSupabaseClient();
  if (client) {
    try {
      const dbUpdates: any = {};
      if (updates.fullName) dbUpdates.full_name = updates.fullName;
      if (updates.phone) dbUpdates.phone = updates.phone;
      if (updates.department) dbUpdates.department = updates.department;
      if (updates.designation) dbUpdates.designation = updates.designation;
      if (updates.address !== undefined) dbUpdates.address = updates.address;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.role) dbUpdates.role = updates.role;
      if (updates.profilePhoto !== undefined) dbUpdates.profile_photo = updates.profilePhoto;

      await client
        .from('users')
        .update(dbUpdates)
        .or(`id.eq.${id},user_id.eq.${updated.userId}`);
    } catch (e) {
      console.warn('Supabase updateUser error:', e);
    }
  }

  return updated;
}

export async function deleteUser(id: string): Promise<void> {
  const users = await getUsers();
  const filtered = users.filter(u => u.id !== id && u.userId.toUpperCase() !== id.toUpperCase());
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(filtered));

  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('users').delete().or(`id.eq.${id},user_id.eq.${id}`);
    } catch (e) {
      console.warn('Supabase deleteUser error:', e);
    }
  }
}

// Attendance Operations
export async function getAttendanceRecords(filterOptions?: AttendanceFilterOptions): Promise<AttendanceRecord[]> {
  initializeLocalBackup();
  let records: AttendanceRecord[] = JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY) || '[]');

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('attendance')
        .select('*')
        .order('date', { ascending: false });

      if (!error && data && data.length > 0) {
        const remoteRecords = data.map(mapAttendanceFromDb);
        
        // Merge remote with local
        const recordMap = new Map<string, AttendanceRecord>();
        records.forEach(r => recordMap.set(r.attendanceId, r));
        remoteRecords.forEach(r => recordMap.set(r.attendanceId, r));

        const merged = Array.from(recordMap.values()).sort((a, b) => (b.date > a.date ? 1 : -1));
        localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(merged));
        records = merged;
      }
    } catch (e) {
      console.warn('Supabase getAttendanceRecords exception:', e);
    }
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

  // Always save locally to ensure 100% data persistence
  const records = JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY) || '[]');
  records.unshift(newRecord);
  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(records));

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('attendance')
        .insert([mapAttendanceToDb(newRecord)])
        .select()
        .maybeSingle();

      if (!error && data) {
        return mapAttendanceFromDb(data);
      }
      if (error) {
        console.warn('Supabase createCheckIn error:', error.message);
      }
    } catch (e: any) {
      console.warn('Supabase check-in exception:', e.message);
    }
  }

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

      await client
        .from('attendance')
        .update(dbUpdates)
        .or(`attendance_id.eq.${attendanceId},id.eq.${attendanceId}`);
    } catch (e) {
      console.warn('Supabase check-out exception:', e);
    }
  }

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
