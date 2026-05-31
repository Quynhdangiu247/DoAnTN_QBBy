let io;

export const getIO = () => {
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
}

export const setIO = (server) => { io = server; };