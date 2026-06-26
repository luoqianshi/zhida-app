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
    <div className="noise-overlay relative flex h-screen overflow-hidden bg-[#0a0a1a]">
      {/* Ambient orbs */}
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />
      <div className="ambient-orb ambient-orb-3" />

      {/* App shell */}
      <div className="relative z-10 flex h-full w-full">
        <Sidebar />
        <ChatPanel />
      </div>
    </div>
  );
}
