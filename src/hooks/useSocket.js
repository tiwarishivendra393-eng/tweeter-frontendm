import { useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";

let socket = null;

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function useSocket() {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!socket) {
      // Connect to the deployed backend in production (VITE_API_URL),
      // or fall back to "/" locally where the Vite proxy handles it.
      const socketUrl = import.meta.env.VITE_API_URL || "/";
      socket = io(socketUrl, { transports: ["websocket", "polling"] });
    }
    socketRef.current = socket;
  }, []);

  const joinUser = useCallback((userId) => {
    socketRef.current?.emit("join_user", userId);
  }, []);

  const leaveUser = useCallback((userId) => {
    socketRef.current?.emit("leave_user", userId);
  }, []);

  const joinConversation = useCallback((conversationId) => {
    socketRef.current?.emit("join_conversation", conversationId);
  }, []);

  const leaveConversation = useCallback((conversationId) => {
    socketRef.current?.emit("leave_conversation", conversationId);
  }, []);

  const onNewMessage = useCallback((callback) => {
    const currentSocket = socketRef.current;
    if (!currentSocket) return () => {};

    currentSocket.on("new_message", callback);
    return () => currentSocket.off("new_message", callback);
  }, []);

  const onUnreadUpdate = useCallback((callback) => {
    const currentSocket = socketRef.current;
    if (!currentSocket) return () => {};

    currentSocket.on("unread_update", callback);
    return () => currentSocket.off("unread_update", callback);
  }, []);

  const onNewNotification = useCallback((callback) => {
    const currentSocket = socketRef.current;
    if (!currentSocket) return () => {};

    currentSocket.on("new_notification", callback);
    return () => currentSocket.off("new_notification", callback);
  }, []);

  return {
    joinUser,
    leaveUser,
    joinConversation,
    leaveConversation,
    onNewMessage,
    onUnreadUpdate,
    onNewNotification,
  };
}
