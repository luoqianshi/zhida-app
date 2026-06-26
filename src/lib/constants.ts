export const SIMILARITY_THRESHOLD = 0.7;
export const DEFAULT_TOP_K = 3;

export const QUICK_TAGS = [
  '年假有几天？',
  '报销流程是什么？',
  '如何申请调岗？',
  '工位网络配置',
];

export const BOT_GREETING = '你好！我是企业知识库助手，有任何问题都可以问我。';
export const BOT_NOT_FOUND = '抱歉，这个问题我暂时还不知道，已经记录下来，稍后会有同事为你解答。';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  confidence?: number;
  source?: string;
  isNotFound?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}
