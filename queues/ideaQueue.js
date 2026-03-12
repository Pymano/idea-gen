const Bull = require('bull');
const { REDIS_URL } = process.env;
const ideaQueue = new Bull('idea generation', REDIS_URL);
module.exports = ideaQueue;