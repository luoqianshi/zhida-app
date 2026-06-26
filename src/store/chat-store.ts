import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  type Conversation,
  type Message,
  BOT_GREETING,
  QUICK_TAGS,
} from '@/lib/constants';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  knowledgeBaseLoaded: boolean;
  knowledgeBaseCount: number;

  createConversation: () => string;
  setActiveConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateLastMessage: (conversationId: string, content: string, extra?: Partial<Message>) => void;
  setIsLoading: (loading: boolean) => void;
  setKnowledgeBaseStatus: (loaded: boolean, count: number) => void;
  getActiveConversation: () => Conversation | undefined;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      isLoading: false,
      knowledgeBaseLoaded: false,
      knowledgeBaseCount: 0,

      createConversation: () => {
        const id = generateId();
        const conversation: Conversation = {
          id,
          title: QUICK_TAGS[0],
          messages: [
            {
              id: generateId(),
              role: 'assistant',
              content: BOT_GREETING,
              timestamp: Date.now(),
            },
          ],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          conversations: [conversation, ...state.conversations],
          activeConversationId: id,
        }));
        return id;
      },

      setActiveConversation: (id) => set({ activeConversationId: id }),

      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          activeConversationId:
            state.activeConversationId === id
              ? state.conversations[0]?.id ?? null
              : state.activeConversationId,
        })),

      addMessage: (conversationId, message) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [...c.messages, message],
                  updatedAt: Date.now(),
                  title:
                    c.messages.length <= 1 && message.role === 'user'
                      ? message.content.slice(0, 20)
                      : c.title,
                }
              : c
          ),
        })),

      updateLastMessage: (conversationId, content, extra) =>
        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== conversationId) return c;
            const messages = [...c.messages];
            const lastMsg = messages[messages.length - 1];
            if (lastMsg) {
              messages[messages.length - 1] = {
                ...lastMsg,
                content,
                ...extra,
              };
            }
            return { ...c, messages, updatedAt: Date.now() };
          }),
        })),

      setIsLoading: (loading) => set({ isLoading: loading }),

      setKnowledgeBaseStatus: (loaded, count) =>
        set({ knowledgeBaseLoaded: loaded, knowledgeBaseCount: count }),

      getActiveConversation: () => {
        const state = get();
        return state.conversations.find(
          (c) => c.id === state.activeConversationId
        );
      },
    }),
    {
      name: 'zhida-chat-storage',
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
      }),
    }
  )
);
