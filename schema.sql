-- HRedia Database Schema for Supabase
-- Execute this in Supabase SQL Editor

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  email VARCHAR(255),
  "employeeId" VARCHAR(255),
  position VARCHAR(255),
  "employmentStatus" VARCHAR(50),
  "startDate" DATE,
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendances table
CREATE TABLE IF NOT EXISTS attendances (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  "checkIn" TIME,
  "checkOut" TIME,
  status VARCHAR(50) DEFAULT 'present',
  notes TEXT,
  "isLate" BOOLEAN DEFAULT false,
  "isEarlyLeave" BOOLEAN DEFAULT false,
  "workHours" DECIMAL(5,2),
  "overtimeHours" DECIMAL(5,2),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", date)
);

-- Leave Requests table
CREATE TABLE IF NOT EXISTS "leaveRequests" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  "startDate" DATE NOT NULL,
  "endDate" DATE NOT NULL,
  reason TEXT,
  type VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending',
  "approvedBy" INTEGER REFERENCES users(id),
  "approvedAt" TIMESTAMP,
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance Correction Requests table
CREATE TABLE IF NOT EXISTS "attendanceCorrectionRequests" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  "attendanceId" INTEGER REFERENCES attendances(id) ON DELETE CASCADE,
  "originalCheckIn" TIME,
  "originalCheckOut" TIME,
  "requestedCheckIn" TIME,
  "requestedCheckOut" TIME,
  reason TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  "approvedBy" INTEGER REFERENCES users(id),
  "approvedAt" TIMESTAMP,
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance Status Requests table
CREATE TABLE IF NOT EXISTS "attendanceStatusRequests" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  "requestedStatus" VARCHAR(50) NOT NULL,
  reason TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  "approvedBy" INTEGER REFERENCES users(id),
  "approvedAt" TIMESTAMP,
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Daily Reports table
CREATE TABLE IF NOT EXISTS "dailyReports" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  report TEXT NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", date)
);

-- Daily Report Edit Requests table
CREATE TABLE IF NOT EXISTS "dailyReportEditRequests" (
  id SERIAL PRIMARY KEY,
  "reportId" INTEGER REFERENCES "dailyReports"(id) ON DELETE CASCADE,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  "originalReport" TEXT,
  "requestedReport" TEXT NOT NULL,
  reason TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  "approvedBy" INTEGER REFERENCES users(id),
  "approvedAt" TIMESTAMP,
  "rejectionReason" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50),
  "isRead" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(255) UNIQUE NOT NULL,
  value TEXT,
  description TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Time Settings table
CREATE TABLE IF NOT EXISTS "userTimeSettings" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  "workStartTime" TIME NOT NULL DEFAULT '09:00:00',
  "workEndTime" TIME NOT NULL DEFAULT '17:00:00',
  "lateThreshold" INTEGER DEFAULT 15,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Holiday Settings table
CREATE TABLE IF NOT EXISTS "userHolidaySettings" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  description TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("userId", date)
);

-- Payroll Settings table
CREATE TABLE IF NOT EXISTS "payrollSettings" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  "baseSalary" DECIMAL(12,2),
  "hourlyRate" DECIMAL(10,2),
  "overtimeMultiplier" DECIMAL(5,2) DEFAULT 1.5,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Device Scan Records table
CREATE TABLE IF NOT EXISTS "deviceScanRecords" (
  id SERIAL PRIMARY KEY,
  "deviceId" VARCHAR(255),
  "userId" INTEGER REFERENCES users(id) ON DELETE CASCADE,
  "scanTime" TIMESTAMP NOT NULL,
  "scanType" VARCHAR(50),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO settings (key, value, description)
VALUES 
  ('work_start_time', '09:00', 'Default work start time'),
  ('work_end_time', '17:00', 'Default work end time'),
  ('late_threshold_minutes', '15', 'Minutes after work start time to be considered late')
ON CONFLICT (key) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_attendances_user_date ON attendances("userId", date);
CREATE INDEX IF NOT EXISTS idx_leave_requests_user ON "leaveRequests"("userId");
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications("userId");
CREATE INDEX IF NOT EXISTS idx_daily_reports_user_date ON "dailyReports"("userId", date);

