import React from 'react';
import { useChat } from '../context/ChatContext';
import { Sidebar } from './Sidebar/Sidebar';
import { ChatContainer } from './Chat/ChatContainer';
import { EmptyState } from './Common/EmptyState';

export const ChatLayout: React.FC = () => {
  const { activeConversationId, isMobileThreadOpen } = useChat();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-base-light dark:bg-base-dark antialiased transition-colors duration-200">
      {/* Sidebar: Visible on desktop or when no thread is active on mobile */}
      <div
        className={`h-full w-full md:w-auto flex-shrink-0 ${
          isMobileThreadOpen ? 'hidden md:flex' : 'flex'
        }`}
      >
        <Sidebar />
      </div>

      {/* Main Messaging Area: Visible on desktop or when thread is active on mobile */}
      <div
        className={`h-full flex-1 flex flex-col ${
          isMobileThreadOpen ? 'flex' : 'hidden md:flex'
        }`}
      >
        {activeConversationId ? <ChatContainer /> : <EmptyState />}
      </div>
    </div>
  );
};
