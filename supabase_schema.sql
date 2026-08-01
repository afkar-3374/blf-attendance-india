-- ====================================================================
-- SUPABASE SCHEMA FOR BETTER LIFE FOUNDATION INDIA ATTENDANCE SYSTEM
-- Copy & Run this SQL script in your Supabase SQL Editor
-- ====================================================================

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  department TEXT NOT NULL,
  designation TEXT NOT NULL,
  address TEXT DEFAULT '',
  date_joined DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  profile_photo TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Attendance Table
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  attendance_id TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  check_in_time TEXT NOT NULL,
  check_out_time TEXT,
  total_working_hours NUMERIC(5,2),
  work_category TEXT NOT NULL,
  work_description TEXT NOT NULL,
  work_completed TEXT,
  tasks_performed TEXT,
  project_name TEXT,
  remarks TEXT,
  check_in_gps JSONB,
  check_out_gps JSONB,
  check_in_address TEXT NOT NULL,
  check_out_address TEXT,
  device_info TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Checked In', 'Checked Out')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable Row Level Security (RLS) & Public Access Policies for Custom User ID Auth
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- Allow public read/write access for User ID based application workflow
CREATE POLICY "Allow public select users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Allow public insert users" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update users" ON public.users FOR UPDATE USING (true);
CREATE POLICY "Allow public delete users" ON public.users FOR DELETE USING (true);

CREATE POLICY "Allow public select attendance" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Allow public insert attendance" ON public.attendance FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update attendance" ON public.attendance FOR UPDATE USING (true);
CREATE POLICY "Allow public delete attendance" ON public.attendance FOR DELETE USING (true);

-- 4. Indexes for fast searching & filtering
CREATE INDEX IF NOT EXISTS idx_users_user_id ON public.users(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_user_id ON public.attendance(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_department ON public.attendance(department);

-- Optional: Insert Default Admin Account
INSERT INTO public.users (user_id, full_name, phone, department, designation, address, status, role)
VALUES ('BLF-ADMIN', 'Dr. Sunita Sharma', '+91 98765 43210', 'Management', 'Executive Director', 'Vasant Kunj, New Delhi', 'Active', 'admin')
ON CONFLICT (user_id) DO NOTHING;
