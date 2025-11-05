import { SecondGameView } from "./SecondGameView";
import { REGIONS, type Region } from "./regions";

export class SecondGameController {
  private view: SecondGameView;
  private raf: number | null = null;
  private stage: "map" | "card" = "map";
  private currentRegion: Region | null = null;

  // camera in image space
  private cam = { cx: 0, cy: 0, scale: 1 };
  private t0 = 0;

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
    this.view.clear();
  }

  // reroll on 'R'
  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key.toLowerCase() === "r") {
      this.stage = "map";
      this.run(true);
    }
  };

  private run(reroll = false) {
    // pick region
    if (reroll || !this.currentRegion) {
      this.currentRegion = REGIONS[Math.floor(Math.random() * REGIONS.length)];
    }

    // compute animation endpoints
    const { w: iw, h: ih } = this.view.imageSize;

    // fit-whole-map start (scale so full image fits canvas)
    const cw = this.canvas.width, ch = this.canvas.height;
    const fitScale = Math.min(cw / iw, ch / ih); // canvas px per image px
    const start = {
      cx: iw / 2,
      cy: ih / 2,
      scale: fitScale,
    };

    // target center in image pixels
    const targetPx = {
      x: (this.currentRegion.centerPct.x / 100) * iw,
      y: (this.currentRegion.centerPct.y / 100) * ih,
    };

    const target = {
      cx: targetPx.x,
      cy: targetPx.y,
      scale: fitScale * this.currentRegion.zoom,
    };

    // animate 1.2s with ease-in-out
    const D = 1200;
    const ease = (t: number) => (t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2);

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

  private showCard() {
    if (!this.currentRegion) return;
    this.view.drawMountainCard(this.currentRegion);
  }
}

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
