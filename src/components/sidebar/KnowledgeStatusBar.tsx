'use client';

import { useChatStore } from '@/store/chat-store';

export function KnowledgeStatusBar() {
  const loaded = useChatStore((s) => s.knowledgeBaseLoaded);
  const count = useChatStore((s) => s.knowledgeBaseCount);

  return (
    <div className="border-t px-4 py-2">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <div className={`h-2 w-2 rounded-full ${loaded ? 'bg-green-500' : 'bg-zinc-300'}`} />
        <span>知识库状态：{loaded ? `已加载 ${count} 条问答对` : '未加载'}</span>
      </div>
      <p className="mt-1 text-xs text-zinc-300">v1.0.0</p>
    </div>
  );
}
