import Link from "next/link";

export function Header() {
  return (
    <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg">
          🔧 PCパーツ比較
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/cpu" className="text-muted-foreground hover:text-foreground transition-colors">
            CPU
          </Link>
          <Link href="/gpu" className="text-muted-foreground hover:text-foreground transition-colors">
            GPU
          </Link>
          <Link href="/memory" className="text-muted-foreground hover:text-foreground transition-colors">
            メモリ
          </Link>
          <Link href="/builder" className="text-muted-foreground hover:text-foreground transition-colors">
            構成ビルダー
          </Link>
        </nav>
      </div>
    </header>
  );
}
