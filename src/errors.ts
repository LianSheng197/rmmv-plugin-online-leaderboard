export type LeaderboardErrorCode =
  | "CONFIG"
  | "BUSY"
  | "TIMEOUT"
  | "NETWORK"
  | "HTTP"
  | "INVALID_RESPONSE"
  | "SUBMISSION_REJECTED"
  | "SERVER";

export class LeaderboardError extends Error {
  constructor(
    readonly code: LeaderboardErrorCode,
    message: string,
    readonly cause?: unknown
  ) {
    super(message);
    this.name = "LeaderboardError";
  }
}

export const getLeaderboardErrorMessage = (
  error: unknown
): string => {
  if (!(error instanceof LeaderboardError)) {
    return "排行榜服務發生錯誤。";
  }

  const messages: Record<LeaderboardErrorCode, string> = {
    CONFIG: "排行榜服務尚未設定。",
    BUSY: "成績正在上傳，請稍候。",
    TIMEOUT: "連線逾時，請稍後再試。",
    NETWORK: "無法連線到排行榜。",
    HTTP: "排行榜服務目前無法使用。",
    INVALID_RESPONSE: "排行榜回應格式錯誤。",
    SUBMISSION_REJECTED: "本次成績無法提交。",
    SERVER: "排行榜服務發生錯誤。"
  };
  return messages[error.code];
};
