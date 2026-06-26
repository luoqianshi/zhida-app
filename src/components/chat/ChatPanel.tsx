'use client';

import { useChatStore } from '@/store/chat-store';
import { sendChatMessage, fetchKnowledgeBase } from '@/lib/api';
import { WelcomeScreen } from './WelcomeScreen';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import type { Message } from '@/lib/constants';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function ChatPanel() {
  const activeId = useChatStore((s) => s.activeConversationId);
  const conversations = useChatStore((s) => s.conversations);
  const isLoading = useChatStore((s) => s.isLoading);
  const knowledgeBaseLoaded = useChatStore((s) => s.knowledgeBaseLoaded);
  const createConversation = useChatStore((s) => s.createConversation);
  const addMessage = useChatStore((s) => s.addMessage);
  const updateLastMessage = useChatStore((s) => s.updateLastMessage);
  const setIsLoading = useChatStore((s) => s.setIsLoading);
  const setKnowledgeBaseStatus = useChatStore((s) => s.setKnowledgeBaseStatus);

  const activeConv = conversations.find((c) => c.id === activeId);

  const handleSend = async (content: string) => {
    if (!activeId) return;
    const userMsg: Message = { id: generateId(), role: 'user', content, timestamp: Date.now() };
    addMessage(activeId, userMsg);
    setIsLoading(true);
    const botMsg: Message = { id: generateId(), role: 'assistant', content: '', timestamp: Date.now() };
    addMessage(activeId, botMsg);
    try {
      const result = await sendChatMessage(content, activeConv?.messages);
      updateLastMessage(activeId, result.reply, {
        confidence: result.confidence,
        source: result.source?.question,
        isNotFound: result.isNotFound,
      });
    } catch {
      updateLastMessage(activeId, '请求失败，请稍后重试。', { isNotFound: false });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickTag = (tag: string) => {
    const convId = activeId || createConversation();
    const userMsg: Message = { id: generateId(), role: 'user', content: tag, timestamp: Date.now() };
    addMessage(convId, userMsg);
    setIsLoading(true);
    const botMsg: Message = { id: generateId(), role: 'assistant', content: '', timestamp: Date.now() };
    addMessage(convId, botMsg);
    sendChatMessage(tag)
      .then((result) => {
        updateLastMessage(convId, result.reply, {
          confidence: result.confidence,
          source: result.source?.question,
          isNotFound: result.isNotFound,
        });
      })
      .catch(() => {
        updateLastMessage(convId, '请求失败，请稍后重试。', { isNotFound: false });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  if (!activeConv) {
    return (
      <div className="flex flex-1 flex-col">
        <WelcomeScreen onQuickTag={handleQuickTag} />
      </div>
    );
  }

  const hasUserMessages = activeConv.messages.some((m) => m.role === 'user');

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-white/[0.04] px-6 py-3">
        <div className={`h-2 w-2 rounded-full transition-all duration-500 ${knowledgeBaseLoaded ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)] animate-breathe' : 'bg-white/10'}`} />
        <span className="font-heading text-sm font-medium tracking-wide text-white/70">
          智答知识库
        </span>
        {isLoading && (
          <div className="flex items-center gap-1.5">
            <div className="h-1 w-1 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="h-1 w-1 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="h-1 w-1 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
        <div className="ml-auto flex gap-1">
          <button className="rounded-xl p-2 text-white/20 transition-all hover:bg-white/[0.06] hover:text-white/50">
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="7" cy="7" r="5" /><line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      {hasUserMessages ? (
        <MessageList messages={activeConv.messages} />
      ) : (
        <WelcomeScreen onQuickTag={handleQuickTag} />
      )}

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}
