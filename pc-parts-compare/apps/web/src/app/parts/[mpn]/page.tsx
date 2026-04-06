import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getPartByMpn, getAllPartMpns } from "@/lib/queries";
import { PriceTable } from "@/components/PriceTable";
import { PriceChart } from "@/components/PriceChart";
import { formatPrice } from "@/lib/utils";
import { buildAmazonUrl } from "@/lib/affiliate";

type Props = {
  params: Promise<{ mpn: string }>;
};

// ビルド時に全パーツの静的ページを生成
export async function generateStaticParams() {
  const mpns = await getAllPartMpns();
  return mpns.map((mpn) => ({ mpn: encodeURIComponent(mpn) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { mpn } = await params;
  const part = await getPartByMpn(decodeURIComponent(mpn));
  if (!part) return {};
  return {
    title: `${part.name} 最安値・価格比較`,
    description: `${part.name}（${part.mpn}）の最安値をAmazon・楽天などで比較。スペック・価格推移も確認できます。`,
  };
}

export default async function PartDetailPage({ params }: Props) {
  const { mpn } = await params;
  const part = await getPartByMpn(decodeURIComponent(mpn));
  if (!part) notFound();

  const prices = part.prices ?? [];
  const lowestPrice = prices.reduce(
    (min, p) => (p.price < min ? p.price : min),
    Infinity
  );

  // スペック表示用に key/value に変換
  const specs = part.specs
    ? Object.entries(part.specs as Record<string, unknown>)
    : [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* パンくず */}
      <nav className="text-sm text-muted-foreground mb-4">
        <Link href="/" className="hover:underline">トップ</Link>
        {" > "}
        {part.categories && (
          <>
            <Link href={`/${part.categories.slug}`} className="hover:underline">
              {part.categories.name}
            </Link>
            {" > "}
          </>
        )}
        <span>{part.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* 左: パーツ情報 */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">{part.manufacturers?.name}</p>
          <h1 className="text-xl font-bold mb-2">{part.name}</h1>
          <p className="text-xs text-muted-foreground mb-4">型番: {part.mpn}</p>

          {lowestPrice < Infinity && (
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">最安値</p>
              <p className="text-3xl font-bold text-primary">{formatPrice(lowestPrice)}</p>
            </div>
          )}

          {/* Amazon アフィリエイトボタン */}
          {part.asin && (
            <a
              href={buildAmazonUrl(part.asin)}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-block px-5 py-2 bg-yellow-400 text-yellow-900 font-medium rounded-md hover:bg-yellow-300 transition-colors"
            >
              Amazonで見る
            </a>
          )}
        </div>

        {/* 右: スペック */}
        <div>
          <h2 className="font-semibold mb-3">スペック</h2>
          {specs.length > 0 ? (
            <dl className="space-y-1 text-sm">
              {specs.map(([key, val]) => (
                <div key={key} className="flex gap-2">
                  <dt className="w-32 text-muted-foreground flex-shrink-0">{key}</dt>
                  <dd className="font-medium">{String(val)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-muted-foreground text-sm">スペック情報なし</p>
          )}
        </div>
      </div>

      {/* 価格テーブル */}
      <section className="mb-8">
        <h2 className="font-semibold text-lg mb-3">ショップ別価格</h2>
        <PriceTable prices={prices} />
      </section>

      {/* 価格推移グラフ */}
      {prices.length > 0 && (
        <section>
          <h2 className="font-semibold text-lg mb-3">価格推移</h2>
          <PriceChart prices={prices} />
        </section>
      )}
    </div>
  );
}
