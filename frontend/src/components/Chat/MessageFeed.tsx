import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';

export const MessageFeed: React.FC = () => {
  const { activeConversationId, messages, currentUser, typingStatus } = useChat();
  const feedRef = useRef<HTMLDivElement>(null);
  const [isUserScrolledUp, setIsUserScrolledUp] = useState(false);

  const activeMessages = activeConversationId ? messages[activeConversationId] || [] : [];
  const isTyping = activeConversationId ? typingStatus[activeConversationId] : false;

  // Scroll to bottom helper
  const scrollToBottom = useCallback((smooth = true) => {
    if (feedRef.current) {
      feedRef.current.scrollTo({
        top: feedRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  }, []);

  // Detect manual scroll position
  const handleScroll = () => {
    if (!feedRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = feedRef.current;
    // If distance from bottom is greater than 100px, consider user scrolled up
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    setIsUserScrolledUp(distanceFromBottom > 100);
  };

  // Auto scroll on new message if user has not manually scrolled up
  useEffect(() => {
    if (!isUserScrolledUp) {
      scrollToBottom(true);
    }
  }, [activeMessages, isTyping, isUserScrolledUp, scrollToBottom]);

  // Initial scroll when conversation changes
  useEffect(() => {
    setIsUserScrolledUp(false);
    scrollToBottom(false);
  }, [activeConversationId, scrollToBottom]);

  return (
    <div className="relative flex-1 overflow-hidden bg-base-light dark:bg-base-dark transition-colors duration-200">
      {/* Scrollable Feed Container */}
      <div
        ref={feedRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-label="Message history"
        className="h-full overflow-y-auto px-4 sm:px-6 py-4 space-y-1"
      >
        {activeMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-neutral-400 dark:text-neutral-500">
            <p className="text-sm font-medium">No messages in this conversation yet</p>
            <p className="text-xs mt-1">Send a message to start the conversation!</p>
          </div>
        ) : (
          <ul role="list" className="space-y-1">
            {activeMessages.map(msg => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isSentByMe={msg.senderId === currentUser.id}
              />
            ))}
          </ul>
        )}

        {/* Real-time Typing Indicator */}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Floating Jump-to-Bottom Button */}
      {isUserScrolledUp && (
        <button
          onClick={() => {
            setIsUserScrolledUp(false);
            scrollToBottom(true);
          }}
          aria-label="Scroll to newest message"
          className="absolute bottom-4 right-6 p-2.5 bg-brand-600 text-white rounded-full shadow-lg hover:bg-brand-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </button>
      )}
    </div>
  );
};
