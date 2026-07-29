import React from 'react';
import { MessageSquareText, Shield, Zap } from 'lucide-react';

export const EmptyState: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-base-light dark:bg-base-dark text-center transition-colors duration-200">
      <div className="w-20 h-20 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 rounded-3xl flex items-center justify-center mb-6 shadow-sm ring-8 ring-brand-50/50 dark:ring-brand-900/10">
        <MessageSquareText className="w-10 h-10" />
      </div>

      <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
        Your Messaging Hub
      </h2>

      <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 max-w-sm leading-relaxed">
        Select a conversation from the sidebar or search for a teammate to start chatting in real time.
      </p>

      {/* Feature Pills */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-8 text-xs font-medium text-neutral-600 dark:text-neutral-300">
        <div className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-white dark:bg-surface-dark-card border border-neutral-200 dark:border-neutral-800 rounded-full shadow-xs">
          <Shield className="w-4 h-4 text-emerald-500" />
          <span>End-to-End Encrypted</span>
        </div>
        <div className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-white dark:bg-surface-dark-card border border-neutral-200 dark:border-neutral-800 rounded-full shadow-xs">
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Instant WebSockets</span>
        </div>
      </div>
    </div>
  );
};
