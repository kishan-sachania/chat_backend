import React from 'react';
import { Conversation } from '../../types/chat';

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = React.memo(
  ({ conversation, isActive, onSelect }) => {
    const { participant, lastMessage, unreadCount, isTyping } = conversation;

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(conversation.id);
      }
    };

    const statusBgMap = {
      online: 'bg-emerald-500',
      away: 'bg-amber-500',
      offline: 'bg-neutral-400',
    };

    return (
      <li
        role="listitem"
        tabIndex={0}
        onClick={() => onSelect(conversation.id)}
        onKeyDown={handleKeyDown}
        className={`group flex items-center space-x-3 p-3 mx-2 my-1 rounded-2xl cursor-pointer transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500 ${
          isActive
            ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-100 font-medium'
            : 'hover:bg-neutral-100 dark:hover:bg-surface-dark-muted text-neutral-900 dark:text-neutral-200'
        }`}
      >
        {/* Avatar with Status Badge */}
        <div className="relative flex-shrink-0">
          <img
            src={participant.avatar}
            alt={participant.name}
            className="w-12 h-12 rounded-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
          <span
            className={`absolute bottom-0 right-0 w-3.5 h-3.5 ${statusBgMap[participant.status]} rounded-full ring-2 ring-white dark:ring-surface-dark-card`}
            title={`Status: ${participant.status}`}
          />
        </div>

        {/* Info & Last Message Preview */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold truncate text-neutral-900 dark:text-neutral-100">
              {participant.name}
            </h2>
            {lastMessage && (
              <span className="text-[11px] text-neutral-400 dark:text-neutral-500 flex-shrink-0 ml-2 font-normal">
                {lastMessage.timestamp}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between mt-1">
            {isTyping ? (
              <span className="text-xs font-medium text-brand-600 dark:text-brand-400 animate-pulse italic">
                typing...
              </span>
            ) : (
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate pr-2 font-normal">
                {lastMessage ? lastMessage.content : 'No messages yet'}
              </p>
            )}

            {/* Unread Count Badge - Brand Accent */}
            {unreadCount > 0 && (
              <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold text-white bg-brand-600 rounded-full flex-shrink-0">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
        </div>
      </li>
    );
  }
);

ConversationItem.displayName = 'ConversationItem';
