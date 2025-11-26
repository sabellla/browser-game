export type LinearPuzzle = {
    id: string;
    vars: string[];             // e.g. ["x","y"]
    A: number[][];              // m×n matrix
    b: number[];                // m vector
    tol?: number;               // numeric tolerance (default 1e-3)
    prompt?: string;            // optional text shown above equations
  
    // Decide where to go based on the true solution (or user answer).
    // Return a next region id.
    route: (solution: number[]) => string;
  };
  
  export type LinearPuzzle = {
    vars: string[];
    A: number[][];
    b: number[];
    tol?: number;
    route: (sol: number[]) => string;
  
    nextProblem: () => LinearPuzzle;   // <── ADD THIS
  };
  