'use client';

import { useChatStore } from '@/store/chat-store';
import { MessageSquare, Trash2 } from 'lucide-react';

export function ConversationList() {
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeConversationId);
  const setActive = useChatStore((s) => s.setActiveConversation);
  const deleteConv = useChatStore((s) => s.deleteConversation);

  const grouped = conversations.reduce<Record<string, typeof conversations>>((acc, c) => {
    const date = new Date(c.updatedAt).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
    if (!acc[date]) acc[date] = [];
    acc[date].push(c);
    return acc;
  }, {});

  return (
    <div className="space-y-1">
      {Object.entries(grouped).map(([date, items]) => (
        <div key={date}>
          <p className="px-2 py-1 text-xs text-muted-foreground">{date}</p>
          {items.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm cursor-pointer transition-colors ${
                c.id === activeId ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-600 hover:bg-zinc-50'
              }`}
              onClick={() => setActive(c.id)}
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 truncate">{c.title}</span>
              <button
                className="hidden shrink-0 rounded p-0.5 hover:bg-zinc-200 group-hover:block"
                onClick={(e) => { e.stopPropagation(); deleteConv(c.id); }}
              >
                <Trash2 className="h-3 w-3 text-zinc-400" />
              </button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
