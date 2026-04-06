import { supabase } from "./supabase";
import type { Category, Manufacturer, Part } from "@/types/database";

// Supabase 未設定時は空配列を返すヘルパー
function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return url.length > 0 && !url.includes("placeholder");
}

// 全カテゴリ取得
export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("id");
  if (error) throw error;
  return data;
}

// カテゴリ slug から詳細取得
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .single();
  if (error) return null;
  return data;
}

// カテゴリ別パーツ一覧（フィルタ付き）
export async function getPartsByCategory(
  categorySlug: string,
  options: {
    makers?: string[];     // メーカー名フィルタ
    specFilters?: Record<string, string | number>; // JSONB スペックフィルタ
    limit?: number;
    offset?: number;
  } = {}
): Promise<Part[]> {
  if (!isSupabaseConfigured()) return [];
  let query = supabase
    .from("parts")
    .select(
      `
      *,
      categories!inner(id, slug, name),
      manufacturers(id, name),
      prices(id, shop, price, url, in_stock, fetched_at)
      `
    )
    .eq("categories.slug", categorySlug)
    .order("fetched_at", { referencedTable: "prices", ascending: false });

  if (options.makers && options.makers.length > 0) {
    // manufacturers テーブルの name でフィルタ
    const { data: makerIds } = await supabase
      .from("manufacturers")
      .select("id")
      .in("name", options.makers);
    const ids = makerIds?.map((m) => m.id) ?? [];
    if (ids.length > 0) {
      query = query.in("manufacturer_id", ids);
    }
  }

  if (options.limit) query = query.limit(options.limit);
  if (options.offset) query = query.range(options.offset, options.offset + (options.limit ?? 20) - 1);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

// 型番（MPN）でパーツ詳細取得
export async function getPartByMpn(mpn: string): Promise<Part | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await supabase
    .from("parts")
    .select(
      `
      *,
      categories(id, slug, name),
      manufacturers(id, name),
      prices(id, shop, price, url, in_stock, fetched_at)
      `
    )
    .eq("mpn", mpn)
    .single();
  if (error) return null;
  return data;
}

// カテゴリ内の全メーカー一覧（フィルタサイドバー用）
export async function getManufacturersByCategory(
  categorySlug: string
): Promise<Manufacturer[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await supabase
    .from("parts")
    .select("manufacturers!inner(id, name), categories!inner(slug)")
    .eq("categories.slug", categorySlug);

  if (error || !data) return [];

  const seen = new Set<number>();
  const result: Manufacturer[] = [];
  for (const row of data as unknown as { manufacturers: Manufacturer }[]) {
    const m = row.manufacturers;
    if (!seen.has(m.id)) {
      seen.add(m.id);
      result.push(m);
    }
  }
  return result.sort((a, b) => a.name.localeCompare(b.name));
}

// 全パーツの MPN 一覧（generateStaticParams 用）
export async function getAllPartMpns(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await supabase.from("parts").select("mpn");
  if (error) return [];
  return data.map((p) => p.mpn);
}
