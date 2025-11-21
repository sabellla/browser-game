// SecondGameController.ts
import { SecondGameView } from "./SecondGameView";
import { REGIONS, type Region } from "./regions";
import { createClimbingScreen } from "./climbing";
import { SecondGameModel } from "./SecondGameModel";

// quiz imports (existing)
import { PUZZLES } from "./quiz/puzzles";
import { createQuizOverlay } from "./quiz/overlay";

export class SecondGameController {
  private model = new SecondGameModel();
  private view: SecondGameView;
  private raf: number | null = null;
  private stage: "map" | "card" | "climbing" = "map";
  private currentRegion: Region | null = null;

  // camera in image space
  private cam = { cx: 0, cy: 0, scale: 1 };
  private t0 = 0;

  // quiz overlay + region lookup
  private overlay = createQuizOverlay();
  private REGION_BY_ID: Record<string, Region> = Object.fromEntries(
    REGIONS.map((r) => [r.id, r])
  );

  // simple UI root for our extra button on top of the canvas (card screen)
  private uiRoot: HTMLDivElement | null = null;

  // new climbing screen
  private climbing = createClimbingScreen();

  constructor(private canvas: HTMLCanvasElement) {
    this.view = new SecondGameView(canvas);
  }

  start() {
    // load map image then kick off the selection + animation
    this.view.loadMap("/island.png", () => this.run());
    window.addEventListener("keydown", this.onKeyDown);
  }

  dispose() {
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener("keydown", this.onKeyDown);
    this.overlay.unmount();
    this.climbing.unmount();
    this.removeUi();
    this.view.clear();
  }

  // reroll on 'R', quick key to enter climbing from card = 'b'
  private onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === "r") {
      this.overlay.unmount();
      this.climbing.unmount();
      this.removeUi();
      this.model.stage = "map";
      this.run(true); // pick a fresh random region
    }
    if (k === "b" && this.stage === "card") {
      this.goClimbing();
    }
  };

  /**
   * Animate camera to a region. If reroll = true, pick random.
   * If nextRegionId is provided, go to that specific region.
   */
  private run(reroll = false, nextRegionId?: string) {
    // pick region
    if (nextRegionId) {
      const dest = this.REGION_BY_ID[nextRegionId];
      if (dest) this.model.currentRegion = dest;
    } else if (reroll || !this.currentRegion) {
      this.model.currentRegion =
        REGIONS[Math.floor(Math.random() * REGIONS.length)];
    }

    if (!this.model.currentRegion) return;

    // compute animation endpoints
    const { w: iw, h: ih } = this.view.imageSize;

    // fit-whole-map start (scale so full image fits canvas)
    const cw = this.canvas.width,
      ch = this.canvas.height;
    const fitScale = Math.min(cw / iw, ch / ih); // canvas px per image px
    const start = {
      cx: iw / 2,
      cy: ih / 2,
      scale: fitScale,
    };

    // target center in image pixels
    const targetPx = {
      x: (this.model.currentRegion.centerPct.x / 100) * iw,
      y: (this.model.currentRegion.centerPct.y / 100) * ih,
    };

    const target = {
      cx: targetPx.x,
      cy: targetPx.y,
      scale: fitScale * this.model.currentRegion.zoom,
    };

    // animate 1.2s with ease-in-out
    const D = 1200;
    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    this.t0 = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - this.t0) / D);
      const k = ease(t);

      this.cam.cx = lerp(start.cx, target.cx, k);
      this.cam.cy = lerp(start.cy, target.cy, k);
      this.cam.scale = lerp(start.scale, target.scale, k);

      this.view.drawMap(this.cam);

      if (t < 1) {
        this.raf = requestAnimationFrame(step);
      } else {
        // small hold then show card
        setTimeout(() => {
          this.stage = "card";
          this.showCard();
        }, 200);
      }
    };

    this.raf = requestAnimationFrame(step);
  }

  // ---- Card & Climbing flow -------------------------------------------------

  // Show the PNG-only card and our extra button (no overlay here anymore).
  private async showCard() {
    if (!this.currentRegion) return;

    await this.view.drawMountainCard(this.currentRegion); // PNG only
    this.renderCardExtras(); // "Open Climbing Screen" button
  }

  // Enter the climbing screen; mount quiz overlay here so it appears only now.
  private goClimbing() {
    if (!this.currentRegion) return;
    this.stage = "climbing";
    this.overlay.unmount();
    this.removeUi();

    // mount climbing scene & back handler
    this.climbing.mount({ canvas: this.canvas, region: this.currentRegion });
    this.climbing.setOnBack(() => this.backToCard());

    // If there is a puzzle for this region, mount it now
    const rid = this.currentRegion.id;
    const puzzle = PUZZLES[rid];
    if (puzzle) {
      this.overlay.mount(puzzle, (nextRegionId: string) => {
        this.overlay.unmount();
        this.climbing.unmount();
        this.removeUi();
        this.model.stage = "map";
        this.run(false, nextRegionId);
      });
    }
  }

  private backToCard() {
    if (!this.currentRegion) return;
    this.overlay.unmount();
    this.climbing.unmount();
    this.model.stage = "card";
    this.view.drawMountainCard(this.currentRegion);
    this.renderCardExtras();
  }

  // ---- Lightweight DOM overlay for the card button -------------------------

  private ensureUiRoot() {
    if (this.uiRoot) return this.uiRoot;
    const root = document.createElement("div");
    root.style.position = "absolute";
    root.style.inset = "0";
    root.style.pointerEvents = "none"; // only children receive events
    this.canvas.parentElement?.appendChild(root);
    this.uiRoot = root;
    return root;
  }

  private removeUi() {
    if (this.uiRoot?.parentElement) {
      this.uiRoot.parentElement.removeChild(this.uiRoot);
    }
    this.uiRoot = null;
  }

  private renderCardExtras() {
    const root = this.ensureUiRoot();
    root.innerHTML = "";

    const box = document.createElement("div");
    box.style.position = "absolute";
    box.style.left = "50%";
    box.style.bottom = "32px";
    box.style.transform = "translateX(-50%)";
    box.style.pointerEvents = "auto";
    box.style.display = "flex";
    box.style.gap = "12px";

    const climbBtn = document.createElement("button");
    climbBtn.textContent = "Open Climbing Screen";
    climbBtn.style.padding = "10px 14px";
    climbBtn.style.border = "none";
    climbBtn.style.borderRadius = "10px";
    climbBtn.style.background = "#6b8df7";
    climbBtn.style.color = "#fff";
    climbBtn.style.fontWeight = "600";
    climbBtn.onclick = () => this.goClimbing();

    box.appendChild(climbBtn);
    root.appendChild(box);
  }
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
