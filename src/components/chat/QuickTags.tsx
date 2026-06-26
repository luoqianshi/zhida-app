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
          className="glass glass-hover rounded-full px-4 py-2 text-[13px] text-white/50 transition-all duration-300 hover:text-white/80"
          onClick={() => onSelect?.(tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
