export type UserStatus = 'online' | 'offline' | 'away';

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: UserStatus;
  lastSeen?: string;
  email?: string;
}

export type AttachmentType = 'image' | 'file';

export interface MessageAttachment {
  id: string;
  type: AttachmentType;
  url: string;
  name: string;
  size?: string;
}

export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: string; // ISO string or formatted timestamp
  status: MessageStatus;
  attachments?: MessageAttachment[];
}

export interface Conversation {
  id: string;
  participant: User;
  lastMessage?: Message;
  unreadCount: number;
  isTyping?: boolean;
}

export interface ChatContextType {
  activeConversationId: string | null;
  conversations: Conversation[];
  messages: Record<string, Message[]>; // conversationId -> Message[]
  typingStatus: Record<string, boolean>; // conversationId -> boolean
  searchQuery: string;
  theme: 'light' | 'dark';
  currentUser: User;
  isMobileThreadOpen: boolean;
  isAuthenticated: boolean;
  
  // Actions
  setActiveConversation: (id: string | null) => void;
  sendMessage: (conversationId: string, content: string, attachments?: MessageAttachment[]) => void;
  setSearchQuery: (query: string) => void;
  toggleTheme: () => void;
  markAsRead: (conversationId: string) => void;
  closeMobileThread: () => void;
  
  // New actions
  login: (emailOrUsername: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  createRoom: (name: string, members?: string[], isGroup?: boolean) => Promise<void>;
  sendTypingStatus: (isTyping: boolean) => void;
}
