const ideaQueue = require('../queues/ideaQueue');
const { Idea } = require('../models');
const aiService = require('../services/aiService');
const { publishNotification } = require('../services/notificationGateway');

ideaQueue.process(async (job) => {
  const { topic, userId } = job.data;
  const generated = await aiService.generateIdea(topic);
  const idea = await Idea.create({
    title: generated.title,
    description: generated.description,
    topic,
    userId
  });
  publishNotification(userId, 'ideaGenerated', idea);
  return idea;
});