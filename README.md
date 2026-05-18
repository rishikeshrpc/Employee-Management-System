# Employee Management System (EMS) 
Hosuly assigmnment

A full-stack, production-ready Employee Management System with Role-Based Access Control, Attendance tracking via GPS and Selfie, Leave management, and Expense management.

## Tech Stack
- **Frontend**: React (Vite), React Router v6, TailwindCSS, React Hook Form, Zod, Recharts, Axios, Lucide React
- **Backend**: Node.js, Express, Sequelize ORM, MySQL
- **Cloud/Storage**: Cloudinary (for selfies and receipts)
- **Deployment**: Railway (Backend & DB), Vercel (Frontend)

## Modules Included
1. **Attendance Management**: Selfie capture, GPS location validation via Haversine formula, daily check-in/out, working hours calculation.
2. **Leave Management**: Leave types, yearly balances, approval workflow.
3. **Expense Management**: Categorized expenses, receipt uploads, approval workflow.
4. **Role-Based Access Control**: Super Admin, HR Manager, Department Manager, Employee.

## Local Setup Instructions

1. **Clone the repository**
2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Configure your .env variables (DB, Cloudinary, Email, etc.)
   npm run seed  # Seed the initial DB
   npm run dev   # Start the backend on port 5000
   ```
3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   # Set VITE_API_BASE_URL=http://localhost:5000/api
   npm run dev   # Start frontend on port 5173
   ```

## Default Login Credentials
- **Email**: `admin@company.com`
- **Password**: `Admin@123`

## Railway Deployment
1. Connect the repository to Railway.
2. Add a MySQL plugin in your Railway project.
3. Railway automatically detects `railway.json` in the `backend/` directory to configure the builder and start command.
4. Set up the Environment Variables from your local `.env`.
5. Run the `schema.sql` manually via your DB client to create tables, or let `sequelize.sync()` automatically create them based on the model definitions.

## Vercel Deployment
1. Connect the repository to Vercel.
2. Ensure the framework preset is Vite.
3. Set the Environment Variable `VITE_API_BASE_URL` to your Railway app's backend URL.

## API Documentation

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | No | Login and get JWT |
| POST | `/api/auth/refresh` | No | Refresh JWT token using cookie |
| GET | `/api/auth/me` | Yes | Get currently logged-in user profile |
| POST | `/api/attendance/check-in` | Yes | Mark attendance (requires location & selfie) |
| POST | `/api/attendance/check-out` | Yes | Mark check-out (calculates hours worked) |
| GET | `/api/leaves/balance` | Yes | Get current user's leave balance |
| POST | `/api/expenses` | Yes | Submit new expense (draft or pending) |
| GET | `/api/users` | Yes (Admin) | List all users |

## Database Schema (ERD Overview)
- **Roles & Permissions**: Fine-grained access using a JSON permissions object.
- **Departments**: Have assigned head users and GPS coordinates for attendance radius checks.
- **Users**: Employees linked to roles and departments.
- **Attendance**: Stores daily check-in/out times, GPS coordinates, and selfie URLs.
- **Leaves & Balances**: Leaves deduplicated from fixed yearly balances based on `LeaveTypes`.
- **Expenses**: Bound to predefined limits set by `ExpenseCategories`.
