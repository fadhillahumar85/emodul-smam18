/**
 * Menggabungkan path relatif aset media self-hosted dengan NEXT_PUBLIC_MEDIA_BASE_URL.
 * Menolak skema berbahaya seperti javascript: atau data:.
 */
export function resolveMediaUrl(pathOrUrl?: string): string | null {
  if (!pathOrUrl) return null;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return null;
  }

  if (lower.startsWith("https://") || lower.startsWith("http://")) {
    return trimmed;
  }

  const base = process.env.NEXT_PUBLIC_MEDIA_BASE_URL?.trim();
  if (!base) {
    return null;
  }

  const baseLower = base.toLowerCase();
  if (
    baseLower.startsWith("javascript:") ||
    baseLower.startsWith("data:") ||
    baseLower.startsWith("vbscript:")
  ) {
    return null;
  }

  const cleanBase = base.replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/+/, "");
  return `${cleanBase}/${cleanPath}`;
}
