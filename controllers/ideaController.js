const { Idea, User, Comment, Like } = require('../models');
const { sequelize } = require('../models');
const { Op } = require('sequelize');
const ideaQueue = require('../queues/ideaQueue');

exports.generateIdea = async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) {
      return res.status(400).json({ error: 'Тема обязательна' });
    }
    await ideaQueue.add({ topic, userId: req.user.id });
    res.json({ message: 'Идея поставлена в очередь генерации, вы получите уведомление' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при постановке в очередь' });
  }
};

exports.getIdeas = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'createdAt', order = 'DESC', topic, search } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (topic) where.topic = topic;
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const ideas = await Idea.findAndCountAll({
      where,
      include: [{ model: User, attributes: ['id', 'username'] }],
      order: [[sort, order]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      distinct: true
    });

    const ideaIds = ideas.rows.map(i => i.id);

    let statsMap = {};
    if (ideaIds.length > 0) {
      const voteStats = await Like.findAll({
        where: { ideaId: ideaIds },
        attributes: [
          'ideaId',
          [sequelize.fn('SUM', sequelize.literal('CASE WHEN vote = 1 THEN 1 ELSE 0 END')), 'likesCount'],
          [sequelize.fn('SUM', sequelize.literal('CASE WHEN vote = -1 THEN 1 ELSE 0 END')), 'dislikesCount']
        ],
        group: ['ideaId']
      });

      statsMap = voteStats.reduce((acc, s) => {
        acc[s.ideaId] = {
          likesCount: parseInt(s.get('likesCount')) || 0,
          dislikesCount: parseInt(s.get('dislikesCount')) || 0
        };
        return acc;
      }, {});
    }

    let userVotesMap = {};
    if (req.user && ideaIds.length > 0) {
      const userVotes = await Like.findAll({ where: { userId: req.user.id, ideaId: ideaIds } });
      userVotesMap = userVotes.reduce((acc, v) => {
        acc[v.ideaId] = v.vote;
        return acc;
      }, {});
    }

    ideas.rows.forEach(idea => {
      idea.setDataValue('likesCount', statsMap[idea.id]?.likesCount || 0);
      idea.setDataValue('dislikesCount', statsMap[idea.id]?.dislikesCount || 0);
      idea.setDataValue('myVote', userVotesMap[idea.id] || null);
    });

    res.json({
      total: ideas.count,
      pages: Math.ceil(ideas.count / limit),
      currentPage: parseInt(page),
      data: ideas.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при получении списка идей' });
  }
};

exports.getIdea = async (req, res) => {
  try {
    const idea = await Idea.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ['id', 'username'] },
        {
          model: Comment,
          include: [
            { model: User, attributes: ['id', 'username'] },
            {
              model: Comment,
              as: 'replies',
              include: [{ model: User, attributes: ['id', 'username'] }]
            }
          ],
          where: { parentId: null },
          required: false
        }
      ]
    });

    if (!idea) {
      return res.status(404).json({ error: 'Идея не найдена' });
    }

    const voteStats = await Like.findAll({
      where: { ideaId: idea.id },
      attributes: [
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN vote = 1 THEN 1 ELSE 0 END')), 'likesCount'],
        [sequelize.fn('SUM', sequelize.literal('CASE WHEN vote = -1 THEN 1 ELSE 0 END')), 'dislikesCount']
      ]
    });
    const stats = voteStats[0] || { likesCount: 0, dislikesCount: 0 };
    idea.setDataValue('likesCount', parseInt(stats.get('likesCount')) || 0);
    idea.setDataValue('dislikesCount', parseInt(stats.get('dislikesCount')) || 0);

    if (req.user) {
      const userVote = await Like.findOne({ where: { userId: req.user.id, ideaId: idea.id } });
      idea.setDataValue('myVote', userVote ? userVote.vote : null);
    } else {
      idea.setDataValue('myVote', null);
    }

    res.json(idea);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при получении идеи' });
  }
};

exports.voteIdea = async (req, res) => {
  try {
    const ideaId = req.params.id;
    const userId = req.user.id;
    const { vote } = req.body;

    if (![1, -1].includes(vote)) {
      return res.status(400).json({ error: 'Vote must be 1 (like) or -1 (dislike)' });
    }

    const idea = await Idea.findByPk(ideaId);
    if (!idea) {
      return res.status(404).json({ error: 'Идея не найдена' });
    }

    const existing = await Like.findOne({ where: { userId, ideaId } });

    if (existing) {
      if (existing.vote === vote) {
        await existing.destroy();
        return res.json({ voted: null });
      } else {
        existing.vote = vote;
        await existing.save();
        return res.json({ voted: vote });
      }
    } else {
      await Like.create({ userId, ideaId, vote });
      return res.json({ voted: vote });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при обработке голоса' });
  }
};