const jwt = require('jsonwebtoken');
const { User, Role, Department } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');

const generateTokens = (user) => {
  const payload = { id: user.id, role_id: user.role_id, department_id: user.department_id };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email },
      include: [
        { model: Role, attributes: ['id', 'name', 'permissions'] },
        { model: Department, attributes: ['id', 'name'] }
      ]
    });

    if (!user || !(await user.comparePassword(password))) {
      return sendError(res, 'Invalid credentials', 401);
    }

    if (!user.is_active) {
      return sendError(res, 'Account is disabled', 403);
    }

    const { accessToken, refreshToken } = generateTokens(user);

    user.refresh_token = refreshToken;
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    const userData = {
      id: user.id,
      name: `${user.first_name} ${user.last_name}`,
      email: user.email,
      role: user.Role.name,
      dept: user.Department ? user.Department.name : null,
      permissions: user.Role.permissions
    };

    return sendSuccess(res, 'Login successful', { accessToken, user: userData });
  } catch (error) {
    console.error(error);
    return sendError(res, 'Login failed', 500);
  }
};

exports.refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      return sendError(res, 'Refresh token not provided', 401);
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      include: [
        { model: Role, attributes: ['id', 'name', 'permissions'] },
        { model: Department, attributes: ['id', 'name'] }
      ]
    });

    if (!user || user.refresh_token !== refreshToken || !user.is_active) {
      return sendError(res, 'Invalid refresh token', 401);
    }

    const tokens = generateTokens(user);

    user.refresh_token = tokens.refreshToken;
    await user.save();

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return sendSuccess(res, 'Token refreshed', { accessToken: tokens.accessToken });
  } catch (error) {
    return sendError(res, 'Invalid or expired refresh token', 401);
  }
};

exports.logout = async (req, res) => {
  try {
    if (req.user) {
      const user = await User.findByPk(req.user.id);
      if (user) {
        user.refresh_token = null;
        await user.save();
      }
    }
    
    res.clearCookie('refreshToken');
    return sendSuccess(res, 'Logout successful');
  } catch (error) {
    return sendError(res, 'Logout failed', 500);
  }
};

exports.me = async (req, res) => {
  try {
    const user = req.user;
    const userData = {
      id: user.id,
      name: `${user.first_name} ${user.last_name}`,
      email: user.email,
      role: user.Role.name,
      dept: user.Department ? user.Department.name : null,
      permissions: user.Role.permissions,
      profile_image: user.profile_image
    };
    return sendSuccess(res, 'User profile fetched', { user: userData });
  } catch (error) {
    return sendError(res, 'Failed to fetch profile', 500);
  }
};
