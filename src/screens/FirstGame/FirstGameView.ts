import Konva from "konva";
import { FirstGameModel } from "./FirstGameModel";

/**
 * FirstGameView - The Eyes of the Game
 *
 * This is responsible for DRAWING everything you see:
 * - Ocean background with animated waves
 * - Player boat sailing in from left
 * - Enemy boat sailing in from top-right
 * - Both boats bobbing on the waves
 *
 * It uses Konva (a canvas library) to draw shapes and images.
 * It gets data from the Model to know WHAT to draw and WHERE.
 */
export class FirstGameView {
	private canvas: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D;

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
		this.ctx = canvas.getContext('2d')!;
	}

	clear() {
		const ctx = this.canvas.getContext("2d");
		if (ctx) {
		  ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
		}
	  }
	  

	draw() {
		// Clear and draw a simple placeholder screen
		this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
		this.ctx.fillStyle = '#0b3d91';
		this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

		this.ctx.fillStyle = '#fff';
		this.ctx.font = 'bold 40px Arial';
		this.ctx.textAlign = 'center';
		this.ctx.fillText('First Game Screen', this.canvas.width / 2, this.canvas.height / 2);

		this.ctx.font = '18px Arial';
		this.ctx.fillText('TODO: implement gameplay', this.canvas.width / 2, this.canvas.height / 2 + 40);
	}

	showFeedback(state: 'none' | 'correct' | 'incorrect') {
		if (state === 'correct') {
			this.ctx.fillStyle = '#4dff88';
			this.ctx.fillText('✅ Correct!', this.canvas.width / 2, this.canvas.height / 2 + 80);
		} else if (state === 'incorrect') {
			this.ctx.fillStyle = '#ff4d4d';
			this.ctx.fillText('❌ Try again!', this.canvas.width / 2, this.canvas.height / 2 + 80);
		}
	}
}

  /**
   * Update player ship color based on customization
   */
  public setPlayerShipColor(color: string): void {
    let shipImageSrc = "/ship(1).png";
    if (color === "green") {
      shipImageSrc = "/ship(4).png";
    } else if (color === "blue") {
      shipImageSrc = "/ship(5).png";
    } else if (color === "yellow") {
      shipImageSrc = "/ship(6).png";
    } else if (color === "white") {
      shipImageSrc = "/ship(1).png";
    }

    const imageObj = new Image();
    imageObj.onload = () => {
      if (this.playerShipImage) {
        this.playerShipImage.image(imageObj);
        this.updateBoats();
      }
    };
    imageObj.src = shipImageSrc;
  }

  /**
   * Update boat positions with wave motion
   *
   * EDUCATION: This is called every frame to create smooth animation!
   * - We update the X position (left-right movement)
   * - We calculate wave offset using sine function (up-down bobbing)
   * - We redraw the boats at their new positions
   */
  public updateBoats(): void {
    // Clear the boat layer
    this.boatLayer.destroyChildren();

    if (this.playerShipImage) {
      // Calculate wave bobbing for player ship
      const playerWaveOffset = this.model.getWaveOffset(this.model.playerX, 8);

      // Create a group for the player ship (so we can add name label later)
      const playerGroup = new Konva.Group({
        x: this.model.playerX,
        y: this.model.playerY + playerWaveOffset,
      });

      // Clone the ship image and add to group
      const playerShip = this.playerShipImage.clone();
      playerShip.x(0);
      playerShip.y(0);
      playerGroup.add(playerShip);

      // Add player name label above ship
      const nameLabel = new Konva.Text({
        x: -20,
        y: -30,
        text: this.model.playerName,
        fontSize: 16,
        fontFamily: "Arial",
        fill: "white",
        stroke: "black",
        strokeWidth: 1,
      });
      playerGroup.add(nameLabel);

      this.boatLayer.add(playerGroup);
    }

    if (this.enemyShipImage) {
      // Calculate wave bobbing for enemy ship (different phase)
      const enemyWaveOffset = this.model.getWaveOffset(
        this.model.enemyX + 100,
        6
      );

      // Create enemy ship group
      const enemyGroup = new Konva.Group({
        x: this.model.enemyX,
        y: this.model.enemyY + enemyWaveOffset,
      });

      // Clone and flip enemy ship (face left)
      const enemyShip = this.enemyShipImage.clone();
      enemyShip.x(0);
      enemyShip.y(0);
      enemyShip.scaleX(-1); // Flip horizontally
      enemyShip.offsetX(-60); // Adjust position after flip

      // Make enemy ship darker/more menacing
      enemyShip.filters([Konva.Filters.Brighten]);
      enemyShip.brightness(-0.3);

      enemyGroup.add(enemyShip);

    

      this.boatLayer.add(enemyGroup);
    }

    this.boatLayer.batchDraw();
  }

  /**
   * Main render method - called every frame
   * Updates waves and boats for smooth animation
   */
  public render(): void {
    // Update wave animations
    this.drawWaves();
    this.backgroundLayer.batchDraw();

    // Update boat positions
    this.updateBoats();
  }

  /**
   * Show a hit effect at the given position
   * Creates an explosion animation when a ship is hit
   *
   * @param x - X coordinate of the hit
   * @param y - Y coordinate of the hit
   * @param isEnemy - Whether this is hitting the enemy (true) or player (false)
   */
  public showHitEffect(x: number, y: number, isEnemy: boolean): void {
    // Create explosion circle
    const explosion = new Konva.Circle({
      x: x,
      y: y,
      radius: 10,
      fill: isEnemy ? "orange" : "red",
      opacity: 1,
    });

    this.boatLayer.add(explosion);

    // Animate explosion: grow and fade out
    const anim = new Konva.Tween({
      node: explosion,
      duration: 0.5,
      radius: 40,
      opacity: 0,
      onFinish: () => {
        explosion.destroy();
      },
    });

    anim.play();

    // Add splash text
    const hitText = new Konva.Text({
      x: x - 25,
      y: y - 60,
      text: isEnemy ? "HIT! 💥" : "OUCH! 💔",
      fontSize: 24,
      fontFamily: "Arial",
      fill: "white",
      stroke: "black",
      strokeWidth: 2,
      fontStyle: "bold",
    });

    this.boatLayer.add(hitText);

    // Animate text: move up and fade
    const textAnim = new Konva.Tween({
      node: hitText,
      duration: 1,
      y: y - 100,
      opacity: 0,
      onFinish: () => {
        hitText.destroy();
      },
    });

    textAnim.play();
  }
  /**
   * Clean up when switching screens
   */
  public destroy(): void {
    this.stage.destroy();
  }

  /**
   * Get the stage (for controller to add event listeners)
   */
  public getStage(): Konva.Stage {
    return this.stage;
  }

  /**
   * Get the HUD layer (so controller can add HUD to it)
   */
  public getHUDLayer(): Konva.Layer {
    return this.hudLayer;
  }
}
