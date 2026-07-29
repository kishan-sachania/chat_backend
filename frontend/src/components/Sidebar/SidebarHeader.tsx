import React, { useState } from 'react';
import { Search, Sun, Moon, SquarePen } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { CreateRoomModal } from './CreateRoomModal';

export const SidebarHeader: React.FC = () => {
  const { currentUser, searchQuery, setSearchQuery, theme, toggleTheme } = useChat();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  return (
    <div className="p-4 border-b border-surface-light-border dark:border-surface-dark-border space-y-4 bg-white dark:bg-surface-dark-card transition-colors duration-200">
      {/* Top Profile Summary & Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-500/20"
            />
            <span
              className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-surface-dark-card"
              title="Online"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
              {currentUser.name}
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
              {currentUser.email}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-1">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            aria-label="New Message"
            className="p-2 rounded-lg text-brand-600 dark:text-brand-500 hover:bg-brand-50 dark:hover:bg-neutral-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <SquarePen className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Global Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search chats or messages..."
          aria-label="Search conversation history"
          className="w-full pl-9 pr-4 py-2 text-sm bg-neutral-100 dark:bg-surface-dark-muted text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-colors"
        />
      </div>

      {/* Room Creation Modal */}
      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};
