export function formatDateId(dateStr: string | null | undefined): string {
  if (!dateStr) return "Selamanya";
  const d = new Date(dateStr.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function toInputDate(dateStr: string | null | undefined): string {
  if (!dateStr) {
    const nextMonth = new Date(Date.now() + 30 * 86400_000);
    return nextMonth.toISOString().slice(0, 10);
  }
  return dateStr.slice(0, 10);
}

export function daysRemaining(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const ts = Date.parse(dateStr.replace(" ", "T"));
  if (Number.isNaN(ts)) return null;
  return Math.ceil((ts - Date.now()) / 86400_000);
}
