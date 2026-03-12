const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

function initSocket(server) {
  io = socketIO(server, { cors: { origin: '*' } });
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) return next(err);
      socket.userId = decoded.id;
      next();
    });
  }).on('connection', (socket) => {
    socket.join(`user_${socket.userId}`);
    socket.on('disconnect', () => socket.leave(`user_${socket.userId}`));
  });
  return io;
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

module.exports = { initSocket, getIO };