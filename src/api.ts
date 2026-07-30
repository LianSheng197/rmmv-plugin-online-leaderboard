import { leaderboardConfig } from "./config";
import { createMockLeaderboard } from "./mock-data";
import {
  requestNickname,
  requestNicknameChoice
} from "./nickname";
import { normalizeSnapshot } from "./snapshot";
import { fetchLeaderboard, submitPayload } from "./transport";
import type {
  LeaderboardApi,
  LeaderboardSnapshot
} from "./types";
import {
  Scene_Leaderboard,
  setPendingSnapshot
} from "./ui/scene-leaderboard";
import {
  Scene_LeaderboardLoading,
  setPendingLeaderboardLoader,
  type LeaderboardLoader
} from "./ui/scene-leaderboard-loading";

let submissionData = "";

const serializeSubmissionData = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    const serialized = JSON.stringify(value);
    if (typeof serialized === "string") return serialized;
  }
  throw new TypeError(
    "Leaderboard.setData() requires a string or serializable object"
  );
};

const show = (snapshot?: LeaderboardSnapshot): void => {
  if (!snapshot) {
    setPendingLeaderboardLoader(async (reportStatus) => {
      reportStatus("排行榜載入中……");
      return fetchSnapshot();
    });
    SceneManager.push(Scene_LeaderboardLoading);
    return;
  }

  const resolvedSnapshot = normalizeSnapshot(
    snapshot
  );
  setPendingSnapshot(resolvedSnapshot);
  SceneManager.push(Scene_Leaderboard);
};

const showMock = (nickname = "測試玩家"): void => {
  const display = (): void => {
    setPendingSnapshot(
      normalizeSnapshot(createMockLeaderboard(nickname)),
      () => {
        display();
        SceneManager.goto(Scene_Leaderboard);
      }
    );
  };

  display();
  SceneManager.push(Scene_Leaderboard);
};

const fetchSnapshot = (): Promise<LeaderboardSnapshot> =>
  fetchLeaderboard(
    leaderboardApi.endpoint,
    leaderboardConfig.requestTimeout
  );

const showLoader = (loader: LeaderboardLoader): void => {
  setPendingLeaderboardLoader(loader);
  SceneManager.push(Scene_LeaderboardLoading);
};

export const leaderboardApi: LeaderboardApi = {
  endpoint: leaderboardConfig.endpoint,
  setData(value) {
    submissionData = serializeSubmissionData(value);
  },
  requestNickname,
  submit: async (nickname, payload = submissionData) => {
    await submitPayload(
      leaderboardApi.endpoint,
      nickname,
      serializeSubmissionData(payload),
      leaderboardConfig.requestTimeout
    );
  },
  fetch: fetchSnapshot,
  show,
  showMock,
  requestNicknameAndShow: async () => {
    const choice = await requestNicknameChoice();
    if (choice.action === "title") {
      SceneManager.goto(Scene_Title);
      return;
    }
    if (choice.action === "view") {
      show();
      return;
    }

    let submissionId: string | number | undefined;
    showLoader(async (reportStatus) => {
      if (submissionId === undefined) {
        reportStatus("成績上傳中……");
        const receipt = await submitPayload(
          leaderboardApi.endpoint,
          choice.nickname,
          submissionData,
          leaderboardConfig.requestTimeout
        );
        submissionId = receipt.submissionId;
      }

      reportStatus("排行榜載入中……");
      return fetchLeaderboard(
        leaderboardApi.endpoint,
        leaderboardConfig.requestTimeout,
        submissionId
      );
    });
  },
  requestNicknameAndShowMock: async () => {
    const choice = await requestNicknameChoice();
    if (choice.action === "submit") {
      showMock(choice.nickname);
    } else if (choice.action === "view") {
      show();
    } else {
      SceneManager.goto(Scene_Title);
    }
  }
};
