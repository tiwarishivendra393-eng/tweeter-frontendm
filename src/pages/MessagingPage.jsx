import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import ChatList from "../components/messaging/ChatList";
import ChatWindow from "../components/messaging/ChatWindow";
import MessageInput from "../components/messaging/MessageInput";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket";
import * as messagesApi from "../api/messages.api";
import { dispatchRefreshBadges } from "../utils/badgeEvents";

export default function MessagingPage() {
  const { user } = useAuth();
  const { joinConversation, leaveConversation, onNewMessage } = useSocket();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [participant, setParticipant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sendError, setSendError] = useState("");
  const activeIdRef = useRef(activeId);

  activeIdRef.current = activeId;

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await messagesApi.getConversations();
        const convos = res.data.conversations;
        setConversations(convos);

        const paramId = searchParams.get("conversation");
        if (paramId && convos.some((c) => c.id === paramId)) {
          setActiveId(paramId);
        } else if (convos.length > 0) {
          setActiveId(convos[0].id);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, [searchParams]);

  useEffect(() => {
    if (!activeId) return;

    let cancelled = false;

    const fetchMessages = async () => {
      try {
        const res = await messagesApi.getMessages(activeId);
        if (!cancelled) {
          setMessages(res.data.messages);
          setParticipant(res.data.conversation.participant);
          setConversations((prev) =>
            prev.map((c) =>
              c.id === activeId ? { ...c, unread: 0 } : c
            )
          );
          dispatchRefreshBadges();
        }
      } catch {
        if (!cancelled) {
          setMessages([]);
          setParticipant(null);
        }
      }
    };

    fetchMessages();
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  useEffect(() => {
    if (!activeId) return;

    joinConversation(activeId);
    return () => leaveConversation(activeId);
  }, [activeId, joinConversation, leaveConversation]);

  useEffect(() => {
    const handler = ({ conversationId, message }) => {
      if (conversationId === activeIdRef.current) {
        setMessages((prev) =>
          prev.some((m) => m.id === message.id) ? prev : [...prev, message]
        );
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessage: message.text,
                lastMessageTime: message.timestamp,
              }
            : c
        )
      );
    };

    return onNewMessage(handler);
  }, [onNewMessage]);

  const handleSend = async (text) => {
    if (!activeId) return;
    setSendError("");

    try {
      const res = await messagesApi.sendMessage(activeId, text);
      const message = res.data.message;
      setMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeId
            ? { ...c, lastMessage: text, lastMessageTime: message.timestamp }
            : c
        )
      );
    } catch (err) {
      setSendError(err.message || "Failed to send message");
    }
  };

  const activeConvo = conversations.find((c) => c.id === activeId);

  if (loading) {
    return (
      <div className="max-w-[1128px] mx-auto px-4 py-12 text-center">
        <p className="text-linkedin-muted text-sm">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1128px] mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-4 h-[calc(100vh-120px)] min-h-[500px]">
        <ChatList
          conversations={conversations}
          activeId={activeId}
          onSelect={setActiveId}
        />

        <div className="flex flex-col h-full min-h-[400px]">
          <ChatWindow
            conversation={activeConvo ? { ...activeConvo, messages } : null}
            participant={participant}
            currentUserId={user?.id}
          />
          {sendError && (
            <p className="px-4 py-2 text-sm text-red-400 bg-red-500/10 border-t border-linkedin-border">{sendError}</p>
          )}
          {activeConvo && (
            <MessageInput onSend={handleSend} disabled={!activeId} />
          )}
        </div>
      </div>
    </div>
  );
}
