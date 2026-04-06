-- ============================================================
-- PCパーツ価格比較サイト: 初期スキーマ
-- Supabase Studio の SQL Editor に貼り付けて実行してください
-- ============================================================

-- ① メーカーマスター（表記揺れを正規化）
CREATE TABLE manufacturers (
  id      SERIAL PRIMARY KEY,
  name    TEXT NOT NULL UNIQUE,   -- 正規名 "ASUS"
  aliases TEXT[]                  -- ["Asus", "エイスース", "ASUS ROG"]
);

-- ② カテゴリマスター（19カテゴリ）
CREATE TABLE categories (
  id   SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,  -- "cpu", "gpu", "memory" ...
  name TEXT NOT NULL,         -- "CPU", "グラフィックカード" ...
  icon TEXT                   -- lucide アイコン名（任意）
);

-- ③ パーツ本体（スペックは JSONB で柔軟に管理）
CREATE TABLE parts (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  mpn             TEXT        NOT NULL UNIQUE,  -- 型番（主キー相当）
  name            TEXT        NOT NULL,
  category_id     INT         REFERENCES categories(id) ON DELETE SET NULL,
  manufacturer_id INT         REFERENCES manufacturers(id) ON DELETE SET NULL,
  image_url       TEXT,
  specs           JSONB,                        -- カテゴリ別スペック
  asin            TEXT,                         -- Amazon ASIN
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ④ 価格履歴（ショップ別・時系列）
CREATE TABLE prices (
  id         BIGSERIAL   PRIMARY KEY,
  part_id    UUID        NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
  shop       TEXT        NOT NULL,   -- "amazon" | "rakuten" | "dospara" | "pckoubou"
  price      INT         NOT NULL,   -- 円（税込）
  url        TEXT,
  in_stock   BOOLEAN     DEFAULT true,
  fetched_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- インデックス
-- ============================================================
CREATE INDEX idx_parts_category      ON parts(category_id);
CREATE INDEX idx_parts_manufacturer  ON parts(manufacturer_id);
CREATE INDEX idx_parts_specs_gin     ON parts USING GIN(specs);
CREATE INDEX idx_prices_part_time    ON prices(part_id, fetched_at DESC);
CREATE INDEX idx_prices_shop         ON prices(shop);

-- ============================================================
-- updated_at 自動更新トリガー
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER parts_updated_at
  BEFORE UPDATE ON parts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- カテゴリマスター: 19カテゴリ シードデータ
-- ============================================================
INSERT INTO categories (slug, name, icon) VALUES
  ('cpu',          'CPU',                  'cpu'),
  ('motherboard',  'マザーボード',           'circuit-board'),
  ('memory',       'メモリ',                'memory-stick'),
  ('gpu',          'グラフィックカード',      'monitor'),
  ('ssd',          'SSD',                  'hard-drive'),
  ('hdd',          'HDD',                  'hard-drive'),
  ('psu',          '電源ユニット',           'zap'),
  ('case',         'PCケース',              'box'),
  ('cpu-cooler',   'CPUクーラー',           'wind'),
  ('case-fan',     'ケースファン',           'fan'),
  ('optical',      '光学ドライブ',           'disc'),
  ('sound-card',   'サウンドカード',         'music'),
  ('capture',      'キャプチャーカード',      'video'),
  ('nic',          'ネットワークカード',      'network'),
  ('wifi',         'Wi-Fiアダプタ',          'wifi'),
  ('monitor',      'モニター',              'monitor'),
  ('keyboard',     'キーボード',            'keyboard'),
  ('mouse',        'マウス',               'mouse-pointer'),
  ('headset',      'ヘッドセット',           'headphones');

-- ============================================================
-- メーカーマスター: 主要メーカー シードデータ
-- ============================================================
INSERT INTO manufacturers (name, aliases) VALUES
  ('Intel',      ARRAY['intel', 'インテル']),
  ('AMD',        ARRAY['amd', 'エーエムディー']),
  ('NVIDIA',     ARRAY['nvidia', 'エヌビディア']),
  ('ASUS',       ARRAY['asus', 'エイスース', 'Asus']),
  ('MSI',        ARRAY['msi', 'エムエスアイ']),
  ('Gigabyte',   ARRAY['gigabyte', 'ギガバイト', 'GIGABYTE']),
  ('ASRock',     ARRAY['asrock', 'エーエスロック']),
  ('Corsair',    ARRAY['corsair', 'コルセア']),
  ('G.Skill',    ARRAY['gskill', 'g.skill', 'Gskill']),
  ('Kingston',   ARRAY['kingston', 'キングストン']),
  ('Crucial',    ARRAY['crucial', 'クルーシャル', 'Micron']),
  ('Samsung',    ARRAY['samsung', 'サムスン']),
  ('WD',         ARRAY['western digital', 'wd', 'ウエスタンデジタル']),
  ('Seagate',    ARRAY['seagate', 'シーゲート']),
  ('Seasonic',   ARRAY['seasonic', 'シーソニック']),
  ('Fractal',    ARRAY['fractal design', 'fractal']),
  ('Noctua',     ARRAY['noctua', 'ノクチュア']),
  ('be quiet!',  ARRAY['be quiet', 'bequiet']),
  ('NZXT',       ARRAY['nzxt']),
  ('Lian Li',    ARRAY['lian li', 'lianli']),
  ('SAPPHIRE',   ARRAY['sapphire', 'サファイア']),
  ('PowerColor', ARRAY['powercolor', 'パワーカラー']),
  ('ZOTAC',      ARRAY['zotac', 'ゾータック']);

-- ============================================================
-- サンプルパーツデータ（動作確認用）
-- ============================================================
WITH cpu_cat AS (SELECT id FROM categories WHERE slug = 'cpu'),
     intel AS (SELECT id FROM manufacturers WHERE name = 'Intel'),
     amd   AS (SELECT id FROM manufacturers WHERE name = 'AMD')
INSERT INTO parts (mpn, name, category_id, manufacturer_id, specs) VALUES
  (
    'BX8071514900K',
    'Intel Core i9-14900K BOX',
    (SELECT id FROM cpu_cat),
    (SELECT id FROM intel),
    '{"socket":"LGA1700","cores":24,"threads":32,"tdp":125,"base_ghz":3.2,"boost_ghz":6.0}'
  ),
  (
    'BX8071514700K',
    'Intel Core i7-14700K BOX',
    (SELECT id FROM cpu_cat),
    (SELECT id FROM intel),
    '{"socket":"LGA1700","cores":20,"threads":28,"tdp":125,"base_ghz":3.4,"boost_ghz":5.6}'
  ),
  (
    '100-100001015BOX',
    'AMD Ryzen 9 7950X BOX',
    (SELECT id FROM cpu_cat),
    (SELECT id FROM amd),
    '{"socket":"AM5","cores":16,"threads":32,"tdp":170,"base_ghz":4.5,"boost_ghz":5.7}'
  ),
  (
    '100-100000514BOX',
    'AMD Ryzen 7 7700X BOX',
    (SELECT id FROM cpu_cat),
    (SELECT id FROM amd),
    '{"socket":"AM5","cores":8,"threads":16,"tdp":105,"base_ghz":4.5,"boost_ghz":5.4}'
  );

-- サンプル価格データ
WITH p1 AS (SELECT id FROM parts WHERE mpn = 'BX8071514900K'),
     p2 AS (SELECT id FROM parts WHERE mpn = 'BX8071514700K'),
     p3 AS (SELECT id FROM parts WHERE mpn = '100-100001015BOX'),
     p4 AS (SELECT id FROM parts WHERE mpn = '100-100000514BOX')
INSERT INTO prices (part_id, shop, price, url) VALUES
  ((SELECT id FROM p1), 'amazon',  79800, 'https://www.amazon.co.jp/dp/B0CHFMRWLK'),
  ((SELECT id FROM p1), 'rakuten', 81500, 'https://item.rakuten.co.jp/xxx/yyy'),
  ((SELECT id FROM p2), 'amazon',  52800, 'https://www.amazon.co.jp/dp/B0CHFN5YZF'),
  ((SELECT id FROM p2), 'dospara', 53900, 'https://www.dospara.co.jp/xxx'),
  ((SELECT id FROM p3), 'amazon',  84900, 'https://www.amazon.co.jp/dp/B0BBHD5D8Y'),
  ((SELECT id FROM p4), 'amazon',  44800, 'https://www.amazon.co.jp/dp/B0BBJ53N6X');
