import { buildSvgUrl } from "./readme";
import type { WidgetConfig } from "../types/widget";

const decodeHtmlEntities = (value: string): string =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const extractSvgErrorMessage = (svg: string): string | null => {
  const descMatch = svg.match(/<desc[^>]*>([\s\S]*?)<\/desc>/i);

  if (descMatch?.[1]) {
    return decodeHtmlEntities(descMatch[1].trim());
  }

  const textMatches = Array.from(
    svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/gi),
    (match) => decodeHtmlEntities(match[1].trim()),
  ).filter(Boolean);

  return textMatches.length > 0 ? textMatches[textMatches.length - 1] : null;
};

export const validateSvgEndpoint = async (
  config: WidgetConfig,
): Promise<void> => {
  const svgUrl = buildSvgUrl(config);

  try {
    const response = await fetch(svgUrl, {
      headers: {
        Accept: "image/svg+xml",
      },
    });

    if (!response.ok) {
      const responseBody = await response.text();
      const apiMessage = extractSvgErrorMessage(responseBody);

      if (apiMessage) {
        throw new Error(apiMessage);
      }

      throw new Error(
        `The API returned ${response.status} ${response.statusText}. Tag generation was aborted.`,
      );
    }

    const contentType = response.headers.get("content-type") ?? "";

    if (!contentType.includes("image/svg+xml")) {
      throw new Error("The API did not return an SVG response.");
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Could not reach the local SVG API.");
  }
};
