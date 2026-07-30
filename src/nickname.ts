import { leaderboardConfig } from "./config";
import {
  Scene_LeaderboardNickname,
  setPendingNicknameRequest
} from "./ui/scene-nickname";

export interface NicknameRequest {
  maxLength: number;
  resolve(choice: NicknameChoice): void;
}

export type NicknameChoice =
  | { action: "submit"; nickname: string }
  | { action: "view" }
  | { action: "title" };

export const requestNicknameChoice = (): Promise<NicknameChoice> =>
  new Promise((resolve) => {
    setPendingNicknameRequest({
      maxLength: leaderboardConfig.nicknameMaxLength,
      resolve
    });
    SceneManager.push(Scene_LeaderboardNickname);
  });

export const requestNickname = async (): Promise<string> => {
  const choice = await requestNicknameChoice();
  if (choice.action === "submit") return choice.nickname;
  throw new Error(`Nickname input ended with action: ${choice.action}`);
};
