export class Window_LeaderboardStatus extends Window_Base {
  setMessage(message: string): void {
    this.contents.clear();
    const y = Math.max(
      0,
      Math.floor((this.height - this.lineHeight()) / 2) - 18
    );
    this.drawText(message, 0, y, this.contentsWidth(), "center");
  }
}
