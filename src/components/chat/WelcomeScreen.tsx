'use client';

import { QuickTags } from './QuickTags';

interface WelcomeScreenProps {
  onQuickTag?: (tag: string) => void;
}

export function WelcomeScreen({ onQuickTag }: WelcomeScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 animate-message-in">
      {/* Glass icon card */}
      <div className="glass-strong glow-indigo mb-8 flex h-16 w-16 items-center justify-center rounded-2xl">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="7" height="7" rx="2" fill="url(#grad1)" />
          <rect x="14" y="3" width="7" height="7" rx="2" fill="url(#grad1)" opacity="0.6" />
          <rect x="3" y="14" width="7" height="7" rx="2" fill="url(#grad1)" opacity="0.6" />
          <rect x="14" y="14" width="7" height="7" rx="2" fill="url(#grad1)" opacity="0.4" />
          <defs>
            <linearGradient id="grad1" x1="3" y1="3" x2="10" y2="10">
              <stop stopColor="#818cf8" />
              <stop offset="1" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <h2 className="font-heading text-3xl font-semibold tracking-tight text-white/90 text-glow">
        有什么可以帮你的？
      </h2>
      <p className="mt-3 max-w-sm text-center text-sm leading-relaxed text-white/35">
        我是企业知识库助手，你可以向我提问公司制度、流程规范等相关问题
      </p>
      <div className="mt-8">
        <QuickTags onSelect={onQuickTag} />
      </div>
    </div>
  );
}
