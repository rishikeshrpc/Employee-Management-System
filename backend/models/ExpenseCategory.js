module.exports = (sequelize, DataTypes) => {
  const ExpenseCategory = sequelize.define('ExpenseCategory', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    max_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    requires_receipt_above: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
  }, {
    tableName: 'expense_categories',
    timestamps: false
  });
  return ExpenseCategory;
};
