// SecondGameView.ts
import type { Region } from "./regions";
import { loadImage } from "./imageloader";


type Camera = { cx: number; cy: number; scale: number }; // image-space


export class SecondGameView {
 private ctx: CanvasRenderingContext2D;
 private mapImg: HTMLImageElement | null = null;


 constructor(private canvas: HTMLCanvasElement) {
   const ctx = canvas.getContext("2d");
   if (!ctx) throw new Error("2D context not available");
   this.ctx = ctx;
 }
 drawBlank() {
  const { width: w, height: h } = this.canvas;
  const ctx = this.ctx;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffff";        // pure blank screen
  ctx.fillRect(0, 0, w, h);

  // optional helper text
  ctx.fillStyle = "#8a8a8a";
  ctx.textAlign = "center";
  ctx.font = "16px \"Pirata One\"";
  ctx.fillText("Blank screen", w / 2, h / 2);
}

 // Load world map image
 loadMap(src: string, onReady: () => void) {
   const img = new Image();
   img.onload = () => {
     this.mapImg = img;
     onReady();
   };
   img.src = src;
 }


 // Draw the island with a pan+zoom camera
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
     ctx.font = "16px \"Pirata One\"";
     ctx.fillText("Loading island…", w / 2, h / 2);
     return;
   }


   const img = this.mapImg;


   // camera: image pixel at (cx,cy) appears at canvas center; scale = canvas px per image px
   ctx.save();
   ctx.translate(w / 2, h / 2);
   ctx.scale(camera.scale, camera.scale);
   ctx.translate(-camera.cx, -camera.cy);
   ctx.imageSmoothingEnabled = true;
   ctx.imageSmoothingQuality = "high";
   ctx.drawImage(img, 0, 0);
   ctx.restore();
 }


 // ✅ FINAL MOUNTAIN SCREEN — PNG ONLY
 async drawMountainCard(region: Region) {
   const { width: w, height: h } = this.canvas;
   const ctx = this.ctx;
   ctx.clearRect(0, 0, w, h);


   try {
     const img = await loadImage(region.imgSrc);


     // Fit image to canvas (contain)
     const scale = Math.min(
       w / img.width,
       h / img.height
     ) * (region.imgScale ?? 1);


     const drawW = img.width * scale;
     const drawH = img.height * scale;


     const drawX = (w - drawW) / 2;
     const drawY = (h - drawH) / 2 + (region.imgOffsetY ?? 0);


     ctx.imageSmoothingEnabled = true;
     ctx.imageSmoothingQuality = "high";
     ctx.drawImage(img, drawX, drawY, drawW, drawH);
   } catch (err) {
     console.warn("Image failed to load:", region.imgSrc);
   }
 }


 clear() {
   this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
 }


 get imageSize() {
   return this.mapImg
     ? { w: this.mapImg.width, h: this.mapImg.height }
     : { w: 1, h: 1 };
 }
}
