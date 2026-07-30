import { createColumnLayout } from "./layout";
import { fitTextWithEllipsis } from "./text-overflow";
import type { LeaderboardColumn } from "../types";

export class Window_LeaderboardHeader extends Window_Base {
  setColumns(columns: LeaderboardColumn[]): void {
    this.contents.clear();
    this.changeTextColor(this.systemColor());

    createColumnLayout(columns, this.contentsWidth()).forEach(
      ({ column, x, width }) => {
        this.drawText(
          fitTextWithEllipsis(this, column.label, width),
          x,
          0,
          width,
          column.align ?? "left"
        );
      }
    );

    this.resetTextColor();
  }
}
