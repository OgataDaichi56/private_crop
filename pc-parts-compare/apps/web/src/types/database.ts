// Supabase テーブルの型定義
// supabase gen types typescript で自動生成することも可能

export interface Manufacturer {
  id: number;
  name: string;
  aliases: string[] | null;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  icon: string | null;
}

export interface Part {
  id: string;
  mpn: string;
  name: string;
  category_id: number | null;
  manufacturer_id: number | null;
  image_url: string | null;
  specs: Record<string, unknown> | null;
  asin: string | null;
  created_at: string;
  updated_at: string;
  // JOIN結果
  categories?: Category;
  manufacturers?: Manufacturer;
  prices?: Price[];
}

export interface Price {
  id: number;
  part_id: string;
  shop: string;
  price: number;
  url: string | null;
  in_stock: boolean;
  fetched_at: string;
}

// カテゴリ別スペック型
export interface CpuSpecs {
  socket: string;
  cores: number;
  threads: number;
  tdp: number;
  base_ghz: number;
  boost_ghz: number;
}

export interface GpuSpecs {
  length_mm: number;
  tdp: number;
  vram_gb: number;
  slot: string;
}

export interface MemorySpecs {
  type: string;
  speed_mhz: number;
  capacity_gb: number;
  kit: string;
}

export interface MotherboardSpecs {
  socket: string;
  form_factor: string;
  chipset: string;
  memory_type: string;
  memory_slots: number;
}

export interface PsuSpecs {
  watt: number;
  rating: string;
  modular: boolean;
}

export interface CaseSpecs {
  form_factor: string;
  max_gpu_length_mm: number | null;
  max_cpu_cooler_height_mm: number | null;
}

// 構成ビルダー用
export type PartsBuild = {
  cpu?: Part & { specs: CpuSpecs };
  motherboard?: Part & { specs: MotherboardSpecs };
  memory?: Part & { specs: MemorySpecs };
  gpu?: Part & { specs: GpuSpecs };
  psu?: Part & { specs: PsuSpecs };
  case?: Part & { specs: CaseSpecs };
  [key: string]: Part | undefined;
};
