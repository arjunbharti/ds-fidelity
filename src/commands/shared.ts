import { UsageError } from "../command.js";
import { loadConfig, type StudyConfig } from "../study/config.js";
import { DEFAULT_CONFIG, studyPaths, type StudyPaths } from "../study/paths.js";
import { allRuns, parseRunId, type RunKey } from "../study/runs.js";

export const CONFIG_OPTION = { config: { type: "string", default: DEFAULT_CONFIG } } as const;

export interface Study {
  config: StudyConfig;
  paths: StudyPaths;
}

export function loadStudy(configFile: string): Study {
  const config = loadConfig(studyPaths(configFile).configFile);
  return { config, paths: studyPaths(configFile, process.cwd(), config) };
}

/** The runs named on the command line, or every run in the study. */
export function selectRuns(config: StudyConfig, ids: string[]): RunKey[] {
  if (ids.length === 0) return allRuns(config);
  return ids.map((id) => {
    try {
      return parseRunId(config, id);
    } catch (error) {
      throw new UsageError((error as Error).message);
    }
  });
}
