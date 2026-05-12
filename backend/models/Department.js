module.exports = (sequelize, DataTypes) => {
  const Department = sequelize.define('Department', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    head_user_id: { type: DataTypes.INTEGER, allowNull: true },
    office_latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
    office_longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
    allowed_radius_meters: { type: DataTypes.INTEGER, defaultValue: 100 }
  }, {
    tableName: 'departments',
    timestamps: true
  });
  return Department;
};
