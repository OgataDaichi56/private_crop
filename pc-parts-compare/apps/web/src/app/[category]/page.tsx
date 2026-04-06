import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getCategoryBySlug,
  getCategories,
  getPartsByCategory,
  getManufacturersByCategory,
} from "@/lib/queries";
import { MakerFilter } from "@/components/MakerFilter";
import { PartCard } from "@/components/PartCard";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ makers?: string }>;
};

// ビルド時に全カテゴリの静的ページを生成
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return {};
  return {
    title: `${cat.name}の価格比較・最安値`,
    description: `${cat.name}の最安値をショップ横断で比較。メーカー・スペックで絞り込み検索。`,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const { makers: makersParam } = await searchParams;

  const [cat, makers] = await Promise.all([
    getCategoryBySlug(slug),
    getManufacturersByCategory(slug),
  ]);

  if (!cat) notFound();

  const selectedMakers = makersParam ? makersParam.split(",") : [];

  const parts = await getPartsByCategory(slug, {
    makers: selectedMakers.length > 0 ? selectedMakers : undefined,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{cat.name} 価格比較</h1>

      <div className="flex gap-6">
        {/* サイドバー: メーカーフィルタ */}
        <aside className="w-52 flex-shrink-0 hidden md:block">
          <MakerFilter
            manufacturers={makers}
            selectedMakers={selectedMakers}
            categorySlug={slug}
          />
        </aside>

        {/* メイン: パーツ一覧 */}
        <div className="flex-1">
          <p className="text-sm text-muted-foreground mb-4">
            {parts.length}件
            {selectedMakers.length > 0 && (
              <span className="ml-1">（{selectedMakers.join("、")} で絞り込み中）</span>
            )}
          </p>

          {parts.length === 0 ? (
            <p className="text-muted-foreground py-10 text-center">
              条件に一致するパーツが見つかりませんでした。
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {parts.map((part) => (
                <PartCard key={part.id} part={part} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
