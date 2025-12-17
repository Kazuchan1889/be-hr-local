# 🏗️ Backend Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Your Backend (Node.js)                   │
│                                                               │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   Express    │───▶│  Sequelize   │───▶│   Supabase   │  │
│  │   REST API   │    │     ORM      │    │  PostgreSQL  │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│         │                                         ▲          │
│         │                                         │          │
│         ▼                                         │          │
│  ┌──────────────┐                                │          │
│  │  Supabase    │                                │          │
│  │   Client     │────────────────────────────────┘          │
│  │  (Optional)  │                                            │
│  └──────────────┘                                            │
│                                                               │
│  Port: 4000                                                  │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/HTTPS
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase Cloud                            │
│                                                               │
│  ┌──────────────────┐        ┌──────────────────┐          │
│  │   PostgreSQL     │        │   REST API       │          │
│  │   Database       │◀───────│   Service        │          │
│  │                  │        │                  │          │
│  │  - Direct: 5432  │        │  Auth, Storage   │          │
│  │  - Pooler: 6543  │        │  Realtime, etc   │          │
│  └──────────────────┘        └──────────────────┘          │
│                                                               │
│  Project: aumrfaqjtaqmvmsuutoo                               │
│  Region: [Your Region]                                       │
└─────────────────────────────────────────────────────────────┘
```

## Connection Flow

### Current Setup (After Configuration)

```
Your App (Backend)
       │
       │ Uses Sequelize + PostgreSQL Driver
       │
       ▼
┌──────────────────────────────────────────────┐
│  Connection Pooling URL                       │
│  postgresql://postgres.xxx:[PWD]@            │
│  aws-0-xxx.pooler.supabase.com:6543/postgres │
└──────────────────────────────────────────────┘
       │
       │ SSL Connection
       │
       ▼
┌──────────────────────────────────────────────┐
│  Supabase Connection Pooler                  │
│  - Manages multiple connections              │
│  - Optimized for serverless                  │
│  - Port: 6543 (Transaction Mode)             │
└──────────────────────────────────────────────┘
       │
       │
       ▼
┌──────────────────────────────────────────────┐
│  Supabase PostgreSQL Database                │
│  - Your actual database                      │
│  - Contains all tables                       │
│  - Managed by Supabase                       │
└──────────────────────────────────────────────┘
```

## Database Tables Structure

```
┌─────────────────────────────────────────────────────┐
│                  Supabase Database                   │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Core Tables:                                        │
│  ├─ users                  (Authentication & Profile)│
│  ├─ settings              (App Configuration)       │
│  └─ notifications         (System Alerts)           │
│                                                      │
│  Attendance System:                                  │
│  ├─ attendances           (Check-in/out Records)    │
│  ├─ attendance_status_requests (Corrections)        │
│  └─ device_scan_records   (Device Logs)             │
│                                                      │
│  Leave Management:                                   │
│  └─ leave_requests        (Time-off Requests)       │
│                                                      │
│  Reports:                                            │
│  ├─ daily_reports         (Daily Work Reports)      │
│  └─ daily_report_edit_requests (Edit Requests)      │
│                                                      │
│  User Settings:                                      │
│  ├─ payroll_settings      (Salary & Deductions)     │
│  ├─ user_holiday_settings (Custom Holidays)         │
│  └─ user_time_settings    (Work Hours)              │
│                                                      │
└─────────────────────────────────────────────────────┘
```

## API Endpoints Structure

```
Base URL: http://localhost:4000/api

Authentication:
├─ POST   /auth/login
├─ POST   /auth/register
└─ POST   /auth/refresh

Users:
├─ GET    /users
├─ GET    /users/:id
├─ POST   /users
├─ PUT    /users/:id
└─ DELETE /users/:id

Attendance:
├─ POST   /attendance/checkin
├─ POST   /attendance/checkout
├─ POST   /attendance/break-start
├─ POST   /attendance/break-end
├─ GET    /attendance/today
└─ GET    /attendance/history

Leave Requests:
├─ POST   /leave-requests
├─ GET    /leave-requests
├─ PUT    /leave-requests/:id/approve
└─ PUT    /leave-requests/:id/reject

Daily Reports:
├─ POST   /reports
├─ GET    /reports
├─ PUT    /reports/:id
└─ DELETE /reports/:id

Settings:
├─ GET    /settings
└─ PUT    /settings

And more...
```

## Technology Stack

```
┌─────────────────────────────────────────────┐
│  Backend Stack                               │
├─────────────────────────────────────────────┤
│                                              │
│  Runtime:      Node.js v18+                 │
│  Framework:    Express.js                   │
│  ORM:          Sequelize                    │
│  Database:     PostgreSQL (Supabase)        │
│  Auth:         JWT (jsonwebtoken)           │
│  Password:     bcryptjs                     │
│  File Upload:  Multer (built-in)            │
│  CORS:         cors                         │
│  Environment:  dotenv                       │
│                                              │
│  Optional:                                   │
│  Supabase SDK: @supabase/supabase-js        │
│                                              │
└─────────────────────────────────────────────┘
```

## Data Flow Example: Check-in

```
1. User Request
   └─▶ POST /api/attendance/checkin
       Body: { userId, location, photo }

2. Express Middleware
   └─▶ CORS → Body Parser → JWT Verify

3. Controller
   └─▶ AttendanceController.checkIn()

4. Business Logic
   ├─▶ Validate user exists
   ├─▶ Check if already checked in today
   ├─▶ Calculate status (onTime/late/early)
   └─▶ Upload photo to uploads/

5. Database (Sequelize)
   └─▶ INSERT INTO attendances (...)

6. Supabase PostgreSQL
   └─▶ Store record

7. Response
   └─▶ 200 OK
       { success: true, data: {...} }
```

## File Structure

```
BE/
├─ config/
│  ├─ database.js              # Main DB config
│  ├─ database-supabase.js     # Enhanced Supabase config
│  └─ supabase-client.js       # Supabase JS client
│
├─ models/                     # Sequelize models
│  ├─ index.js
│  ├─ user.js
│  ├─ attendance.js
│  ├─ leaverequest.js
│  └─ ...
│
├─ controllers/                # Business logic
│  ├─ authController.js
│  ├─ userController.js
│  ├─ attendanceController.js
│  └─ ...
│
├─ routes/                     # API routes
│  ├─ index.js
│  ├─ auth.js
│  ├─ users.js
│  └─ ...
│
├─ middleware/                 # Custom middleware
│  ├─ auth.js                 # JWT verification
│  └─ ...
│
├─ uploads/                    # File storage
│
├─ server.js                  # Entry point
├─ migrate.js                 # Database migration
├─ .env                       # Environment variables
└─ package.json               # Dependencies
```

## Security Features

```
┌─────────────────────────────────────────┐
│  Security Layers                         │
├─────────────────────────────────────────┤
│                                          │
│  1. SSL/TLS                             │
│     └─▶ All Supabase connections       │
│                                          │
│  2. JWT Authentication                  │
│     └─▶ Token-based auth               │
│                                          │
│  3. Password Hashing                    │
│     └─▶ bcryptjs (10 rounds)           │
│                                          │
│  4. CORS                                │
│     └─▶ Restrict origins               │
│                                          │
│  5. Environment Variables               │
│     └─▶ Sensitive data in .env         │
│                                          │
│  6. Input Validation                    │
│     └─▶ Sequelize validators           │
│                                          │
└─────────────────────────────────────────┘
```

## Environment Variables

```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Database (Connection Pooling)
DATABASE_URL=postgresql://postgres.xxx:[PWD]@aws-0-xxx.pooler.supabase.com:6543/postgres

# OR Individual Components
DB_HOST=aws-0-xxx.pooler.supabase.com
DB_PORT=6543
DB_NAME=postgres
DB_USER=postgres.xxx
DB_PASS=your_password

# Server
PORT=4000

# Security
JWT_SECRET=your-secret-key
```

## Deployment Considerations

When deploying to production:

1. **Environment Variables**
   - Use secure secret management
   - Never commit `.env` to git
   - Use different keys for production

2. **Database**
   - Use connection pooling
   - Set proper timeout values
   - Monitor connection pool usage

3. **Security**
   - Change JWT_SECRET
   - Enable rate limiting
   - Add helmet.js for headers
   - Use HTTPS only

4. **Performance**
   - Enable caching
   - Optimize database queries
   - Use CDN for static files
   - Enable gzip compression

5. **Monitoring**
   - Set up error logging
   - Monitor database performance
   - Track API response times
   - Set up alerts

---

**This architecture is production-ready and scalable!** 🚀

