import { Server } from 'socket.io';

let io;

export function createSocketServer(httpServer){
	io = new Server(httpServer, { cors: { origin: process.env.ALLOWED_ORIGIN || '*' } });
	io.on('connection', () => {});
}

export function broadcast(event, payload){
	if (io){ io.emit(event, payload); }
}

