export const CUSTOM_KPI_PALETTE = [
  "#2563eb",
  "#16a34a",
  "#f97316",
  "#9333ea",
  "#dc2626",
  "#0891b2",
  "#ca8a04",
  "#be185d",
];

export function colorForIndex(index: number): string {
  return CUSTOM_KPI_PALETTE[index % CUSTOM_KPI_PALETTE.length];
}
