import { constants } from "node:fs";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
  GENERATED_BY_COMMENT,
  README_PATH,
  SVG_API_URL,
} from "../constants/widget";
import type { WidgetConfig } from "../types/widget";

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const buildSvgUrl = (config: WidgetConfig): string => {
  const url = new URL(SVG_API_URL);

  url.searchParams.set("username", config.username);
  url.searchParams.set("theme", config.theme);
  url.searchParams.set("size", config.size);

  return url.toString();
};

export const buildSnippet = (config: WidgetConfig): string => {
  const svgUrl = buildSvgUrl(config);

  return [
    GENERATED_BY_COMMENT,
    `<img src="${svgUrl}" alt="GitHub language stats for @${config.username}" />`,
  ].join("\n");
};

export const upsertSnippet = (
  readmeContent: string,
  snippet: string,
): string => {
  const commentPattern = escapeRegex(GENERATED_BY_COMMENT);
  const snippetRegex = new RegExp(
    `(?:<!-- github-stats-svg:start -->\\s*)?${commentPattern}\\n<img[^\\n]*>\\s*(?:\\n<!-- github-stats-svg:end -->)?`,
    "g",
  );

  if (snippetRegex.test(readmeContent)) {
    return readmeContent.replace(snippetRegex, snippet);
  }

  const trimmedContent = readmeContent.trimEnd();

  if (trimmedContent.length === 0) {
    return `${snippet}\n`;
  }

  return `${trimmedContent}\n\n${snippet}\n`;
};

export const readReadme = async (): Promise<string> => {
  const readmePath = resolve(process.cwd(), README_PATH);

  try {
    await access(readmePath, constants.F_OK);
    
    return await readFile(readmePath, "utf8");
  } catch {
    return "";
  }
};
