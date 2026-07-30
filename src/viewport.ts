import type { CellValue, LeaderboardSnapshot } from "./types";

const MAX_VISIBLE_ROWS = 10;
const TOP_ROWS = 3;
const LOCAL_ROWS = MAX_VISIBLE_ROWS - TOP_ROWS - 1;

export type LeaderboardViewportRow =
  | {
    kind: "data";
    sourceIndex: number;
    values: Record<string, CellValue>;
  }
  | {
    kind: "separator";
  };

export interface LeaderboardViewport {
  rows: LeaderboardViewportRow[];
  currentPlayerIndex?: number;
}

const createDataRow = (
  snapshot: LeaderboardSnapshot,
  sourceIndex: number
): LeaderboardViewportRow => ({
  kind: "data",
  sourceIndex,
  values: snapshot.rows[sourceIndex]
});

export const createLeaderboardViewport = (
  snapshot: LeaderboardSnapshot
): LeaderboardViewport => {
  const currentPlayerRow = snapshot.currentPlayerRow;

  if (
    snapshot.rows.length <= MAX_VISIBLE_ROWS ||
    currentPlayerRow === undefined ||
    currentPlayerRow < MAX_VISIBLE_ROWS
  ) {
    const rows = snapshot.rows
      .slice(0, MAX_VISIBLE_ROWS)
      .map((_, index) => createDataRow(snapshot, index));

    return {
      rows,
      currentPlayerIndex:
        currentPlayerRow !== undefined &&
        currentPlayerRow < rows.length
          ? currentPlayerRow
          : undefined
    };
  }

  const localEnd = Math.min(
    snapshot.rows.length,
    currentPlayerRow + 2
  );
  const localStart = Math.max(
    TOP_ROWS,
    localEnd - LOCAL_ROWS
  );
  const topRows = snapshot.rows
    .slice(0, TOP_ROWS)
    .map((_, index) => createDataRow(snapshot, index));
  const localRows = snapshot.rows
    .slice(localStart, localEnd)
    .map((_, index) =>
      createDataRow(snapshot, localStart + index)
    );
  const rows: LeaderboardViewportRow[] = [
    ...topRows,
    { kind: "separator" },
    ...localRows
  ];

  return {
    rows,
    currentPlayerIndex: rows.findIndex(
      (row) =>
        row.kind === "data" &&
        row.sourceIndex === currentPlayerRow
    )
  };
};
