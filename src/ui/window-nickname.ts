export class Window_LeaderboardNickname extends Window_Base {
  setMessage(message = ""): void {
    this.contents.clear();
    this.drawText(
      "請輸入排行榜暱稱",
      0,
      0,
      this.contentsWidth(),
      "center"
    );
    if (message) {
      this.changeTextColor(this.systemColor());
      this.drawText(
        message,
        0,
        this.lineHeight() * 3,
        this.contentsWidth(),
        "center"
      );
      this.resetTextColor();
    }
  }
}
