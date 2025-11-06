import type { Region } from "./regions";

type Camera = { cx: number; cy: number; scale: number }; // in image-space

export class SecondGameView {
  private ctx: CanvasRenderingContext2D;
  private mapImg: HTMLImageElement | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D context not available");
    this.ctx = ctx;
  }

  loadMap(src: string, onReady: () => void) {
    const img = new Image();
    img.onload = () => { this.mapImg = img; onReady(); };
    img.src = src;
  }

  // draw the island with a pan+zoom camera
  drawMap(camera: Camera) {
    const { width: w, height: h } = this.canvas;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    // bg
    ctx.fillStyle = "#0b3d91";
    ctx.fillRect(0, 0, w, h);

    if (!this.mapImg) {
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.font = "16px system-ui";
      ctx.fillText("Loading island…", w/2, h/2);
      return;
    }

    const img = this.mapImg;
    // camera: image pixel at (cx,cy) should appear at canvas center
    // scale: canvas pixels per image pixel
    ctx.save();
    ctx.translate(w/2, h/2);
    ctx.scale(camera.scale, camera.scale);
    ctx.translate(-camera.cx, -camera.cy);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0);
    ctx.restore();

    // title
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.font = "bold 20px system-ui";
    ctx.fillText("Sailing to a random mountain…", w/2, 28);
  }

  // final mountain card screen
  drawMountainCard(region: Region) {
    const { width: w, height: h } = this.canvas;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    // gradient sky
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0b3d91");
    g.addColorStop(1, "#031a3a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // mountain silhouette
    ctx.fillStyle = "#2b3a55";
    ctx.beginPath();
    ctx.moveTo(w*0.15, h*0.80);
    ctx.lineTo(w*0.40, h*0.45);
    ctx.lineTo(w*0.55, h*0.70);
    ctx.lineTo(w*0.70, h*0.55);
    ctx.lineTo(w*0.88, h*0.80);
    ctx.closePath();
    ctx.fill();

    // name
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.font = "bold 36px system-ui";
    ctx.fillText(region.name, w/2, h*0.18);

    ctx.font = "16px system-ui";
    ctx.fillText(`Region: ${region.id}`, w/2, h*0.24);
    ctx.fillText("(Press R to pick another)", w/2, h - 24);
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  // helpers exposed so controller can compute image-pixel targets
  get imageSize() {
    return this.mapImg ? { w: this.mapImg.width, h: this.mapImg.height } : { w: 1, h: 1 };
  }
}
