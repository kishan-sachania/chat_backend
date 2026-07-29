import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Conversation, Message, User, ChatContextType, MessageAttachment } from '../types/chat';
import { authService } from '../services/authService';
import { roomService } from '../services/roomService';

const DEFAULT_USER: User = {
  id: '',
  name: '',
  email: '',
  avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Guest',
  status: 'offline',
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeConversationId, setActiveConversationIdState] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [typingStatus, setTypingStatus] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [isMobileThreadOpen, setIsMobileThreadOpen] = useState<boolean>(false);

  // Authentication State
  const [token, setToken] = useState<string | null>(localStorage.getItem('chat_token'));
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedUser = localStorage.getItem('chat_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        return {
          id: u._id,
          name: u.username,
          email: u.email,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.username)}`,
          status: 'online',
        };
      } catch {
        return DEFAULT_USER;
      }
    }
    return DEFAULT_USER;
  });

  const isAuthenticated = useMemo(() => !!token, [token]);

  // WebSocket Ref
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Set lastMessage field for conversations on init and message changes
  useEffect(() => {
    setConversations(prev =>
      prev.map(conv => {
        const convMessages = messages[conv.id] || [];
        const lastMsg = convMessages.length > 0 ? convMessages[convMessages.length - 1] : undefined;
        return {
          ...conv,
          lastMessage: lastMsg,
        };
      })
    );
  }, [messages]);

  // Helper to send formatted JSON over WebSockets
  const sendSocketEvent = useCallback((event: string, data: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ event, data }));
    }
  }, []);

  // Fetch all rooms from backend
  const fetchRooms = useCallback(async () => {
    try {
      const res = await roomService.getRooms();
      if (res.success && res.data) {
        const mappedRooms: Conversation[] = res.data.map(room => {
          const virtualParticipant: User = {
            id: room._id,
            name: room.name,
            avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(room.name)}`,
            status: 'online',
            email: `${room.members.length} member${room.members.length === 1 ? '' : 's'}`,
          };
          return {
            id: room._id,
            participant: virtualParticipant,
            unreadCount: 0,
            isTyping: false,
          };
        });
        setConversations(mappedRooms);

        // Auto select first conversation if none is active
        if (mappedRooms.length > 0 && !activeConversationId) {
          setActiveConversationIdState(mappedRooms[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, [activeConversationId]);

  // Initialize REST API & WebSocket Connection once Authenticated
  useEffect(() => {
    if (!token) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      return;
    }

    // 1. Fetch current rooms list
    fetchRooms();

    // 2. Open WebSocket connection
    const wsUrl = `ws://localhost:5000?token=${token}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket Connected');
      // If we already have an active conversation, join it immediately
      if (activeConversationId) {
        ws.send(JSON.stringify({ event: 'join_room', data: { roomId: activeConversationId } }));
      }
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        const { event: socketEvent, data } = payload;

        switch (socketEvent) {
          case 'room_history': {
            const { roomId, messages: rawMessages } = data;
            const mappedMsgs: Message[] = rawMessages.map((m: any) => {
              const senderVal = typeof m.senderId === 'object' ? m.senderId._id : m.senderId;
              return {
                id: m._id,
                conversationId: m.roomId,
                senderId: senderVal,
                content: m.text,
                timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                status: 'read' as const,
              };
            });
            setMessages(prev => ({
              ...prev,
              [roomId]: mappedMsgs,
            }));
            break;
          }

          case 'receive_message': {
            const m = data;
            const senderVal = typeof m.senderId === 'object' ? m.senderId._id : m.senderId;
            const mappedMsg: Message = {
              id: m._id,
              conversationId: m.roomId,
              senderId: senderVal,
              content: m.text,
              timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: 'read' as const,
            };

            setMessages(prev => {
              const currentList = prev[m.roomId] || [];
              // Prevent duplicates
              if (currentList.some(msg => msg.id === mappedMsg.id)) {
                return prev;
              }
              return {
                ...prev,
                [m.roomId]: [...currentList, mappedMsg],
              };
            });
            break;
          }

          case 'user_typing': {
            const { roomId, userId } = data;
            // Don't show typing for self
            if (userId !== currentUser.id) {
              setTypingStatus(prev => ({ ...prev, [roomId]: true }));
              setConversations(prev =>
                prev.map(c => (c.id === roomId ? { ...c, isTyping: true } : c))
              );
            }
            break;
          }

          case 'user_stop_typing': {
            const { roomId, userId } = data;
            if (userId !== currentUser.id) {
              setTypingStatus(prev => ({ ...prev, [roomId]: false }));
              setConversations(prev =>
                prev.map(c => (c.id === roomId ? { ...c, isTyping: false } : c))
              );
            }
            break;
          }

          case 'error': {
            console.error('WebSocket server error:', data.message);
            break;
          }

          default:
            console.log('Unhandled WS event:', socketEvent, data);
        }
      } catch (err) {
        console.error('Error handling WS message:', err);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket Disconnected');
    };

    ws.onerror = (err) => {
      console.error('WebSocket Error:', err);
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [token, fetchRooms]);

  // Sync WebSocket room joining on Active Conversation changes
  const prevActiveRoomId = useRef<string | null>(null);
  useEffect(() => {
    if (activeConversationId !== prevActiveRoomId.current) {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        if (prevActiveRoomId.current) {
          sendSocketEvent('leave_room', { roomId: prevActiveRoomId.current });
        }
        if (activeConversationId) {
          sendSocketEvent('join_room', { roomId: activeConversationId });
        }
      }
      prevActiveRoomId.current = activeConversationId;
    }
  }, [activeConversationId, sendSocketEvent]);

  // Actions
  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const markAsRead = useCallback((conversationId: string) => {
    setConversations(prev =>
      prev.map(conv => (conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv))
    );
  }, []);

  const setActiveConversation = useCallback(
    (id: string | null) => {
      setActiveConversationIdState(id);
      if (id) {
        setIsMobileThreadOpen(true);
        markAsRead(id);
      } else {
        setIsMobileThreadOpen(false);
      }
    },
    [markAsRead]
  );

  const closeMobileThread = useCallback(() => {
    setIsMobileThreadOpen(false);
  }, []);

  const sendMessage = useCallback(
    (conversationId: string, content: string, _attachments?: MessageAttachment[]) => {
      sendSocketEvent('send_message', { roomId: conversationId, text: content });
    },
    [sendSocketEvent]
  );

  const sendTypingStatus = useCallback(
    (isTyping: boolean) => {
      if (activeConversationId) {
        sendSocketEvent(isTyping ? 'typing_start' : 'typing_stop', { roomId: activeConversationId });
      }
    },
    [activeConversationId, sendSocketEvent]
  );

  const login = useCallback(async (emailOrUsername: string, password: string) => {
    const res = await authService.login(emailOrUsername, password);
    if (res.success && res.data) {
      const u = res.data.user;
      const parsedUser: User = {
        id: u._id,
        name: u.username,
        email: u.email,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.username)}`,
        status: 'online',
      };
      localStorage.setItem('chat_token', res.data.token);
      localStorage.setItem('chat_user', JSON.stringify(u));
      setToken(res.data.token);
      setCurrentUser(parsedUser);
    }
  }, []);

  const register = useCallback(async (username: string, email: string, password: string) => {
    const res = await authService.register(username, email, password);
    if (res.success && res.data) {
      const u = res.data.user;
      const parsedUser: User = {
        id: u._id,
        name: u.username,
        email: u.email,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.username)}`,
        status: 'online',
      };
      localStorage.setItem('chat_token', res.data.token);
      localStorage.setItem('chat_user', JSON.stringify(u));
      setToken(res.data.token);
      setCurrentUser(parsedUser);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('chat_token');
    localStorage.removeItem('chat_user');
    setToken(null);
    setCurrentUser(DEFAULT_USER);
    setConversations([]);
    setMessages({});
    setActiveConversationIdState(null);
  }, []);

  const createRoom = useCallback(async (name: string, members: string[] = [], isGroup = true) => {
    const res = await roomService.createRoom(name, members, isGroup);
    if (res.success && res.data) {
      const room = res.data;
      const virtualParticipant: User = {
        id: room._id,
        name: room.name,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(room.name)}`,
        status: 'online',
        email: `${room.members.length} member${room.members.length === 1 ? '' : 's'}`,
      };
      const newConv: Conversation = {
        id: room._id,
        participant: virtualParticipant,
        unreadCount: 0,
        isTyping: false,
      };
      setConversations(prev => [newConv, ...prev]);
      setActiveConversationIdState(room._id);
    }
  }, []);

  const contextValue = useMemo<ChatContextType>(
    () => ({
      activeConversationId,
      conversations,
      messages,
      typingStatus,
      searchQuery,
      theme,
      currentUser,
      isMobileThreadOpen,
      isAuthenticated,
      setActiveConversation,
      sendMessage,
      setSearchQuery,
      toggleTheme,
      markAsRead,
      closeMobileThread,
      login,
      register,
      logout,
      createRoom,
      sendTypingStatus,
    }),
    [
      activeConversationId,
      conversations,
      messages,
      typingStatus,
      searchQuery,
      theme,
      currentUser,
      isMobileThreadOpen,
      isAuthenticated,
      setActiveConversation,
      sendMessage,
      setSearchQuery,
      toggleTheme,
      markAsRead,
      closeMobileThread,
      login,
      register,
      logout,
      createRoom,
      sendTypingStatus,
    ]
  );

  return <ChatContext.Provider value={contextValue}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
