const { Leave, LeaveType, LeaveBalance, User, Attendance } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { sendEmail } = require('../utils/emailService');
const { Op } = require('sequelize');
const { differenceInBusinessDays, parseISO } = require('date-fns');

exports.getTypes = async (req, res) => {
  try {
    const types = await LeaveType.findAll();
    return sendSuccess(res, 'Leave types fetched', types);
  } catch (error) {
    return sendError(res, 'Failed to fetch leave types', 500);
  }
};

exports.getBalance = async (req, res) => {
  try {
    const user_id = req.user.id;
    const year = new Date().getFullYear();

    const balances = await LeaveBalance.findAll({
      where: { user_id, year },
      include: [{ model: LeaveType, attributes: ['name', 'is_paid'] }]
    });

    return sendSuccess(res, 'Leave balances fetched', balances);
  } catch (error) {
    return sendError(res, 'Failed to fetch balances', 500);
  }
};

exports.apply = async (req, res) => {
  try {
    const { leave_type_id, start_date, end_date, reason } = req.body;
    const user = req.user;

    if (new Date(start_date) > new Date(end_date)) {
      return sendError(res, 'Start date must be before or equal to end date', 400);
    }

    const totalDays = differenceInBusinessDays(new Date(end_date), new Date(start_date)) + 1; // Basic logic, assumes +1 for inclusive
    
    // Check balance
    const balance = await LeaveBalance.findOne({
      where: { user_id: user.id, leave_type_id, year: new Date().getFullYear() }
    });

    if (!balance || balance.remaining_days < totalDays) {
      return sendError(res, 'Insufficient leave balance', 400);
    }

    // Check overlap
    const overlap = await Leave.findOne({
      where: {
        user_id: user.id,
        status: { [Op.in]: ['pending', 'approved'] },
        [Op.or]: [
          { start_date: { [Op.between]: [start_date, end_date] } },
          { end_date: { [Op.between]: [start_date, end_date] } }
        ]
      }
    });

    if (overlap) {
      return sendError(res, 'Leave dates overlap with existing leave', 400);
    }

    const leave = await Leave.create({
      user_id: user.id,
      leave_type_id,
      start_date,
      end_date,
      total_days: totalDays,
      reason,
      status: 'pending'
    });

    // Dummy email send
    await sendEmail('manager@company.com', 'New Leave Application', `Employee ${user.first_name} applied for leave.`);

    return sendSuccess(res, 'Leave applied successfully', leave);
  } catch (error) {
    return sendError(res, 'Failed to apply for leave', 500);
  }
};

exports.getMyLeaves = async (req, res) => {
  try {
    const { status, year } = req.query;
    const user = req.user;

    let whereClause = { user_id: user.id };
    if (status) whereClause.status = status;
    if (year) {
      whereClause.start_date = {
        [Op.between]: [`${year}-01-01`, `${year}-12-31`]
      };
    }

    const leaves = await Leave.findAll({
      where: whereClause,
      include: [{ model: LeaveType, attributes: ['name'] }],
      order: [['createdAt', 'DESC']]
    });

    return sendSuccess(res, 'My leaves fetched', leaves);
  } catch (error) {
    console.error('getMyLeaves error:', error);
    return sendError(res, 'Failed to fetch leaves', 500);
  }
};

exports.getPending = async (req, res) => {
  try {
    const user = req.user;
    
    let whereClause = { status: 'pending' };

    if (!user.Role.permissions.leaves.includes('approve_all')) {
       if (user.Role.permissions.leaves.includes('approve_dept')) {
          const usersInDept = await User.findAll({ where: { department_id: user.department_id }, attributes: ['id'] });
          whereClause.user_id = { [Op.in]: usersInDept.map(u => u.id) };
       }
    }

    const leaves = await Leave.findAll({
      where: whereClause,
      include: [
        { model: User, attributes: ['first_name', 'last_name', 'employee_id'] },
        { model: LeaveType, attributes: ['name'] }
      ],
      order: [['applied_at', 'DESC']]
    });

    return sendSuccess(res, 'Pending leaves fetched', leaves);
  } catch (error) {
    return sendError(res, 'Failed to fetch pending leaves', 500);
  }
};

exports.approve = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const leave = await Leave.findByPk(id, { include: [{ model: User }] });
    if (!leave || leave.status !== 'pending') {
      return sendError(res, 'Leave not found or not pending', 400);
    }

    const balance = await LeaveBalance.findOne({
      where: { user_id: leave.user_id, leave_type_id: leave.leave_type_id, year: new Date(leave.start_date).getFullYear() }
    });

    if (balance) {
      balance.used_days = parseFloat(balance.used_days) + parseFloat(leave.total_days);
      await balance.save();
    }

    leave.status = 'approved';
    leave.actioned_by = user.id;
    leave.actioned_at = new Date();
    await leave.save();

    // Mark attendance
    const attendanceRecords = [];
    let currDate = new Date(leave.start_date);
    const end = new Date(leave.end_date);
    while (currDate <= end) {
      attendanceRecords.push({
        user_id: leave.user_id,
        date: currDate.toISOString().split('T')[0],
        status: 'on_leave',
        check_in_time: new Date() // dummy to satisfy not null constraint if any
      });
      currDate.setDate(currDate.getDate() + 1);
    }
    
    for (let r of attendanceRecords) {
       await Attendance.upsert(r);
    }

    await sendEmail(leave.User.email, 'Leave Approved', `Your leave from ${leave.start_date} to ${leave.end_date} is approved.`);

    return sendSuccess(res, 'Leave approved', leave);
  } catch (error) {
    return sendError(res, 'Failed to approve leave', 500);
  }
};

exports.reject = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;
    const user = req.user;

    if (!rejection_reason) {
      return sendError(res, 'Rejection reason is required', 400);
    }

    const leave = await Leave.findByPk(id, { include: [{ model: User }] });
    if (!leave || leave.status !== 'pending') {
      return sendError(res, 'Leave not found or not pending', 400);
    }

    leave.status = 'rejected';
    leave.actioned_by = user.id;
    leave.actioned_at = new Date();
    leave.rejection_reason = rejection_reason;
    await leave.save();

    await sendEmail(leave.User.email, 'Leave Rejected', `Your leave was rejected. Reason: ${rejection_reason}`);

    return sendSuccess(res, 'Leave rejected', leave);
  } catch (error) {
    return sendError(res, 'Failed to reject leave', 500);
  }
};

exports.cancel = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const leave = await Leave.findOne({ where: { id, user_id: user.id } });
    if (!leave || leave.status !== 'pending') {
      return sendError(res, 'Cannot cancel this leave', 400);
    }

    leave.status = 'cancelled';
    await leave.save();

    return sendSuccess(res, 'Leave cancelled');
  } catch (error) {
    return sendError(res, 'Failed to cancel leave', 500);
  }
};

exports.getTeam = async (req, res) => {
  // Return team calendar leaves logic
  res.json({ success: true, data: [] });
};
