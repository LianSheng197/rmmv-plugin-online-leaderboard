/**
 * RMMV 線上排行榜伺服器端範例（使用 Google Apps Script）
 *
 * 將這個檔案複製到 Apps Script 的原始碼區域，然後部署成網頁應用程式
 * - 執行身份選（我）
 * - 誰可以存取選（所有人）
 * 
 * 所有請求均使用 POST，並以 JSON 格式交換：
 *   { "action": "submit", "nickname": "player", "payload": "opaque string" }
 *   { "action": "leaderboard" }
 */

/**
 * @typedef {Object} LeaderboardRequest
 * @property {string} action
 * @property {string=} payload
 * @property {(string|number)=} submissionId
 */

/**
 * @typedef {Object} TestSubmission
 * @property {string} nickname
 * @property {string} clearTime
 * @property {number} score
 */

/**
 * @typedef {Object} PublicError
 * @property {string} code
 * @property {string} message
 */

/**
 * @typedef {Error & {code: string, cause: *}} ServerError
 */

/**
 * @typedef {Object} RankedRow
 * @property {string[]} displayRow
 * @property {number} score
 * @property {number} sourceIndex
 */

const LEADERBOARD_CONFIG = Object.freeze({
  sheetName: "排行榜",
  headerRow: 6,
  firstDataRow: 7,
  columns: Object.freeze({
    id: "#",
    nickname: "暱稱",
    clearTime: "通關時間",
    score: "成績"
  }),
  leaderboardTitle: "標題記得改",
  detailPageUrl: ""
});

/**
 * GAS 網頁應用程式的 POST 進入點
 *
 * @param {GoogleAppsScript.Events.DoPost} event
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doPost(event) {
  try {
    const request = parseRequest(event);

    switch (request.action) {
      case "submit":
        return handleSubmit(request);
      case "leaderboard":
        return handleLeaderboard(request);
      default:
        return jsonResponse({
          ok: false,
          error: {
            code: "UNKNOWN_ACTION",
            message: "Unknown action"
          }
        });
    }
  } catch (error) {
    console.error(error);
    return jsonResponse({
      ok: false,
      error: toPublicError(error)
    });
  }
}

/**
 * 解析並驗證常見的 JSON 封裝格式
 *
 * @param {GoogleAppsScript.Events.DoPost} event
 * @returns {LeaderboardRequest}
 * @throws {ServerError}
 */
function parseRequest(event) {
  const body = event?.postData?.contents;
  if (!body || !body.trim()) {
    throw createServerError("INVALID_REQUEST", "Request body is empty");
  }

  try {
    const request = JSON.parse(body);
    if (!request || typeof request !== "object") {
      throw new TypeError("Request must be an object");
    }
    if (typeof request.action !== "string" || !request.action.trim()) {
      throw new TypeError("Request action is required");
    }
    return request;
  } catch (error) {
    if (error?.code) throw error;
    throw createServerError(
      "INVALID_REQUEST",
      "Request body is not valid JSON",
      error
    );
  }
}

/**
 * 驗證並保存
 *
 * @param {LeaderboardRequest} request
 * @returns {GoogleAppsScript.Content.TextOutput}
 * @throws {ServerError}
 */
function handleSubmit(request) {
  if (typeof request.nickname !== "string" || !request.nickname.trim()) {
    throw createServerError(
      "INVALID_SUBMISSION",
      "Nickname must be a non-empty string"
    );
  }
  if (typeof request.payload !== "string") {
    throw createServerError(
      "INVALID_SUBMISSION",
      "Payload must be a string"
    );
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw createServerError("BUSY", "Could not acquire submission lock");
  }

  let submissionId;
  try {
    const sheet = getLeaderboardSheet();
    const submission = parseSubmissionPayload(
      request.nickname,
      request.payload
    );
    const targetRow = Math.max(
      LEADERBOARD_CONFIG.firstDataRow,
      sheet.getLastRow() + 1
    );
    submissionId = writeSubmission(sheet, targetRow, submission);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  return jsonResponse({
    ok: true,
    data: { submissionId }
  });
}

/**
 * 讀取、排序、並序列化排行榜資料
 *
 * @param {LeaderboardRequest} request
 * @returns {GoogleAppsScript.Content.TextOutput}
 * @throws {ServerError}
 */
function handleLeaderboard(request) {
  const sheet = getLeaderboardSheet();
  const lastColumn = sheet.getLastColumn();

  if (lastColumn < 1) {
    throw createServerError(
      "INVALID_SHEET",
      `Header row ${LEADERBOARD_CONFIG.headerRow} is empty`
    );
  }

  const labels = sheet
    .getRange(LEADERBOARD_CONFIG.headerRow, 1, 1, lastColumn)
    .getDisplayValues()[0];
  const columnIndexes = labels
    .map((label, index) => ({ label: label.trim(), index }))
    .filter(({ label }) => Boolean(label));

  if (columnIndexes.length === 0) {
    throw createServerError(
      "INVALID_SHEET",
      `Header row ${LEADERBOARD_CONFIG.headerRow} is empty`
    );
  }

  const idColumnIndex = findRequiredHeaderIndex(
    labels,
    LEADERBOARD_CONFIG.columns.id
  );
  const scoreColumnIndex = findRequiredHeaderIndex(
    labels,
    LEADERBOARD_CONFIG.columns.score
  );
  const columns = columnIndexes.map(({ label, index }) => ({
    key: `column_${index + 1}`,
    label: index === idColumnIndex ? "名次" : label
  }));
  const rowCount = Math.max(
    0,
    sheet.getLastRow() - LEADERBOARD_CONFIG.firstDataRow + 1
  );
  const displayValues = rowCount
    ? sheet
      .getRange(
        LEADERBOARD_CONFIG.firstDataRow,
        1,
        rowCount,
        lastColumn
      )
      .getDisplayValues()
    : [];
  const rawValues = rowCount
    ? sheet
      .getRange(
        LEADERBOARD_CONFIG.firstDataRow,
        1,
        rowCount,
        lastColumn
      )
      .getValues()
    : [];
  const rankedRows = displayValues
    .map((displayRow, index) => ({
      displayRow,
      score: toSortableScore(rawValues[index][scoreColumnIndex]),
      sourceIndex: index
    }))
    .filter(({ displayRow }) =>
      displayRow.some((cell) => cell !== "")
    )
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.sourceIndex - right.sourceIndex
    );
  const rows = rankedRows.map(({ displayRow }, rankIndex) =>
      columnIndexes.reduce((result, { index }) => {
        result[`column_${index + 1}`] =
          index === idColumnIndex
            ? rankIndex + 1
            : displayRow[index] ?? "";
        return result;
      }, {})
  );
  const requestedSubmissionId =
    request.submissionId === undefined ||
    request.submissionId === null
      ? undefined
      : String(request.submissionId);
  const currentPlayerRow = requestedSubmissionId === undefined
    ? undefined
    : rankedRows.findIndex(
      ({ displayRow }) =>
        String(displayRow[idColumnIndex]) === requestedSubmissionId
    );

  return jsonResponse({
    ok: true,
    data: {
      title:
        LEADERBOARD_CONFIG.leaderboardTitle ||
        sheet.getName(),
      generatedAt: new Date().toISOString(),
      columns,
      rows,
      currentPlayerRow:
        currentPlayerRow >= 0 ? currentPlayerRow : undefined,
      detailPageUrl: LEADERBOARD_CONFIG.detailPageUrl || undefined
    }
  });
}

/**
 * 傳回綁定此 GAS 的試算表中的指定工作表
 *
 * @returns {GoogleAppsScript.Spreadsheet.Sheet}
 * @throws {ServerError}
 */
function getLeaderboardSheet() {
  if (!LEADERBOARD_CONFIG.sheetName.trim()) {
    throw createServerError(
      "CONFIG",
      "LEADERBOARD_CONFIG.sheetName is empty"
    );
  }

  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw createServerError(
      "SPREADSHEET_NOT_FOUND",
      "This script is not bound to a spreadsheet"
    );
  }

  const sheet = spreadsheet.getSheetByName(
    LEADERBOARD_CONFIG.sheetName
  );
  if (!sheet) {
    throw createServerError(
      "SHEET_NOT_FOUND",
      `Sheet not found: ${LEADERBOARD_CONFIG.sheetName}`
    );
  }
  return sheet;
}

/**
 * 解析提交資料
 *
 * @param {string} payload
 * @returns {TestSubmission}
 * @throws {ServerError}
 */
function parseSubmissionPayload(nickname, payload) {
  try {
    const submission = JSON.parse(payload);
    if (
      !submission ||
      typeof submission !== "object" ||
      typeof submission.clearTime !== "string" ||
      typeof submission.score !== "number" ||
      !Number.isFinite(submission.score)
    ) {
      throw new TypeError("Submission fields are invalid");
    }
    return {
      nickname: nickname.trim(),
      clearTime: submission.clearTime,
      score: submission.score
    };
  } catch (error) {
    throw createServerError(
      "INVALID_SUBMISSION",
      "Payload is not a valid test submission",
      error
    );
  }
}

/**
 * 將一筆提交紀錄寫進資料表
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {number} targetRow 從 1 開始計算的試算表列號
 * @param {TestSubmission} submission
 * @returns {number} GAS 產生的提交紀錄 ID
 * @throws {ServerError}
 */
function writeSubmission(sheet, targetRow, submission) {
  const lastColumn = Math.max(1, sheet.getLastColumn());
  const labels = sheet
    .getRange(LEADERBOARD_CONFIG.headerRow, 1, 1, lastColumn)
    .getDisplayValues()[0];

  /**
   * @param {string} label
   * @returns {number}
   * @throws {ServerError}
   */
  const findColumn = (label) => {
    const index = labels.findIndex(
      (candidate) => candidate.trim() === label
    );
    if (index < 0) {
      throw createServerError(
        "INVALID_SHEET",
        `Column not found in row ${LEADERBOARD_CONFIG.headerRow}: ${label}`
      );
    }
    return index;
  };
  const columns = LEADERBOARD_CONFIG.columns;
  const values = Array(lastColumn).fill("");
  const submissionId =
    targetRow - LEADERBOARD_CONFIG.firstDataRow + 1;
  values[findColumn(columns.id)] = submissionId;
  values[findColumn(columns.nickname)] = submission.nickname;
  values[findColumn(columns.clearTime)] = submission.clearTime;
  values[findColumn(columns.score)] = submission.score;
  sheet.getRange(targetRow, 1, 1, lastColumn).setValues([values]);
  return submissionId;
}

/**
 * 根據顯示名稱精確尋找必要的欄位標題。
 *
 * @param {string[]} labels 所有欄位標題的顯示名稱。
 * @param {string} expectedLabel 要尋找的欄位標題。
 * @returns {number} 從 0 開始計算的欄位索引。
 * @throws {ServerError} 
 */
function findRequiredHeaderIndex(labels, expectedLabel) {
  const index = labels.findIndex(
    (label) => label.trim() === expectedLabel
  );
  if (index < 0) {
    throw createServerError(
      "INVALID_SHEET",
      `Column not found in row ${LEADERBOARD_CONFIG.headerRow}: ${expectedLabel}`
    );
  }
  return index;
}

/**
 * 轉成排序後的成績以計算排名
 *
 * @param {*} value
 * @returns {number} 有限數字。若分數無效則回傳 -INF
 */
function toSortableScore(value) {
  if (typeof value === "number" && Number.isFinite(value)) 
    return value;

  const parsed = Number(String(value).replaceAll(",", "").trim());

  return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;
}

/**
 * 產生 JSON 格式的伺服器回應
 *
 * @param {Object.<string, *>} value
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function jsonResponse(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 產生錯誤訊息
 *
 * @param {string} code
 * @param {string} message
 * @param {*=} cause
 * @returns {ServerError}
 */
function createServerError(code, message, cause) {
  const error = new Error(message);
  error.code = code;
  error.cause = cause;
  return error;
}

/**
 * 將未知的錯誤拋出轉成安全的 API 錯誤資料
 *
 * @param {*} error
 * @returns {PublicError}
 */
function toPublicError(error) {
  return {
    code: typeof error?.code === "string" ? error.code : "SERVER",
    message: error instanceof Error
      ? error.message
      : "Unexpected server error"
  };
}
