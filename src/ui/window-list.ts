import { createColumnLayout } from "./layout";
import { fitTextWithEllipsis } from "./text-overflow";
import {
  createLeaderboardViewport,
  type LeaderboardViewport
} from "../viewport";
import type { LeaderboardSnapshot } from "../types";

export class Window_LeaderboardList extends Window_Selectable {
  private snapshot?: LeaderboardSnapshot;
  private viewport?: LeaderboardViewport;

  setSnapshot(snapshot: LeaderboardSnapshot): void {
    this.snapshot = snapshot;
    this.viewport = createLeaderboardViewport(snapshot);
    this.refresh();

    const initialIndex = this.viewport.currentPlayerIndex ?? 0;
    if (this.maxItems() > 0) {
      this.select(initialIndex);
      this.activate();
    }
  }

  maxItems(): number {
    return this.viewport?.rows.length ?? 0;
  }

  drawItem(index: number): void {
    const snapshot = this.snapshot;
    const viewportRow = this.viewport?.rows[index];
    if (!snapshot || !viewportRow) return;

    const rect = this.itemRectForText(index);
    if (viewportRow.kind === "separator") {
      this.changeTextColor(this.systemColor());
      this.drawText("⋯", rect.x, rect.y, rect.width, "center");
      this.resetTextColor();
      return;
    }

    const row = viewportRow.values;
    if (!snapshot || !row) return;

    const layouts = createColumnLayout(
      snapshot.columns,
      rect.width
    );

    if (viewportRow.sourceIndex === snapshot.currentPlayerRow) {
      this.contents.fillRect(
        rect.x,
        rect.y,
        rect.width,
        rect.height,
        "rgba(255, 215, 64, 0.28)"
      );
      this.contents.fillRect(
        rect.x,
        rect.y,
        6,
        rect.height,
        "rgba(255, 215, 64, 0.95)"
      );
    }

    layouts.forEach(({ column, x, width }) => {
      const rawValue = row[column.key];
      const value = rawValue === undefined ? "" : String(rawValue);
      this.drawText(
        fitTextWithEllipsis(this, value, width),
        rect.x + x,
        rect.y,
        width,
        column.align ?? "left"
      );
    });
  }

  refresh(): void {
    this.createContents();
    if (this.maxItems() === 0) {
      const y = Math.max(
        0,
        Math.floor((this.height - this.lineHeight()) / 2) - 18
      );
      this.drawText(
        "目前沒有排行榜資料",
        0,
        y,
        this.contentsWidth(),
        "center"
      );
      return;
    }
    this.drawAllItems();
  }
}
