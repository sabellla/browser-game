// SecondGameController.ts
import { SecondGameView } from "./SecondGameView";
import { REGIONS, type Region } from "./regions";
import { createClimbingScreen } from "./climbing";
import { generateSimplePuzzle } from "./quiz/puzzles";
import { createQuizOverlay, type OverlayHandles } from "./quiz/overlay";

export class SecondGameController {
  private progressRoot: HTMLDivElement | null = null;
  private totalMountains = REGIONS.length;
  private currentIndex = 1;

  private view: SecondGameView;
  private raf: number | null = null;
  private stage: "map" | "card" | "climbing" = "map";
  private currentRegion: Region | null = null;

  private cam = { cx: 0, cy: 0, scale: 1 };
  private t0 = 0;

  private overlay!: OverlayHandles;
  private climbing = createClimbingScreen();
  private uiRoot: HTMLDivElement | null = null;

  private REGION_BY_ID = Object.fromEntries(
    REGIONS.map(r => [r.id, r])
  );

  constructor(private canvas: HTMLCanvasElement) {
    this.view = new SecondGameView(canvas);
    this.overlay = createQuizOverlay(this.canvas.parentElement!);
  }

  // -------------------------------------------------------
  start() {
    this.view.loadMap("/island.png", () => {
      this.currentIndex = 1;
      this.updateProgressBar();
      this.run();
    });
  }

  // PROGRESS BAR -------------------------------------------------------
  private ensureProgressRoot() {
    if (this.progressRoot) return this.progressRoot;

    const div = document.createElement("div");
    div.style.position = "absolute";
    div.style.top = "10px";
    div.style.left = "50%";
    div.style.transform = "translateX(-50%)";
    div.style.background = "rgba(0,0,0,0.6)";
    div.style.color = "white";
    div.style.padding = "8px 16px";
    div.style.borderRadius = "10px";
    div.style.fontSize = "18px";
    div.style.fontWeight = "bold";
    div.style.zIndex = "9999";
    div.style.pointerEvents = "none";

    (this.canvas.parentElement || document.body).appendChild(div);
    this.progressRoot = div;

    return div;
  }

  private updateProgressBar() {
    const root = this.ensureProgressRoot();
    root.textContent = `Mountain ${this.currentIndex} / ${this.totalMountains}`;
  }

  // -------------------------------------------------------
  private run(reroll = false, nextRegionId?: string) {
    if (nextRegionId) {
      this.currentRegion = this.REGION_BY_ID[nextRegionId];
      // ❌ DO NOT increment here anymore
    } else if (reroll || !this.currentRegion) {
      this.currentRegion = REGIONS[Math.floor(Math.random() * REGIONS.length)];
      this.currentIndex = 1;
    }

    this.updateProgressBar();

    const { w: iw, h: ih } = this.view.imageSize;
    const cw = this.canvas.width;
    const ch = this.canvas.height;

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
      cx: (this.currentRegion.centerPct.x / 100) * iw,
      cy: (this.currentRegion.centerPct.y / 100) * ih,
      scale: start.scale * this.currentRegion.zoom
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

  // -------------------------------------------------------
  private async showCard() {
    if (!this.currentRegion) return;
    await this.view.drawMountainCard(this.currentRegion);
    this.renderCardExtras();
  }

  // -------------------------------------------------------
  private finishAndReturnHome() {
    alert("🎉 You reached the top of all 8 mountains!");

    this.overlay.unmount();
    this.climbing.unmount();
    this.stage = "map";

    this.view.loadMap("/island.png", () => {
      this.renderCardExtras();
    });
  }

  // -------------------------------------------------------
  private goClimbing() {
    if (!this.currentRegion) return;
  
    this.stage = "climbing";
    this.overlay.unmount();
    this.removeUi();
  
    // mount climbing screen ONCE
    this.climbing.mount({ canvas: this.canvas, region: this.currentRegion });
    this.climbing.setOnBack(() => this.backToCard());
  
    // first puzzle
    const puzzle = generateSimplePuzzle(this.currentRegion.id);

    const handlePuzzle = () => {
      this.currentIndex++;
    
      if (this.currentIndex > this.totalMountains) {
        this.finishAndReturnHome();
        return;
      }
    
      const nextPuzzle = generateSimplePuzzle(this.currentRegion!.id);
      this.overlay.mount(nextPuzzle, handlePuzzle, this.climbing);
      this.updateProgressBar();
    };
    
  
    this.overlay.mount(
      puzzle,
      (nextId) => {
        // ----- ✔ Increment progress -----
        this.currentIndex++;
  
        // ----- ✔ End after 8 -----
        if (this.currentIndex > this.totalMountains) {
          this.finishAndReturnHome();
          return;
        }
  
        // ----- ✔ Load next puzzle (no map changes) -----
        const nextPuzzle = generateSimplePuzzle(this.currentRegion!.id);
        this.overlay.mount(puzzle, handlePuzzle, this.climbing);
        this.updateProgressBar();
      },
      this.climbing
    );
  }
  

  private backToCard() {
    if (!this.currentRegion) return;

    this.overlay.unmount();
    this.climbing.unmount();
    this.stage = "card";

    this.view.drawMountainCard(this.currentRegion);
    this.renderCardExtras();
  }

  // -------------------------------------------------------
  private ensureUiRoot() {
    if (this.uiRoot) return this.uiRoot;

    const root = document.createElement("div");
    root.style.position = "absolute";
    root.style.inset = "0";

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
