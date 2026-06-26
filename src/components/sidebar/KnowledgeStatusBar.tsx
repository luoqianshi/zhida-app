'use client';

import { useChatStore } from '@/store/chat-store';

export function KnowledgeStatusBar() {
  const loaded = useChatStore((s) => s.knowledgeBaseLoaded);
  const count = useChatStore((s) => s.knowledgeBaseCount);

  return (
    <div className="border-t border-white/[0.04] px-5 py-3">
      <div className="flex items-center gap-2 text-[11px] text-white/25">
        <div className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${loaded ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.4)] animate-breathe' : 'bg-white/15'}`} />
        <span>{loaded ? `${count} 条已加载` : '未连接'}</span>
      </div>
    </div>
  );
}
