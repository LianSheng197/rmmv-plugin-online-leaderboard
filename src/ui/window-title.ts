import { fitTextWithEllipsis } from "./text-overflow";

export class Window_LeaderboardTitle extends Window_Base {
  setTitle(title: string): void {
    this.contents.clear();
    const width = this.contentsWidth();
    this.drawText(
      fitTextWithEllipsis(this, title, width),
      0,
      0,
      width,
      "center"
    );
  }
}
