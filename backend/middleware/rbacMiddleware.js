const { sendError } = require('../utils/responseHelper');

const checkPermission = (module, action) => {
  return (req, res, next) => {
    try {
      const user = req.user;
      if (!user || !user.Role) {
        return sendError(res, 'Access denied', 403);
      }

      const permissions = user.Role.permissions;
      if (!permissions || !permissions[module] || !permissions[module].includes(action)) {
        return sendError(res, `Forbidden: You do not have permission to ${action} ${module}`, 403);
      }

      next();
    } catch (error) {
      return sendError(res, 'Permission check failed', 500);
    }
  };
};

module.exports = { checkPermission };
