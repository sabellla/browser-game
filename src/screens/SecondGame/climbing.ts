// climbing.ts
import type { Region } from "./regions";

const mountainImg = new Image();
mountainImg.src = "/Climbing/mountain_background.png";

const pirateImg = new Image();
pirateImg.src = "/Climbing/pirate_climbing.png";

export type ClimbingHandles = {
  mount: (opts: { canvas: HTMLCanvasElement; region?: Region }) => void;
  unmount: () => void;
  setOnBack: (fn: () => void) => void;
  climbSuccess: (callback: () => void) => void;
};

export function createClimbingScreen(): ClimbingHandles {
  let canvas: HTMLCanvasElement | null = null;
  let onBack: (() => void) | null = null;
  let uiRoot: HTMLDivElement | null = null;

  // Pirate animation state
  let pirateY = 0;
  let targetY = 0;
  let pirateOpacity = 1;
  let animating = false;

  function draw(region?: Region) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width: w, height: h } = canvas;

    ctx.clearRect(0, 0, w, h);

    // Background
    if (mountainImg.complete) {
      ctx.drawImage(mountainImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = "#d9d9d9";
      ctx.fillRect(0, 0, w, h);
    }

    // Title
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 22px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Climbing", w / 2, 64);

    // Region label
    if (region) {
      ctx.font = "600 14px system-ui";
      ctx.fillStyle = "#334155";
      ctx.fillText(`Region: ${region.name ?? region.id}`, w / 2, 92);
    }

    // --- Pirate (with opacity) ---
    if (pirateImg.complete && pirateOpacity > 0) {
      ctx.save();
      ctx.globalAlpha = pirateOpacity;
      ctx.drawImage(
        pirateImg,
        w / 2 - 64,
        pirateY,
        128,
        160
      );
      ctx.restore();
    }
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

    // Back button
    const back = document.createElement("button");
    back.textContent = "← Back";
    back.style.position = "absolute";
    back.style.top = "16px";
    back.style.left = "16px";
    back.style.padding = "8px 12px";
    back.style.background = "#e5e7eb";
    back.style.borderRadius = "10px";
    back.style.pointerEvents = "auto";
    back.onclick = () => onBack && onBack();
    root.appendChild(back);

    // Bottom-right progress mountain image
    const progress = document.createElement("img");
    progress.src = "/Climbing/Progress_Mountain.png";
    progress.style.position = "absolute";
    progress.style.right = "20px";
    progress.style.bottom = "20px";
    progress.style.width = "220px";
    progress.style.pointerEvents = "none";
    root.appendChild(progress);
  }

  function mount(opts: { canvas: HTMLCanvasElement; region?: Region }) {
    canvas = opts.canvas;

    // Reset pirate at bottom
    pirateY = canvas.height - 200;
    targetY = pirateY;
    pirateOpacity = 1;
    animating = false;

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

  // -------------------- GLIDE → FADE → RESET --------------------
  function glideFadeReset(callback: () => void) {
    if (!canvas) return;

    targetY = 40;
    animating = true;

    const step = () => {
      if (!canvas) return;

      // Move pirate
      pirateY += (targetY - pirateY) * 0.08;

      draw();

      if (Math.abs(pirateY - targetY) < 4) {
        // Reached top → fade out
        fadeOut(() => {
          // Reset to bottom (instantly invisible)
          if (!canvas) return;
          const h = canvas.height;
          pirateY = h - 200;
          pirateOpacity = 0;
          draw();

          // Small delay
          setTimeout(() => {
            // Fade in again for new puzzle
            fadeIn(() => {
              callback();
            });
          }, 300);

        });
        return;
      }

      requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  function fadeOut(done: () => void) {
    const step = () => {
      pirateOpacity -= 0.07;
      if (pirateOpacity <= 0) {
        pirateOpacity = 0;
        draw();
        done();
        return;
      }
      draw();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function fadeIn(done: () => void) {
    const step = () => {
      pirateOpacity += 0.07;
      if (pirateOpacity >= 1) {
        pirateOpacity = 1;
        draw();
        done();
        return;
      }
      draw();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  return {
    mount,
    unmount,
    setOnBack,
    climbSuccess(callback) {
      glideFadeReset(callback);
    }
  };
}
