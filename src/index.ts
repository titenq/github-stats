#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { README_PATH } from "./constants/widget";
import { validateSvgEndpoint } from "./helpers/api";
import { parseArgs, printHelp } from "./helpers/args";
import { resolveWidgetConfig } from "./helpers/prompt";
import { buildSnippet, readReadme, upsertSnippet } from "./helpers/readme";
import { createSpinner } from "./helpers/spinner";

const main = async (): Promise<void> => {
  let spinner: ReturnType<typeof createSpinner> | undefined;

  try {
    const options = parseArgs(process.argv.slice(2));

    if (options.help) {
      printHelp();

      return;
    }

    const config = await resolveWidgetConfig(options);

    spinner = createSpinner("Generating widget, please wait...");
    spinner.start();
    
    await validateSvgEndpoint(config);

    const snippet = buildSnippet(config);
    const currentReadme = await readReadme();
    const nextReadme = upsertSnippet(currentReadme, snippet);
    const readmePath = resolve(process.cwd(), README_PATH);

    await writeFile(readmePath, nextReadme, "utf8");

    spinner.succeed("Widget generated successfully.");
    console.log(`\nREADME updated: ${readmePath}`);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected CLI error.";

    spinner?.fail("Failed to generate widget.");
    console.error(`Error: ${message}`);
    process.exitCode = 1;
  }
};

void main();
