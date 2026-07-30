import type { NicknameRequest } from "../nickname";
import { truncateNicknameToWidth } from "../nickname-width";
import { deferUntilSceneStable } from "../rmmv/scene-transition";
import { returnToPreviousScene } from "../rmmv/scene-navigation";
import { DomButtonBar } from "./dom-button-bar";
import { Window_LeaderboardNickname } from "./window-nickname";

const WINDOW_WIDTH = 520;
const WINDOW_LINES = 6;

export class Scene_LeaderboardNickname extends Scene_MenuBase {
  private request?: NicknameRequest;
  private nicknameWindow!: Window_LeaderboardNickname;
  private inputElement?: HTMLInputElement;
  private buttonBar?: DomButtonBar;

  create(): void {
    super.create();
    this.request = takePendingNicknameRequest();

    if (!this.request) {
      returnToPreviousScene();
      return;
    }

    this.createNicknameWindow();
    this.createInputElement();
    this.createButtonBar();
  }

  update(): void {
    super.update();
    this.updateInputPosition();
    this.buttonBar?.updatePosition();
  }

  terminate(): void {
    this.destroyInputElement();
    this.buttonBar?.destroy();
    this.buttonBar = undefined;
    super.terminate();
  }

  private createNicknameWindow(): void {
    const height = Window_Base.prototype.fittingHeight(WINDOW_LINES);
    const x = Math.floor((Graphics.boxWidth - WINDOW_WIDTH) / 2);
    const y = Math.floor((Graphics.boxHeight - height) / 2);

    this.nicknameWindow = new Window_LeaderboardNickname(
      x,
      y,
      WINDOW_WIDTH,
      height
    );
    this.nicknameWindow.setMessage();
    this.addWindow(this.nicknameWindow);
  }

  private createInputElement(): void {
    const input = document.createElement("input");
    input.type = "text";
    const maxWidth = this.request?.maxLength ?? 16;
    input.maxLength = maxWidth;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder =
      `最多 ${maxWidth} 個半形或 ${Math.floor(maxWidth / 2)} 個中文字`;
    input.className = "cyf-leaderboard-input";

    input.addEventListener("keydown", this.onInputKeyDown);
    input.addEventListener("input", this.onInput);
    input.addEventListener("compositionend", this.enforceInputWidth);
    document.body.appendChild(input);
    this.inputElement = input;
    this.updateInputPosition();
    input.focus();
  }

  private createButtonBar(): void {
    this.buttonBar = new DomButtonBar([
      { label: "確認 (Enter)", onClick: () => this.confirmNickname() },
      { label: "只看排行榜", onClick: () => this.viewLeaderboard() },
      { label: "回到標題", onClick: () => this.returnToTitle() }
    ]);
    this.buttonBar.setBounds(
      this.nicknameWindow.x + 36,
      this.nicknameWindow.y + this.nicknameWindow.lineHeight() * 4 + 18,
      this.nicknameWindow.width - 72,
      this.nicknameWindow.lineHeight() + 8
    );
  }

  private readonly onInputKeyDown = (
    event: KeyboardEvent
  ): void => {
    event.stopPropagation();

    if (event.isComposing) return;

    if (event.key === "Enter") {
      event.preventDefault();
      this.confirmNickname();
    } else if (event.key === "Escape") {
      event.preventDefault();
    }
  };

  private readonly onInput = (event: Event): void => {
    if (event instanceof InputEvent && event.isComposing) return;
    this.enforceInputWidth();
  };

  private readonly enforceInputWidth = (): void => {
    const input = this.inputElement;
    if (!input) return;

    const truncated = truncateNicknameToWidth(
      input.value,
      this.request?.maxLength ?? 16
    );
    if (truncated !== input.value) input.value = truncated;
  };

  private confirmNickname(): void {
    const nickname = this.inputElement?.value.trim() ?? "";
    if (!nickname) {
      this.nicknameWindow.setMessage("暱稱不能留空");
      SoundManager.playBuzzer();
      this.inputElement?.focus();
      return;
    }

    SoundManager.playOk();
    this.finish({
      action: "submit",
      nickname
    });
  }

  private viewLeaderboard(): void {
    SoundManager.playOk();
    this.finish({ action: "view" });
  }

  private returnToTitle(): void {
    SoundManager.playCancel();
    this.finish({ action: "title" });
  }

  private finish(
    choice: Parameters<NicknameRequest["resolve"]>[0]
  ): void {
    const request = this.request;
    if (!request) return;
    this.request = undefined;
    returnToPreviousScene();
    deferUntilSceneStable(() => request.resolve(choice));
  }

  private updateInputPosition(): void {
    const input = this.inputElement;
    const canvas = Graphics._canvas;
    if (!input || !canvas || !this.nicknameWindow) return;

    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = canvasRect.width / Graphics.boxWidth;
    const scaleY = canvasRect.height / Graphics.boxHeight;
    const inputX = this.nicknameWindow.x + 36;
    const inputY =
      this.nicknameWindow.y + this.nicknameWindow.lineHeight() + 26;
    const inputWidth = this.nicknameWindow.width - 72;
    const inputHeight = this.nicknameWindow.lineHeight() + 8;

    input.style.left = `${canvasRect.left + inputX * scaleX}px`;
    input.style.top = `${canvasRect.top + inputY * scaleY}px`;
    input.style.width = `${inputWidth * scaleX}px`;
    input.style.height = `${inputHeight * scaleY}px`;
    input.style.fontSize = `${24 * Math.min(scaleX, scaleY)}px`;
  }

  private destroyInputElement(): void {
    const input = this.inputElement;
    if (!input) return;

    input.removeEventListener("keydown", this.onInputKeyDown);
    input.removeEventListener("input", this.onInput);
    input.removeEventListener("compositionend", this.enforceInputWidth);
    input.remove();
    this.inputElement = undefined;
  }
}

let pendingNicknameRequest: NicknameRequest | undefined;

export const setPendingNicknameRequest = (
  request: NicknameRequest
): void => {
  pendingNicknameRequest = request;
};

const takePendingNicknameRequest = (
): NicknameRequest | undefined => {
  const request = pendingNicknameRequest;
  pendingNicknameRequest = undefined;
  return request;
};
