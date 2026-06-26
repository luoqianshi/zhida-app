'use client';

import { QUICK_TAGS } from '@/lib/constants';

interface QuickTagsProps {
  onSelect?: (tag: string) => void;
}

export function QuickTags({ onSelect }: QuickTagsProps) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {QUICK_TAGS.map((tag) => (
        <button
          key={tag}
          className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          onClick={() => onSelect?.(tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
