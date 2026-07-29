import React from 'react';
import { ArrowLeft, Phone, Video, Search, MoreVertical } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export const ChatHeader: React.FC = () => {
  const { activeConversationId, conversations, closeMobileThread, typingStatus } = useChat();

  const conversation = conversations.find(c => c.id === activeConversationId);
  if (!conversation) return null;

  const { participant } = conversation;
  const isTyping = typingStatus[conversation.id];

  const statusText = isTyping
    ? 'typing...'
    : participant.status === 'online'
    ? 'Active now'
    : participant.lastSeen
    ? `Last seen ${participant.lastSeen}`
    : 'Offline';

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-surface-dark-card border-b border-surface-light-border dark:border-surface-dark-border transition-colors duration-200">
      {/* Left section: Mobile Back & Recipient Info */}
      <div className="flex items-center space-x-3">
        {/* Back Button for Mobile View */}
        <button
          onClick={closeMobileThread}
          aria-label="Back to conversations list"
          className="md:hidden p-2 -ml-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative flex-shrink-0">
          <img
            src={participant.avatar}
            alt={participant.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <span
            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white dark:ring-surface-dark-card ${
              participant.status === 'online'
                ? 'bg-emerald-500'
                : participant.status === 'away'
                ? 'bg-amber-500'
                : 'bg-neutral-400'
            }`}
          />
        </div>

        <div className="flex flex-col min-w-0">
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
            {participant.name}
          </h2>
          <p
            className={`text-xs truncate ${
              isTyping
                ? 'text-brand-600 dark:text-brand-400 font-medium animate-pulse'
                : 'text-neutral-500 dark:text-neutral-400'
            }`}
          >
            {statusText}
          </p>
        </div>
      </div>

      {/* Right section: Context Menu Actions */}
      <div className="flex items-center space-x-1">
        <button
          aria-label="Start voice call"
          className="p-2 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <Phone className="w-5 h-5" />
        </button>
        <button
          aria-label="Start video call"
          className="p-2 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <Video className="w-5 h-5" />
        </button>
        <button
          aria-label="Search messages in conversation"
          className="p-2 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <Search className="w-5 h-5" />
        </button>
        <button
          aria-label="More options"
          className="p-2 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
