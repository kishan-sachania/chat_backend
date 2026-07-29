import React from 'react';
import { SidebarHeader } from './SidebarHeader';
import { ConversationList } from './ConversationList';

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-full md:w-80 lg:w-96 flex flex-col h-full bg-white dark:bg-surface-dark-card border-r border-surface-light-border dark:border-surface-dark-border transition-colors duration-200">
      <SidebarHeader />
      <ConversationList />
    </aside>
  );
};
