module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('user', 'admin'), defaultValue: 'user' }
  });
  User.associate = (models) => {
    User.hasMany(models.Idea, { foreignKey: 'userId', onDelete: 'CASCADE' });
    User.hasMany(models.Comment, { foreignKey: 'userId' });
    User.belongsToMany(models.Idea, { through: models.Like, foreignKey: 'userId', as: 'likedIdeas' });
  };
  return User;
};