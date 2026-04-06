"""商品名からメーカー名を抽出するユーティリティ"""
import re

# (正規表現パターン, 正規化メーカー名) のリスト
# 上から順に試し、最初にマッチしたものを返す
MAKER_RULES: list[tuple[str, str]] = [
    (r"(?i)\bintel\b",              "Intel"),
    (r"(?i)\bamd\b",                "AMD"),
    (r"(?i)\bnvidia\b",             "NVIDIA"),
    (r"(?i)\basus\b|エイスース",     "ASUS"),
    (r"(?i)\bmsi\b",                "MSI"),
    (r"(?i)\bgigabyte\b|ギガバイト", "Gigabyte"),
    (r"(?i)\basrock\b",             "ASRock"),
    (r"(?i)\bcorsair\b|コルセア",    "Corsair"),
    (r"(?i)g\.?skill\b",            "G.Skill"),
    (r"(?i)\bkingston\b",           "Kingston"),
    (r"(?i)\bcrucial\b",            "Crucial"),
    (r"(?i)\bsamsung\b|サムスン",    "Samsung"),
    (r"(?i)\bwestern digital\b|\bwd\b", "WD"),
    (r"(?i)\bseagate\b",            "Seagate"),
    (r"(?i)\bseasonic\b",           "Seasonic"),
    (r"(?i)\bfractal\b",            "Fractal"),
    (r"(?i)\bnoctua\b",             "Noctua"),
    (r"(?i)\bbe quiet\b",           "be quiet!"),
    (r"(?i)\bnzxt\b",               "NZXT"),
    (r"(?i)\blian[ -]?li\b",        "Lian Li"),
    (r"(?i)\bsapphire\b|サファイア", "SAPPHIRE"),
    (r"(?i)\bpowercolor\b",         "PowerColor"),
    (r"(?i)\bzotac\b",              "ZOTAC"),
]


def extract_maker(product_name: str) -> str:
    """商品名からメーカー名を返す。不明な場合は 'その他'"""
    for pattern, maker in MAKER_RULES:
        if re.search(pattern, product_name):
            return maker
    return "その他"
