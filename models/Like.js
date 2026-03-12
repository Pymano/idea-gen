module.exports = (sequelize, DataTypes) => {
  const Like = sequelize.define('Like', {
    userId: { type: DataTypes.INTEGER, allowNull: false },
    ideaId: { type: DataTypes.INTEGER, allowNull: false },
    vote: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, validate: { isIn: [[1, -1]] } }
  }, {
    indexes: [{ unique: true, fields: ['userId', 'ideaId'] }]
  });
  return Like;
};