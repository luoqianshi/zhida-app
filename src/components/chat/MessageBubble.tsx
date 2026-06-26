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
      <div className="mx-auto max-w-lg px-4 py-3">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <div className="mb-1 flex items-center gap-2">
            <svg className="h-4 w-4 text-amber-600" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="8" cy="8" r="7" />
              <path d="M8 5v2M8 9v2" strokeLinecap="round" />
            </svg>
            <span className="text-sm font-medium text-amber-800">暂未收录</span>
          </div>
          <p className="text-sm text-amber-900">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 px-4 py-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-medium ${isUser ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600'}`}>
        {isUser ? '我' : (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <rect x="0.5" y="0.5" width="5" height="5" rx="0.5" fill="currentColor" />
            <rect x="6.5" y="0.5" width="5" height="5" rx="0.5" fill="currentColor" />
            <rect x="0.5" y="6.5" width="5" height="5" rx="0.5" fill="currentColor" />
            <rect x="6.5" y="6.5" width="5" height="5" rx="0.5" fill="currentColor" />
          </svg>
        )}
      </div>
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`rounded-lg px-3 py-2 text-sm leading-relaxed ${isUser ? 'bg-zinc-900 text-white' : 'border border-zinc-200 bg-white text-zinc-800'}`}>
          {message.content}
        </div>
        <div className={`mt-1 flex items-center gap-2 text-xs text-muted-foreground ${isUser ? 'flex-row-reverse' : ''}`}>
          <span>{new Date(message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
          {!isUser && (
            <button className="rounded p-0.5 hover:bg-zinc-100" onClick={handleCopy}>
              {copied ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
