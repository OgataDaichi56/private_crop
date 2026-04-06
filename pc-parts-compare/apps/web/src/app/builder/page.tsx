import type { Metadata } from "next";
import { BuilderClient } from "@/components/BuilderClient";
import { getCategories } from "@/lib/queries";

export const metadata: Metadata = {
  title: "PC構成ビルダー | 互換性チェック",
  description:
    "CPU・マザーボード・メモリ・GPU・電源を選択して互換性を自動チェック。電源容量も計算。",
};

export default async function BuilderPage() {
  const categories = await getCategories();
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">PC構成ビルダー</h1>
      <p className="text-muted-foreground text-sm mb-8">
        パーツを選択すると互換性チェックを自動実行します。
      </p>
      <BuilderClient categories={categories} />
    </div>
  );
}
