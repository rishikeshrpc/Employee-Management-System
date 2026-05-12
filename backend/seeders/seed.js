require('dotenv').config();
const { sequelize, Role, Department, User, LeaveType, LeaveBalance, ExpenseCategory } = require('../models');

const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('✓ Database synced');

    // ─── Roles ───────────────────────────────────────────
    const roles = [
      {
        name: 'Super Admin',
        permissions: {
          users: ['view_own', 'view_dept', 'view_all', 'create', 'edit', 'delete'],
          attendance: ['view_own', 'view_dept', 'view_all', 'manage'],
          leaves: ['apply', 'approve_dept', 'approve_all', 'manage_types'],
          expenses: ['submit', 'approve_dept', 'approve_all', 'reimburse'],
          departments: ['view', 'create', 'edit', 'delete'],
          roles: ['view', 'create', 'edit', 'delete'],
          reports: ['own', 'dept', 'all']
        }
      },
      {
        name: 'HR Manager',
        permissions: {
          users: ['view_own', 'view_all', 'create', 'edit', 'delete'],
          attendance: ['view_own', 'view_all', 'manage'],
          leaves: ['apply', 'approve_all'],
          expenses: ['submit', 'approve_all', 'reimburse'],
          departments: ['view'],
          roles: ['view'],
          reports: ['own', 'all']
        }
      },
      {
        name: 'Department Manager',
        permissions: {
          users: ['view_own', 'view_dept'],
          attendance: ['view_own', 'view_dept'],
          leaves: ['apply', 'approve_dept'],
          expenses: ['submit', 'approve_dept'],
          departments: ['view'],
          roles: ['view'],
          reports: ['own', 'dept']
        }
      },
      {
        name: 'Employee',
        permissions: {
          users: ['view_own'],
          attendance: ['view_own'],
          leaves: ['apply'],
          expenses: ['submit'],
          departments: ['view'],
          roles: [],
          reports: ['own']
        }
      }
    ];

    const createdRoles = await Role.bulkCreate(roles);
    console.log(`✓ Created ${createdRoles.length} roles`);

    // ─── Leave Types ─────────────────────────────────────
    const leaveTypes = [
      { name: 'Annual Leave',   max_days_per_year: 20,  is_paid: true  },
      { name: 'Sick Leave',     max_days_per_year: 12,  is_paid: true  },
      { name: 'Casual Leave',   max_days_per_year: 8,   is_paid: true  },
      { name: 'Maternity Leave',max_days_per_year: 180, is_paid: true  },
      { name: 'Unpaid Leave',   max_days_per_year: 999, is_paid: false }
    ];

    const createdLeaveTypes = await LeaveType.bulkCreate(leaveTypes);
    console.log(`✓ Created ${createdLeaveTypes.length} leave types`);

    // ─── Expense Categories ───────────────────────────────
    const expenseCategories = [
      { name: 'Travel',          max_amount: 50000, requires_receipt_above: 500  },
      { name: 'Food',            max_amount: 5000,  requires_receipt_above: 200  },
      { name: 'Accommodation',   max_amount: 20000, requires_receipt_above: 1000 },
      { name: 'Office Supplies', max_amount: 10000, requires_receipt_above: 500  },
      { name: 'Other',           max_amount: 5000,  requires_receipt_above: 1000 }
    ];

    await ExpenseCategory.bulkCreate(expenseCategories);
    console.log(`✓ Created ${expenseCategories.length} expense categories`);

    // ─── Departments ──────────────────────────────────────
    const depts = [
      { name: 'Engineering', office_latitude: 19.0760, office_longitude: 72.8777, allowed_radius_meters: 100 },
      { name: 'HR',          office_latitude: 19.0761, office_longitude: 72.8778, allowed_radius_meters: 100 },
      { name: 'Finance',     office_latitude: 19.0762, office_longitude: 72.8779, allowed_radius_meters: 100 },
      { name: 'Sales',       office_latitude: 19.0763, office_longitude: 72.8780, allowed_radius_meters: 100 },
      { name: 'Operations',  office_latitude: 19.0764, office_longitude: 72.8781, allowed_radius_meters: 100 }
    ];

    const createdDepts = await Department.bulkCreate(depts);
    console.log(`✓ Created ${createdDepts.length} departments`);

    // ─── Super Admin User ─────────────────────────────────
    const adminRole = createdRoles.find(r => r.name === 'Super Admin');
    const adminUser = await User.create({
      employee_id: 'EMP001',
      first_name: 'Super',
      last_name: 'Admin',
      email: 'admin@company.com',
      password: 'Admin@123',   // bcrypt hook fires automatically on create
      phone: '9999999999',
      role_id: adminRole.id,
      department_id: createdDepts[0].id,
      date_of_joining: new Date(),
      is_active: true
    });
    console.log(`✓ Admin user created (id=${adminUser.id})`);

    // ─── Leave Balances for Admin ─────────────────────────
    const year = new Date().getFullYear();
    const balances = createdLeaveTypes.map(lt => ({
      user_id: adminUser.id,
      leave_type_id: lt.id,
      year,
      total_days: lt.max_days_per_year,
      used_days: 0
    }));

    await LeaveBalance.bulkCreate(balances);
    console.log(`✓ Created ${balances.length} leave balances for admin`);

    console.log('\n✅ Seeding completed successfully');
    console.log('   Email:    admin@company.com');
    console.log('   Password: Admin@123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

seed();