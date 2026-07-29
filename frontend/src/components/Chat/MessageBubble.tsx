import React from 'react';
import { Check, CheckCheck, FileText, Download } from 'lucide-react';
import { Message } from '../../types/chat';

interface MessageBubbleProps {
  message: Message;
  isSentByMe: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = React.memo(({ message, isSentByMe }) => {
  const { content, timestamp, status, attachments } = message;

  return (
    <li
      role="listitem"
      className={`flex flex-col my-1.5 ${isSentByMe ? 'items-end' : 'items-start'}`}
    >
      <div
        className={`max-w-[85%] sm:max-w-[70%] p-3.5 shadow-sm text-sm transition-colors duration-150 ${
          isSentByMe
            ? 'bg-brand-600 text-white rounded-2xl rounded-br-xs'
            : 'bg-neutral-200/90 dark:bg-surface-dark-muted text-neutral-900 dark:text-neutral-100 rounded-2xl rounded-bl-xs'
        }`}
      >
        {/* Attachments Section */}
        {attachments && attachments.length > 0 && (
          <div className="space-y-2 mb-2">
            {attachments.map(att => {
              if (att.type === 'image') {
                return (
                  <div key={att.id} className="overflow-hidden rounded-xl group relative">
                    <img
                      src={att.url}
                      alt={att.name}
                      className="max-h-60 w-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                );
              }
              return (
                <div
                  key={att.id}
                  className={`flex items-center space-x-3 p-2.5 rounded-xl text-xs ${
                    isSentByMe
                      ? 'bg-brand-700/60 text-white'
                      : 'bg-neutral-300/60 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                  }`}
                >
                  <FileText className="w-6 h-6 flex-shrink-0 opacity-80" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{att.name}</p>
                    {att.size && <p className="opacity-70 text-[10px]">{att.size}</p>}
                  </div>
                  <a
                    href={att.url}
                    download
                    className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg transition-colors"
                    aria-label={`Download ${att.name}`}
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {/* Text Content */}
        {content && (
          <p className="whitespace-pre-wrap leading-relaxed break-words">
            {content}
          </p>
        )}

        {/* Footer: Timestamp & Delivery Status */}
        <div
          className={`flex items-center justify-end space-x-1.5 mt-1 text-[10px] ${
            isSentByMe ? 'text-brand-100' : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <span>{timestamp}</span>
          {isSentByMe && (
            <span title={`Status: ${status}`}>
              {status === 'sent' && <Check className="w-3.5 h-3.5" />}
              {status === 'delivered' && <CheckCheck className="w-3.5 h-3.5 opacity-80" />}
              {status === 'read' && (
                <CheckCheck className="w-3.5 h-3.5 text-sky-300 dark:text-sky-400 font-bold" />
              )}
            </span>
          )}
        </div>
      </div>
    </li>
  );
});

MessageBubble.displayName = 'MessageBubble';
