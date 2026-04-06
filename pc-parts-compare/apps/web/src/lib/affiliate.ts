export function buildAmazonUrl(asin: string): string {
  const tag = process.env.AMAZON_ASSOCIATE_TAG ?? "";
  return `https://www.amazon.co.jp/dp/${asin}${tag ? `?tag=${tag}` : ""}`;
}

export function buildRakutenUrl(keyword: string): string {
  return `https://search.rakuten.co.jp/search/mall/${encodeURIComponent(keyword)}/`;
}

// ショップ表示名マップ
export const SHOP_LABELS: Record<string, string> = {
  amazon:   "Amazon",
  rakuten:  "楽天市場",
  dospara:  "ドスパラ",
  pckoubou: "パソコン工房",
  sofmap:   "ソフマップ",
  ark:      "アーク",
};
