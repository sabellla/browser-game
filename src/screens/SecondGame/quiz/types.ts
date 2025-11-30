export type LinearPuzzle = {
  id: string;
  vars: string[]; // e.g. ["x","y"]
  A: number[][]; // m×n matrix
  b: number[]; // m vector
  tol?: number; // numeric tolerance (default 1e-3)
  prompt?: string; // optional text shown above equations

  // Decide where to go based on the true solution (or user answer).
  // Return a next region id.
  route: (solution: number[]) => string;

  // Optionally supply a getter for the next generated problem (used by random rotations)
  nextProblem?: () => LinearPuzzle;
};
