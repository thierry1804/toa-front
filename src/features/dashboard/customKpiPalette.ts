import type { CustomKpiColorTheme } from "@/types/customKpi";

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

const THEMES: Record<CustomKpiColorTheme, string[]> = {
  default: CUSTOM_KPI_PALETTE,
  ocean: ["#0c4a6e", "#0284c7", "#06b6d4", "#14b8a6", "#0891b2", "#38bdf8", "#67e8f9", "#155e75"],
  sunset: ["#9a3412", "#ea580c", "#f97316", "#fb923c", "#facc15", "#dc2626", "#be123c", "#f43f5e"],
  forest: ["#14532d", "#166534", "#16a34a", "#4d7c0f", "#65a30d", "#84cc16", "#15803d", "#3f6212"],
  mono: ["#1e293b", "#334155", "#475569", "#64748b", "#94a3b8", "#cbd5e1", "#0f172a", "#475569"],
};

export function colorForIndex(index: number, theme: CustomKpiColorTheme = "default"): string {
  const palette = THEMES[theme] ?? CUSTOM_KPI_PALETTE;
  return palette[index % palette.length];
}
