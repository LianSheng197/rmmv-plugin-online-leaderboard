import type { LeaderboardApi } from "../types";

export const installInterpreterHooks = (
  api: LeaderboardApi
): void => {
  const originalPluginCommand =
    Game_Interpreter.prototype.pluginCommand;

  Game_Interpreter.prototype.pluginCommand = function (
    command: string,
    args: string[]
  ): void {
    originalPluginCommand.call(this, command, args);

    if (command.toLowerCase() !== "leaderboard") return;

    const action = args[0]?.toLowerCase();
    if (action === "show") {
      void api.requestNicknameAndShow();
    } else if (action === "mock") {
      void api.requestNicknameAndShowMock();
    }
  };
};
