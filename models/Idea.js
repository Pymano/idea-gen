module.exports = (sequelize, DataTypes) => {
  const Idea = sequelize.define('Idea', {
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    topic: { type: DataTypes.STRING, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: false }
  });
  Idea.associate = (models) => {
    Idea.belongsTo(models.User, { foreignKey: 'userId' });
    Idea.hasMany(models.Comment, { foreignKey: 'ideaId', onDelete: 'CASCADE' });
    Idea.belongsToMany(models.User, { through: models.Like, foreignKey: 'ideaId', as: 'likedBy' });
  };
  return Idea;
};