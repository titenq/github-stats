export type SpinnerController = {
  fail: (message: string) => void;
  start: () => void;
  succeed: (message: string) => void;
  stop: () => void;
};
