import type {
  LeaderboardApi,
  LeaderboardSnapshot
} from "./types";

declare global {
  const __LEADERBOARD_DEV__: boolean;
  const __LEADERBOARD_VERSION__: string;

  interface Window {
    Leaderboard: LeaderboardApi;
  }

  class Bitmap {
    clear(): void;
    fillRect(
      x: number,
      y: number,
      width: number,
      height: number,
      color: string
    ): void;
  }

  class Window_Base {
    x: number;
    y: number;
    width: number;
    height: number;
    lineHeight(): number;
    contents: Bitmap;
    constructor(x: number, y: number, width: number, height: number);
    fittingHeight(numLines: number): number;
    contentsWidth(): number;
    textWidth(text: string): number;
    drawText(
      text: string,
      x: number,
      y: number,
      maxWidth: number,
      align?: "left" | "center" | "right"
    ): void;
    changeTextColor(color: string): void;
    resetTextColor(): void;
    systemColor(): string;
  }

  interface Rectangle {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  class Window_Selectable extends Window_Base {
    maxItems(): number;
    itemRectForText(index: number): Rectangle;
    createContents(): void;
    drawAllItems(): void;
    select(index: number): void;
    activate(): void;
    setHandler(symbol: string, method: () => void): void;
  }

  class Scene_Base {
    static prototype: Scene_Base;
    create(): void;
    update(): void;
    terminate(): void;
  }

  class Scene_MenuBase extends Scene_Base {
    create(): void;
    addWindow(window: Window_Base): void;
    popScene(): void;
  }

  class Scene_Title extends Scene_Base {}
  class Scene_Map extends Scene_Base {}

  interface SceneConstructor {
    new(): Scene_Base;
  }

  interface SceneManagerStatic {
    _stack: SceneConstructor[];
    push(sceneClass: SceneConstructor): void;
    pop(): void;
    goto(sceneClass: SceneConstructor): void;
    isSceneChanging(): boolean;
    isCurrentSceneStarted(): boolean;
  }

  interface GraphicsStatic {
    boxWidth: number;
    boxHeight: number;
    _canvas?: HTMLCanvasElement;
  }

  const SceneManager: SceneManagerStatic;
  const Graphics: GraphicsStatic;
  const PluginManager: {
    parameters(name: string): Record<string, string>;
  };
  const $plugins: Array<{
    name: string;
    status: boolean;
    description: string;
    parameters: Record<string, string>;
  }>;
  const SoundManager: {
    playOk(): void;
    playCancel(): void;
    playBuzzer(): void;
  };
  const Input: {
    isTriggered(keyName: string): boolean;
  };

  class Game_Interpreter {
    static prototype: Game_Interpreter;
    pluginCommand(command: string, args: string[]): void;
  }

  interface LeaderboardGlobal extends LeaderboardApi {
    show(snapshot?: LeaderboardSnapshot): void;
  }
}

export {};
