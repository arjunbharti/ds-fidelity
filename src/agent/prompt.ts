import type { Setup, StudyConfig } from "../study/config.js";

/** The study prompt with the page and its design notes filled in, plus the setup's own sentence. */
export function buildPrompt(config: StudyConfig, setup: Setup, page: string, brief: string) {
  const fill = (text: string) =>
    text.replace(/\{(page|brief)\}/g, (_, name: string) => (name === "page" ? page : brief));
  const prompt = fill(config.prompt);
  return setup.prompt ? `${prompt} ${fill(setup.prompt)}` : prompt;
}
