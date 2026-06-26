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

  const initKnowledgeBase = async () => {
    try {
      const data = await fetchKnowledgeBase();
      setKnowledgeBaseStatus(true, data.questions.length);
    } catch {
      setKnowledgeBaseStatus(false, 0);
    }
  };

  const handleSend = async (content: string) => {
    if (!activeId) return;

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    addMessage(activeId, userMsg);
    setIsLoading(true);

    const botMsg: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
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
    // addMessage 需要用 store 的最新值，直接用返回的 convId
    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: tag,
      timestamp: Date.now(),
    };
    addMessage(convId, userMsg);
    setIsLoading(true);

    const botMsg: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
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
        <div className="border-t px-4 py-3">
          <p className="text-center text-xs text-muted-foreground">点击「新建对话」开始提问</p>
        </div>
      </div>
    );
  }

  const hasUserMessages = activeConv.messages.some((m) => m.role === 'user');

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center gap-2 border-b px-4 py-2.5">
        <div className={`h-2 w-2 rounded-full ${knowledgeBaseLoaded ? 'bg-green-500' : 'bg-zinc-300'}`} />
        <span className="text-sm font-medium">智答知识库助手</span>
        <div className="ml-auto flex gap-1">
          <button className="rounded-md p-1.5 text-muted-foreground hover:bg-zinc-100">
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="7" cy="7" r="5" /><line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
          </button>
          <button className="rounded-md p-1.5 text-muted-foreground hover:bg-zinc-100">
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="8" cy="8" r="2" />
              <path d="M8 1v2M8 13v2M1 8h2M13 8h2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {hasUserMessages ? (
        <MessageList messages={activeConv.messages} />
      ) : (
        <WelcomeScreen onQuickTag={handleQuickTag} />
      )}

      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}
