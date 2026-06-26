'use client';

import { useEffect } from 'react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { useChatStore } from '@/store/chat-store';
import { fetchKnowledgeBase } from '@/lib/api';

export default function Home() {
  const setKnowledgeBaseStatus = useChatStore((s) => s.setKnowledgeBaseStatus);

  useEffect(() => {
    fetchKnowledgeBase()
      .then((data) => setKnowledgeBaseStatus(true, data.questions.length))
      .catch(() => setKnowledgeBaseStatus(false, 0));
  }, [setKnowledgeBaseStatus]);

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <ChatPanel />
    </div>
  );
}
