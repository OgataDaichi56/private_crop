import type { PartsBuild } from "@/types/database";

export type CompatResult = {
  ok: boolean | "unknown";
  label: string;
  message: string;
};

export function checkCompatibility(build: PartsBuild): CompatResult[] {
  const results: CompatResult[] = [];

  // ① CPUソケット ↔ マザーボードソケット
  if (build.cpu && build.motherboard) {
    const cpuSocket = build.cpu.specs?.socket as string | undefined;
    const mbSocket  = build.motherboard.specs?.socket as string | undefined;
    if (!cpuSocket || !mbSocket) {
      results.push({
        ok: "unknown",
        label: "CPUソケット",
        message: "ソケット情報が不足しています — 自己責任でご確認ください",
      });
    } else if (cpuSocket === mbSocket) {
      results.push({
        ok: true,
        label: "CPUソケット",
        message: `互換 OK（${cpuSocket}）`,
      });
    } else {
      results.push({
        ok: false,
        label: "CPUソケット",
        message: `ソケット不一致: CPU=${cpuSocket} / マザボ=${mbSocket}`,
      });
    }
  }

  // ② ケース ↔ GPU長さ
  if (build.case && build.gpu) {
    const maxLen = build.case.specs?.max_gpu_length_mm as number | undefined;
    const gpuLen = build.gpu.specs?.length_mm as number | undefined;
    if (!maxLen || !gpuLen) {
      results.push({
        ok: "unknown",
        label: "GPU長さ",
        message: "GPU長さ情報が不足しています — 取り付け前に実測してください",
      });
    } else if (gpuLen <= maxLen) {
      results.push({
        ok: true,
        label: "GPU長さ",
        message: `収納可能（GPU ${gpuLen}mm / ケース最大 ${maxLen}mm）`,
      });
    } else {
      results.push({
        ok: false,
        label: "GPU長さ",
        message: `GPU（${gpuLen}mm）がケースの最大（${maxLen}mm）を超えています`,
      });
    }
  }

  // ③ 電源容量（TDP合計 × 1.5倍）
  if (build.psu) {
    const psuWatt  = build.psu.specs?.watt as number | undefined;
    const cpuTdp   = build.cpu?.specs?.tdp as number | undefined ?? 0;
    const gpuTdp   = build.gpu?.specs?.tdp as number | undefined ?? 0;
    const totalTdp = cpuTdp + gpuTdp;

    if (!psuWatt) {
      results.push({
        ok: "unknown",
        label: "電源容量",
        message: "電源容量情報が不足しています",
      });
    } else if (totalTdp === 0) {
      results.push({
        ok: "unknown",
        label: "電源容量",
        message: `電源 ${psuWatt}W（CPU/GPU の TDP 情報不足のため推定不可）`,
      });
    } else {
      const recommended = Math.ceil(totalTdp * 1.5);
      if (psuWatt >= recommended) {
        results.push({
          ok: true,
          label: "電源容量",
          message: `容量 OK（${psuWatt}W / 推奨 ${recommended}W 以上）`,
        });
      } else {
        results.push({
          ok: false,
          label: "電源容量",
          message: `容量不足（${psuWatt}W / 推奨 ${recommended}W 以上）`,
        });
      }
    }
  }

  // ④ メモリ規格 ↔ マザーボードメモリ規格
  if (build.memory && build.motherboard) {
    const memType = build.memory.specs?.type as string | undefined;
    const mbMemType = build.motherboard.specs?.memory_type as string | undefined;
    if (!memType || !mbMemType) {
      results.push({
        ok: "unknown",
        label: "メモリ規格",
        message: "メモリ規格情報が不足しています",
      });
    } else if (memType === mbMemType) {
      results.push({
        ok: true,
        label: "メモリ規格",
        message: `互換 OK（${memType}）`,
      });
    } else {
      results.push({
        ok: false,
        label: "メモリ規格",
        message: `規格不一致: メモリ=${memType} / マザボ=${mbMemType}`,
      });
    }
  }

  return results;
}

export function getTotalTdp(build: PartsBuild): number {
  const cpuTdp = build.cpu?.specs?.tdp as number | undefined ?? 0;
  const gpuTdp = build.gpu?.specs?.tdp as number | undefined ?? 0;
  return cpuTdp + gpuTdp;
}
