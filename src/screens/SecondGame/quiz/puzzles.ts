// puzzles.ts
import type { LinearPuzzle } from "./types";

export function generateSimplePuzzle(id: string): LinearPuzzle {
  // generate a small random 2×2 integer system:
  const a = Math.floor(Math.random() * 9) - 4;
  const b = Math.floor(Math.random() * 9) - 4;
  const c = Math.floor(Math.random() * 9) - 4;
  const d = Math.floor(Math.random() * 9) - 4;

  const x = Math.floor(Math.random() * 7) - 3;
  const y = Math.floor(Math.random() * 7) - 3;

  return {
    id,
    vars: ["x", "y"],
    A: [
      [a, b],
      [c, d]
    ],
    b: [
      a * x + b * y,
      c * x + d * y
    ],
    prompt: "Solve for (x, y).",
    route: () => id,       // stays on same mountain for now
    nextProblem: () => generateSimplePuzzle(id),
  };
}

// Helper to route by x value
const byX =
  (pairs: [number, string][], fallback: string) =>
  (sol: number[]) => {
    const x = Math.round(sol[0]);
    for (const [val, next] of pairs) if (x === val) return next;
    return fallback;
  };

// --------- RANDOM PUZZLE GENERATOR ----------
function randomPuzzle(): LinearPuzzle {
  const sol = [
    Math.floor(Math.random() * 5) - 2, // -2..2
    Math.floor(Math.random() * 5) - 2,
  ];

  const A = [
    [Math.floor(Math.random() * 5) - 2, Math.floor(Math.random() * 5) - 2],
    [Math.floor(Math.random() * 5) - 2, Math.floor(Math.random() * 5) - 2],
  ];

  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (det === 0) return randomPuzzle();

  const b = [
    A[0][0] * sol[0] + A[0][1] * sol[1],
    A[1][0] * sol[0] + A[1][1] * sol[1],
  ];

  return {
    id: "random",
    vars: ["x", "y"],
    A,
    b,
    prompt: "Solve for (x, y).",
    route: () => "northfang",
    nextProblem: () => randomPuzzle(),
  };
}

// ------------------------------------------------

export const PUZZLES: Record<string, LinearPuzzle> = {
  northfang: {
    id: "northfang",
    vars: ["x", "y"],
    A: [
      [2, 1],
      [1, -1],
    ],
    b: [5, 1],
    prompt: "Solve for (x, y). Your x decides which ledge you can reach.",
    route: byX(
      [
        [1, "frostbloom"],
        [2, "cragwatch"],
        [3, "rivermist"],
      ],
      "cragwatch"
    ),
    nextProblem: () => randomPuzzle(),
  },

  cragwatch: {
    id: "cragwatch",
    vars: ["x", "y"],
    A: [
      [3, -2],
      [1, 1],
    ],
    b: [4, 5],
    prompt: "Find (x, y). A bigger x means a steeper climb.",
    route: byX(
      [
        [2, "sunveil"],
        [3, "skyglass"],
      ],
      "skyglass"
    ),
    nextProblem: () => randomPuzzle(),
  },

  frostbloom: {
    id: "frostbloom",
    vars: ["x", "y"],
    A: [
      [1, 1],
      [2, -1],
    ],
    b: [6, 1],
    prompt: "Your (x, y) determines your next ridge.",
    route: (sol) => {
      const [x, y] = sol;
      const sky = { id: "skyglass", x: 2.5, y: 3.5 };
      const sun = { id: "sunveil", x: 4, y: 2 };
      const d1 = (x - sky.x) ** 2 + (y - sky.y) ** 2;
      const d2 = (x - sun.x) ** 2 + (y - sun.y) ** 2;
      return d1 <= d2 ? "skyglass" : "sunveil";
    },
    nextProblem: () => randomPuzzle(),
  },

  skyglass: {
    id: "skyglass",
    vars: ["x", "y"],
    A: [
      [4, 1],
      [-1, 2],
    ],
    b: [14, 1],
    route: byX([[3, "sunveil"]], "sunveil"),
    nextProblem: () => randomPuzzle(),
  },

  sunveil: {
    id: "sunveil",
    vars: ["x", "y"],
    A: [
      [1, 2],
      [3, -1],
    ],
    b: [8, 7],
    route: byX(
      [
        [2, "rivermist"],
        [3, "thunderroot"],
      ],
      "thunderroot"
    ),
    nextProblem: () => randomPuzzle(),
  },

  rivermist: {
    id: "rivermist",
    vars: ["x", "y"],
    A: [
      [2, 3],
      [1, -1],
    ],
    b: [13, 1],
    route: byX([[4, "serpents"]], "serpents"),
    nextProblem: () => randomPuzzle(),
  },

  thunderroot: {
    id: "thunderroot",
    vars: ["x", "y"],
    A: [
      [5, -1],
      [2, 1],
    ],
    b: [12, 8],
    route: byX([[3, "serpents"]], "serpents"),
    nextProblem: () => randomPuzzle(),
  },

  serpents: {
    id: "serpents",
    vars: ["x", "y"],
    A: [
      [1, 0],
      [0, 1],
    ],
    b: [0, 0],
    prompt: "You made it!",
    route: () => "serpents",
    nextProblem: () => randomPuzzle(), // prevents crash
  },
};
