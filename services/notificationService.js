const { getIO } = require('../sockets');

exports.notifyUser = (userId, event, data) => {
  const io = getIO();
  io.to(`user_${userId}`).emit(event, data);
};