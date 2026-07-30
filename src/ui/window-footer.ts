export class Window_LeaderboardFooter extends Window_Base {
  setMessage(message: string): void {
    this.contents.clear();
    this.drawText(message, 0, 0, this.contentsWidth(), "center");
  }
}
