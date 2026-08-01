import type { User, AttendanceRecord, AdminStats, AttendanceFilterOptions } from '../types/attendance';
import { getSupabaseClient } from './supabase';

const USERS_STORAGE_KEY = 'blf_attendance_users_v6';
const ATTENDANCE_STORAGE_KEY = 'blf_attendance_records_v6';
const CLOUD_SYNC_URL = 'https://jsonblob.com/api/jsonBlob/019fbcaf-ca28-7ec2-87dd-298a18bf0d8b';

// Initial Mandatory Admin Account
const INITIAL_ADMIN_ONLY: User[] = [
  {
    id: 'usr-admin',
    userId: 'BLF-ADMIN',
    fullName: 'Executive Director (Admin)',
    phone: '+91 98765 43210',
    department: 'Management',
    designation: 'Executive Director',
    address: 'Better Life Foundation Head Office',
    dateJoined: '2023-01-01',
    status: 'Active',
    role: 'admin',
    profilePhoto: '',
    createdAt: '2023-01-01T00:00:00.000Z'
  }
];

function initializeLocalBackup(): void {
  if (!localStorage.getItem(USERS_STORAGE_KEY)) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_ADMIN_ONLY));
  }
  if (!localStorage.getItem(ATTENDANCE_STORAGE_KEY)) {
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify([]));
  }
}

// User Row Mappers
function mapUserFromDb(row: any): User {
  return {
    id: String(row.id || `usr-${Date.now()}`),
    userId: String(row.user_id || row.userId || '').toUpperCase(),
    fullName: String(row.full_name || row.fullName || ''),
    phone: String(row.phone || ''),
    department: String(row.department || 'Field Operations'),
    designation: String(row.designation || 'Staff'),
    address: String(row.address || ''),
    dateJoined: String(row.date_joined || row.dateJoined || new Date().toISOString().split('T')[0]),
    status: row.status === 'Inactive' ? 'Inactive' : 'Active',
    role: row.role === 'admin' ? 'admin' : 'user',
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

// Universal Cloud Sync Helper
async function syncFromCloudStore(): Promise<{ users: User[]; attendance: AttendanceRecord[] } | null> {
  try {
    const res = await fetch(CLOUD_SYNC_URL, {
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.users)) {
        return {
          users: data.users,
          attendance: Array.isArray(data.attendance) ? data.attendance : []
        };
      }
    }
  } catch (e) {
    console.warn('Cloud sync fetch exception:', e);
  }
  return null;
}

async function saveToCloudStore(users: User[], attendance: AttendanceRecord[]): Promise<void> {
  try {
    await fetch(CLOUD_SYNC_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ users, attendance })
    });
  } catch (e) {
    console.warn('Cloud sync update exception:', e);
  }
}

// User CRUD Operations
export async function getUsers(): Promise<User[]> {
  initializeLocalBackup();
  let localUsers: User[] = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');

  if (localUsers.length === 0) {
    localUsers = INITIAL_ADMIN_ONLY;
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(localUsers));
  }

  // 1. Try Cloud Sync
  const cloudData = await syncFromCloudStore();
  if (cloudData && cloudData.users.length > 0) {
    const userMap = new Map<string, User>();
    localUsers.forEach(u => userMap.set(u.userId.toUpperCase(), u));
    cloudData.users.forEach(u => userMap.set(u.userId.toUpperCase(), mapUserFromDb(u)));

    const merged = Array.from(userMap.values());
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(merged));
    localUsers = merged;
  }

  // 2. Try Supabase
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client.from('users').select('*').order('user_id');
      if (!error && data && data.length > 0) {
        const remoteUsers = data.map(mapUserFromDb);
        const mergedMap = new Map<string, User>();
        localUsers.forEach(u => mergedMap.set(u.userId.toUpperCase(), u));
        remoteUsers.forEach(u => mergedMap.set(u.userId.toUpperCase(), u));

        const merged = Array.from(mergedMap.values());
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    } catch (e) {
      console.warn('Supabase getUsers bypassed:', e);
    }
  }

  return localUsers;
}

export async function getUserById(userId: string): Promise<User | null> {
  const trimmed = userId.trim().toUpperCase();
  let users = await getUsers();
  let localMatch = users.find(u => u.userId.toUpperCase() === trimmed);

  if (!localMatch) {
    // Re-check Cloud Store
    const cloudData = await syncFromCloudStore();
    if (cloudData) {
      const cloudMatch = cloudData.users.find(u => u.userId.toUpperCase() === trimmed);
      if (cloudMatch) {
        const mapped = mapUserFromDb(cloudMatch);
        users.push(mapped);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        return mapped;
      }
    }
  }

  if (localMatch) {
    return localMatch;
  }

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
        users.push(remoteUser);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        return remoteUser;
      }
    } catch {
      // Fallback cleanly
    }
  }

  return null;
}

export async function createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  const trimmedUserId = userData.userId.trim().toUpperCase();
  const existing = await getUserById(trimmedUserId);
  if (existing) {
    throw new Error(`User ID '${trimmedUserId}' is already registered. Please enter a unique ID.`);
  }

  const newUser: User = {
    ...userData,
    id: `usr-${Date.now()}`,
    userId: trimmedUserId,
    createdAt: new Date().toISOString()
  };

  // 1. Save Locally
  const localUsers = await getUsers();
  localUsers.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(localUsers));

  const localRecords = JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY) || '[]');

  // 2. Save to Universal Cloud Sync Store so phone & laptop sync instantly
  saveToCloudStore(localUsers, localRecords);

  // 3. Silent sync to Supabase
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('users')
        .insert([mapUserToDb(newUser)])
        .select()
        .maybeSingle();

      if (!error && data) {
        const synced = mapUserFromDb(data);
        const idx = localUsers.findIndex(u => u.userId.toUpperCase() === trimmedUserId);
        if (idx >= 0) {
          localUsers[idx] = synced;
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(localUsers));
          saveToCloudStore(localUsers, localRecords);
        }
        return synced;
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

  const localRecords = JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY) || '[]');
  saveToCloudStore(users, localRecords);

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

  const localRecords = JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY) || '[]');
  saveToCloudStore(filtered, localRecords);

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

  // 1. Try Cloud Sync
  const cloudData = await syncFromCloudStore();
  if (cloudData && cloudData.attendance.length > 0) {
    const recordMap = new Map<string, AttendanceRecord>();
    records.forEach(r => recordMap.set(r.attendanceId, r));
    cloudData.attendance.forEach(r => recordMap.set(r.attendanceId, mapAttendanceFromDb(r)));

    const merged = Array.from(recordMap.values()).sort((a, b) => (b.date > a.date ? 1 : -1));
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(merged));
    records = merged;
  }

  // 2. Try Supabase
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('attendance')
        .select('*')
        .order('date', { ascending: false });

      if (!error && data && data.length > 0) {
        const remoteRecords = data.map(mapAttendanceFromDb);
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

  // 1. Save Locally
  const records = JSON.parse(localStorage.getItem(ATTENDANCE_STORAGE_KEY) || '[]');
  records.unshift(newRecord);
  localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(records));

  // 2. Save to Cloud Sync Store
  const localUsers = await getUsers();
  saveToCloudStore(localUsers, records);

  // 3. Sync to Supabase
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

  const localUsers = await getUsers();
  saveToCloudStore(localUsers, records);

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
