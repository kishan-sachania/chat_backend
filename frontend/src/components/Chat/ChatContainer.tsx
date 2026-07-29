import React from 'react';
import { ChatHeader } from './ChatHeader';
import { MessageFeed } from './MessageFeed';
import { MessageInput } from './MessageInput';

export const ChatContainer: React.FC = () => {
  return (
    <main className="flex-1 flex flex-col h-full bg-base-light dark:bg-base-dark overflow-hidden transition-colors duration-200">
      <ChatHeader />
      <MessageFeed />
      <MessageInput />
    </main>
  );
};
