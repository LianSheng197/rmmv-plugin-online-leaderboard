export type CellValue = string | number;
export type ColumnAlign = "left" | "center" | "right";

export interface LeaderboardColumn {
  key: string;
  label: string;
  align?: ColumnAlign;
  width?: number;
}

export interface LeaderboardTab {
  key: string;
  label: string;
}

export interface LeaderboardSnapshot {
  title?: string;
  generatedAt?: string;
  columns: LeaderboardColumn[];
  rows: Array<Record<string, CellValue>>;
  currentPlayerRow?: number;
  detailPageUrl?: string;
  tabs?: LeaderboardTab[];
}

export interface LeaderboardApi {
  endpoint: string;
  setData(data: string | object): void;
  requestNickname(): Promise<string>;
  submit(nickname: string, payload?: string | object): Promise<void>;
  fetch(): Promise<LeaderboardSnapshot>;
  show(snapshot?: LeaderboardSnapshot): void;
  showMock(nickname?: string): void;
  requestNicknameAndShow(): Promise<void>;
  requestNicknameAndShowMock(): Promise<void>;
}
