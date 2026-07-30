import type {
  CellValue,
  LeaderboardColumn,
  LeaderboardSnapshot
} from "./types";

const isCellValue = (value: unknown): value is CellValue =>
  typeof value === "string" || typeof value === "number";

const normalizeColumn = (
  column: LeaderboardColumn
): LeaderboardColumn => ({
  key: String(column.key ?? ""),
  label: String(column.label ?? ""),
  align:
    column.align === "center" || column.align === "right"
      ? column.align
      : "left",
  width:
    typeof column.width === "number" && column.width > 0
      ? Math.floor(column.width)
      : undefined
});

export const normalizeSnapshot = (
  snapshot: LeaderboardSnapshot
): LeaderboardSnapshot => {
  const columns = Array.isArray(snapshot.columns)
    ? snapshot.columns
      .map(normalizeColumn)
      .filter((column) => column.key.length > 0)
    : [];

  const rows = Array.isArray(snapshot.rows)
    ? snapshot.rows.map((row) =>
      Object.entries(row).reduce<Record<string, CellValue>>(
        (normalizedRow, [key, value]) => {
          if (isCellValue(value)) {
            normalizedRow[key] = value;
          }
          return normalizedRow;
        },
        {}
      )
    )
    : [];

  const currentPlayerRow =
    typeof snapshot.currentPlayerRow === "number" &&
    snapshot.currentPlayerRow >= 0 &&
    snapshot.currentPlayerRow < rows.length
      ? Math.floor(snapshot.currentPlayerRow)
      : undefined;

  return {
    title: snapshot.title ? String(snapshot.title) : "排行榜",
    generatedAt: snapshot.generatedAt
      ? String(snapshot.generatedAt)
      : undefined,
    columns,
    rows,
    currentPlayerRow,
    detailPageUrl: snapshot.detailPageUrl
      ? String(snapshot.detailPageUrl)
      : undefined,
    tabs: snapshot.tabs
  };
};
