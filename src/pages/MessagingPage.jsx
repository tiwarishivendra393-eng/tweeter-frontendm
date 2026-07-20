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
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [participant, setParticipant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sendError, setSendError] = useState("");
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : true
  );
  const activeIdRef = useRef(activeId);

  activeIdRef.current = activeId;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await messagesApi.getConversations();
        const convos = res.data.conversations;
        setConversations(convos);

        const paramId = searchParams.get("conversation");
        if (paramId && convos.some((c) => c.id === paramId)) {
          setActiveId(paramId);
        } else if (!isMobile && convos.length > 0) {
          // Desktop: auto-select first conversation
          setActiveId(convos[0].id);
        }
        // Mobile: leave activeId null until user picks a chat
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
    // Only re-run when conversation query changes, not on every isMobile flip
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      setParticipant(null);
      return;
    }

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

  const handleSelect = (id) => {
    setActiveId(id);
    setSearchParams({ conversation: id }, { replace: true });
  };

  const handleBackToList = () => {
    setActiveId(null);
    setSearchParams({}, { replace: true });
  };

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
  // Mobile: list when no chat selected; chat when selected. Desktop: both.
  const showListOnMobile = !activeId;
  const showChatOnMobile = Boolean(activeId);

  if (loading) {
    return (
      <div className="max-w-[1128px] mx-auto px-3 sm:px-4 py-12 text-center">
        <p className="text-linkedin-muted text-sm">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1128px] mx-auto px-3 sm:px-4 py-4 sm:py-6">
      <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-4 h-[calc(100dvh-140px)] md:h-[calc(100vh-120px)] min-h-[320px] md:min-h-[500px]">
        <div
          className={`h-full min-h-0 ${
            showListOnMobile ? "block" : "hidden"
          } md:block`}
        >
          <ChatList
            conversations={conversations}
            activeId={activeId}
            onSelect={handleSelect}
          />
        </div>

        <div
          className={`flex flex-col h-full min-h-0 ${
            showChatOnMobile ? "flex" : "hidden"
          } md:flex`}
        >
          <ChatWindow
            conversation={activeConvo ? { ...activeConvo, messages } : null}
            participant={participant}
            currentUserId={user?.id}
            onBack={isMobile ? handleBackToList : undefined}
          />
          {sendError && (
            <p className="px-4 py-2 text-sm text-red-400 bg-red-500/10 border-t border-linkedin-border">
              {sendError}
            </p>
          )}
          {activeConvo && (
            <MessageInput onSend={handleSend} disabled={!activeId} />
          )}
        </div>
      </div>
    </div>
  );
}
