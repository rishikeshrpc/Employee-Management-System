const { Department, User } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');

exports.getAll = async (req, res) => {
  try {
    const depts = await Department.findAll({
      include: [{ model: User, as: 'head', attributes: ['first_name', 'last_name'] }]
    });
    return sendSuccess(res, 'Departments fetched', depts);
  } catch (error) {
    return sendError(res, 'Failed to fetch departments', 500);
  }
};

exports.create = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    return sendSuccess(res, 'Department created', dept);
  } catch (error) {
    return sendError(res, 'Failed to create department', 500);
  }
};

exports.getSingle = async (req, res) => {
  try {
    const { id } = req.params;
    const dept = await Department.findByPk(id, {
      include: [{ model: User, as: 'head', attributes: ['first_name', 'last_name'] }]
    });
    if (!dept) return sendError(res, 'Department not found', 404);
    return sendSuccess(res, 'Department fetched', dept);
  } catch (error) {
    return sendError(res, 'Failed to fetch department', 500);
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const dept = await Department.findByPk(id);
    if (!dept) return sendError(res, 'Department not found', 404);

    await dept.update(req.body);
    return sendSuccess(res, 'Department updated', dept);
  } catch (error) {
    return sendError(res, 'Failed to update department', 500);
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    const dept = await Department.findByPk(id);
    if (!dept) return sendError(res, 'Department not found', 404);

    await dept.destroy();
    return sendSuccess(res, 'Department deleted');
  } catch (error) {
    return sendError(res, 'Failed to delete department', 500);
  }
};
