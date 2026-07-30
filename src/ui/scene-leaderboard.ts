import type { LeaderboardSnapshot } from "../types";
import {
  DomButtonBar,
  type DomButtonDefinition
} from "./dom-button-bar";
import { Window_LeaderboardFooter } from "./window-footer";
import { Window_LeaderboardHeader } from "./window-header";
import { Window_LeaderboardList } from "./window-list";
import { Window_LeaderboardTitle } from "./window-title";

let pendingSnapshot: LeaderboardSnapshot | undefined;
let pendingRefresh: (() => void) | undefined;

const windowHeightForLines = (lines: number): number =>
  Window_Base.prototype.fittingHeight(lines);

export const setPendingSnapshot = (
  snapshot: LeaderboardSnapshot,
  refresh?: () => void
): void => {
  pendingSnapshot = snapshot;
  pendingRefresh = refresh;
};

export class Scene_Leaderboard extends Scene_MenuBase {
  private snapshot!: LeaderboardSnapshot;
  private titleWindow!: Window_LeaderboardTitle;
  private headerWindow!: Window_LeaderboardHeader;
  private listWindow!: Window_LeaderboardList;
  private footerWindow!: Window_LeaderboardFooter;
  private buttonBar?: DomButtonBar;
  private refresh?: () => void;
  private refreshRequested = false;

  create(): void {
    super.create();

    if (!pendingSnapshot) {
      this.popScene();
      return;
    }

    this.snapshot = pendingSnapshot;
    this.refresh = pendingRefresh;
    pendingSnapshot = undefined;
    pendingRefresh = undefined;

    this.createTitleWindow();
    this.createHeaderWindow();
    this.createListWindow();
    this.createFooterWindow();
    document.addEventListener("keydown", this.onDocumentKeyDown);
  }

  update(): void {
    super.update();
    this.buttonBar?.updatePosition();

    if (Input.isTriggered("ok")) {
      this.openDetailPageAndReturnToTitle();
    } else if (this.refreshRequested) {
      this.refreshRequested = false;
      this.refresh?.();
    }
  }

  terminate(): void {
    document.removeEventListener("keydown", this.onDocumentKeyDown);
    this.buttonBar?.destroy();
    this.buttonBar = undefined;
    super.terminate();
  }

  private createTitleWindow(): void {
    const height = windowHeightForLines(1);
    this.titleWindow = new Window_LeaderboardTitle(
      0,
      0,
      Graphics.boxWidth,
      height
    );
    this.titleWindow.setTitle(this.snapshot.title ?? "排行榜");
    this.addWindow(this.titleWindow);
  }

  private createHeaderWindow(): void {
    const y = this.titleWindow.height;
    const height = windowHeightForLines(1);
    this.headerWindow = new Window_LeaderboardHeader(
      0,
      y,
      Graphics.boxWidth,
      height
    );
    this.headerWindow.setColumns(this.snapshot.columns);
    this.addWindow(this.headerWindow);
  }

  private createListWindow(): void {
    const y = this.headerWindow.y + this.headerWindow.height;
    const footerHeight = windowHeightForLines(1);
    const height = Graphics.boxHeight - y - footerHeight;

    this.listWindow = new Window_LeaderboardList(
      0,
      y,
      Graphics.boxWidth,
      height
    );
    this.listWindow.setHandler(
      "cancel",
      this.returnToTitle.bind(this)
    );
    this.listWindow.setSnapshot(this.snapshot);
    this.addWindow(this.listWindow);
  }

  private createFooterWindow(): void {
    const height = windowHeightForLines(1);
    const y = Graphics.boxHeight - height;
    this.footerWindow = new Window_LeaderboardFooter(
      0,
      y,
      Graphics.boxWidth,
      height
    );

    this.footerWindow.setMessage("");
    this.addWindow(this.footerWindow);
    this.createButtonBar();
  }

  private createButtonBar(): void {
    const buttons: DomButtonDefinition[] = [];

    if (this.getDetailPageUrl()) {
      buttons.push({
        label: "確定 (Enter)",
        onClick: () => this.openDetailPageAndReturnToTitle()
      });
    }
    if (this.refresh) {
      buttons.push({
        label: "更新 (R)",
        onClick: () => this.refresh?.()
      });
    }
    buttons.push({
      label: "回到標題 (Esc)",
      onClick: () => this.returnToTitle()
    });

    this.buttonBar = new DomButtonBar(buttons);
    this.buttonBar.setBounds(
      this.footerWindow.x + 18,
      this.footerWindow.y + 6,
      this.footerWindow.width - 36,
      this.footerWindow.height - 12
    );
  }

  private readonly onDocumentKeyDown = (
    event: KeyboardEvent
  ): void => {
    if (
      !event.repeat &&
      this.refresh &&
      event.key.toLowerCase() === "r"
    ) {
      event.preventDefault();
      this.refreshRequested = true;
    }
  };

  private getDetailPageUrl(): string | undefined {
    const rawUrl = this.snapshot.detailPageUrl;
    if (!rawUrl) return undefined;

    try {
      const url = new URL(rawUrl, window.location.href);
      return url.protocol === "http:" || url.protocol === "https:"
        ? url.href
        : undefined;
    } catch {
      return undefined;
    }
  }

  private openDetailPageAndReturnToTitle(): void {
    const detailPageUrl = this.getDetailPageUrl();
    if (!detailPageUrl) {
      SoundManager.playBuzzer();
      return;
    }

    window.open(detailPageUrl, "_blank", "noopener,noreferrer");
    SceneManager.goto(Scene_Title);
  }

  private returnToTitle(): void {
    SceneManager.goto(Scene_Title);
  }
}
