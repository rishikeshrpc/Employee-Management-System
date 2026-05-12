module.exports = (sequelize, DataTypes) => {
  const Attendance = sequelize.define('Attendance', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    check_in_time: { type: DataTypes.DATE, allowNull: false },
    check_in_selfie_url: { type: DataTypes.TEXT, allowNull: true },
    check_in_latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
    check_in_longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
    check_out_time: { type: DataTypes.DATE, allowNull: true },
    check_out_selfie_url: { type: DataTypes.TEXT, allowNull: true },
    check_out_latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
    check_out_longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
    working_hours: { type: DataTypes.DECIMAL(4, 2), allowNull: true },
    status: {
      type: DataTypes.ENUM('present', 'absent', 'half_day', 'late', 'on_leave'),
      allowNull: false
    },
    is_location_valid: { type: DataTypes.BOOLEAN, allowNull: true }
  }, {
    tableName: 'attendance',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'date']
      },
      {
        fields: ['date']
      }
    ]
  });
  return Attendance;
};
