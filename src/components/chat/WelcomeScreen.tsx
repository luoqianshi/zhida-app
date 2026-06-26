'use client';

import { QuickTags } from './QuickTags';

interface WelcomeScreenProps {
  onQuickTag?: (tag: string) => void;
}

export function WelcomeScreen({ onQuickTag }: WelcomeScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 mb-4">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="8" height="8" rx="2" fill="#27272a" />
          <rect x="13" y="3" width="8" height="8" rx="2" fill="#27272a" />
          <rect x="3" y="13" width="8" height="8" rx="2" fill="#27272a" />
          <rect x="13" y="13" width="8" height="8" rx="2" fill="#27272a" />
        </svg>
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">有什么可以帮你的？</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        我是企业知识库助手，你可以向我提问公司制度、流程规范等相关问题
      </p>
      <div className="mt-6">
        <QuickTags onSelect={onQuickTag} />
      </div>
    </div>
  );
}
