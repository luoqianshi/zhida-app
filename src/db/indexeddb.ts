import Dexie, { type Table } from 'dexie';

export interface QARecord {
  id: string;
  question: string;
  answer: string;
  category?: string;
  vector: number[];
}

export interface ConversationRecord {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: MessageRecord[];
}

export interface MessageRecord {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  matched?: boolean;
  confidence?: number;
  source?: string;
}

class ZhidaDB extends Dexie {
  knowledgeBase!: Table<QARecord>;
  conversations!: Table<ConversationRecord>;

  constructor() {
    super('zhida-db');
    this.version(1).stores({
      knowledgeBase: 'id, question, category',
      conversations: 'id, title, createdAt, updatedAt',
    });
  }
}

export const db = new ZhidaDB();

export async function saveKnowledgeBase(records: QARecord[]): Promise<void> {
  await db.knowledgeBase.clear();
  await db.knowledgeBase.bulkPut(records);
}

export async function getKnowledgeBase(): Promise<QARecord[]> {
  return db.knowledgeBase.toArray();
}

export async function getKnowledgeBaseCount(): Promise<number> {
  return db.knowledgeBase.count();
}
