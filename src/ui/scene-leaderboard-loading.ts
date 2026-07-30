import { getLeaderboardErrorMessage } from "../errors";
import { normalizeSnapshot } from "../snapshot";
import type { LeaderboardSnapshot } from "../types";
import { DomButtonBar } from "./dom-button-bar";
import {
  Scene_Leaderboard,
  setPendingSnapshot
} from "./scene-leaderboard";
import { Window_LeaderboardStatus } from "./window-status";

export type LeaderboardStatusReporter = (message: string) => void;
export type LeaderboardLoader = (
  reportStatus: LeaderboardStatusReporter
) => Promise<LeaderboardSnapshot>;

let pendingLoader: LeaderboardLoader | undefined;

export const setPendingLeaderboardLoader = (
  loader: LeaderboardLoader
): void => {
  pendingLoader = loader;
};

export class Scene_LeaderboardLoading extends Scene_MenuBase {
  private loader?: LeaderboardLoader;
  private statusWindow!: Window_LeaderboardStatus;
  private buttonBar?: DomButtonBar;
  private retryEnabled = false;
  private requestId = 0;

  create(): void {
    super.create();
    this.loader = pendingLoader;
    pendingLoader = undefined;

    if (!this.loader) {
      this.popScene();
      return;
    }

    this.statusWindow = new Window_LeaderboardStatus(
      0,
      0,
      Graphics.boxWidth,
      Graphics.boxHeight
    );
    this.addWindow(this.statusWindow);
    document.addEventListener("keydown", this.onDocumentKeyDown);
    void this.load();
  }

  update(): void {
    super.update();
    this.buttonBar?.updatePosition();

    if (Input.isTriggered("cancel")) {
      this.popScene();
    }
  }

  terminate(): void {
    this.requestId += 1;
    document.removeEventListener("keydown", this.onDocumentKeyDown);
    this.destroyButtonBar();
    super.terminate();
  }

  private async load(): Promise<void> {
    const loader = this.loader;
    if (!loader) return;

    const requestId = ++this.requestId;
    this.retryEnabled = false;
    this.destroyButtonBar();
    const reportStatus: LeaderboardStatusReporter = (message) => {
      if (requestId === this.requestId) {
        this.statusWindow.setMessage(message);
      }
    };
    reportStatus("排行榜載入中……");

    try {
      const snapshot = normalizeSnapshot(await loader(reportStatus));
      if (requestId !== this.requestId) return;
      setPendingSnapshot(snapshot);
      SceneManager.goto(Scene_Leaderboard);
    } catch (error) {
      if (requestId !== this.requestId) return;
      this.retryEnabled = true;
      this.statusWindow.setMessage(getLeaderboardErrorMessage(error));
      this.createButtonBar();
    }
  }

  private createButtonBar(): void {
    this.buttonBar = new DomButtonBar([
      { label: "更新 (R)", onClick: () => void this.load() },
      { label: "返回 (Esc)", onClick: () => this.popScene() }
    ]);
    this.buttonBar.setBounds(
      18,
      Graphics.boxHeight - 66,
      Graphics.boxWidth - 36,
      54
    );
  }

  private destroyButtonBar(): void {
    this.buttonBar?.destroy();
    this.buttonBar = undefined;
  }

  private readonly onDocumentKeyDown = (
    event: KeyboardEvent
  ): void => {
    if (
      !event.repeat &&
      this.retryEnabled &&
      event.key.toLowerCase() === "r"
    ) {
      event.preventDefault();
      void this.load();
    }
  };
}
