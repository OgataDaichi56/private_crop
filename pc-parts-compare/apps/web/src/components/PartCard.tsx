import Link from "next/link";
import type { Part } from "@/types/database";
import { formatPrice, formatDate } from "@/lib/utils";

type Props = {
  part: Part;
};

export function PartCard({ part }: Props) {
  const prices = part.prices ?? [];
  const lowestPrice = prices.reduce(
    (min, p) => (p.price < min ? p.price : min),
    Infinity
  );
  const latestFetch = prices[0]?.fetched_at;

  return (
    <Link
      href={`/parts/${encodeURIComponent(part.mpn)}`}
      className="block border rounded-lg p-4 hover:border-primary hover:shadow-sm transition-all"
    >
      {/* メーカー */}
      <p className="text-xs text-muted-foreground mb-1">
        {part.manufacturers?.name ?? "—"}
      </p>

      {/* 製品名 */}
      <h3 className="text-sm font-medium leading-snug mb-2 line-clamp-2">
        {part.name}
      </h3>

      {/* 型番 */}
      <p className="text-xs text-muted-foreground mb-3 font-mono">{part.mpn}</p>

      {/* 最安値 */}
      {lowestPrice < Infinity ? (
        <p className="text-xl font-bold text-primary">{formatPrice(lowestPrice)}</p>
      ) : (
        <p className="text-sm text-muted-foreground">価格情報なし</p>
      )}

      {/* 価格更新日 */}
      {latestFetch && (
        <p className="text-xs text-muted-foreground mt-1">
          更新: {formatDate(latestFetch)}
        </p>
      )}
    </Link>
  );
}
