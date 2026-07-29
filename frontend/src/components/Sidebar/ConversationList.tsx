import React from 'react';
import { useChat } from '../../context/ChatContext';
import { ConversationItem } from './ConversationItem';

export const ConversationList: React.FC = () => {
  const { conversations, activeConversationId, setActiveConversation, searchQuery, messages } = useChat();

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const matchesName = conv.participant.name.toLowerCase().includes(query);
    const convMsgs = messages[conv.id] || [];
    const matchesContent = convMsgs.some(m => m.content.toLowerCase().includes(query));
    return matchesName || matchesContent;
  });

  return (
    <div className="flex-1 overflow-y-auto py-2">
      {filteredConversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center text-neutral-400 dark:text-neutral-500">
          <p className="text-sm">No conversations found</p>
          {searchQuery && (
            <p className="text-xs mt-1 text-neutral-500 dark:text-neutral-400">
              Try searching with another keyword
            </p>
          )}
        </div>
      ) : (
        <ul role="list" aria-label="Active conversations" className="space-y-0.5">
          {filteredConversations.map(conv => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === activeConversationId}
              onSelect={setActiveConversation}
            />
          ))}
        </ul>
      )}
    </div>
  );
};
