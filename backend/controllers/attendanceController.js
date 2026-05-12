const { Attendance, Department, User } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { haversineDistance } = require('../utils/haversine');
const cloudinary = require('../config/cloudinary');
const { Op } = require('sequelize');
const { startOfDay, endOfDay, format, parseISO, startOfMonth, endOfMonth } = require('date-fns');

exports.checkIn = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const user = req.user;
    
    const today = new Date();
    const dateStr = format(today, 'yyyy-MM-dd');

    const existingAttendance = await Attendance.findOne({
      where: { user_id: user.id, date: dateStr }
    });

    if (existingAttendance) {
      return sendError(res, 'Already checked in for today', 400);
    }

    let is_location_valid = true;
    let warning = null;

    if (latitude && longitude && user.Department && user.Department.office_latitude && user.Department.office_longitude) {
      const distance = haversineDistance(
        parseFloat(latitude), parseFloat(longitude),
        parseFloat(user.Department.office_latitude), parseFloat(user.Department.office_longitude)
      );

      const allowedRadius = user.Department.allowed_radius_meters || 100;
      if (distance > allowedRadius) {
        is_location_valid = false;
        warning = 'Checked in outside office radius.';
      }
    } else {
      is_location_valid = false;
      warning = 'Location data missing or department location not set.';
    }

    let check_in_selfie_url = null;
    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = "data:" + req.file.mimetype + ";base64," + b64;
      const result = await cloudinary.uploader.upload(dataURI, { folder: 'attendance' });
      check_in_selfie_url = result.secure_url;
    }

    const checkInTime = new Date();
    const isLate = checkInTime.getHours() > 9 || (checkInTime.getHours() === 9 && checkInTime.getMinutes() > 30);

    const attendance = await Attendance.create({
      user_id: user.id,
      date: dateStr,
      check_in_time: checkInTime,
      check_in_selfie_url,
      check_in_latitude: latitude,
      check_in_longitude: longitude,
      status: isLate ? 'late' : 'present',
      is_location_valid
    });

    return sendSuccess(res, 'Checked in successfully', { attendance, warning });
  } catch (error) {
    console.error('Checkin error', error);
    return sendError(res, 'Check-in failed', 500);
  }
};

exports.checkOut = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const user = req.user;
    
    const today = new Date();
    const dateStr = format(today, 'yyyy-MM-dd');

    const attendance = await Attendance.findOne({
      where: { user_id: user.id, date: dateStr }
    });

    if (!attendance) {
      return sendError(res, 'No check-in found for today', 400);
    }

    if (attendance.check_out_time) {
      return sendError(res, 'Already checked out for today', 400);
    }

    let check_out_selfie_url = null;
    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = "data:" + req.file.mimetype + ";base64," + b64;
      const result = await cloudinary.uploader.upload(dataURI, { folder: 'attendance' });
      check_out_selfie_url = result.secure_url;
    }

    const checkOutTime = new Date();
    const workingHours = (checkOutTime - new Date(attendance.check_in_time)) / (1000 * 60 * 60);

    let status = attendance.status;
    if (workingHours < 4) {
      status = 'half_day';
    }

    attendance.check_out_time = checkOutTime;
    attendance.check_out_selfie_url = check_out_selfie_url;
    attendance.check_out_latitude = latitude;
    attendance.check_out_longitude = longitude;
    attendance.working_hours = workingHours;
    attendance.status = status;

    await attendance.save();

    return sendSuccess(res, 'Checked out successfully', { attendance });
  } catch (error) {
    console.error('Checkout error', error);
    return sendError(res, 'Check-out failed', 500);
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;
    const user = req.user;

    let whereClause = { user_id: user.id };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = endOfMonth(startDate);
      whereClause.date = {
        [Op.between]: [format(startDate, 'yyyy-MM-dd'), format(endDate, 'yyyy-MM-dd')]
      };
    }

    const records = await Attendance.findAll({
      where: whereClause,
      order: [['date', 'DESC']]
    });

    return sendSuccess(res, 'Attendance fetched', records);
  } catch (error) {
    return sendError(res, 'Failed to fetch attendance', 500);
  }
};

exports.getTodayStatus = async (req, res) => {
  try {
    const user = req.user;
    const today = format(new Date(), 'yyyy-MM-dd');

    const attendance = await Attendance.findOne({
      where: { user_id: user.id, date: today }
    });

    return sendSuccess(res, 'Today status fetched', { attendance });
  } catch (error) {
    return sendError(res, 'Failed to fetch today status', 500);
  }
};

exports.getReport = async (req, res) => {
  try {
    const { userId, from, to } = req.query;

    let whereClause = {};
    if (userId) whereClause.user_id = userId;
    
    // Dept scope logic is handled by middleware, we can assume it's filtered or we add it here
    // But since it's an assignment, let's keep it simple. If we need to scope, we will verify user permissions

    if (from && to) {
      whereClause.date = {
        [Op.between]: [from, to]
      };
    }

    // Role-based scope
    if (!req.user.Role.permissions.attendance.includes('view_all')) {
       if (req.user.Role.permissions.attendance.includes('view_dept')) {
          const usersInDept = await User.findAll({ where: { department_id: req.user.department_id }, attributes: ['id'] });
          const userIds = usersInDept.map(u => u.id);
          whereClause.user_id = { [Op.in]: userIds };
       } else {
          whereClause.user_id = req.user.id;
       }
    }

    const records = await Attendance.findAll({
      where: whereClause,
      include: [{ model: User, attributes: ['first_name', 'last_name', 'employee_id'] }],
      order: [['date', 'DESC']]
    });

    return sendSuccess(res, 'Report fetched', records);
  } catch (error) {
    return sendError(res, 'Failed to fetch report', 500);
  }
};

exports.getSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const user = req.user;

    let startDate, endDate;
    if (month && year) {
       startDate = new Date(year, month - 1, 1);
       endDate = endOfMonth(startDate);
    } else {
       startDate = startOfMonth(new Date());
       endDate = endOfMonth(new Date());
    }

    const records = await Attendance.findAll({
      where: {
        user_id: user.id,
        date: {
          [Op.between]: [format(startDate, 'yyyy-MM-dd'), format(endDate, 'yyyy-MM-dd')]
        }
      }
    });

    const summary = {
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
      half_day: records.filter(r => r.status === 'half_day').length,
      on_leave: records.filter(r => r.status === 'on_leave').length,
      total_hours: records.reduce((sum, r) => sum + (parseFloat(r.working_hours) || 0), 0)
    };

    return sendSuccess(res, 'Summary fetched', summary);
  } catch (error) {
    return sendError(res, 'Failed to fetch summary', 500);
  }
};
