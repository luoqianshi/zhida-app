import type { Message } from './constants';
import { saveKnowledgeBase, getKnowledgeBase } from '@/db/indexeddb';

export async function fetchKnowledgeBase(): Promise<{
  questions: { id: string; question: string; answer: string; category?: string; vector: number[] }[];
}> {
  const res = await fetch('/api/knowledge-base');
  if (!res.ok) {
    throw new Error(`Failed to fetch knowledge base: ${res.status}`);
  }
  const data = await res.json();

  // 缓存到 IndexedDB
  await saveKnowledgeBase(data.questions);

  return data;
}

export async function sendChatMessage(
  message: string,
  conversationMessages?: Message[]
): Promise<{
  reply: string;
  source?: { question: string; answer: string };
  confidence: number;
  isNotFound: boolean;
}> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: conversationMessages
        ? [...conversationMessages.map(m => ({ role: m.role, content: m.content })), { role: 'user', content: message }]
        : [{ role: 'user', content: message }],
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to send message: ${res.status}`);
  }
  return res.json();
}

export async function loadLocalKnowledgeBase() {
  return getKnowledgeBase();
}
