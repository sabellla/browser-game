import type { LinearPuzzle } from "./types";
import { PUZZLES } from "./puzzles";

export type OverlayHandles = {
  mount: (p: LinearPuzzle, onNext: (nextRegionId: string) => void) => void;
  unmount: () => void;
};

export function createQuizOverlay(parent: HTMLElement): OverlayHandles {
  const root = document.createElement("div");
  root.style.position = "absolute";
  root.style.inset = "0";
  root.style.display = "none";
  root.style.pointerEvents = "auto";

  const card = document.createElement("div");
  card.style.minWidth = "300px";
  card.style.maxWidth = "320px";
  card.style.padding = "12px 16px";
  card.style.marginTop = "40px";
  card.style.background = "rgba(12, 18, 32, 0.9)";
  card.style.borderRadius = "16px";
  card.style.color = "white";
  root.appendChild(card);

  parent.appendChild(root);

  function mount(p: LinearPuzzle, onNext: (nextRegionId: string) => void) {
    root.style.display = "flex";

    // remove previous content
    card.innerHTML = "";

    // ---- Title ----
    const title = document.createElement("div");
    title.textContent = "Solve the system to pick your next ledge:";
    title.style.fontWeight = "700";
    title.style.fontSize = "18px";
    title.style.marginBottom = "8px";
    card.appendChild(title);

    // show equations
    const eq = document.createElement("pre");
    eq.style.whiteSpace = "pre-wrap";
    eq.style.fontSize = "13px";

    eq.textContent = p.A.map((row, i) => {
      const lhs = row.map((coef, j) => {
        const sign = coef >= 0 ? "+" : "−";
        const mag = Math.abs(coef);
        const name = p.vars[j];
        return `${sign} ${mag === 1 ? "" : mag}${name}`;
      }).join(" ");

      return `${lhs.replace(/^\+ /, "")} = ${p.b[i]}`;
    }).join("\n");

    card.appendChild(eq);

    // ---- Form ----
    const form = document.createElement("form");
    form.style.display = "grid";
    form.style.gridTemplateColumns = "1fr 1fr";
    form.style.gap = "8px 10px";
    card.appendChild(form);

    const inputs = p.vars.map((name) => {
      const inp = document.createElement("input");
      inp.type = "number";
      inp.placeholder = name;
      inp.style.padding = "8px";
      inp.style.borderRadius = "8px";
      form.appendChild(inp);
      return inp;
    });

    // ---- Button ----
    const btn = document.createElement("button");
    btn.type = "submit";
    btn.textContent = "Climb →";
    btn.style.padding = "8px 12px";
    btn.style.marginTop = "10px";
    btn.style.background = "dodgerblue";
    btn.style.color = "white";
    btn.style.borderRadius = "10px";
    form.appendChild(btn);

    // ---- OnSubmit ----
    form.onsubmit = (e) => {
  e.preventDefault();

  // Read answers
  const answers = inputs.map(inp => parseFloat(inp.value));

  // If the user entered NaN anywhere → reject
  if (answers.some(v => isNaN(v))) {
    alert("Enter valid numbers first!");
    return;
  }

  // ---- Generate a new random puzzle ----
  const ids = Object.keys(PUZZLES);             // import PUZZLES!
  const randomId = ids[Math.floor(Math.random() * ids.length)];
  const newPuzzle = PUZZLES[randomId];

  // ---- Re-mount overlay with **new puzzle** ----
  mount(newPuzzle, onNext);
  };

  }

  function unmount() {
    root.style.display = "none";
  }

  return { mount, unmount };
}
