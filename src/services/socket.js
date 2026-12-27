import { io } from 'socket.io-client'

const isLocalHost =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1'

const SERVER_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (isLocalHost
    ? `${window.location.protocol}//${window.location.hostname}:4000`
    : window.location.origin)

let socketInstance = null

export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(SERVER_URL, {
      autoConnect: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    })
  }
  return socketInstance
}

export { SERVER_URL }
