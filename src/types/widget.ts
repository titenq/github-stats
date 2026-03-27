import { SIZE_PRESETS, THEMES } from "../constants/widget";

export type Theme = (typeof THEMES)[number];
export type SizePreset = keyof typeof SIZE_PRESETS;

export type CliOptions = {
  help: boolean;
  invalidSize: boolean;
  invalidTheme: boolean;
  invalidUsername: boolean;
  size?: SizePreset;
  theme?: Theme;
  username?: string;
};

export type WidgetConfig = {
  size: SizePreset;
  theme: Theme;
  username: string;
};
