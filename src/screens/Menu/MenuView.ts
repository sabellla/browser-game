export class MenuView {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private startGameButton: { x: number; y: number; width: number; height: number };
    private howToButton: { x: number; y: number; width: number; height: number };

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        
        // Initialize button positions and sizes
        const buttonWidth = 200;
        const buttonHeight = 50;
        const rightOffset = 80; // Distance from right edge
        const bottomOffset = 100; // Distance from bottom
        
        this.startGameButton = {
            x: this.canvas.width - buttonWidth - rightOffset,
            y: this.canvas.height - bottomOffset - buttonHeight * 2 - 20,
            width: buttonWidth,
            height: buttonHeight
        };

        this.howToButton = {
            x: this.canvas.width - buttonWidth - rightOffset,
            y: this.canvas.height - bottomOffset - buttonHeight,
            width: buttonWidth,
            height: buttonHeight
        };
    }

    draw() {
        // Clear the canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw background with waves pattern
        this.drawBackground();

        // Draw title
        this.ctx.font = 'bold 48px Arial';
        this.ctx.fillStyle = '#1a365d';  // Dark blue color
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Pirates of the Linear Seas', this.canvas.width / 2, 100);

        // Draw buttons
        this.drawButton(this.startGameButton, 'Start Game');
        this.drawButton(this.howToButton, 'How To');
    }

    private drawBackground() {
        // Draw a light blue background
        this.ctx.fillStyle = '#6ba5dbff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw decorative stars/sparkles
        this.ctx.strokeStyle = '#276229ff';  // Green color for stars
        for (let i = 0; i < 8; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            this.drawStar(x, y);
        }
    }

    private drawStar(x: number, y: number) {
        const size = 10;
        // Random rotation offset for each star
        const rotationOffset = Math.random() * Math.PI * 2;
        
        this.ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = rotationOffset + (Math.PI / 4) * i;
            this.ctx.moveTo(x, y);
            this.ctx.lineTo(
                x + size * Math.cos(angle),
                y + size * Math.sin(angle)
            );
        }
        this.ctx.stroke();
    }

    private drawButton(button: { x: number; y: number; width: number; height: number }, text: string) {
        // Draw button background
        this.ctx.fillStyle = '#673826ff';  // Dark blue
        this.ctx.fillRect(button.x, button.y, button.width, button.height);
        
        // Draw button text
        this.ctx.font = '24px Arial';
        this.ctx.fillStyle = 'white';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(text, button.x + button.width / 2, button.y + button.height / 2 + 8);
    }

    // Helper method to check if a point is inside a button
    isInsideButton(x: number, y: number, button: { x: number; y: number; width: number; height: number }): boolean {
        return x >= button.x && x <= button.x + button.width &&
               y >= button.y && y <= button.y + button.height;
    }

    // Methods to check button clicks
    isStartGameClicked(x: number, y: number): boolean {
        return this.isInsideButton(x, y, this.startGameButton);
    }

    isHowToClicked(x: number, y: number): boolean {
        return this.isInsideButton(x, y, this.howToButton);
    }
}
