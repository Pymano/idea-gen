const Redis = require('ioredis');
const { getIO } = require('../sockets');

const redis = new Redis(process.env.REDIS_URL);
const CHANNEL = 'notifications';

exports.publishNotification = (userId, event, data) => {
  redis.publish(CHANNEL, JSON.stringify({ userId, event, data }));
};

exports.subscribeToNotifications = () => {
  redis.subscribe(CHANNEL, (err, count) => {
    if (err) console.error('Failed to subscribe:', err);
    else console.log(`Subscribed to ${count} channel(s)`);
  });

  redis.on('message', (channel, message) => {
    if (channel === CHANNEL) {
      const { userId, event, data } = JSON.parse(message);
      const io = getIO();
      io.to(`user_${userId}`).emit(event, data);
    }
  });
};