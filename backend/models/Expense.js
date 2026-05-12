module.exports = (sequelize, DataTypes) => {
  const Expense = sequelize.define('Expense', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING(3), defaultValue: 'INR' },
    expense_date: { type: DataTypes.DATEONLY, allowNull: false },
    receipt_url: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM('draft', 'pending', 'approved', 'rejected', 'reimbursed'),
      defaultValue: 'draft'
    },
    submitted_at: { type: DataTypes.DATE, allowNull: true },
    actioned_by: { type: DataTypes.INTEGER, allowNull: true },
    actioned_at: { type: DataTypes.DATE, allowNull: true },
    rejection_reason: { type: DataTypes.TEXT, allowNull: true },
    reimbursed_at: { type: DataTypes.DATE, allowNull: true }
  }, {
    tableName: 'expenses',
    timestamps: true,
    indexes: [
      { fields: ['user_id'] },
      { fields: ['status'] },
      { fields: ['expense_date'] }
    ]
  });
  return Expense;
};
