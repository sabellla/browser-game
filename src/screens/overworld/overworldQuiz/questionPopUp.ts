import { LinearSystem } from "./questions";

export const questionPopUp: LinearSystem[] = [
  {
    id: "system-1",
    prompt: `
        6x + 3y = 33
        6x − y = 5

What is the solution (x, y) to the system of equations above?
    `,
    options: [
      { id: "A", text: "(-1, 8)" },
      { id: "B", text: "(2, 7)" },
      { id: "C", text: "(6, 3)" },
      { id: "D", text: "(-4, -7)" },
    ],
    correctOption: "C"
  }
];
