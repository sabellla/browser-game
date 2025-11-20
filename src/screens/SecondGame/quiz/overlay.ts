import type { LinearPuzzle } from "./types";
import { solveLinear, withinTol } from "./solve";

export type OverlayHandles = {
  mount: (p: LinearPuzzle, onNext: (nextRegionId: string) => void) => void;
  unmount: () => void;
};

export function createQuizOverlay(): OverlayHandles {
  const root = document.createElement("div");
  root.style.position = "absolute";
  root.style.inset = "0";
  root.style.display = "none";
  root.style.alignItems = "left";
  root.style.justifyContent = "flex-start"; // move left
  
  root.style.pointerEvents = "none";

  const card = document.createElement("div");
  card.style.pointerEvents = "auto";
  card.style.minWidth = "300px";      // wider
  card.style.maxWidth = "320px";      // more rectangular
  card.style.padding = "12px 16px";   // slightly flatter padding
  card.style.marginTop = "40px";      // push card UP
  card.style.marginRight = "45px";     // push card LEFT so it avoids the climbing title  
  card.style.background = "rgba(12, 18, 32, 0.9)";
  card.style.borderRadius = "12px";
  card.style.boxShadow = "0 10px 40px rgba(0,0,0,0.45)";
  card.style.color = "#eaf2ff";
  card.style.fontFamily = "system-ui, -apple-system, Segoe UI, Roboto";
  root.appendChild(card);

  const title = document.createElement("div");
  title.textContent = "Solve the system to pick your next ledge:";
  title.style.fontWeight = "700";
  title.style.fontSize = "18px";
  title.style.marginBottom = "8px";
  card.appendChild(title);

  const prompt = document.createElement("div");
  prompt.style.opacity = "0.9";
  prompt.style.fontSize = "14px";
  prompt.style.marginBottom = "8px";
  card.appendChild(prompt);

  const eq = document.createElement("pre");
  eq.style.margin = "0 0 12px 0";
  eq.style.whiteSpace = "pre-wrap";
  eq.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace";
  eq.style.fontSize = "13px";
  card.appendChild(eq);

  const form = document.createElement("form");
  form.style.display = "grid";
  form.style.gridTemplateColumns = "1fr 1fr";
  form.style.gap = "8px 10px";
  card.appendChild(form);

  const msg = document.createElement("div");
  msg.style.gridColumn = "1 / -1";
  msg.style.height = "18px";
  msg.style.fontSize = "13px";
  msg.style.color = "#ffd166";
  card.appendChild(msg);

  const actions = document.createElement("div");
  actions.style.marginTop = "10px";
  actions.style.display = "flex";
  actions.style.gap = "10px";
  actions.style.justifyContent = "flex-end";
  card.appendChild(actions);

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.textContent = "Climb →";
  submit.style.padding = "8px 12px";
  submit.style.borderRadius = "10px";
  submit.style.border = "0";
  submit.style.cursor = "pointer";
  submit.style.background = "#4a90e2";
  submit.style.color = "white";
  submit.style.fontWeight = "700";
  actions.appendChild(submit);

  document.body.appendChild(root);

  let current: LinearPuzzle | null = null;
  let inputs: HTMLInputElement[] = [];

  function mount(p: LinearPuzzle, onNext: (nextRegionId: string) => void) {
    current = p;
    root.style.display = "flex";
    prompt.textContent = p.prompt ?? "";
    msg.textContent = "";

    // show equations
    const rows = p.A.map((row, i) => {
      const lhs = row.map((coef, j) => {
        const name = p.vars[j] ?? `x${j+1}`;
        if (coef === 0) return null;
        const sign = coef >= 0 ? "+" : "−";
        const mag = Math.abs(coef);
        return `${sign} ${mag === 1 ? "" : mag}${name}`;
      }).filter(Boolean).join(" ");
      return `${lhs.replace(/^\+ /, "")} = ${p.b[i]}`;
    });
    eq.textContent = rows.join("\n");

    // inputs
    form.innerHTML = "";
    inputs = p.vars.map((name) => {
      const label = document.createElement("label");
      label.textContent = name;
      label.style.display = "flex";
      label.style.flexDirection = "column";
      label.style.gap = "6px";
      label.style.fontSize = "13px";
      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "any";
      inp.placeholder = `enter ${name}`;
      inp.style.padding = "8px";
      inp.style.borderRadius = "8px";
      inp.style.border = "1px solid #2d3a58";
      label.appendChild(inp);
      form.appendChild(label);
      return inp;
    });

    form.onsubmit = (e) => {
      e.preventDefault();
      if (!current) return;

      try {
        const sol = solveLinear(current.A, current.b);
        const user = inputs.map(i => Number(i.value));
        const ok = withinTol(sol, user, current.tol ?? 1e-3);

        if (!ok) {
          msg.textContent = "Not quite—check your algebra and try again.";
          return;
        }

        const next = current.route(sol);
        unmount();
        onNext(next);
      } catch (err) {
        msg.textContent = "System isn’t solvable as given.";
      }
    };
  }

  function unmount() {
    root.style.display = "none";
    msg.textContent = "";
    current = null;
  }

  return { mount, unmount };
}
