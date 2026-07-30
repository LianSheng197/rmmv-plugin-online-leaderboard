export const deferUntilSceneStable = (
  callback: () => void
): void => {
  const waitForStableScene = (): void => {
    if (
      !SceneManager.isSceneChanging() &&
      SceneManager.isCurrentSceneStarted()
    ) {
      callback();
      return;
    }
    window.requestAnimationFrame(waitForStableScene);
  };

  window.requestAnimationFrame(waitForStableScene);
};
