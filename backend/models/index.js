const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = require('./User')(sequelize, DataTypes);
const Role = require('./Role')(sequelize, DataTypes);
const Department = require('./Department')(sequelize, DataTypes);
const Attendance = require('./Attendance')(sequelize, DataTypes);
const LeaveType = require('./LeaveType')(sequelize, DataTypes);
const LeaveBalance = require('./LeaveBalance')(sequelize, DataTypes);
const Leave = require('./Leave')(sequelize, DataTypes);
const ExpenseCategory = require('./ExpenseCategory')(sequelize, DataTypes);
const Expense = require('./Expense')(sequelize, DataTypes);

// Relationships

// Roles and Users
Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

// Departments and Users
Department.hasMany(User, { foreignKey: 'department_id', as: 'employees' });
User.belongsTo(Department, { foreignKey: 'department_id' });
Department.belongsTo(User, { foreignKey: 'head_user_id', as: 'head' });

// Users and Attendance
User.hasMany(Attendance, { foreignKey: 'user_id' });
Attendance.belongsTo(User, { foreignKey: 'user_id' });

// Leaves
LeaveType.hasMany(LeaveBalance, { foreignKey: 'leave_type_id' });
LeaveBalance.belongsTo(LeaveType, { foreignKey: 'leave_type_id' });

LeaveType.hasMany(Leave, { foreignKey: 'leave_type_id' });
Leave.belongsTo(LeaveType, { foreignKey: 'leave_type_id' });

User.hasMany(LeaveBalance, { foreignKey: 'user_id' });
LeaveBalance.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Leave, { foreignKey: 'user_id' });
Leave.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Leave, { foreignKey: 'actioned_by', as: 'actionedLeaves' });
Leave.belongsTo(User, { foreignKey: 'actioned_by', as: 'actioner' });

// Expenses
ExpenseCategory.hasMany(Expense, { foreignKey: 'category_id' });
Expense.belongsTo(ExpenseCategory, { foreignKey: 'category_id' });

User.hasMany(Expense, { foreignKey: 'user_id' });
Expense.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Expense, { foreignKey: 'actioned_by', as: 'actionedExpenses' });
Expense.belongsTo(User, { foreignKey: 'actioned_by', as: 'expenseActioner' });

module.exports = {
  sequelize,
  User,
  Role,
  Department,
  Attendance,
  LeaveType,
  LeaveBalance,
  Leave,
  ExpenseCategory,
  Expense
};
