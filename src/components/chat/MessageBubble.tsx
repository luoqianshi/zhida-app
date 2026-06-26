'use client';

import type { Message } from '@/lib/constants';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isNotFound = message.isNotFound;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isNotFound) {
    return (
      <div className="mx-auto max-w-lg px-6 py-3 animate-message-in">
        <div className="glass rounded-2xl p-4 border-amber-400/20" style={{ background: 'rgba(251, 191, 36, 0.04)' }}>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400/10">
              <svg className="h-3 w-3 text-amber-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 3v5M8 11v2" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-heading text-xs font-medium tracking-wide text-amber-400/80 uppercase">
              未收录
            </span>
          </div>
          <p className="text-sm leading-relaxed text-white/60">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 px-6 py-3 animate-message-in ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/[0.06]">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1.5" fill="#818cf8" opacity="0.8" />
            <rect x="9" y="1" width="6" height="6" rx="1.5" fill="#a78bfa" opacity="0.6" />
            <rect x="1" y="9" width="6" height="6" rx="1.5" fill="#a78bfa" opacity="0.6" />
            <rect x="9" y="9" width="6" height="6" rx="1.5" fill="#818cf8" opacity="0.4" />
          </svg>
        </div>
      )}

      <div className={`max-w-[70%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed ${
          isUser
            ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/10'
            : 'glass'
        }`}>
          {message.content}
        </div>
        <div className={`mt-1.5 flex items-center gap-2 text-[11px] text-white/15 ${isUser ? 'flex-row-reverse' : ''}`}>
          <span>{new Date(message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
          {!isUser && (
            <button
              className="rounded-md p-1 transition-all hover:bg-white/[0.06] hover:text-white/40"
              onClick={handleCopy}
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
