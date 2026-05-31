"use client";

import type { Category } from "@/types/category";

interface CategoryFilterProps {
  categories: Category[];
  activeCategory: string | null;
  onSelect: (id: string | null) => void;
}

export default function CategoryFilter({
  categories,
  activeCategory,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div className="flex gap-3 overflow-x-auto pt-1 scrollbar-hide pb-3">
      <button
        onClick={() => onSelect(null)}
        className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
          activeCategory === null
            ? "bg-sky-500 text-white shadow-md shadow-sky-500/30"
            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
        }`}
      >
        Tất cả
      </button>
      {categories.map((c) => (
        <button
          key={c._id}
          onClick={() => onSelect(activeCategory === c._id ? null : c._id)}
          className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
            activeCategory === c._id
              ? "bg-sky-500 text-white shadow-md shadow-sky-500/30"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
