import type { Price } from "@/types/database";
import { formatPrice, formatDate } from "@/lib/utils";
import { SHOP_LABELS } from "@/lib/affiliate";

type Props = {
  prices: Price[];
};

export function PriceTable({ prices }: Props) {
  if (prices.length === 0) {
    return <p className="text-muted-foreground text-sm">価格情報がありません。</p>;
  }

  // ショップ別に最新価格だけ表示
  const latestByShop = prices.reduce<Record<string, Price>>((acc, p) => {
    if (!acc[p.shop] || p.fetched_at > acc[p.shop].fetched_at) {
      acc[p.shop] = p;
    }
    return acc;
  }, {});

  const sorted = Object.values(latestByShop).sort((a, b) => a.price - b.price);

  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="text-left px-4 py-2 font-medium">ショップ</th>
            <th className="text-right px-4 py-2 font-medium">価格</th>
            <th className="text-right px-4 py-2 font-medium hidden sm:table-cell">更新日</th>
            <th className="px-4 py-2" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((p) => (
            <tr key={p.id} className="border-t hover:bg-accent/50 transition-colors">
              <td className="px-4 py-3">
                {SHOP_LABELS[p.shop] ?? p.shop}
                {!p.in_stock && (
                  <span className="ml-2 text-xs text-muted-foreground">在庫なし</span>
                )}
              </td>
              <td className="px-4 py-3 text-right font-bold text-primary">
                {formatPrice(p.price)}
              </td>
              <td className="px-4 py-3 text-right text-muted-foreground hidden sm:table-cell">
                {formatDate(p.fetched_at)}
              </td>
              <td className="px-4 py-3">
                {p.url && (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="text-xs text-primary hover:underline"
                  >
                    見る →
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
