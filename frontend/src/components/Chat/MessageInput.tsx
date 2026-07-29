import React, { useState, useRef } from 'react';
import { Paperclip, Image, Send, X } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { MessageAttachment } from '../../types/chat';

export const MessageInput: React.FC = () => {
  const { activeConversationId, sendMessage, sendTypingStatus } = useChat();
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const isTypingRef = useRef(false);
  const typingTimeoutRef = useRef<any>(null);

  if (!activeConversationId) return null;

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setText(val);
    
    // Auto expand textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }

    // Emit typing status
    if (val.trim() && !isTypingRef.current) {
      isTypingRef.current = true;
      sendTypingStatus(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        sendTypingStatus(false);
      }
    }, 2000);
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;

    if (isTypingRef.current) {
      isTypingRef.current = false;
      sendTypingStatus(false);
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    sendMessage(activeConversationId, trimmed, attachments.length > 0 ? attachments : undefined);
    setText('');
    setAttachments([]);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'file') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: MessageAttachment[] = Array.from(files).map((file, idx) => ({
      id: `att_${Date.now()}_${idx}`,
      type,
      name: file.name,
      url: type === 'image' ? URL.createObjectURL(file) : '#',
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
    }));

    setAttachments(prev => [...prev, ...newAttachments]);
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(att => att.id !== id));
  };

  return (
    <div className="sticky bottom-0 bg-white dark:bg-surface-dark-card border-t border-surface-light-border dark:border-surface-dark-border p-3 sm:p-4 transition-colors duration-200">
      {/* Pending Attachment Previews */}
      {attachments.length > 0 && (
        <div className="flex items-center space-x-2 mb-3 overflow-x-auto pb-1">
          {attachments.map(att => (
            <div
              key={att.id}
              className="relative flex items-center space-x-2 px-3 py-1.5 bg-neutral-100 dark:bg-surface-dark-muted rounded-xl text-xs text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 flex-shrink-0"
            >
              {att.type === 'image' ? (
                <img src={att.url} alt={att.name} className="w-6 h-6 object-cover rounded" />
              ) : (
                <Paperclip className="w-4 h-4 text-brand-500" />
              )}
              <span className="max-w-[120px] truncate">{att.name}</span>
              <button
                onClick={() => removeAttachment(att.id)}
                className="p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-full transition-colors"
                aria-label="Remove attachment"
              >
                <X className="w-3.5 h-3.5 text-neutral-500" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end space-x-2">
        {/* Hidden Inputs for File/Image Upload */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={e => handleFileUpload(e, 'file')}
          className="hidden"
        />
        <input
          type="file"
          accept="image/*"
          ref={imageInputRef}
          onChange={e => handleFileUpload(e, 'image')}
          className="hidden"
        />

        {/* Attachment Actions */}
        <div className="flex items-center space-x-1 pb-1">
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            aria-label="Attach image"
            className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <Image className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach file"
            className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <Paperclip className="w-5 h-5" />
          </button>
        </div>

        {/* Auto-expanding Textarea Input */}
        <div className="flex-1 bg-neutral-100 dark:bg-surface-dark-muted rounded-2xl p-2.5 focus-within:ring-2 focus-within:ring-brand-500 transition-all duration-150">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Write a message... (Press Enter to send, Shift+Enter for new line)"
            aria-label="Message input text"
            className="w-full bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 resize-none outline-none max-h-36 no-scrollbar leading-relaxed"
          />
        </div>

        {/* Send Action Button - Brand Accent */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim() && attachments.length === 0}
          aria-label="Send message"
          className="p-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:hover:bg-brand-600 text-white rounded-2xl shadow-md transition-all duration-150 flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
