import type { LeaderboardSnapshot } from "./types";

const mockNames = [
  "DiceMaster",
  "Alice",
  "No RNG",
  "六面體",
  "Builder",
  "Harold",
  "Player 7",
  "Player 8",
  "Player 9",
  "Player 10",
  "Player 11",
  "Player 12",
  "Player 13",
  "測試玩家",
  "Player 15",
  "Player 16",
  "Player 17",
  "Player 18",
  "Player 19",
  "Player 20"
];

const formatTwoDigits = (value: number): string =>
  value < 10 ? `0${value}` : String(value);

const createMockRows = () =>
  mockNames.map((nickname, index) => {
    const rank = index + 1;
    const totalSeconds = 16 * 60 + rank * 173;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const playTime = [hours, minutes, seconds]
      .map(formatTwoDigits)
      .join(":");

    return {
      rank,
      nickname,
      playTime,
      score: 10000 - index * 315
    };
  });

export const createMockLeaderboard = (
  playerNickname = "測試玩家"
): LeaderboardSnapshot => ({
  title: "Carve Your Fate — 開發用排行榜",
  generatedAt: "Mock data",
  columns: [
    { key: "rank", label: "#", align: "right", width: 52 },
    { key: "nickname", label: "玩家", align: "left" },
    { key: "playTime", label: "遊戲耗時", align: "right", width: 140 },
    { key: "score", label: "成績", align: "right", width: 110 }
  ],
  rows: createMockRows().map((row, index) =>
    index === 13
      ? { ...row, nickname: playerNickname }
      : row
  ),
  currentPlayerRow: 13
});
