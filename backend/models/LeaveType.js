module.exports = (sequelize, DataTypes) => {
  const LeaveType = sequelize.define('LeaveType', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    max_days_per_year: { type: DataTypes.INTEGER, allowNull: false },
    is_paid: { type: DataTypes.BOOLEAN, defaultValue: true }
  }, {
    tableName: 'leave_types',
    timestamps: true
  });
  return LeaveType;
};
