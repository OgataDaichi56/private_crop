import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

// クローラーが価格更新後に呼び出す ISR 再生成エンドポイント
// POST /api/revalidate
// Body: { secret: string, path?: string, mpn?: string }
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  if (body.secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (body.mpn) {
    revalidatePath(`/parts/${encodeURIComponent(body.mpn)}`);
  } else if (body.path) {
    revalidatePath(body.path);
  } else {
    // 全カテゴリを再生成
    revalidatePath("/", "layout");
  }

  return NextResponse.json({ revalidated: true });
}
