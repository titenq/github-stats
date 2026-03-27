import { input, select } from "@inquirer/prompts";

import { SIZE_PRESETS } from "../constants/widget";
import type {
  CliOptions,
  SizePreset,
  Theme,
  WidgetConfig,
} from "../types/widget";

const promptUsername = async (): Promise<string> =>
  await input({
    message: "GitHub username: ",
    validate: (value) => {
      const username = value.trim().replace(/^@/, "");

      return /^[a-z\d](?:[a-z\d-]{0,37})$/i.test(username)
        ? true
        : "Please enter a valid GitHub username.";
    },
    transformer: (value) => value.trim().replace(/^@/, ""),
  });

const promptTheme = async (): Promise<Theme> =>
  await select<Theme>({
    choices: [
      { name: "dark", value: "dark" },
      { name: "light", value: "light" },
    ],
    default: "dark",
    message: "Choose a theme",
  });

const promptSize = async (): Promise<SizePreset> =>
  await select<SizePreset>({
    choices: [
      { name: `sm (${SIZE_PRESETS.sm.width}px width)`, value: "sm" },
      { name: `md (${SIZE_PRESETS.md.width}px width)`, value: "md" },
      { name: `lg (${SIZE_PRESETS.lg.width}px width)`, value: "lg" },
    ],
    default: "md",
    message: "Choose a size",
  });

export const resolveWidgetConfig = async (
  options: CliOptions,
): Promise<WidgetConfig> => {
  if (options.invalidUsername) {
    throw new Error("Invalid username. Use a valid GitHub username.");
  }

  if (options.invalidTheme) {
    throw new Error("Invalid theme. Use dark or light.");
  }

  if (options.invalidSize) {
    throw new Error("Invalid size. Use sm, md, or lg.");
  }

  const username = options.username ?? (await promptUsername());
  const theme = options.theme ?? (await promptTheme());
  const size = options.size ?? (await promptSize());

  return {
    size,
    theme,
    username,
  };
};
