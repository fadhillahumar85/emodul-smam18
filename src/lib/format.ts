import type { ObjectiveItem } from "@/types/emodul";

/**
 * Utilitas pemformatan angka dan mata uang sesuai kaidah Indonesia
 * (pemisah ribuan titik, pemisah desimal koma).
 */

export function formatNumberID(
  value: number,
  options: { minDecimals?: number; maxDecimals?: number } = {}
): string {
  const { minDecimals = 0, maxDecimals = 2 } = options;
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatPercentID(value: number, decimals = 2): string {
  return `${formatNumberID(value, {
    minDecimals: decimals,
    maxDecimals: decimals,
  })}%`;
}

export function formatRupiah(
  value: number,
  options: { withSpace?: boolean; showDecimals?: boolean } = {}
): string {
  const { withSpace = false, showDecimals = false } = options;
  if (!Number.isFinite(value)) return "Rp0";
  const sign = value < 0 ? "-" : "";
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(Math.abs(value));
  return `${sign}Rp${withSpace ? " " : ""}${formatted}`;
}

export function formatScorePercent(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

export function getObjectiveText(item: ObjectiveItem): string {
  return typeof item === "string" ? item : item.text;
}

export function getObjectiveCode(item: ObjectiveItem): string | undefined {
  return typeof item === "string" ? undefined : item.code;
}

export function getObjectiveStatusMeta(
  item: ObjectiveItem
): { label: string; isEnrichment: boolean } | null {
  if (typeof item === "string" || !item.status) return null;
  if (item.status === "pengayaan-fase-f") {
    return { label: "Pengayaan Fase F", isEnrichment: true };
  }
  return { label: "CP Fase E 046/2025", isEnrichment: false };
}
