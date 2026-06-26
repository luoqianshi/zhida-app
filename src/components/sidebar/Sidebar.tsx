'use client';

import { useChatStore } from '@/store/chat-store';
import { ConversationList } from './ConversationList';
import { KnowledgeStatusBar } from './KnowledgeStatusBar';

export function Sidebar() {
  const createConversation = useChatStore((s) => s.createConversation);

  return (
    <aside className="glass flex h-full w-[280px] flex-col rounded-none border-r-0 rounded-r-2xl">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1.5" fill="white" />
            <rect x="9" y="1" width="6" height="6" rx="1.5" fill="white" opacity="0.7" />
            <rect x="1" y="9" width="6" height="6" rx="1.5" fill="white" opacity="0.7" />
            <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" opacity="0.5" />
          </svg>
        </div>
        <span className="font-heading text-sm font-semibold tracking-wide text-white/90">
          智答
        </span>
      </div>

      {/* New Conversation */}
      <div className="px-3 pb-2">
        <button
          onClick={() => createConversation()}
          className="glass glass-hover group flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-white/70 transition-all duration-300"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-indigo-400 transition-transform group-hover:rotate-90 duration-300">
            <line x1="7" y1="2" x2="7" y2="12" />
            <line x1="2" y1="7" x2="12" y2="7" />
          </svg>
          <span className="transition-colors group-hover:text-white/90">新建对话</span>
        </button>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        <p className="px-3 py-2 font-heading text-[11px] font-medium uppercase tracking-widest text-white/25">
          历史
        </p>
        <ConversationList />
      </div>

      <KnowledgeStatusBar />
    </aside>
  );
}
