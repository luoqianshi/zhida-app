'use client';

import { useChatStore } from '@/store/chat-store';
import { Trash2 } from 'lucide-react';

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
    <div className="space-y-0.5">
      {Object.entries(grouped).map(([date, items]) => (
        <div key={date} className="mb-2">
          <p className="px-3 py-1.5 text-[11px] text-white/20">{date}</p>
          {items.map((c) => (
            <div
              key={c.id}
              className={`group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] cursor-pointer transition-all duration-300 ${
                c.id === activeId
                  ? 'bg-white/[0.08] text-white shadow-[0_0_12px_rgba(129,140,248,0.08)]'
                  : 'text-white/50 hover:bg-white/[0.04] hover:text-white/80'
              }`}
              onClick={() => setActive(c.id)}
            >
              {c.id === activeId && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]" />
              )}
              <span className={`flex-1 truncate pl-1 ${c.id === activeId ? 'font-medium' : ''}`}>{c.title}</span>
              <button
                className="invisible group-hover:visible flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white/0 hover:bg-white/10 hover:text-white/40 transition-all"
                onClick={(e) => { e.stopPropagation(); deleteConv(c.id); }}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
