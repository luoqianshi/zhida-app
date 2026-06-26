'use client';

import { useChatStore } from '@/store/chat-store';
import { Button } from '@/components/ui/button';
import { ConversationList } from './ConversationList';
import { KnowledgeStatusBar } from './KnowledgeStatusBar';

export function Sidebar() {
  const createConversation = useChatStore((s) => s.createConversation);

  return (
    <aside className="flex h-full w-[280px] flex-col border-r bg-white">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-900">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1" fill="white" />
            <rect x="9" y="1" width="6" height="6" rx="1" fill="white" />
            <rect x="1" y="9" width="6" height="6" rx="1" fill="white" />
            <rect x="9" y="9" width="6" height="6" rx="1" fill="white" />
          </svg>
        </div>
        <span className="text-sm font-semibold">智答知识库</span>
      </div>

      <div className="px-3 pt-3">
        <Button variant="outline" className="w-full justify-start gap-2" onClick={() => createConversation()}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="7" y1="2" x2="7" y2="12" />
            <line x1="2" y1="7" x2="12" y2="7" />
          </svg>
          新建对话
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2">
        <p className="px-2 py-1 text-xs text-muted-foreground">历史会话</p>
        <ConversationList />
      </div>

      <KnowledgeStatusBar />
    </aside>
  );
}
