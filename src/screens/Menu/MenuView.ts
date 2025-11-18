export class MenuView {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private startGameButton: { x: number; y: number; width: number; height: number };
    private howToButton: { x: number; y: number; width: number; height: number };
    private secondGameButton: { x: number; y: number; width: number; height: number }; // NEW
    private islandImage: HTMLImageElement;
    private boatImage: HTMLImageElement;
    private boatLoaded = false;
  
    constructor(canvas: HTMLCanvasElement) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true })!;
      this.ctx.imageSmoothingEnabled = true;
  
      // Load the island image
      this.islandImage = new Image();
      this.islandImage.onerror = (e) => {
        console.error('Error loading island image:', e);
        console.log('Attempted path:', this.islandImage.src);
      };
      this.islandImage.onload = () => {
        console.log('Island image loaded successfully!');
        this.draw(); // Redraw once the image is loaded
      };
      this.islandImage.src = '/island.png';
  
      // Load the boat image (served from public/ as /boat.png)
      this.boatImage = new Image();
      this.boatImage.onerror = (e) => {
        console.error('Error loading boat image:', e);
        console.log('Attempted path:', this.boatImage.src);
      };
      this.boatImage.onload = () => {
        this.boatLoaded = true;
        console.log('Boat image loaded successfully!');
        this.draw();
      };
      this.boatImage.src = '/boat.png';
      
      // Initialize button positions and sizes
      const buttonWidth = 200;
      const buttonHeight = 50;
      const rightOffset = 80;  // Distance from right edge
      const bottomOffset = 100; // Distance from bottom
      const spacing = 20; // vertical gap between buttons
  
      this.startGameButton = {
        x: this.canvas.width - buttonWidth - rightOffset,
        y: this.canvas.height - bottomOffset - buttonHeight * 2 - spacing,
        width: buttonWidth,
        height: buttonHeight
      };
  
      this.howToButton = {
        x: this.canvas.width - buttonWidth - rightOffset,
        y: this.canvas.height - bottomOffset - buttonHeight,
        width: buttonWidth,
        height: buttonHeight
      };
  
      // NEW: same size; placed directly under "How To"
      this.secondGameButton = {
        x: this.canvas.width - buttonWidth - rightOffset,
        y: this.howToButton.y + buttonHeight + spacing,
        width: buttonWidth,
        height: buttonHeight
      };
    }
  
    draw() {
      // Clear the canvas
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  
      // Draw background with waves pattern
      this.drawBackground();
  
      // Draw title with pirate font
      this.ctx.font = '64px "Pirata One"';
      this.ctx.fillStyle = '#1a365d';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('Pirates of the Linear Seas', this.canvas.width / 2, 100);
  
      // Draw island behind buttons if image is loaded
      if (this.islandImage.complete && this.islandImage.width > 0) {
        const scale = 0.45;
        const scaledWidth = this.islandImage.width * scale;
        const scaledHeight = this.islandImage.height * scale;
        const islandX = this.startGameButton.x - 180;
        const islandY = this.startGameButton.y - 160;
        this.ctx.drawImage(this.islandImage, islandX, islandY, scaledWidth, scaledHeight);
      }
  
      // Draw boat in bottom-left corner if loaded
      if (this.boatLoaded && this.boatImage.width > 0) {
        const boatScale = 0.15;
        const bw = this.boatImage.width * boatScale;
        const bh = this.boatImage.height * boatScale;
        const padding = 80;
        const boatX = padding;
        const boatY = this.canvas.height - bh - 10;
        this.ctx.save();
        this.ctx.globalAlpha = 0.85;
        this.ctx.translate(boatX + bw / 2, boatY + bh / 2);
        this.ctx.rotate(Math.PI / 4);
        this.ctx.drawImage(this.boatImage, -bw / 2, -bh / 2, bw, bh);
        this.ctx.restore();
      }
  
      // Buttons (same style/font as before)
      this.drawButton(this.startGameButton, 'Start Game');
      this.drawButton(this.howToButton, 'How To');
      this.drawButton(this.secondGameButton, 'Second Minigame'); // NEW
    }
  
    private drawBackground() {
      this.ctx.fillStyle = '#4b8ac5ff';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  
      this.ctx.strokeStyle = '#276229ff';
      for (let i = 0; i < 8; i++) {
        const x = Math.random() * this.canvas.width;
        const y = Math.random() * this.canvas.height;
        this.drawStar(x, y);
      }
    }
  
    private drawStar(x: number, y: number) {
      const size = 10;
      const rotationOffset = Math.random() * Math.PI * 2;
      this.ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = rotationOffset + (Math.PI / 4) * i;
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(x + size * Math.cos(angle), y + size * Math.sin(angle));
      }
      this.ctx.stroke();
    }
  
    private drawButton(button: { x: number; y: number; width: number; height: number }, text: string) {
      this.ctx.fillStyle = '#673826ff';
      this.ctx.fillRect(button.x, button.y, button.width, button.height);
      this.ctx.font = '24px "Pirata One"';
      this.ctx.fillStyle = 'white';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(text, button.x + button.width / 2, button.y + button.height / 2 + 8);
    }
  
    private isInsideButton(x: number, y: number, button: { x: number; y: number; width: number; height: number }): boolean {
      return x >= button.x && x <= button.x + button.width &&
             y >= button.y && y <= button.y + button.height;
    }
  
    isStartGameClicked(x: number, y: number): boolean {
      return this.isInsideButton(x, y, this.startGameButton);
    }
  
    isHowToClicked(x: number, y: number): boolean {
      return this.isInsideButton(x, y, this.howToButton);
    }
  
    // NEW: hit test for the third button (MenuController calls isSecondClicked)
    isSecondClicked(x: number, y: number): boolean {
      return this.isInsideButton(x, y, this.secondGameButton);
    }
  }
  