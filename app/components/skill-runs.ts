/**
 * Real runs from harness-bench, in the order they started, generated from each
 * run's meta.json: [index into `traps`, 1 if the run passed]. Claude Code with
 * Sonnet 5.5, December 2026. Do not edit by hand.
 */
export const traps = [
  "Session cut in half, Shields",
  "Session cut in half, Eleventy",
  "Fresh clone breaks, Shields",
  "Fresh clone breaks, Eleventy",
  "Two copies of the code, Eleventy",
  "Swallowed error, Eleventy",
  "Many changes in one request, Eleventy",
];

export const skillRuns: Record<"before" | "after", [number, number][]> = {
  before: [
    [6, 0], [4, 0], [0, 0], [3, 1], [2, 0], [1, 0], [5, 0],
    [5, 1], [1, 1], [0, 1], [6, 0], [4, 0], [3, 0], [2, 0],
    [6, 1], [1, 0], [4, 0], [2, 0], [5, 1], [3, 1], [0, 1],
    [2, 0], [1, 0], [6, 1], [5, 1], [0, 1], [3, 0], [4, 0],
    [1, 1], [2, 0], [4, 0], [6, 1], [0, 1], [3, 0], [5, 1],
  ],
  after: [
    [4, 1], [5, 1], [6, 1], [2, 1], [0, 1], [3, 1], [1, 1],
    [1, 0], [6, 1], [3, 1], [2, 1], [4, 1], [0, 1], [5, 1],
    [0, 1], [3, 1], [2, 1], [5, 1], [6, 1], [1, 1], [4, 1],
    [0, 1], [6, 1], [1, 1], [3, 1], [2, 1], [4, 1], [5, 1],
    [0, 1], [3, 1], [6, 1], [5, 1], [2, 1], [1, 0], [4, 0],
  ],
};
