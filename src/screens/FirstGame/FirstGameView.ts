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
  private stage: Konva.Stage;
  private backgroundLayer: Konva.Layer;
  private boatLayer: Konva.Layer;
  private hudLayer: Konva.Layer; // 🎯 HUD Layer for health/objectives
  private model: FirstGameModel;

  // Ship images (we'll load these)
  private playerShipImage: Konva.Image | null = null;
  private enemyShipImage: Konva.Image | null = null;

  /**
   * Constructor - Set up the Konva Stage and Layers
   *
   * Think of it like this:
   * - Stage = The entire canvas/art board
   * - Layers = Transparent sheets we draw on (stacked on top of each other)
   * - We use multiple layers so we can update boats without redrawing the ocean!
   */
  constructor(container: HTMLDivElement, model: FirstGameModel) {
    this.model = model;

    // Create the Konva Stage (main canvas)
    this.stage = new Konva.Stage({
      container: container,
      width: 800,
      height: 600,
    });

    // Create layers (like transparent sheets)
    this.backgroundLayer = new Konva.Layer(); // Ocean, waves, sky
    this.boatLayer = new Konva.Layer(); // Ships (updated frequently)
    this.hudLayer = new Konva.Layer(); // HUD (health, objectives) - always on top!

    // Add layers to stage (order matters! background first, then boats, then HUD on top)
    this.stage.add(this.backgroundLayer);
    this.stage.add(this.boatLayer);
    this.stage.add(this.hudLayer);

    // Draw the background once (it doesn't change)
    this.drawBackground();

    // Load ship images
    this.loadShipImages();
  }

  /**
   * Draw the ocean background with animated waves
   *
   * EDUCATION: We draw the ocean using multiple sine waves!
   * - Sin waves create smooth, natural-looking water
   * - We layer multiple waves with different frequencies for realism
   */
  private drawBackground(): void {
    // Sky gradient (light blue to darker blue)
    const sky = new Konva.Rect({
      x: 0,
      y: 0,
      width: 800,
      height: 300,
      fillLinearGradientStartPoint: { x: 0, y: 0 },
      fillLinearGradientEndPoint: { x: 0, y: 300 },
      fillLinearGradientColorStops: [
        0,
        "#87CEEB", // Sky blue at top
        1,
        "#4A90E2", // Darker blue at bottom
      ],
    });
    this.backgroundLayer.add(sky);

    // Ocean (darker blue)
    const ocean = new Konva.Rect({
      x: 0,
      y: 300,
      width: 800,
      height: 300,
      fillLinearGradientStartPoint: { x: 0, y: 300 },
      fillLinearGradientEndPoint: { x: 0, y: 600 },
      fillLinearGradientColorStops: [
        0,
        "#0077BE", // Ocean blue
        1,
        "#003D5C", // Deep ocean blue
      ],
    });
    this.backgroundLayer.add(ocean);

    // Add some clouds
    this.drawClouds();

    // Draw initial waves (these will be redrawn for animation)
    this.drawWaves();

    this.backgroundLayer.batchDraw();
  }

  /**
   * Draw fluffy clouds in the sky
   */
  private drawClouds(): void {
    // Cloud 1
    this.drawCloud(150, 80, 1.0);
    // Cloud 2
    this.drawCloud(500, 120, 0.8);
    // Cloud 3
    this.drawCloud(650, 60, 1.2);
  }

  /**
   * Draw a single cloud made of circles
   */
  private drawCloud(x: number, y: number, scale: number): void {
    const cloud = new Konva.Group({
      x: x,
      y: y,
      scaleX: scale,
      scaleY: scale,
      opacity: 0.7,
    });

    // Make a cloud out of overlapping circles
    const circles = [
      { x: 0, y: 0, radius: 20 },
      { x: 25, y: -5, radius: 25 },
      { x: 50, y: 0, radius: 20 },
      { x: 15, y: 10, radius: 18 },
      { x: 35, y: 12, radius: 18 },
    ];

    circles.forEach((c) => {
      const circle = new Konva.Circle({
        x: c.x,
        y: c.y,
        radius: c.radius,
        fill: "white",
      });
      cloud.add(circle);
    });

    this.backgroundLayer.add(cloud);
  }

  /**
   * Draw animated ocean waves
   *
   * EDUCATION: This is where the SINE FUNCTION creates the wave effect! 🌊
   *
   * The formula: y = amplitude * sin(frequency * x + phase)
   * - amplitude: How HIGH the waves are (bigger = taller waves)
   * - frequency: How MANY waves fit on screen (bigger = more waves)
   * - phase: Shifts the wave left/right (changes over time for animation!)
   */
  private drawWaves(): void {
    // Clear old waves
    const oldWaves = this.backgroundLayer.find(".wave");
    oldWaves.forEach((w) => w.destroy());

    // Draw multiple wave layers for depth
    this.drawWaveLayer(320, 15, 0.015, "rgba(255, 255, 255, 0.3)", 0);
    this.drawWaveLayer(350, 12, 0.02, "rgba(255, 255, 255, 0.2)", 0.5);
    this.drawWaveLayer(380, 10, 0.025, "rgba(255, 255, 255, 0.15)", 1);
  }

  /**
   * Draw a single wave layer using sine function
   */
  private drawWaveLayer(
    baseY: number,
    amplitude: number,
    frequency: number,
    color: string,
    phaseShift: number
  ): void {
    const points: number[] = [];

    // Create wave points using sine function
    for (let x = 0; x <= 800; x += 5) {
      const y =
        baseY +
        amplitude * Math.sin(frequency * x + this.model.waveTime + phaseShift);
      points.push(x, y);
    }

    // Close the shape (go to bottom and back)
    points.push(800, 600);
    points.push(0, 600);

    const wave = new Konva.Line({
      points: points,
      fill: color,
      closed: true,
      name: "wave", // Name it so we can find and remove it later
    });

    this.backgroundLayer.add(wave);
  }

  /**
   * Load ship images from public folder
   */
  private loadShipImages(): void {
    // Load player ship (will use the color from customization)
    const playerImageObj = new Image();
    playerImageObj.onload = () => {
      this.playerShipImage = new Konva.Image({
        image: playerImageObj,
        x: 0,
        y: 0,
        width: 100,
        height: 100,
      });
      this.updateBoats();
    };
    // Default to white ship for now (we'll update this based on player choice)
    playerImageObj.src = "/ship(1).png";

    // Load enemy ship (dark pirate ship)
    const enemyImageObj = new Image();
    enemyImageObj.onload = () => {
      this.enemyShipImage = new Konva.Image({
        image: enemyImageObj,
        x: 0,
        y: 0,
        width: 120,
        height: 120,
      });
      this.updateBoats();
    };
    // Enemy gets a different colored ship
    enemyImageObj.src = "/ship(1).png"; // You can change this to a darker ship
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

      // Add skull flag above enemy ship
      const flag = new Konva.Text({
        x: 40,
        y: -30,
        text: "☠️",
        fontSize: 30,
      });
      enemyGroup.add(flag);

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
