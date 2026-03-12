const { Comment, User } = require('../models');

exports.createComment = async (req, res) => {
  const { content, parentId } = req.body;
  const ideaId = req.params.ideaId;
  const comment = await Comment.create({
    content,
    ideaId,
    userId: req.user.id,
    parentId: parentId || null
  });
  const newComment = await Comment.findByPk(comment.id, {
    include: [{ model: User, attributes: ['id', 'username'] }]
  });
  res.status(201).json(newComment);
};