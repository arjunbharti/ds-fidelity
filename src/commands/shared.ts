import { loadConfig, type StudyConfig } from "../study/config.js";
import { DEFAULT_CONFIG, studyPaths, type StudyPaths } from "../study/paths.js";

export const CONFIG_OPTION = { config: { type: "string", default: DEFAULT_CONFIG } } as const;

export interface Study {
  config: StudyConfig;
  paths: StudyPaths;
}

export function loadStudy(configFile: string): Study {
  const paths = studyPaths(configFile);
  return { config: loadConfig(paths.configFile), paths };
}
