import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Connect to WebSocket server
    const socketInstance = io('http://localhost:5000');

    socketInstance.on('connect', () => {
      console.log('SocketContext: Connected to WebSocket Server! ID:', socketInstance.id);
      // Join user specific room
      socketInstance.emit('join', user.id);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
      console.log('SocketContext: Disconnected from WebSocket Server');
    };
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};
