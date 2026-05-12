module.exports = (sequelize, DataTypes) => {
  const LeaveBalance = sequelize.define('LeaveBalance', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    leave_type_id: { type: DataTypes.INTEGER, allowNull: false },
    year: { type: DataTypes.INTEGER, allowNull: false },
    total_days: { type: DataTypes.DECIMAL(4, 1), allowNull: false },
    used_days: { type: DataTypes.DECIMAL(4, 1), defaultValue: 0 },
    remaining_days: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.total_days - this.used_days;
      }
    }
  }, {
    tableName: 'leave_balances',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'leave_type_id', 'year']
      }
    ]
  });
  return LeaveBalance;
};
