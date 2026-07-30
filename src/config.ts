const getCurrentPluginName = (): string => {
  const source = document.currentScript?.getAttribute("src") ?? "";
  const filename = source.split(/[\\/]/).pop()?.split(/[?#]/)[0] ?? "";
  const pluginName = filename.replace(/\.js$/i, "");
  return pluginName || "Leaderboard";
};

const hasEndpointParameter = (
  parameters: Record<string, string> | undefined
): parameters is Record<string, string> =>
  Boolean(
    parameters &&
    Object.prototype.hasOwnProperty.call(parameters, "Endpoint URL")
  );

const resolveParameters = (): Record<string, string> => {
  const currentName = getCurrentPluginName();
  const currentParameters = PluginManager.parameters(currentName);
  if (
    hasEndpointParameter(currentParameters) &&
    String(currentParameters["Endpoint URL"] ?? "").trim()
  ) {
    return currentParameters;
  }

  if (typeof $plugins !== "undefined" && Array.isArray($plugins)) {
    const configuredPlugin = $plugins.find(
      (plugin) =>
        plugin?.status &&
        hasEndpointParameter(plugin.parameters) &&
        String(plugin.parameters["Endpoint URL"] ?? "").trim()
    );
    if (configuredPlugin) return configuredPlugin.parameters;

    const matchingPlugin = $plugins.find(
      (plugin) =>
        plugin?.status &&
        (
          plugin.name === currentName ||
          plugin.name.toLowerCase() === "leaderboard"
        ) &&
        hasEndpointParameter(plugin.parameters)
    );
    if (matchingPlugin) return matchingPlugin.parameters;
  }

  if (hasEndpointParameter(currentParameters)) return currentParameters;
  return PluginManager.parameters("Leaderboard");
};

const parameters = resolveParameters();

const parseNicknameMaxLength = (value: string | undefined): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 16;
  return Math.max(1, Math.min(32, Math.floor(parsed)));
};

const parseRequestTimeout = (value: string | undefined): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 10000;
  return Math.max(1000, Math.min(60000, Math.floor(parsed)));
};

export const leaderboardConfig = {
  endpoint: String(parameters["Endpoint URL"] ?? "").trim(),
  requestTimeout: parseRequestTimeout(parameters["Request Timeout"]),
  nicknameMaxLength: parseNicknameMaxLength(
    parameters["Nickname Max Length"]
  )
};
