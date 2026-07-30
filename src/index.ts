import { leaderboardApi } from "./api";
import { installInterpreterHooks } from "./rmmv/interpreter-hooks";
import { installLeaderboardDomStyles } from "./ui/dom-styles";

(() => {
  "use strict";

  installLeaderboardDomStyles();
  window.Leaderboard = leaderboardApi;
  installInterpreterHooks(leaderboardApi);

  if (__LEADERBOARD_DEV__) {
    console.info(
      `Leaderboard v${__LEADERBOARD_VERSION__} development build`
    );
  }
})();
