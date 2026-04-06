"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { Price } from "@/types/database";
import { SHOP_LABELS } from "@/lib/affiliate";
import { formatPrice } from "@/lib/utils";

type Props = {
  prices: Price[];
};

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6"];

export function PriceChart({ prices }: Props) {
  // 日付×ショップ の価格マップを作成
  const shops = [...new Set(prices.map((p) => p.shop))];

  const byDate: Record<string, Record<string, number>> = {};
  for (const p of prices) {
    const date = p.fetched_at.slice(0, 10); // YYYY-MM-DD
    byDate[date] = byDate[date] ?? {};
    // 同じ日付で最安値を採用
    if (!byDate[date][p.shop] || p.price < byDate[date][p.shop]) {
      byDate[date][p.shop] = p.price;
    }
  }

  const data = Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, shopPrices]) => ({ date, ...shopPrices }));

  if (data.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        価格推移を表示するにはデータが不足しています。
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
          tick={{ fontSize: 11 }}
        />
        <Tooltip
          formatter={(value: number) => formatPrice(value)}
          labelClassName="font-medium"
        />
        <Legend />
        {shops.map((shop, i) => (
          <Line
            key={shop}
            type="monotone"
            dataKey={shop}
            name={SHOP_LABELS[shop] ?? shop}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2}
            dot={false}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
