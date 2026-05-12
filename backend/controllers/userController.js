const { User, Role, Department, LeaveType, LeaveBalance } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { sendEmail } = require('../utils/emailService');

exports.getAll = async (req, res) => {
  try {
    const { dept, role, page = 1, limit = 10 } = req.query;
    let whereClause = {};
    if (dept) whereClause.department_id = dept;
    if (role) whereClause.role_id = role;

    const offset = (page - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      where: whereClause,
      include: [
        { model: Role, attributes: ['name'] },
        { model: Department, attributes: ['name'] }
      ],
      attributes: { exclude: ['password', 'refresh_token'] },
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return sendSuccess(res, 'Users fetched', rows, { page: parseInt(page), limit: parseInt(limit), total: count });
  } catch (error) {
    return sendError(res, 'Failed to fetch users', 500);
  }
};

exports.create = async (req, res) => {
  try {
    const { first_name, last_name, email, password, phone, role_id, department_id, date_of_joining } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) return sendError(res, 'Email already in use', 400);

    const count = await User.count();
    const employee_id = `EMP${String(count + 1).padStart(3, '0')}`;

    const user = await User.create({
      employee_id,
      first_name,
      last_name,
      email,
      password,
      phone,
      role_id,
      department_id,
      date_of_joining
    });

    // Automatically assign leave balances for the current year
    const leaveTypes = await LeaveType.findAll();
    const currentYear = new Date().getFullYear();

    if (leaveTypes.length > 0) {
      const balancesToCreate = leaveTypes.map(lt => ({
        user_id: user.id,
        leave_type_id: lt.id,
        year: currentYear,
        total_days: lt.max_days_per_year,
        used_days: 0
      }));
      await LeaveBalance.bulkCreate(balancesToCreate);
    }

    await sendEmail(email, 'Welcome to EMS', `Your account is created. Employee ID: ${employee_id}, Temp Password: ${password}`);

    const userData = user.toJSON();
    delete userData.password;
    delete userData.refresh_token;

    return sendSuccess(res, 'User created', userData);
  } catch (error) {
    return sendError(res, 'Failed to create user', 500);
  }
};

exports.getSingle = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id, {
      include: [
        { model: Role, attributes: ['name'] },
        { model: Department, attributes: ['name'] }
      ],
      attributes: { exclude: ['password', 'refresh_token'] }
    });
    if (!user) return sendError(res, 'User not found', 404);
    return sendSuccess(res, 'User fetched', user);
  } catch (error) {
    return sendError(res, 'Failed to fetch user', 500);
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const user = await User.findByPk(id);
    if (!user) return sendError(res, 'User not found', 404);

    if (updates.password) delete updates.password; // Handle pass updates separately if needed

    await user.update(updates);

    const userData = user.toJSON();
    delete userData.password;
    delete userData.refresh_token;

    return sendSuccess(res, 'User updated', userData);
  } catch (error) {
    return sendError(res, 'Failed to update user', 500);
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return sendError(res, 'User not found', 404);

    user.is_active = false;
    await user.save();

    return sendSuccess(res, 'User deactivated');
  } catch (error) {
    return sendError(res, 'Failed to delete user', 500);
  }
};
