// SecondGameController.ts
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
  private climbing = createClimbingScreen();

  private REGION_BY_ID: Record<string, Region> = Object.fromEntries(
    REGIONS.map(r => [r.id, r])
  );

  private uiRoot: HTMLDivElement | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.view = new SecondGameView(canvas);

    this.overlay = createQuizOverlay(this.canvas.parentElement!);
  }

  start() {
    this.view.loadMap("/island.png", () => this.run());
  }

  private run(reroll = false, nextRegionId?: string) {
    if (nextRegionId) {
      this.currentRegion = this.REGION_BY_ID[nextRegionId];
    } else if (reroll || !this.currentRegion) {
      this.currentRegion = REGIONS[Math.floor(Math.random() * REGIONS.length)];
    }

    const { w: iw, h: ih } = this.view.imageSize;
    const cw = this.canvas.width;
    const ch = this.canvas.height;

    const fitScale = Math.min(cw / iw, ch / ih);
    const start = { cx: iw / 2, cy: ih / 2, scale: fitScale };

    const destCenter = {
      x: (this.currentRegion.centerPct.x / 100) * iw,
      y: (this.currentRegion.centerPct.y / 100) * ih,
    };

    const target = {
      cx: destCenter.x,
      cy: destCenter.y,
      scale: fitScale * this.currentRegion.zoom,
    };

    const D = 1200;
    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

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
    this.climbing.setOnBack(() => this.backToCard());

    // Single puzzle
    const puzzle = generateSimplePuzzle(this.currentRegion.id);

    // Pass climbing for animation
    this.overlay.mount(puzzle, () => {}, this.climbing);
  }

  private backToCard() {
    if (!this.currentRegion) return;

    this.overlay.unmount();
    this.climbing.unmount();
    this.stage = "card";

    this.view.drawMountainCard(this.currentRegion);
    this.renderCardExtras();
  }

  private ensureUiRoot() {
    if (this.uiRoot) return this.uiRoot;
    const root = document.createElement("div");
    root.style.position = "absolute";
    root.style.inset = "0";
    root.style.pointerEvents = "auto";
    (this.canvas.parentElement || document.body).appendChild(root);
    this.uiRoot = root;
    return root;
  }

  private removeUi() {
    if (this.uiRoot?.parentElement)
      this.uiRoot.parentElement.removeChild(this.uiRoot);
    this.uiRoot = null;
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
}
