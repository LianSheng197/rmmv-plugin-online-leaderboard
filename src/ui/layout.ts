import type { LeaderboardColumn } from "../types";

const COLUMN_GAP = 12;

export interface ColumnLayout {
  column: LeaderboardColumn;
  x: number;
  width: number;
}

export const createColumnLayout = (
  columns: LeaderboardColumn[],
  availableWidth: number
): ColumnLayout[] => {
  if (columns.length === 0) return [];

  const totalGap = COLUMN_GAP * Math.max(0, columns.length - 1);
  const usableWidth = Math.max(0, availableWidth - totalGap);
  const fixedWidth = columns.reduce(
    (sum, column) => sum + (column.width ?? 0),
    0
  );
  const flexibleCount = columns.filter(
    (column) => column.width === undefined
  ).length;
  const widths = columns.map((column) => column.width ?? 0);

  if (flexibleCount > 0 && fixedWidth < usableWidth) {
    const flexibleWidth = Math.floor(
      (usableWidth - fixedWidth) / flexibleCount
    );
    columns.forEach((column, index) => {
      if (column.width === undefined) {
        widths[index] = flexibleWidth;
      }
    });
  } else if (fixedWidth >= usableWidth && fixedWidth > 0) {
    const flexibleReserve = Math.min(flexibleCount, usableWidth);
    const fixedAvailable = Math.max(
      0,
      usableWidth - flexibleReserve
    );
    const scale = fixedAvailable / fixedWidth;
    const flexibleWidth = flexibleCount > 0
      ? Math.floor(flexibleReserve / flexibleCount)
      : 0;

    columns.forEach((column, index) => {
      widths[index] = column.width === undefined
        ? flexibleWidth
        : Math.floor(column.width * scale);
    });
  }

  const assignedWidth = widths.reduce(
    (sum, width) => sum + width,
    0
  );
  const remainingWidth = Math.max(0, usableWidth - assignedWidth);

  if (widths.length > 0) {
    widths[widths.length - 1] += remainingWidth;
  }

  let x = 0;
  return columns.map((column, index) => {
    const width = widths[index];
    const layout = { column, x, width };
    x += width + COLUMN_GAP;
    return layout;
  });
};
