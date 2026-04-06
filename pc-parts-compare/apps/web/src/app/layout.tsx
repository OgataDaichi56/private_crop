import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "PCパーツ価格比較 | 最安値を一括検索",
    template: "%s | PCパーツ価格比較",
  },
  description:
    "CPU・GPU・メモリなど19カテゴリのPCパーツを最安値で比較。型番・メーカー・スペックで絞り込み検索。",
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "PCパーツ価格比較",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className={inter.className}>
        <Header />
        <main className="min-h-screen">{children}</main>
        <footer className="border-t mt-16 py-8 text-center text-sm text-muted-foreground">
          <p>© 2025 PCパーツ価格比較 — 価格は各ショップの情報を参照しています</p>
        </footer>
      </body>
    </html>
  );
}
