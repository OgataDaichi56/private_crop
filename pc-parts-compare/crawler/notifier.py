"""Discord/LINE へのエラー・値下がり通知"""
import os
import requests


def notify_discord(message: str) -> None:
    url = os.environ.get("DISCORD_WEBHOOK")
    if not url:
        print(f"[NOTIFY] {message}")
        return
    try:
        res = requests.post(url, json={"content": message}, timeout=10)
        res.raise_for_status()
    except Exception as e:
        print(f"[NOTIFY ERROR] Discord通知に失敗しました: {e}")


def notify_error(context: str, error: Exception) -> None:
    notify_discord(f"🚨 クロールエラー [{context}]\n```{type(error).__name__}: {error}```")


def notify_price_drop(part_name: str, old_price: int, new_price: int, url: str) -> None:
    drop_pct = round((1 - new_price / old_price) * 100)
    notify_discord(
        f"💰 **値下がり情報** (-{drop_pct}%)\n"
        f"{part_name}\n"
        f"{old_price:,}円 → **{new_price:,}円**\n"
        f"{url}"
    )
