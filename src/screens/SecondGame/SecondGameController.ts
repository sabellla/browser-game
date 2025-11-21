import { SecondGameView } from "./SecondGameView";
import { REGIONS, type Region } from "./regions";
import { createClimbingScreen } from "./climbing";

import { generateSimplePuzzle } from "./quiz/puzzles";
import { createQuizOverlay, type OverlayHandles } from "./quiz/overlay";

export class SecondGameController {
  private view: SecondGameView;
  private raf: number | null = null;
  private stage: "map" | "card" | "climbing" = "map";
  private currentRegion: Region | null = null;

  private cam = { cx: 0, cy: 0, scale: 1 };
  private t0 = 0;

  private overlay!: OverlayHandles;

  private REGION_BY_ID: Record<string, Region> = Object.fromEntries(
    REGIONS.map((r) => [r.id, r])
  );

  private uiRoot: HTMLDivElement | null = null;
  private climbing = createClimbingScreen();

  constructor(private canvas: HTMLCanvasElement) {
    this.view = new SecondGameView(canvas);

    // IMPORTANT — overlay must be created here
    this.overlay = createQuizOverlay(this.canvas.parentElement!);
  }

  start() {
    this.view.loadMap("/island.png", () => this.run());
    window.addEventListener("keydown", this.onKeyDown);
  }

  dispose() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.overlay.unmount();
    this.climbing.unmount();
    this.removeUi();
    this.view.clear();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key.toLowerCase() === "r") {
      this.overlay.unmount();
      this.climbing.unmount();
      this.removeUi();
      this.stage = "map";
      this.run(true);
    }
  };

  private run(reroll = false, nextRegionId?: string) {
    if (nextRegionId) {
      this.currentRegion = this.REGION_BY_ID[nextRegionId];
    } else if (reroll || !this.currentRegion) {
      this.currentRegion = REGIONS[Math.floor(Math.random() * REGIONS.length)];
    }
    if (!this.currentRegion) return;

    const { w: iw, h: ih } = this.view.imageSize;
    const cw = this.canvas.width, ch = this.canvas.height;
    const fitScale = Math.min(cw / iw, ch / ih);

    const start = { cx: iw / 2, cy: ih / 2, scale: fitScale };
    const target = {
      cx: (this.currentRegion.centerPct.x / 100) * iw,
      cy: (this.currentRegion.centerPct.y / 100) * ih,
      scale: fitScale * this.currentRegion.zoom,
    };

    const D = 1200;
    const ease = (t: number) => t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;

    this.t0 = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - this.t0) / D);
      const k = ease(t);

      this.cam.cx = start.cx + (target.cx - start.cx) * k;
      this.cam.cy = start.cy + (target.cy - start.cy) * k;
      this.cam.scale = start.scale + (target.scale - start.scale) * k;

      this.view.drawMap(this.cam);

      if (t < 1) {
        this.raf = requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          this.stage = "card";
          this.showCard();
        }, 200);
      }
    };

    this.raf = requestAnimationFrame(step);
  }

  private async showCard() {
    if (!this.currentRegion) return;
    await this.view.drawMountainCard(this.currentRegion);
    this.renderCardExtras();
  }

  private goClimbing() {
    if (!this.currentRegion) return;

    this.stage = "climbing";
    this.overlay.unmount();
    this.removeUi();

    this.climbing.mount({ canvas: this.canvas, region: this.currentRegion });

    const puzzle = generateSimplePuzzle(this.currentRegion.id);

    this.overlay.mount(puzzle, () => {});
  }

  private renderCardExtras() {
    const root = this.ensureUiRoot();
    root.innerHTML = "";

    const btn = document.createElement("button");
    btn.textContent = "Open Climbing Screen";
    btn.onclick = () => this.goClimbing();

    btn.style.padding = "10px 14px";
    btn.style.background = "#6b8df7";
    btn.style.color = "white";
    btn.style.borderRadius = "10px";

    root.appendChild(btn);
  }

  private ensureUiRoot() {
    if (this.uiRoot) return this.uiRoot;
    const root = document.createElement("div");
    root.style.position = "absolute";
    root.style.zIndex = "9999";   // <—— ADD THIS
    root.style.inset = "0";
    this.canvas.parentElement!.appendChild(root);
    this.uiRoot = root;
    return root;
  }

  private removeUi() {
    if (this.uiRoot?.parentElement) {
      this.uiRoot.parentElement.removeChild(this.uiRoot);
    }
    this.uiRoot = null;
  }
}
