import { LeaderboardError } from "./errors";
import type { LeaderboardSnapshot } from "./types";

interface ServerEnvelope {
  ok: boolean;
  data?: unknown;
  error?: { code?: unknown; message?: unknown };
}

interface SubmissionReceipt {
  submissionId: string | number;
}

const requireEndpoint = (endpoint: string): string => {
  const value = endpoint.trim();
  if (!value) {
    throw new LeaderboardError("CONFIG", "Endpoint URL is empty");
  }

  try {
    return new URL(value).href;
  } catch (error) {
    throw new LeaderboardError("CONFIG", "Endpoint URL is invalid", error);
  }
};

const requestJson = async (
  url: string,
  init: RequestInit,
  timeout: number
): Promise<unknown> => {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeout);

  try {
    const response = await window.fetch(url, {
      ...init,
      signal: controller.signal,
      redirect: "follow"
    });
    if (!response.ok) {
      throw new LeaderboardError(
        "HTTP",
        `HTTP ${response.status}`
      );
    }

    const text = await response.text();
    if (!text.trim()) {
      throw new LeaderboardError("INVALID_RESPONSE", "Empty response");
    }

    try {
      return JSON.parse(text);
    } catch (error) {
      throw new LeaderboardError(
        "INVALID_RESPONSE",
        "Response is not JSON",
        error
      );
    }
  } catch (error) {
    if (error instanceof LeaderboardError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new LeaderboardError("TIMEOUT", "Request timed out", error);
    }
    throw new LeaderboardError("NETWORK", "Network request failed", error);
  } finally {
    window.clearTimeout(timeoutId);
  }
};

const parseEnvelope = (value: unknown): ServerEnvelope => {
  if (
    typeof value !== "object" ||
    value === null ||
    typeof (value as { ok?: unknown }).ok !== "boolean"
  ) {
    throw new LeaderboardError(
      "INVALID_RESPONSE",
      "Invalid response envelope"
    );
  }
  return value as ServerEnvelope;
};

const isSnapshot = (value: unknown): value is LeaderboardSnapshot => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<LeaderboardSnapshot>;
  return Array.isArray(candidate.columns) && Array.isArray(candidate.rows);
};

export const fetchLeaderboard = async (
  endpoint: string,
  timeout: number,
  submissionId?: string | number
): Promise<LeaderboardSnapshot> => {
  const envelope = parseEnvelope(
    await requestJson(
      requireEndpoint(endpoint),
      {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify({
          action: "leaderboard",
          submissionId
        })
      },
      timeout
    )
  );

  if (!envelope.ok) {
    throw new LeaderboardError("SERVER", "Server rejected leaderboard");
  }
  if (!isSnapshot(envelope.data)) {
    throw new LeaderboardError(
      "INVALID_RESPONSE",
      "Leaderboard data is invalid"
    );
  }
  return envelope.data;
};

export const submitPayload = async (
  endpoint: string,
  nickname: string,
  payload: string,
  timeout: number
): Promise<SubmissionReceipt> => {
  if (typeof nickname !== "string") {
    throw new TypeError("Leaderboard nickname must be a string");
  }
  if (typeof payload !== "string") {
    throw new TypeError("Leaderboard payload must be a string");
  }

  const envelope = parseEnvelope(
    await requestJson(
      requireEndpoint(endpoint),
      {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify({ action: "submit", nickname, payload })
      },
      timeout
    )
  );
  if (!envelope.ok) {
    throw new LeaderboardError(
      "SUBMISSION_REJECTED",
      "Submission rejected"
    );
  }
  const data = envelope.data as Partial<SubmissionReceipt> | undefined;
  if (
    !data ||
    (
      typeof data.submissionId !== "string" &&
      typeof data.submissionId !== "number"
    )
  ) {
    throw new LeaderboardError(
      "INVALID_RESPONSE",
      "Submission receipt is invalid"
    );
  }
  return { submissionId: data.submissionId };
};
