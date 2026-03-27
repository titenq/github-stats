import { BAR_WIDTH, EMPTY_CELL, FILLED_CELL } from "../constants/spinner";
import type { SpinnerController } from "../types/spinner";

export const createSpinner = (message: string): SpinnerController => {
  let frameIndex = 0;
  let timer: NodeJS.Timeout | undefined;
  const interactive = process.stdout.isTTY === true;

  const render = (text: string): void => {
    if (!interactive) {
      return;
    }

    process.stdout.write(`\r${text}`);
  };

  const clearLine = (): void => {
    if (!interactive) {
      return;
    }

    process.stdout.write("\r\x1b[2K");
  };

  const buildBar = (): string => {
    const filledCount = (frameIndex % BAR_WIDTH) + 1;

    const cells = Array.from({ length: BAR_WIDTH }, (_, index) =>
      index < filledCount ? FILLED_CELL : EMPTY_CELL,
    );

    return cells.join("");
  };

  return {
    fail: (text: string) => {
      if (timer) {
        clearInterval(timer);
      }

      timer = undefined;

      if (interactive) {
        clearLine();
        process.stdout.write(`x ${text}\n`);

        return;
      }

      console.error(text);
    },
    start: () => {
      if (!interactive) {
        console.log(message);

        return;
      }

      render(`${buildBar()} ${message}`);

      timer = setInterval(() => {
        frameIndex = (frameIndex + 1) % BAR_WIDTH;
        render(`${buildBar()} ${message}`);
      }, 90);
    },
    stop: () => {
      if (timer) {
        clearInterval(timer);
      }

      timer = undefined;

      if (interactive) {
        clearLine();
      }
    },
    succeed: (text: string) => {
      if (timer) {
        clearInterval(timer);
      }

      timer = undefined;

      if (interactive) {
        clearLine();
        process.stdout.write(`\nOK ${text} `);
        
        return;
      }

      console.log(text);
    },
  };
};
