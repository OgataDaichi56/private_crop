"""
PCパーツ価格クローラー
- GitHub Actions から毎日 AM 2:00 に実行
- Supabase に価格を upsert
- 値下がり検出時は Discord に通知
- 実行後は Next.js ISR を再生成

使い方:
  pip install -r requirements.txt
  playwright install chromium
  python scraper.py
"""
import os
import time
import json
import re
import requests

from dotenv import load_dotenv
from supabase import create_client, Client
from playwright.sync_api import sync_playwright, Page

from notifier import notify_error, notify_price_drop
from maker_extractor import extract_maker

load_dotenv()

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_KEY"]

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


# ──────────────────────────────────────────
# 価格取得: ドスパラ（例）
# ※ 実際のセレクタはサイト変更に応じて調整してください
# ──────────────────────────────────────────
def scrape_dospara_cpu(page: Page) -> list[dict]:
    """ドスパラのCPUページから価格データを収集"""
    page.goto("https://www.dospara.co.jp/5shopping/search.php?category=1&amp;lcat=1", timeout=30000)
    page.wait_for_load_state("networkidle", timeout=15000)

    results = []
    items = page.query_selector_all(".parts-item")  # 実際のセレクタに変更
    for item in items[:20]:  # 最大20件
        try:
            name_el  = item.query_selector(".item-name")
            price_el = item.query_selector(".item-price")
            url_el   = item.query_selector("a")
            if not name_el or not price_el:
                continue
            name  = name_el.inner_text().strip()
            price = int(re.sub(r"[^\d]", "", price_el.inner_text()))
            url   = url_el.get_attribute("href") if url_el else None
            results.append({"name": name, "price": price, "url": url})
        except Exception:
            continue
    return results


# ──────────────────────────────────────────
# Supabase への保存
# ──────────────────────────────────────────
def get_or_create_manufacturer(name: str) -> int:
    """メーカーの id を返す（なければ作成）"""
    res = supabase.table("manufacturers").select("id").eq("name", name).execute()
    if res.data:
        return res.data[0]["id"]
    ins = supabase.table("manufacturers").insert({"name": name}).execute()
    return ins.data[0]["id"]


def get_category_id(slug: str) -> int | None:
    res = supabase.table("categories").select("id").eq("slug", slug).execute()
    return res.data[0]["id"] if res.data else None


def upsert_part(mpn: str, name: str, category_slug: str) -> str:
    """パーツを upsert して UUID を返す"""
    maker_name  = extract_maker(name)
    maker_id    = get_or_create_manufacturer(maker_name)
    cat_id      = get_category_id(category_slug)

    res = supabase.table("parts").upsert(
        {"mpn": mpn, "name": name, "category_id": cat_id, "manufacturer_id": maker_id},
        on_conflict="mpn",
    ).execute()
    return res.data[0]["id"]


def save_price(part_id: str, shop: str, price: int, url: str | None) -> None:
    """価格を保存し、前回比 -10% 以上なら値下がり通知"""
    # 直近の価格を取得
    prev = (
        supabase.table("prices")
        .select("price")
        .eq("part_id", part_id)
        .eq("shop", shop)
        .order("fetched_at", desc=True)
        .limit(1)
        .execute()
    )

    supabase.table("prices").insert({
        "part_id": part_id,
        "shop":    shop,
        "price":   price,
        "url":     url,
    }).execute()

    if prev.data:
        old_price = prev.data[0]["price"]
        if price < old_price * 0.9:  # -10% 以上の値下がり
            # パーツ名を取得
            part = supabase.table("parts").select("name").eq("id", part_id).single().execute()
            part_name = part.data["name"] if part.data else "Unknown"
            notify_price_drop(part_name, old_price, price, url or "")


# ──────────────────────────────────────────
# ISR 再生成
# ──────────────────────────────────────────
def trigger_revalidate(path: str = "/") -> None:
    base_url = os.environ.get("NEXT_APP_URL", "")
    secret   = os.environ.get("REVALIDATE_SECRET", "")
    if not base_url or not secret:
        return
    try:
        requests.post(
            f"{base_url}/api/revalidate",
            json={"secret": secret, "path": path},
            timeout=10,
        )
    except Exception as e:
        print(f"[ISR] 再生成リクエスト失敗: {e}")


# ──────────────────────────────────────────
# メイン実行
# ──────────────────────────────────────────
def main() -> None:
    print("=== クローラー開始 ===")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page    = browser.new_page(
            user_agent="Mozilla/5.0 (compatible; PCPartsCrawler/1.0)"
        )

        # ドスパラ CPU 取得
        try:
            items = scrape_dospara_cpu(page)
            for item in items:
                # 型番は商品名から推定（実装では正規表現で抽出）
                mpn = re.sub(r"\s+", "-", item["name"])[:50]
                part_id = upsert_part(mpn, item["name"], "cpu")
                save_price(part_id, "dospara", item["price"], item["url"])
                time.sleep(1.5)  # API レート制限対策
            print(f"[dospara/cpu] {len(items)}件 保存完了")
        except Exception as e:
            notify_error("dospara/cpu", e)

        # 他ショップ・他カテゴリも同様のパターンで追加
        # try:
        #     items = scrape_amazon_cpu(page)
        #     ...

        browser.close()

    # 全カテゴリページを再生成
    trigger_revalidate("/cpu")
    print("=== クローラー完了 ===")


if __name__ == "__main__":
    main()
