import { io } from 'socket.io-client';
import { getApiUrl } from './api.js';

let socketInstance;
export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(getApiUrl(), { transports: ['websocket'], autoConnect: true });
  }
  return socketInstance;
}
