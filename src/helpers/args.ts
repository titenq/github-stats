import { SIZE_PRESETS, THEMES } from "../constants/widget";
import type { CliOptions, SizePreset, Theme } from "../types/widget";

export const normalizeUsername = (
  value: string | undefined,
): string | undefined => {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.trim().replace(/^@/, "");

  return /^[a-z\d](?:[a-z\d-]{0,37})$/i.test(normalized)
    ? normalized
    : undefined;
};

export const normalizeTheme = (
  value: string | undefined,
): Theme | undefined => {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();

  return THEMES.find((theme) => theme === normalized);
};

export const normalizeSize = (
  value: string | undefined,
): SizePreset | undefined => {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();

  if (normalized in SIZE_PRESETS) {
    return normalized as SizePreset;
  }

  return undefined;
};

export const parseArgs = (argv: string[]): CliOptions => {
  const options: CliOptions = {
    help: false,
    invalidSize: false,
    invalidTheme: false,
    invalidUsername: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    const nextArgument = argv[index + 1];

    if (argument === "--help" || argument === "-h") {
      options.help = true;

      continue;
    }

    if (argument === "--username" || argument === "-u") {
      const username = normalizeUsername(nextArgument);

      options.username = username;
      options.invalidUsername = username === undefined;
      index += 1;

      continue;
    }

    if (argument.startsWith("--username=")) {
      const username = normalizeUsername(argument.slice("--username=".length));

      options.username = username;
      options.invalidUsername = username === undefined;

      continue;
    }

    if (argument === "--theme" || argument === "-t") {
      const theme = normalizeTheme(nextArgument);

      options.theme = theme;
      options.invalidTheme = theme === undefined;
      index += 1;

      continue;
    }

    if (argument.startsWith("--theme=")) {
      const theme = normalizeTheme(argument.slice("--theme=".length));

      options.theme = theme;
      options.invalidTheme = theme === undefined;

      continue;
    }

    if (argument === "--size" || argument === "-s") {
      const size = normalizeSize(nextArgument);

      options.size = size;
      options.invalidSize = size === undefined;
      index += 1;
      
      continue;
    }

    if (argument.startsWith("--size=")) {
      const size = normalizeSize(argument.slice("--size=".length));

      options.size = size;
      options.invalidSize = size === undefined;
    }
  }

  return options;
};

export const printHelp = (): void => {
  console.log(`
GitHub Stats CLI

Usage:
  npx @titenq/github-stats
  npx @titenq/github-stats --username=titenq --theme=dark --size=md

Options:
  --username, -u   GitHub username
  --theme, -t      dark | light
  --size, -s       sm | md | lg
  --help, -h       Show this help message
`);
};
