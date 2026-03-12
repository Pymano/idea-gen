const { User, Idea, Comment } = require('../models');

exports.deleteUser = async (req, res) => {
  await User.destroy({ where: { id: req.params.id } });
  res.status(204).send();
};

exports.deleteIdea = async (req, res) => {
  await Idea.destroy({ where: { id: req.params.id } });
  res.status(204).send();
};

exports.deleteComment = async (req, res) => {
  await Comment.destroy({ where: { id: req.params.id } });
  res.status(204).send();
};