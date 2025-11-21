// overlay.ts
import type { LinearPuzzle } from "./types";
import type { ClimbingHandles } from "../climbing";   // ✅ IMPORT FIX
import { solveLinear, withinTol } from "./solve";
import { generateSimplePuzzle } from "./puzzles";

export type OverlayHandles = {
  mount: (
    p: LinearPuzzle,
    onNext: (nextRegionId: string) => void,
    climbing: ClimbingHandles               // ✅ 3rd argument officially typed
  ) => void;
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
  card.style.fontFamily = "system-ui, -apple-system, Segoe UI, Roboto";

  root.appendChild(card);
  parent.appendChild(root);

  function mount(
    p: LinearPuzzle,
    onNext: (nextRegionId: string) => void,
    climbing: ClimbingHandles               // ✅ actual parameter added
  ) {
    root.style.display = "flex";
    card.innerHTML = "";

    // --- Title ---
    const title = document.createElement("div");
    title.textContent = "Solve the system to pick your next ledge:";
    title.style.fontWeight = "700";
    title.style.fontSize = "18px";
    title.style.marginBottom = "8px";
    card.appendChild(title);

    // --- Equations ---
    const eq = document.createElement("pre");
    eq.style.whiteSpace = "pre-wrap";
    eq.style.fontSize = "14px";

    eq.textContent = p.A.map((row, i) => {
      const lhs = row.map((coef, j) => {
        const name = p.vars[j];
        const sign = coef >= 0 ? "+" : "−";
        const mag = Math.abs(coef);
        return `${sign} ${mag === 1 ? "" : mag}${name}`;
      }).join(" ");
      return `${lhs.replace(/^\+ /, "")} = ${p.b[i]}`;
    }).join("\n");

    card.appendChild(eq);

    // --- Form ---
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

    // --- Button ---
    const btn = document.createElement("button");
    btn.type = "submit";
    btn.textContent = "Climb →";
    btn.style.padding = "8px 12px";
    btn.style.marginTop = "10px";
    btn.style.background = "#4a90e2";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "10px";
    form.appendChild(btn);

    // --- Submit Handler ---
    form.onsubmit = (e) => {
      e.preventDefault();

      const userVals = inputs.map(i => Number(i.value));
      const sol = solveLinear(p.A, p.b);
      const ok = withinTol(sol, userVals, p.tol ?? 1e-3);

      if (!ok) {
        // ❌ Wrong answer UI
        card.innerHTML = "";

        const err = document.createElement("div");
        err.textContent = "Error — try again!";
        err.style.fontSize = "28px";
        err.style.fontWeight = "700";
        err.style.color = "red";
        err.style.textAlign = "center";
        err.style.marginTop = "40px";

        const retry = document.createElement("button");
        retry.textContent = "Retry";
        retry.style.marginTop = "20px";
        retry.style.padding = "8px 14px";
        retry.style.borderRadius = "10px";
        retry.style.border = "none";
        retry.style.background = "#4a90e2";
        retry.style.color = "white";
        retry.style.cursor = "pointer";

        retry.onclick = () => mount(p, onNext, climbing);

        card.appendChild(err);
        card.appendChild(retry);

        // auto retry after 1.2s
        setTimeout(() => mount(p, onNext, climbing), 1200);
        return;
      }

      // 🟢 Correct → trigger climbing animation
      climbing.climbSuccess(() => {
        const nextPuzzle = generateSimplePuzzle(p.id);
        mount(nextPuzzle, onNext, climbing);
      });
    };
  }

  function unmount() {
    root.style.display = "none";
  }

  return { mount, unmount };
}
