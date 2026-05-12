const { Role } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');

exports.getAll = async (req, res) => {
  try {
    const roles = await Role.findAll();
    return sendSuccess(res, 'Roles fetched', roles);
  } catch (error) {
    return sendError(res, 'Failed to fetch roles', 500);
  }
};

exports.create = async (req, res) => {
  try {
    const { name, permissions } = req.body;
    const existingRole = await Role.findOne({ where: { name } });
    if (existingRole) return sendError(res, 'Role already exists', 400);

    const role = await Role.create({ name, permissions });
    return sendSuccess(res, 'Role created', role);
  } catch (error) {
    return sendError(res, 'Failed to create role', 500);
  }
};

exports.getSingle = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.findByPk(id);
    if (!role) return sendError(res, 'Role not found', 404);
    return sendSuccess(res, 'Role fetched', role);
  } catch (error) {
    return sendError(res, 'Failed to fetch role', 500);
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, permissions } = req.body;
    
    const role = await Role.findByPk(id);
    if (!role) return sendError(res, 'Role not found', 404);

    await role.update({ name, permissions });
    return sendSuccess(res, 'Role updated', role);
  } catch (error) {
    return sendError(res, 'Failed to update role', 500);
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await Role.findByPk(id);
    if (!role) return sendError(res, 'Role not found', 404);

    await role.destroy();
    return sendSuccess(res, 'Role deleted');
  } catch (error) {
    return sendError(res, 'Failed to delete role', 500);
  }
};
