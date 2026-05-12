-- ============================================================
-- EMS (Employee Management System) - Full Railway MySQL Schema
-- Run this entire script in Railway's MySQL query editor
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ────────────────────────────────────────────────────────────
-- Drop tables in reverse dependency order (safe re-run)
-- ────────────────────────────────────────────────────────────
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS expense_categories;
DROP TABLE IF EXISTS leaves;
DROP TABLE IF EXISTS leave_balances;
DROP TABLE IF EXISTS leave_types;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS roles;

SET FOREIGN_KEY_CHECKS = 1;

-- ────────────────────────────────────────────────────────────
-- 1. roles
-- ────────────────────────────────────────────────────────────
CREATE TABLE roles (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(50)  NOT NULL UNIQUE,
  permissions JSON,
  createdAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ────────────────────────────────────────────────────────────
-- 2. departments
-- ────────────────────────────────────────────────────────────
CREATE TABLE departments (
  id                     INT AUTO_INCREMENT PRIMARY KEY,
  name                   VARCHAR(100) NOT NULL,
  head_user_id           INT          NULL,
  office_latitude        DECIMAL(10,8),
  office_longitude       DECIMAL(11,8),
  allowed_radius_meters  INT          NOT NULL DEFAULT 100,
  createdAt              DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt              DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ────────────────────────────────────────────────────────────
-- 3. users
-- ────────────────────────────────────────────────────────────
CREATE TABLE users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  employee_id     VARCHAR(20)  NOT NULL UNIQUE,
  first_name      VARCHAR(50)  NOT NULL,
  last_name       VARCHAR(50)  NOT NULL,
  email           VARCHAR(100) NOT NULL UNIQUE,
  password        VARCHAR(255) NOT NULL,
  phone           VARCHAR(20)  NULL,
  role_id         INT          NOT NULL,
  department_id   INT          NULL,
  profile_image   TEXT         NULL,
  date_of_joining DATE         NULL,
  is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
  refresh_token   TEXT         NULL,
  createdAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id)       REFERENCES roles(id)       ON DELETE RESTRICT,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  INDEX idx_users_role_id (role_id),
  INDEX idx_users_department_id (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Now we can add the head_user_id FK on departments
ALTER TABLE departments
  ADD CONSTRAINT fk_dept_head
  FOREIGN KEY (head_user_id) REFERENCES users(id) ON DELETE SET NULL;

-- ────────────────────────────────────────────────────────────
-- 4. attendance
-- ────────────────────────────────────────────────────────────
CREATE TABLE attendance (
  id                    INT AUTO_INCREMENT PRIMARY KEY,
  user_id               INT          NOT NULL,
  date                  DATE         NOT NULL,
  check_in_time         DATETIME     NOT NULL,
  check_in_selfie_url   TEXT         NULL,
  check_in_latitude     DECIMAL(10,8) NULL,
  check_in_longitude    DECIMAL(11,8) NULL,
  check_out_time        DATETIME     NULL,
  check_out_selfie_url  TEXT         NULL,
  check_out_latitude    DECIMAL(10,8) NULL,
  check_out_longitude   DECIMAL(11,8) NULL,
  working_hours         DECIMAL(4,2) NULL,
  status                ENUM('present','absent','half_day','late','on_leave') NOT NULL DEFAULT 'present',
  is_location_valid     BOOLEAN      NOT NULL DEFAULT TRUE,
  createdAt             DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt             DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_date (user_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_attendance_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ────────────────────────────────────────────────────────────
-- 5. leave_types
-- ────────────────────────────────────────────────────────────
CREATE TABLE leave_types (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(50) NOT NULL,
  max_days_per_year INT         NOT NULL,
  is_paid           BOOLEAN     NOT NULL DEFAULT TRUE,
  createdAt         DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt         DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ────────────────────────────────────────────────────────────
-- 6. leave_balances
-- ────────────────────────────────────────────────────────────
CREATE TABLE leave_balances (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT         NOT NULL,
  leave_type_id   INT         NOT NULL,
  year            YEAR        NOT NULL,
  total_days      DECIMAL(4,1) NOT NULL,
  used_days       DECIMAL(4,1) NOT NULL DEFAULT 0,
  remaining_days  DECIMAL(4,1) GENERATED ALWAYS AS (total_days - used_days) VIRTUAL,
  UNIQUE KEY uq_user_lt_year (user_id, leave_type_id, year),
  FOREIGN KEY (user_id)       REFERENCES users(id)       ON DELETE CASCADE,
  FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ────────────────────────────────────────────────────────────
-- 7. leaves
-- ────────────────────────────────────────────────────────────
CREATE TABLE leaves (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT          NOT NULL,
  leave_type_id    INT          NOT NULL,
  start_date       DATE         NOT NULL,
  end_date         DATE         NOT NULL,
  total_days       DECIMAL(4,1) NOT NULL,
  reason           TEXT         NOT NULL,
  status           ENUM('pending','approved','rejected','cancelled') NOT NULL DEFAULT 'pending',
  applied_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actioned_by      INT          NULL,
  actioned_at      DATETIME     NULL,
  rejection_reason TEXT         NULL,
  createdAt        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)       REFERENCES users(id)       ON DELETE CASCADE,
  FOREIGN KEY (leave_type_id) REFERENCES leave_types(id) ON DELETE RESTRICT,
  FOREIGN KEY (actioned_by)   REFERENCES users(id)       ON DELETE SET NULL,
  INDEX idx_leaves_user_id (user_id),
  INDEX idx_leaves_status (status),
  INDEX idx_leaves_start_date (start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ────────────────────────────────────────────────────────────
-- 8. expense_categories
-- ────────────────────────────────────────────────────────────
CREATE TABLE expense_categories (
  id                     INT AUTO_INCREMENT PRIMARY KEY,
  name                   VARCHAR(50)   NOT NULL,
  max_amount             DECIMAL(10,2) NOT NULL,
  requires_receipt_above DECIMAL(10,2) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ────────────────────────────────────────────────────────────
-- 9. expenses
-- ────────────────────────────────────────────────────────────
CREATE TABLE expenses (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT           NOT NULL,
  category_id      INT           NOT NULL,
  title            VARCHAR(200)  NOT NULL,
  description      TEXT          NULL,
  amount           DECIMAL(10,2) NOT NULL,
  currency         VARCHAR(3)    NOT NULL DEFAULT 'INR',
  expense_date     DATE          NOT NULL,
  receipt_url      TEXT          NULL,
  status           ENUM('draft','pending','approved','rejected','reimbursed') NOT NULL DEFAULT 'draft',
  submitted_at     DATETIME      NULL,
  actioned_by      INT           NULL,
  actioned_at      DATETIME      NULL,
  rejection_reason TEXT          NULL,
  reimbursed_at    DATETIME      NULL,
  createdAt        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)     REFERENCES users(id)              ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES expense_categories(id) ON DELETE RESTRICT,
  FOREIGN KEY (actioned_by) REFERENCES users(id)              ON DELETE SET NULL,
  INDEX idx_expenses_user_id (user_id),
  INDEX idx_expenses_status (status),
  INDEX idx_expenses_expense_date (expense_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- SEED DATA
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- Roles (4 levels)
-- ────────────────────────────────────────────────────────────
INSERT INTO roles (name, permissions, createdAt, updatedAt) VALUES
(
  'Super Admin',
  '{"users":["view_own","view_dept","view_all","create","edit","delete"],"attendance":["view_own","view_dept","view_all","manage"],"leaves":["apply","approve_dept","approve_all","manage_types"],"expenses":["submit","approve_dept","approve_all","reimburse"],"departments":["view","create","edit","delete"],"roles":["view","create","edit","delete"],"reports":["own","dept","all"]}',
  NOW(), NOW()
),
(
  'HR Manager',
  '{"users":["view_own","view_all","create","edit","delete"],"attendance":["view_own","view_all","manage"],"leaves":["apply","approve_all"],"expenses":["submit","approve_all","reimburse"],"departments":["view"],"roles":["view"],"reports":["own","all"]}',
  NOW(), NOW()
),
(
  'Department Manager',
  '{"users":["view_own","view_dept"],"attendance":["view_own","view_dept"],"leaves":["apply","approve_dept"],"expenses":["submit","approve_dept"],"departments":["view"],"roles":["view"],"reports":["own","dept"]}',
  NOW(), NOW()
),
(
  'Employee',
  '{"users":["view_own"],"attendance":["view_own"],"leaves":["apply"],"expenses":["submit"],"departments":["view"],"roles":[],"reports":["own"]}',
  NOW(), NOW()
);

-- ────────────────────────────────────────────────────────────
-- Departments (5 offices, all with Mumbai HQ coordinates)
-- ────────────────────────────────────────────────────────────
INSERT INTO departments (name, office_latitude, office_longitude, allowed_radius_meters, createdAt, updatedAt) VALUES
('Engineering', 19.07600000, 72.87770000, 100, NOW(), NOW()),
('HR',          19.07610000, 72.87780000, 100, NOW(), NOW()),
('Finance',     19.07620000, 72.87790000, 100, NOW(), NOW()),
('Sales',       19.07630000, 72.87800000, 100, NOW(), NOW()),
('Operations',  19.07640000, 72.87810000, 100, NOW(), NOW());

-- ────────────────────────────────────────────────────────────
-- Super Admin user  (password = Admin@123, bcrypt 12 rounds)
-- Pre-computed hash so you don't need to run bcrypt manually
-- ────────────────────────────────────────────────────────────
INSERT INTO users (
  employee_id, first_name, last_name, email, password,
  phone, role_id, department_id, date_of_joining, is_active,
  createdAt, updatedAt
) VALUES (
  'EMP001', 'Super', 'Admin', 'admin@company.com',
  '$2b$12$uwwUURLT6X2lNaRNqvM7vexiHzQ4XxAOs6/lWOYSN9uzWb.3Brfnm',
  '9999999999',
  (SELECT id FROM roles WHERE name = 'Super Admin'),
  (SELECT id FROM departments WHERE name = 'Engineering'),
  CURDATE(), TRUE,
  NOW(), NOW()
);

-- ────────────────────────────────────────────────────────────
-- Leave Types
-- ────────────────────────────────────────────────────────────
INSERT INTO leave_types (name, max_days_per_year, is_paid, createdAt, updatedAt) VALUES
('Annual Leave',    20,  TRUE,  NOW(), NOW()),
('Sick Leave',      12,  TRUE,  NOW(), NOW()),
('Casual Leave',    8,   TRUE,  NOW(), NOW()),
('Maternity Leave', 180, TRUE,  NOW(), NOW()),
('Unpaid Leave',    999, FALSE, NOW(), NOW());

-- ────────────────────────────────────────────────────────────
-- Leave Balances for Super Admin (current year)
-- ────────────────────────────────────────────────────────────
INSERT INTO leave_balances (user_id, leave_type_id, year, total_days, used_days)
SELECT
  u.id,
  lt.id,
  YEAR(CURDATE()),
  lt.max_days_per_year,
  0
FROM users u
CROSS JOIN leave_types lt
WHERE u.email = 'admin@company.com';

-- ────────────────────────────────────────────────────────────
-- Expense Categories
-- ────────────────────────────────────────────────────────────
INSERT INTO expense_categories (name, max_amount, requires_receipt_above) VALUES
('Travel',          50000.00, 500.00),
('Food',            5000.00,  200.00),
('Accommodation',   20000.00, 1000.00),
('Office Supplies', 10000.00, 500.00),
('Other',           5000.00,  1000.00);


-- ============================================================
-- Verify all tables were created
-- ============================================================
SELECT table_name, table_rows
FROM information_schema.tables
WHERE table_schema = DATABASE()
ORDER BY table_name;
