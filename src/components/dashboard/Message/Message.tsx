"use client";

import { getSocket } from "@/lib/socket";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  SearchOutlined,
  PaperClipOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { useGetAllChatConversationsQuery, useGetChatMessagesQuery } from "@/redux/features/chat/chatApi";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser, selectCurrentToken } from "@/redux/features/auth/authSlice";

export default function Message() {
  const user = useAppSelector(selectCurrentUser);
  const accessToken = useAppSelector(selectCurrentToken);

  const [activeChatId, setActiveChatId] = useState<string>("");
  const [messages, setMessages] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [inputText, setInputText] = useState<string>("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch all conversations
  const { data: conversationData, refetch: refetchConversations, isLoading: isLoadingConversations } = useGetAllChatConversationsQuery(undefined);

  // Normalize conversation data list from query
  const conversations = conversationData?.data
    ? Array.isArray(conversationData.data)
      ? conversationData.data
      : [conversationData.data]
    : [];

  // Fetch messages of active conversation (fetching up to 100 messages for sufficient history)
  const { data: messageData, refetch: refetchMessages, isLoading: isLoadingMessages } = useGetChatMessagesQuery(
    { conversationId: activeChatId, limit: 100 },
    { skip: !activeChatId }
  );

  // Set active conversation automatically when conversation list is loaded
  useEffect(() => {
    if (conversations.length > 0 && !activeChatId) {
      setActiveChatId(conversations[0].id);
    }
  }, [conversations, activeChatId]);

  // Load fetch messages into local state for real-time reactivity
  useEffect(() => {
    if (messageData?.data) {
      const apiMessages = [...messageData.data];
      // Check if sorted descending (first item is newer than last item) and reverse to ascending (oldest first)
      if (apiMessages.length > 1) {
        const firstTime = new Date(apiMessages[0].createdAt || 0).getTime();
        const lastTime = new Date(apiMessages[apiMessages.length - 1].createdAt || 0).getTime();
        if (firstTime > lastTime) {
          apiMessages.reverse();
        }
      }
      setMessages(apiMessages);
    }
  }, [messageData]);

  // Socket Connection management & Authentication
  useEffect(() => {
    if (!accessToken) return;

    const socket = getSocket();
    
    // Set JWT token in handshake authentication payload
    socket.auth = {
      token: accessToken,
    };

    socket.connect();

    socket.on("connect", () => {
      console.log("🔌 Socket connected successfully:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("❌ Socket connection error:", err.message);
    });

    return () => {
      socket.disconnect();
    };
  }, [accessToken]);

  // Join Room for the active Conversation
  useEffect(() => {
    if (!activeChatId) return;

    const socket = getSocket();

    // Emit join_room with conversationId object matching backend payload destructuring
    socket.emit("join_room", { conversationId: activeChatId });
    console.log(`📡 Emitted join_room for room_${activeChatId}`);

    return () => {
      // In Next.js App Router dynamic page changes, clean up listeners if leaving
      console.log(`🧹 Leaving room_${activeChatId}`);
    };
  }, [activeChatId]);

  // Socket message listeners
  useEffect(() => {
    const socket = getSocket();

    // Listen to backend broadcast event "new_message"
    socket.on("new_message", (message: any) => {
      console.log("📩 Socket new_message received:", message);

      if (message.conversationId === activeChatId) {
        setMessages((prev) => {
          // Avoid duplicate appends
          if (prev.some((m) => (m.id || m._id) === (message.id || message._id))) return prev;

          // Replace optimistic local messages if one matches by content
          const localIndex = prev.findIndex((m) => m.id.startsWith("msg-local-") && m.content === message.content);
          if (localIndex !== -1) {
            const updated = [...prev];
            updated[localIndex] = message;
            return updated;
          }

          return [...prev, message];
        });
      }

      // Automatically refresh the conversation preview details in the left list
      refetchConversations();
    });

    // Listen for admin room conversation list update (e.g. from user active changes)
    socket.on("conversation_list_update", (data: any) => {
      console.log("🔔 Socket conversation_list_update event:", data);
      refetchConversations();
    });

    return () => {
      socket.off("new_message");
      socket.off("conversation_list_update");
    };
  }, [activeChatId, refetchConversations]);

  // Helper function to extract chat partner details
  const getChatPartner = (chat: any) => {
    if (!chat) return null;
    
    // The backend connects conversations to client users via `chat.user`.
    // In this Admin view, the chat partner is the client user.
    const name = chat.user?.name || "Client User";
    const avatar = chat.user?.avatar || chat.user?.avatarUrl || null;
    const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
    const status = chat.unreadCount > 0 ? `${chat.unreadCount} unread` : "Active now";

    return {
      id: chat.userId || chat.id,
      name,
      avatar,
      initials,
      status,
    };
  };

  const activeChat = conversations.find((c: any) => c.id === activeChatId) || conversations[0];
  const activePartner = getChatPartner(activeChat);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !user || !activeChatId) return;

    const socket = getSocket();

    // Optimistic payload local update
    const messagePayload = {
      id: `msg-local-${Date.now()}`,
      senderId: user.id,
      senderRole: user.role || "SUPER_ADMIN",
      content: inputText.trim(),
      createdAt: new Date().toISOString(),
    };

    // Emit send_message with correct payload parameters matching backend destructuring
    socket.emit("send_message", {
      conversationId: activeChatId,
      content: inputText.trim(),
    });

    setMessages((prev) => [...prev, messagePayload]);
    setInputText("");
  };

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Date formatting for logical chat bubble grouping
  const formatDateHeader = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Filter conversations list by search query
  const filteredConversations = conversations.filter((c: any) => {
    const partner = getChatPartner(c);
    return partner?.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="p-4 sm:p-6 h-[calc(100vh-120px)] flex flex-col gap-6">
      {/* Page Title & Details */}
      <div className="flex flex-col gap-1 shrink-0">
        <h2 className="text-2xl font-bold text-slate-800 m-0">Messages</h2>
        <p className="text-sm text-slate-500">
          Chat with your clients and colleagues in real-time.
        </p>
      </div>

      {/* Main Messages Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        
        {/* Left Section: All Conversation Sidebar */}
        <div className="w-full lg:w-[320px] bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col shrink-0 overflow-hidden">
          
          <div className="p-5 border-b border-slate-100 shrink-0">
            <h3 className="text-lg font-bold text-slate-800 mb-4">All Conversation</h3>
            
            {/* Search Input */}
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base flex items-center">
                <SearchOutlined />
              </span>
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-full bg-slate-50 border border-slate-200/80 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#2686C3] focus:bg-white transition-all duration-200"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1.5">
            {isLoadingConversations ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={`skeleton-conv-${idx}`}
                  className="w-full flex items-center gap-3.5 p-3 rounded-xl border border-transparent"
                >
                  {/* Avatar Skeleton */}
                  <div className="w-11 h-11 rounded-full bg-slate-200 animate-pulse shrink-0" />

                  {/* Details Skeleton */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between mb-1.5">
                      <div className="h-4 bg-slate-200 rounded animate-pulse w-2/3" />
                      <div className="h-3 bg-slate-200 rounded animate-pulse w-8 shrink-0" />
                    </div>
                    <div className="h-3 bg-slate-200 rounded animate-pulse w-5/6" />
                  </div>
                </div>
              ))
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((chat: any) => {
                const partner = getChatPartner(chat);
                if (!partner) return null;

                const chatId = chat.id;
                const isActive = chatId === activeChatId;
                const lastMsg = chat.lastMessage?.content || chat.lastMessage?.text || "";

                return (
                  <button
                    key={chatId}
                    onClick={() => {
                      setActiveChatId(chatId);
                    }}
                    className={`w-full flex items-center gap-3.5 p-3 rounded-xl transition-all duration-200 text-left border ${isActive
                      ? "bg-[#E4F5FF] border-[#E4F5FF] shadow-sm"
                      : "bg-transparent border-transparent hover:bg-slate-50"
                      }`}
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0 w-11 h-11">
                      {partner.avatar ? (
                        <div className="w-full h-full rounded-full overflow-hidden border border-slate-200/60 bg-slate-50 flex items-center justify-center">
                          <Image
                            src={partner.avatar}
                            alt={partner.name}
                            width={44}
                            height={44}
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#2686C3] to-[#4fa8e2] text-white font-bold flex items-center justify-center text-sm shadow-sm">
                          {partner.initials}
                        </div>
                      )}
                      
                      {chat.unreadCount > 0 && (
                        <span className="absolute bottom-0 right-0 w-5 h-5 bg-red-500 border-2 border-white rounded-full text-white text-[9px] flex items-center justify-center font-bold">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>

                    {/* Chat details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between mb-1">
                        <span className="font-bold text-slate-800 text-[15px] truncate">
                          {partner.name}
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {chat.lastMessage ? new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                        </span>
                      </div>
                      
                      {/* Short preview of last message */}
                      <p className={`text-xs truncate m-0 ${chat.unreadCount > 0 ? "text-slate-800 font-semibold" : "text-slate-500 font-normal"}`}>
                        {lastMsg || "No messages yet"}
                      </p>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <p className="text-sm text-slate-400 m-0">No conversations found</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Active Message Area */}
        {activePartner ? (
          <div className="flex-1 bg-transparent rounded-2xl flex flex-col min-w-0 overflow-hidden">
            
            {/* Active Contact Header */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-3.5 mb-4 shrink-0">
              <div className="relative w-12 h-12">
                {activePartner.avatar ? (
                  <div className="w-full h-full rounded-full overflow-hidden border border-slate-100 bg-slate-50 flex items-center justify-center">
                    <Image
                      src={activePartner.avatar}
                      alt={activePartner.name}
                      width={48}
                      height={48}
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#2686C3] to-[#4fa8e2] text-white font-bold flex items-center justify-center text-base shadow-sm">
                    {activePartner.initials}
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-bold text-slate-800 text-[16px] m-0 leading-tight">
                  {activePartner.name}
                </h4>
                <p className="text-xs text-slate-400 m-0 mt-1 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
                  Active now
                </p>
              </div>
            </div>

            {/* Messages Timeline & Input Box */}
            <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col min-h-0 overflow-hidden">
              
              {/* Scrollable messages container */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-white">
                {isLoadingMessages ? (
                  <div className="space-y-6">
                    {/* Left side bubble */}
                    <div className="flex justify-start">
                      <div className="w-2/3 sm:w-1/2 h-12 bg-[#E4F5FF]/60 border border-[#d2eaff]/40 rounded-2xl rounded-tl-none animate-pulse" />
                    </div>
                    {/* Right side bubble */}
                    <div className="flex justify-end">
                      <div className="w-1/2 sm:w-1/3 h-10 bg-slate-100 border border-slate-150 rounded-2xl rounded-tr-none animate-pulse" />
                    </div>
                    {/* Left side bubble */}
                    <div className="flex justify-start">
                      <div className="w-3/4 sm:w-2/3 h-16 bg-[#E4F5FF]/60 border border-[#d2eaff]/40 rounded-2xl rounded-tl-none animate-pulse" />
                    </div>
                    {/* Right side bubble */}
                    <div className="flex justify-end">
                      <div className="w-1/3 sm:w-1/4 h-10 bg-slate-100 border border-slate-150 rounded-2xl rounded-tr-none animate-pulse" />
                    </div>
                    {/* Left side bubble */}
                    <div className="flex justify-start">
                      <div className="w-1/2 sm:w-1/3 h-10 bg-[#E4F5FF]/60 border border-[#d2eaff]/40 rounded-2xl rounded-tl-none animate-pulse" />
                    </div>
                  </div>
                ) : messages && messages.length > 0 ? (
                  (() => {
                    let lastTimestamp = "";
                    return messages.map((msg) => {
                      const msgDate = formatDateHeader(msg.createdAt || msg.timestamp);
                      const showDateHeader = msgDate !== lastTimestamp;
                      lastTimestamp = msgDate;

                      const isMe = msg.senderRole === "SUPER_ADMIN" || msg.senderRole === "ADMIN" || msg.senderId === user?.id;

                      return (
                        <div key={msg.id || msg._id} className="space-y-4">
                          {showDateHeader && (
                            <div className="flex justify-center my-4 shrink-0">
                              <span className="text-[10px] sm:text-xs font-semibold text-slate-400 tracking-wider uppercase bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                {msgDate}
                              </span>
                            </div>
                          )}

                          <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed shadow-sm transition-all ${isMe
                                ? "bg-slate-50 text-slate-700 border border-slate-150 rounded-tr-none font-normal"
                                : "bg-[#E4F5FF] text-slate-800 rounded-tl-none border border-[#d2eaff] font-normal"
                                }`}
                            >
                              {msg.content || msg.text}
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <p className="text-sm text-slate-400 font-normal">No messages yet. Send a message to start the conversation!</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Action Area */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-slate-100 bg-white flex items-center gap-3 shrink-0"
              >
                {/* Attachment Button */}
                <button
                  type="button"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-[#2686C3] hover:bg-slate-50 transition-all shrink-0 cursor-pointer border border-slate-150 shadow-sm"
                  title="Attach file"
                >
                  <PaperClipOutlined className="text-[18px]" />
                </button>

                {/* Message Input */}
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Write message"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-slate-50/80 border border-slate-200/80 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#2686C3] focus:bg-white transition-all duration-200"
                  />
                </div>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-white transition-all shrink-0 cursor-pointer shadow-sm ${inputText.trim()
                    ? "bg-[#2686C3] hover:bg-[#1c689b] active:scale-95"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }`}
                >
                  <div className="flex items-center justify-center font-bold text-base">
                    <SendOutlined />
                  </div>
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center p-6 text-center">
            <p className="text-slate-400 font-medium">Select a conversation from the list to start chatting.</p>
          </div>
        )}

      </div>
    </div>
  );
}
