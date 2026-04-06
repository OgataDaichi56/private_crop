import Link from "next/link";
import { getCategories } from "@/lib/queries";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PCパーツ価格比較 | 最安値を一括検索",
};

// カテゴリアイコン（Tailwind絵文字で代用）
const CATEGORY_EMOJI: Record<string, string> = {
  cpu: "🔲",
  motherboard: "🖥️",
  memory: "💾",
  gpu: "🎮",
  ssd: "💿",
  hdd: "🗄️",
  psu: "⚡",
  case: "📦",
  "cpu-cooler": "❄️",
  "case-fan": "🌀",
  optical: "💿",
  "sound-card": "🎵",
  capture: "📹",
  nic: "🌐",
  wifi: "📶",
  monitor: "🖥️",
  keyboard: "⌨️",
  mouse: "🖱️",
  headset: "🎧",
};

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* ヒーロー */}
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">PCパーツ最安値 比較</h1>
        <p className="text-muted-foreground text-lg">
          CPU・GPU・メモリほか19カテゴリのパーツをまとめて比較。型番・メーカーで絞り込み。
        </p>
      </section>

      {/* カテゴリグリッド */}
      <section>
        <h2 className="text-xl font-semibold mb-4">カテゴリから探す</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${cat.slug}`}
              className="flex flex-col items-center justify-center gap-2 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-colors text-center"
            >
              <span className="text-2xl">{CATEGORY_EMOJI[cat.slug] ?? "🔧"}</span>
              <span className="text-sm font-medium">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ビルダーCTA */}
      <section className="mt-14 p-6 bg-accent rounded-xl text-center">
        <h2 className="text-xl font-bold mb-2">PC構成ビルダー</h2>
        <p className="text-muted-foreground mb-4 text-sm">
          パーツを組み合わせて互換性チェック。電源容量も自動計算。
        </p>
        <Link
          href="/builder"
          className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:opacity-90 transition-opacity"
        >
          構成を組み始める
        </Link>
      </section>
    </div>
  );
}
