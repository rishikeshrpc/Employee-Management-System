const { Expense, ExpenseCategory, User } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { sendEmail } = require('../utils/emailService');
const cloudinary = require('../config/cloudinary');
const { Op } = require('sequelize');

exports.getCategories = async (req, res) => {
  try {
    const cats = await ExpenseCategory.findAll();
    return sendSuccess(res, 'Categories fetched', cats);
  } catch (error) {
    return sendError(res, 'Failed to fetch categories', 500);
  }
};

exports.submit = async (req, res) => {
  try {
    const { category_id, title, description, amount, currency, expense_date, submit_now } = req.body;
    const user = req.user;

    const category = await ExpenseCategory.findByPk(category_id);
    if (!category) return sendError(res, 'Category not found', 400);

    if (parseFloat(amount) > parseFloat(category.max_amount)) {
      return sendError(res, `Amount exceeds category max limit of ${category.max_amount}`, 400);
    }

    let receipt_url = null;
    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = "data:" + req.file.mimetype + ";base64," + b64;
      const result = await cloudinary.uploader.upload(dataURI, { folder: 'expenses' });
      receipt_url = result.secure_url;
    }

    if (parseFloat(amount) > parseFloat(category.requires_receipt_above) && !receipt_url) {
      return sendError(res, `Receipt is required for amount above ${category.requires_receipt_above}`, 400);
    }

    const expense = await Expense.create({
      user_id: user.id,
      category_id,
      title,
      description,
      amount,
      currency,
      expense_date,
      receipt_url,
      status: submit_now ? 'pending' : 'draft',
      submitted_at: submit_now ? new Date() : null
    });

    if (submit_now) {
      await sendEmail('manager@company.com', 'New Expense Submitted', `Employee ${user.first_name} submitted an expense.`);
    }

    return sendSuccess(res, 'Expense created', expense);
  } catch (error) {
    return sendError(res, 'Failed to create expense', 500);
  }
};

exports.getMyExpenses = async (req, res) => {
  try {
    const { status, from, to } = req.query;
    const user = req.user;

    let whereClause = { user_id: user.id };
    if (status) whereClause.status = status;
    if (from && to) whereClause.expense_date = { [Op.between]: [from, to] };

    const expenses = await Expense.findAll({
      where: whereClause,
      include: [{ model: ExpenseCategory, attributes: ['name'] }],
      order: [['expense_date', 'DESC']]
    });

    return sendSuccess(res, 'Expenses fetched', expenses);
  } catch (error) {
    return sendError(res, 'Failed to fetch expenses', 500);
  }
};

exports.getPending = async (req, res) => {
  try {
    const user = req.user;
    let whereClause = { status: 'pending' };

    if (!user.Role.permissions.expenses.includes('approve_all')) {
      if (user.Role.permissions.expenses.includes('approve_dept')) {
        const usersInDept = await User.findAll({ where: { department_id: user.department_id }, attributes: ['id'] });
        whereClause.user_id = { [Op.in]: usersInDept.map(u => u.id) };
      }
    }

    const expenses = await Expense.findAll({
      where: whereClause,
      include: [
        { model: User, attributes: ['first_name', 'last_name'] },
        { model: ExpenseCategory, attributes: ['name'] }
      ],
      order: [['submitted_at', 'ASC']]
    });

    return sendSuccess(res, 'Pending expenses fetched', expenses);
  } catch (error) {
    return sendError(res, 'Failed to fetch pending expenses', 500);
  }
};

exports.getAll = async (req, res) => {
  try {
    const expenses = await Expense.findAll({
      include: [
        { model: User, attributes: ['first_name', 'last_name', 'department_id'] },
        { model: ExpenseCategory, attributes: ['name'] }
      ]
    });
    return sendSuccess(res, 'All expenses fetched', expenses);
  } catch (error) {
    return sendError(res, 'Failed to fetch all expenses', 500);
  }
};

exports.submitDraft = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const expense = await Expense.findOne({ where: { id, user_id: user.id } });
    if (!expense || expense.status !== 'draft') return sendError(res, 'Invalid expense', 400);

    expense.status = 'pending';
    expense.submitted_at = new Date();
    await expense.save();

    return sendSuccess(res, 'Expense submitted');
  } catch (error) {
    return sendError(res, 'Failed to submit expense', 500);
  }
};

exports.approve = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const expense = await Expense.findByPk(id, { include: [{ model: User }] });
    if (!expense || expense.status !== 'pending') return sendError(res, 'Invalid expense', 400);

    expense.status = 'approved';
    expense.actioned_by = user.id;
    expense.actioned_at = new Date();
    await expense.save();

    await sendEmail(expense.User.email, 'Expense Approved', `Your expense ${expense.title} was approved.`);

    return sendSuccess(res, 'Expense approved');
  } catch (error) {
    return sendError(res, 'Failed to approve', 500);
  }
};

exports.reject = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;
    const user = req.user;

    const expense = await Expense.findByPk(id, { include: [{ model: User }] });
    if (!expense || expense.status !== 'pending') return sendError(res, 'Invalid expense', 400);

    expense.status = 'rejected';
    expense.actioned_by = user.id;
    expense.actioned_at = new Date();
    expense.rejection_reason = rejection_reason;
    await expense.save();

    await sendEmail(expense.User.email, 'Expense Rejected', `Your expense ${expense.title} was rejected.`);

    return sendSuccess(res, 'Expense rejected');
  } catch (error) {
    return sendError(res, 'Failed to reject', 500);
  }
};

exports.reimburse = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findByPk(id);
    if (!expense || expense.status !== 'approved') return sendError(res, 'Invalid expense', 400);

    expense.status = 'reimbursed';
    expense.reimbursed_at = new Date();
    await expense.save();

    return sendSuccess(res, 'Expense reimbursed');
  } catch (error) {
    return sendError(res, 'Failed to reimburse', 500);
  }
};

exports.getSummary = async (req, res) => {
  try {
    const summary = {
      pending: await Expense.sum('amount', { where: { status: 'pending' } }),
      approved: await Expense.sum('amount', { where: { status: 'approved' } }),
      reimbursed: await Expense.sum('amount', { where: { status: 'reimbursed' } })
    };
    return sendSuccess(res, 'Summary fetched', summary);
  } catch (error) {
    return sendError(res, 'Failed to fetch summary', 500);
  }
};

exports.getSingle = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findByPk(id, {
      include: [{ model: ExpenseCategory, attributes: ['name'] }]
    });
    if (!expense) return sendError(res, 'Not found', 404);
    return sendSuccess(res, 'Expense fetched', expense);
  } catch (error) {
    return sendError(res, 'Failed to fetch expense', 500);
  }
};
