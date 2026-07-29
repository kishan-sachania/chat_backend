import React from 'react';

export const TypingIndicator: React.FC = () => {
  return (
    <div
      role="status"
      aria-label="Recipient is typing"
      className="flex items-center space-x-1.5 p-3.5 bg-neutral-200/90 dark:bg-surface-dark-muted rounded-2xl rounded-bl-xs w-max my-1.5"
    >
      <div className="w-2 h-2 bg-neutral-500 dark:bg-neutral-400 rounded-full animate-bounce-delay-1" />
      <div className="w-2 h-2 bg-neutral-500 dark:bg-neutral-400 rounded-full animate-bounce-delay-2" />
      <div className="w-2 h-2 bg-neutral-500 dark:bg-neutral-400 rounded-full animate-bounce-delay-3" />
    </div>
  );
};
