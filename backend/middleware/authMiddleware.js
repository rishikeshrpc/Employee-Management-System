const jwt = require('jsonwebtoken');
const { User, Role, Department } = require('../models');
const { sendError } = require('../utils/responseHelper');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Authentication required', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      include: [
        { model: Role, attributes: ['id', 'name', 'permissions'] },
        { model: Department, attributes: ['id', 'name', 'office_latitude', 'office_longitude', 'allowed_radius_meters'] }
      ]
    });

    if (!user) {
      return sendError(res, 'User not found', 401);
    }

    if (!user.is_active) {
      return sendError(res, 'Account is disabled', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 'Token expired', 401);
    }
    return sendError(res, 'Invalid token', 401);
  }
};

module.exports = authMiddleware;
