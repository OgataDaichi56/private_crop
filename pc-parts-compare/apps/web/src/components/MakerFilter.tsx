"use client";

import { useRouter } from "next/navigation";
import type { Manufacturer } from "@/types/database";

type Props = {
  manufacturers: Manufacturer[];
  selectedMakers: string[];
  categorySlug: string;
};

export function MakerFilter({ manufacturers, selectedMakers, categorySlug }: Props) {
  const router = useRouter();

  function toggle(name: string) {
    const next = selectedMakers.includes(name)
      ? selectedMakers.filter((m) => m !== name)
      : [...selectedMakers, name];

    const url =
      next.length > 0
        ? `/${categorySlug}?makers=${next.join(",")}`
        : `/${categorySlug}`;
    router.push(url);
  }

  function clearAll() {
    router.push(`/${categorySlug}`);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">メーカー</h3>
        {selectedMakers.length > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            クリア
          </button>
        )}
      </div>
      <ul className="space-y-1">
        {manufacturers.map((maker) => {
          const checked = selectedMakers.includes(maker.name);
          return (
            <li key={maker.id}>
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(maker.name)}
                  className="rounded border-border accent-primary w-4 h-4"
                />
                <span
                  className={`text-sm transition-colors ${
                    checked ? "text-foreground font-medium" : "text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  {maker.name}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
