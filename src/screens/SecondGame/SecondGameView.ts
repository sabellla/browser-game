export class SecondGameView {
    private ctx: CanvasRenderingContext2D;
  
    constructor(private canvas: HTMLCanvasElement) {
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context not available");
      this.ctx = ctx;
    }
  
    draw() {
      const { width: w, height: h } = this.canvas;
  
      // ocean
      this.ctx.fillStyle = "#0b3d91";
      this.ctx.fillRect(0, 0, w, h);
  
      // --- START ISLAND (centered) ---
      const island = { x: w / 2, y: h / 2 + 20, r: 90 };
      this.ctx.beginPath();
      this.ctx.arc(island.x, island.y, island.r, 0, Math.PI * 2);
      this.ctx.fillStyle = "#f4d35e"; // sand
      this.ctx.fill();
  
      // player "boat" sitting on the island
      const player = { x: island.x, y: island.y - 10 };
      this.ctx.save();
      this.ctx.translate(player.x, player.y);
      this.ctx.fillStyle = "#ffffff";
      this.ctx.beginPath();
      this.ctx.moveTo(0, -12);
      this.ctx.lineTo(10, 10);
      this.ctx.lineTo(-10, 10);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.restore();
  
      // UI
      this.ctx.fillStyle = "white";
      this.ctx.textAlign = "center";
      this.ctx.font = "bold 32px system-ui, -apple-system, Segoe UI, Roboto";
      this.ctx.fillText("Second Game: Start on the Island", w / 2, 60);
  
      this.ctx.font = "16px system-ui, -apple-system, Segoe UI, Roboto";
      this.ctx.fillText("Welcome to the Island! Complete the challenges to get off!", w / 2, h - 36);
    }
  
    clear() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
  