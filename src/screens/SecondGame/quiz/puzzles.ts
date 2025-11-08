import type { LinearPuzzle } from "./types";

// helper: route by rounded x to one of 3 neighbors
const byX = (pairs: [number, string][], fallback: string) => (sol: number[]) => {
  const x = Math.round(sol[0]);
  for (const [val, next] of pairs) if (x === val) return next;
  return fallback;
};

export const PUZZLES: Record<string, LinearPuzzle> = {
  // Player starts here; solution x ∈ {1,2,3} chooses next ledge
  northfang: {
    id: "northfang",
    vars: ["x", "y"],
    // 2x + y = 5
    // x - y = 1   -> solution (x,y) = (2,1) → rounds x=2 → "cragwatch"
    A: [[2, 1], [1, -1]],
    b: [5, 1],
    tol: 1e-3,
    prompt: "Solve for (x, y). Your x decides which ledge you can reach.",
    route: byX([[1, "frostbloom"], [2, "cragwatch"], [3, "rivermist"]], "cragwatch"),
  },

  cragwatch: {
    id: "cragwatch",
    vars: ["x", "y"],
    // 3x - 2y = 4
    // x + y = 5  -> (x,y) = (3,2) → rounds x=3 → "skyglass"
    A: [[3, -2], [1, 1]],
    b: [4, 5],
    prompt: "Find (x, y). A bigger x means a steeper climb.",
    route: byX([[2, "sunveil"], [3, "skyglass"]], "skyglass"),
  },

  // Example coordinate-based routing: choose nearest of two ledges by (x,y)
  frostbloom: {
    id: "frostbloom",
    vars: ["x", "y"],
    // x + y = 6
    // 2x - y = 1 -> (x,y) = (7/3, 11/3) ≈ (2.33, 3.67)
    A: [[1, 1], [2, -1]],
    b: [6, 1],
    prompt: "Your (x, y) is your GPS on the ridge.",
    route: (sol) => {
      const [x, y] = sol;
      // toy "coordinates" of two next ledges:
      const skyglass = { id: "skyglass", x: 2.5, y: 3.5 };
      const sunveil  = { id: "sunveil",  x: 4.0, y: 2.0 };
      const d1 = (x - skyglass.x) ** 2 + (y - skyglass.y) ** 2;
      const d2 = (x - sunveil.x)  ** 2 + (y - sunveil.y)  ** 2;
      return d1 <= d2 ? skyglass.id : sunveil.id;
    },
  },

  skyglass: {
    id: "skyglass",
    vars: ["x", "y"],
    // 4x + y = 14
    // -x + 2y = 1  -> (x,y) = (3,2)
    A: [[4, 1], [-1, 2]],
    b: [14, 1],
    route: byX([[3, "sunveil"]], "sunveil"),
  },

  sunveil: {
    id: "sunveil",
    vars: ["x", "y"],
    // x + 2y = 8
    // 3x - y = 7  -> (x,y) = (3, 2.5) -> rounds x=3 → "thunderroot"
    A: [[1, 2], [3, -1]],
    b: [8, 7],
    route: byX([[2, "rivermist"], [3, "thunderroot"]], "thunderroot"),
  },

  rivermist: {
    id: "rivermist",
    vars: ["x", "y"],
    // 2x + 3y = 13
    // x - y = 1 -> (x,y) = (4,3)
    A: [[2, 3], [1, -1]],
    b: [13, 1],
    route: byX([[4, "serpents"]], "serpents"),
  },

  thunderroot: {
    id: "thunderroot",
    vars: ["x", "y"],
    // 5x - y = 12
    // 2x + y = 8 -> (x,y) = (3,2)
    A: [[5, -1], [2, 1]],
    b: [12, 8],
    route: byX([[3, "serpents"]], "serpents"),
  },

  serpents: {
    id: "serpents",
    vars: ["x", "y"],
    // End node; could loop or win
    A: [[1, 0], [0, 1]],
    b: [0, 0],
    prompt: "You made it! (No more equations.)",
    route: () => "serpents",
  },
};
