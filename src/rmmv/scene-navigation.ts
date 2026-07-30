export const returnToPreviousScene = (): void => {
  if (SceneManager._stack.length > 0) {
    SceneManager.pop();
    return;
  }

  if (__LEADERBOARD_DEV__) {
    console.warn(
      "Leaderboard prevented SceneManager.pop() from exiting: " +
      "the scene stack was empty."
    );
  }
  SceneManager.goto(Scene_Map as unknown as SceneConstructor);
};
