// SecondGameController.ts
import { SecondGameView } from "./SecondGameView";

type Camera = { cx: number; cy: number; scale: number };

export class SecondGameController {
  private view: SecondGameView;
  private raf: number | null = null;
  private cam: Camera = { cx: 0, cy: 0, scale: 1 };
  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "+") this.cam.scale *= 1.1;
    if (e.key === "-") this.cam.scale /= 1.1;
    if (e.key === "ArrowLeft")  this.cam.cx -= 20 / this.cam.scale;
    if (e.key === "ArrowRight") this.cam.cx += 20 / this.cam.scale;
    if (e.key === "ArrowUp")    this.cam.cy -= 20 / this.cam.scale;
    if (e.key === "ArrowDown")  this.cam.cy += 20 / this.cam.scale;
  };

  constructor(private canvas: HTMLCanvasElement) {
    this.view = new SecondGameView(canvas);
  }

  start() {
    // Load your island image (adjust path if needed)
    this.view.loadMap("/island.png", () => this.run());
    window.addEventListener("keydown", this.onKeyDown);
  }

  private run = () => {
    this.view.drawMap(this.cam);
    this.raf = requestAnimationFrame(this.run);
  };

  dispose() {
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener("keydown", this.onKeyDown);
    this.view.clear();
  }
}
