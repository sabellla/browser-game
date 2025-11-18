// climbing.ts
import type { Region } from "./regions";

/**
 * Lightweight screen module that paints a simple "Climbing" scene on the canvas
 * and provides an optional DOM Back button. The controller decides when to show
 * quiz overlays, route to next regions, etc.
 */
export type ClimbingHandles = {
  mount: (opts: { canvas: HTMLCanvasElement; region?: Region }) => void;
  unmount: () => void;
  setOnBack: (fn: () => void) => void;
};

export function createClimbingScreen(): ClimbingHandles {
  let canvas: HTMLCanvasElement | null = null;
  let onBack: (() => void) | null = null;
  let uiRoot: HTMLDivElement | null = null;

  function draw(region?: Region) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 22px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.textAlign = "center";
    ctx.fillText("Climbing", w / 2, 64);

    // Optional region label
    if (region) {
      ctx.font = "600 14px system-ui, -apple-system, Segoe UI, Roboto";
      ctx.fillStyle = "#334155";
      ctx.fillText(`Region: ${region.name ?? region.id}`, w / 2, 92);
    }

    // Placeholder rope
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2, 120);
    ctx.lineTo(w / 2, h - 120);
    ctx.stroke();

    // Small instruction
    ctx.fillStyle = "#6b7280";
    ctx.font = "13px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText("Solve the puzzle to climb to the next ledge.", w / 2, h - 80);
  }

  function ensureUiRoot(host: HTMLElement) {
    if (uiRoot) return uiRoot;
    const root = document.createElement("div");
    root.style.position = "absolute";
    root.style.inset = "0";
    root.style.pointerEvents = "none";
    host.appendChild(root);
    uiRoot = root;
    return root;
  }

  function renderUi() {
    if (!canvas || !canvas.parentElement) return;
    const root = ensureUiRoot(canvas.parentElement);
    root.innerHTML = "";

    const back = document.createElement("button");
    back.textContent = "← Back";
    back.style.position = "absolute";
    back.style.top = "16px";
    back.style.left = "16px";
    back.style.padding = "8px 12px";
    back.style.border = "none";
    back.style.borderRadius = "10px";
    back.style.background = "#e5e7eb";
    back.style.pointerEvents = "auto";
    back.style.fontWeight = "600";
    back.onclick = () => onBack && onBack();

    root.appendChild(back);
  }

  function mount(opts: { canvas: HTMLCanvasElement; region?: Region }) {
    canvas = opts.canvas;
    draw(opts.region);
    renderUi();
  }

  function unmount() {
    if (uiRoot?.parentElement) uiRoot.parentElement.removeChild(uiRoot);
    uiRoot = null;
    canvas = null;
  }

  function setOnBack(fn: () => void) {
    onBack = fn;
  }

  return { mount, unmount, setOnBack };
}
