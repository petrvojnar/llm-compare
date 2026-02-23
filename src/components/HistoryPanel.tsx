"use client";

import type { HistoryItem } from "@/types";

interface Props {
  items: HistoryItem[];
  onSelect: (prompt: string) => void;
  onClear: () => void;
}

export default function HistoryPanel({ items, onSelect, onClear }: Props) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-zinc-300">Historie promptů</h3>
        <button
          onClick={onClear}
          className="text-xs text-zinc-500 hover:text-red-400 transition-colors"
        >
          Vymazat historii
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item.prompt)}
            className="max-w-[300px] truncate rounded-md bg-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors text-left"
            title={item.prompt}
          >
            {item.prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
