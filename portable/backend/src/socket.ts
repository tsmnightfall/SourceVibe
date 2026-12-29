import { Server } from 'http';
import { Server as IOServer } from 'socket.io';

let io: IOServer;

export const initSocket = (server: Server) => {
  io = new IOServer(server, {
    cors: { origin: '*' }
  });

  io.on('connection', socket => {
    console.log('Client connected', socket.id);
    socket.on('joinProject', projectId => socket.join(`project_${projectId}`));
  });
};

export const notifyProject = (projectId: number, event: string, payload: any) => {
  if (!io) return;
  io.to(`project_${projectId}`).emit(event, payload);
};
