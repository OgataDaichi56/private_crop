"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { checkCompatibility, getTotalTdp, type CompatResult } from "@/lib/compatibility";
import type { Category, Part, PartsBuild } from "@/types/database";
import { formatPrice } from "@/lib/utils";

const BUILDER_SLOTS: { slug: string; label: string }[] = [
  { slug: "cpu",         label: "CPU" },
  { slug: "motherboard", label: "マザーボード" },
  { slug: "memory",      label: "メモリ" },
  { slug: "gpu",         label: "グラフィックカード" },
  { slug: "psu",         label: "電源ユニット" },
  { slug: "case",        label: "PCケース" },
];

type Props = { categories: Category[] };

export function BuilderClient({ categories }: Props) {
  const [build, setBuild]             = useState<PartsBuild>({});
  const [results, setResults]         = useState<CompatResult[]>([]);
  const [partOptions, setPartOptions] = useState<Record<string, Part[]>>({});
  const [loading, setLoading]         = useState<Record<string, boolean>>({});

  // スロットが開かれたときにパーツ候補を取得
  async function loadParts(slug: string) {
    if (partOptions[slug]) return;
    setLoading((l) => ({ ...l, [slug]: true }));
    const { data } = await supabase
      .from("parts")
      .select("*, categories!inner(slug), manufacturers(name)")
      .eq("categories.slug", slug)
      .limit(50);
    setPartOptions((prev) => ({ ...prev, [slug]: data ?? [] }));
    setLoading((l) => ({ ...l, [slug]: false }));
  }

  function selectPart(slug: string, part: Part | undefined) {
    setBuild((prev) => {
      const next = { ...prev, [slug]: part };
      setResults(checkCompatibility(next));
      return next;
    });
  }

  const totalTdp        = getTotalTdp(build);
  const recommendedWatt = totalTdp > 0 ? Math.ceil(totalTdp * 1.5) : null;

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* 左: スロット選択 */}
      <div className="space-y-4">
        {BUILDER_SLOTS.map((slot) => (
          <div key={slot.slug} className="border rounded-lg p-4">
            <p className="text-sm font-medium mb-2">{slot.label}</p>

            {build[slot.slug] ? (
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {(build[slot.slug] as Part).manufacturers?.name}
                  </p>
                  <p className="text-sm font-medium line-clamp-1">
                    {(build[slot.slug] as Part).name}
                  </p>
                </div>
                <button
                  onClick={() => selectPart(slot.slug, undefined)}
                  className="text-xs text-muted-foreground hover:text-destructive flex-shrink-0"
                >
                  ✕ 外す
                </button>
              </div>
            ) : (
              <select
                className="w-full text-sm border rounded-md px-2 py-1.5 bg-background"
                defaultValue=""
                onChange={(e) => {
                  const found = (partOptions[slot.slug] ?? []).find(
                    (p) => p.id === e.target.value
                  );
                  selectPart(slot.slug, found);
                }}
                onFocus={() => loadParts(slot.slug)}
              >
                <option value="" disabled>
                  {loading[slot.slug] ? "読み込み中..." : "選択してください"}
                </option>
                {(partOptions[slot.slug] ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.manufacturers?.name} {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}

        {/* 推定消費電力 */}
        {totalTdp > 0 && (
          <div className="text-sm text-muted-foreground px-1">
            推定消費電力: <strong>{totalTdp}W</strong> TDP合計
            {recommendedWatt && (
              <> → 推奨電源: <strong>{recommendedWatt}W</strong> 以上</>
            )}
          </div>
        )}
      </div>

      {/* 右: 互換性チェック結果 */}
      <div>
        <h2 className="font-semibold mb-3">互換性チェック</h2>
        {results.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            パーツを2つ以上選択するとチェックが始まります。
          </p>
        ) : (
          <ul className="space-y-2">
            {results.map((r, i) => (
              <li
                key={i}
                className={`flex items-start gap-3 p-3 rounded-md text-sm ${
                  r.ok === true
                    ? "bg-green-50 text-green-800"
                    : r.ok === false
                    ? "bg-red-50 text-red-800"
                    : "bg-yellow-50 text-yellow-800"
                }`}
              >
                <span className="flex-shrink-0">
                  {r.ok === true ? "✅" : r.ok === false ? "❌" : "⚠️"}
                </span>
                <div>
                  <p className="font-medium">{r.label}</p>
                  <p className="text-xs opacity-80">{r.message}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* 構成合計金額 */}
        {Object.keys(build).length > 0 && (
          <div className="mt-6 border-t pt-4">
            <h3 className="font-semibold mb-2 text-sm">選択中の構成</h3>
            {BUILDER_SLOTS.filter((s) => build[s.slug]).map((s) => {
              const part = build[s.slug] as Part;
              const prices = part.prices ?? [];
              const lowest = prices.reduce(
                (min, p) => (p.price < min ? p.price : min),
                Infinity
              );
              return (
                <div key={s.slug} className="flex justify-between text-xs py-1">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span>
                    {lowest < Infinity ? formatPrice(lowest) : "価格なし"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
