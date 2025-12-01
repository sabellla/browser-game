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
  private deckGroup: Konva.Group | null = null;
  private isDeckView: boolean = false;
  // Konva cannon elements (created when deck view is shown)
  private cannonGroup: Konva.Group | null = null;
  private cannonBarrel: Konva.Rect | null = null;

  // Ship images (we'll load these)
  private playerShipImage: Konva.Image | null = null;
  private enemyShipImage: Konva.Image | null = null;

  // 🎨 Coworker's simplified canvas API
  private canvas?: HTMLCanvasElement;
  private ctx?: CanvasRenderingContext2D;

  /**
   * Constructor - Set up the Konva Stage and Layers
   *
   * Think of it like this:
   * - Stage = The entire canvas/art board
   * - Layers = Transparent sheets we draw on (stacked on top of each other)
   * - We use multiple layers so we can update boats without redrawing the ocean!
   *
   * Also supports coworker's simplified canvas-only API.
   */
  constructor(
    container: HTMLDivElement | HTMLCanvasElement,
    model: FirstGameModel
  ) {
    this.model = model;

    // Support both Konva (HTMLDivElement) and plain canvas (HTMLCanvasElement)
    if (container instanceof HTMLCanvasElement) {
      // Coworker's simplified canvas API
      this.canvas = container;
      this.ctx = container.getContext("2d")!;
      // Create a minimal Konva stage for compatibility
      const wrapper = document.createElement("div");
      document.body.appendChild(wrapper);
      this.stage = new Konva.Stage({
        container: wrapper,
        width: 800,
        height: 600,
      });
      this.backgroundLayer = new Konva.Layer();
      this.boatLayer = new Konva.Layer();
      this.hudLayer = new Konva.Layer();
      this.stage.add(this.backgroundLayer);
      this.stage.add(this.boatLayer);
      this.stage.add(this.hudLayer);
      return;
    }

    // Original Konva-based implementation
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

  /** Create and show a Konva "inside deck" overlay (player's deck interior) */
  public showDeckView(): void {
    if (this.deckGroup) return; // already shown

    const stageWidth = this.stage.width();
    const stageHeight = this.stage.height();

    const group = new Konva.Group({ name: "deckOverlay" });

    // We'll create an opaque overlay around a transparent "window" so the
    // Konva-drawn sea and pirate ship remain visible through the opening.
    const windowX = 40; // window left edge
    const windowY = 40; // window top edge
    const windowW = Math.min(420, stageWidth - 160);
    const windowH = Math.min(stageHeight - 260, 360);

    // Top overlay
    const topRect = new Konva.Rect({
      x: 0,
      y: 0,
      width: stageWidth,
      height: windowY,
      fill: "rgba(0,0,0,0.16)",
    });
    group.add(topRect);
    // Left overlay
    const leftRect = new Konva.Rect({
      x: 0,
      y: windowY,
      width: windowX,
      height: windowH,
      fill: "rgba(0,0,0,0.16)",
    });
    group.add(leftRect);
    // Right overlay
    const rightRect = new Konva.Rect({
      x: windowX + windowW,
      y: windowY,
      width: stageWidth - (windowX + windowW),
      height: windowH,
      fill: "rgba(0,0,0,0.16)",
    });
    group.add(rightRect);
    // Bottom overlay above the sea (but leave room for deck itself)
    const bottomOverlayHeight = 120;
    const bottomRect = new Konva.Rect({
      x: 0,
      y: windowY + windowH,
      width: stageWidth,
      height: stageHeight - (windowY + windowH) - bottomOverlayHeight,
      fill: "rgba(0,0,0,0.12)",
    });
    group.add(bottomRect);

    // Wood deck at very bottom (visible foreground)
    const deckY = stageHeight - 160;
    const deck = new Konva.Rect({
      x: 0,
      y: deckY,
      width: stageWidth,
      height: 160,
      fillLinearGradientStartPoint: { x: 0, y: deckY },
      fillLinearGradientEndPoint: { x: 0, y: stageHeight },
      fillLinearGradientColorStops: [0, "#8b5a2b", 1, "#6b4020"],
      opacity: 0.98,
      cornerRadius: 6,
    });
    group.add(deck);

    // Plank lines on deck
    const plankCount = Math.floor(stageWidth / 60);
    for (let i = 0; i < plankCount; i++) {
      const x = i * 60;
      const plank = new Konva.Rect({
        x,
        y: deckY,
        width: 6,
        height: 160,
        fill: "rgba(0,0,0,0.06)",
        opacity: 0.9,
      });
      group.add(plank);
    }

    // Railing in front (on top of deck)
    const rail = new Konva.Rect({
      x: 0,
      y: deckY - 60,
      width: stageWidth,
      height: 18,
      fill: "#5a3f2a",
      opacity: 0.95,
    });
    group.add(rail);

    // Decorative posts
    for (let px = 30; px < stageWidth; px += 120) {
      const post = new Konva.Circle({
        x: px,
        y: deckY - 50,
        radius: 8,
        fill: "#3b2a20",
      });
      group.add(post);
    }

    // Add group above boats (hudLayer sits on top)
    this.hudLayer.add(group);
    this.hudLayer.batchDraw();
    this.deckGroup = group;
    this.isDeckView = true;

    // Create Konva cannon on deck so it's visible immediately when deck view opens
    if (!this.cannonGroup) {
      const stageH = this.stage.height();
      // Place cannon on the LEFT side of the deck (opposite the Shoot button)
      const cg = new Konva.Group({ x: 160, y: stageH - 120 });
      // soft marker so we can visually confirm cannon origin during debugging
      const marker = new Konva.Circle({
        x: 0,
        y: 0,
        radius: 28,
        fill: "rgba(255,215,0,0.08)",
        stroke: "rgba(255,215,0,0.6)",
        strokeWidth: 2,
      });
      const base = new Konva.Circle({
        x: 0,
        y: 0,
        radius: 22,
        fill: "#666",
        stroke: "#ffffff",
        strokeWidth: 2,
      });
      // barrel positioned above base; set offset so rotation pivots at base center
      const barrel = new Konva.Rect({
        x: -10,
        y: -36,
        width: 20,
        height: 48,
        fill: "#555",
        cornerRadius: 4,
        stroke: "#eee",
        strokeWidth: 1,
      });
      // pivot the barrel so rotation looks natural
      barrel.offsetY(18);
      cg.add(marker);
      cg.add(base);
      cg.add(barrel);
      // ensure cannon is on top of the deck visuals
      this.hudLayer.add(cg);
      this.cannonGroup = cg;
      this.cannonBarrel = barrel;
      // bring to top explicitly
      cg.moveToTop();
      this.hudLayer.batchDraw();
    }
  }

  /** Hide and remove the deck overlay */
  public hideDeckView(): void {
    if (!this.deckGroup) return;
    this.deckGroup.destroy();
    this.deckGroup = null;
    this.isDeckView = false;
    this.hudLayer.batchDraw();
  }

  /**
   * 🎨 Coworker's simplified clear method
   * Clears both the canvas (if used) and Konva layers
   */
  clear(): void {
    if (this.canvas && this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    // Also clear Konva layers for compatibility
    this.boatLayer.destroyChildren();
    this.boatLayer.batchDraw();
  }

  /**
   * 🎨 Coworker's simplified draw method
   * Renders a basic placeholder screen with plain canvas
   */
  draw(): void {
    if (!this.canvas || !this.ctx) {
      console.warn(
        "draw() called but canvas/ctx not available. Use Konva methods instead."
      );
      return;
    }

    // Clear and draw a simple placeholder screen
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = "#0b3d91";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "#fff";
    this.ctx.font = 'bold 40px "Pirata One"';
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      "First Game Screen",
      this.canvas.width / 2,
      this.canvas.height / 2
    );

    this.ctx.font = '18px "Pirata One"';
    this.ctx.fillText(
      "TODO: implement gameplay",
      this.canvas.width / 2,
      this.canvas.height / 2 + 40
    );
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

    // Load enemy ship (use ship(2).png)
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
    // Enemy gets ship(2).png
    enemyImageObj.src = "/ship(2).png";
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

    if (!this.isDeckView && this.playerShipImage) {
      // Calculate wave bobbing for player ship
      const playerWaveOffset = this.model.getWaveOffset(this.model.playerX, 8);

      // Create a group for the player ship (so we can add name label later)
      // shift the player ship slightly to the right for better visibility
      const playerGroup = new Konva.Group({
        x: this.model.playerX + 60,
        y: this.model.playerY + playerWaveOffset,
      });

      // Clone the ship image and add to group
      const playerShip = this.playerShipImage.clone();
      playerShip.x(0);
      playerShip.y(0);
      playerGroup.add(playerShip);

      // Add player name label above ship (hide when inside deck view)
      if (!this.isDeckView) {
        const nameLabel = new Konva.Text({
          x: -20,
          y: -30,
          text: this.model.playerName,
          fontSize: 16,
          fontFamily: "Pirata One",
          fill: "white",
          stroke: "black",
          strokeWidth: 1,
        });
        playerGroup.add(nameLabel);
      }

      this.boatLayer.add(playerGroup);
    } else if (!this.isDeckView) {
      // Fallback: draw a simple placeholder ship so it never disappears
      const playerFallback = new Konva.Group({
        x: this.model.playerX + 60,
        y: this.model.playerY,
      });
      const hull = new Konva.Rect({
        x: -40,
        y: -10,
        width: 80,
        height: 24,
        fill: "#8b5a2b",
        cornerRadius: 6,
      });
      const mast = new Konva.Rect({
        x: -4,
        y: -44,
        width: 8,
        height: 40,
        fill: "#654321",
      });
      const sail = new Konva.Path({
        data: "M 6 -38 C 30 -30 30 -6 6 -4 Z",
        fill: "#fff",
        scaleX: 0.9,
        scaleY: 0.9,
      });
      playerFallback.add(hull);
      playerFallback.add(mast);
      playerFallback.add(sail);
      this.boatLayer.add(playerFallback);
    }

    if (this.enemyShipImage) {
      // Calculate wave bobbing for enemy ship (different phase)
      const enemyWaveOffset = this.model.getWaveOffset(
        this.model.enemyX + 100,
        6
      );

      // Create enemy ship group
      // shift enemy more to the right so it appears closer to the deck window
      const enemyGroup = new Konva.Group({
        x: this.model.enemyX + 120,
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
    } else {
      // Fallback enemy ship (mirrored)
      const enemyFallback = new Konva.Group({
        x: this.model.enemyX + 120,
        y: this.model.enemyY,
      });
      const hullE = new Konva.Rect({
        x: -40,
        y: -10,
        width: 80,
        height: 24,
        fill: "#5a3f2a",
        cornerRadius: 6,
      });
      const mastE = new Konva.Rect({
        x: -4,
        y: -44,
        width: 8,
        height: 40,
        fill: "#3b2a20",
      });
      const sailE = new Konva.Path({
        data: "M -6 -38 C -30 -30 -30 -6 -6 -4 Z",
        fill: "#ddd",
        scaleX: 0.9,
        scaleY: 0.9,
      });
      enemyFallback.add(hullE);
      enemyFallback.add(mastE);
      enemyFallback.add(sailE);
      this.boatLayer.add(enemyFallback);
    }

    this.boatLayer.batchDraw();
  }

  /** Create/update the Konva cannon on the deck and optionally rotate it to match slope */
  public updateCannonRotation(slope: number, xShift = 0) {
    if (!this.isDeckView) return;
    if (!this.cannonGroup) return;

    // Compute a simple angle based on slope: aim left/up for positive slope
    const dx = -1 * (200 + xShift * 20); // shoot leftwards from deck
    const dy = slope * Math.abs(dx);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    // rotate barrel around its offset pivot
    this.cannonBarrel?.to({ rotation: angle, duration: 0.12 });
  }

  /** Animate a cannonball using Konva from deck to a target point in stage coordinates */
  public animateKonvaCannon(
    who: "player" | "enemy",
    tx: number,
    ty: number
  ): Promise<void> {
    return new Promise((resolve) => {
      if (!this.isDeckView) {
        resolve();
        return;
      }

      const stageH = this.stage.height();

      // If cannon group doesn't exist create it
      if (!this.cannonGroup) {
        // create cannon group near the bottom-right deck area
        // When animating and creating the cannon dynamically, place it on
        // the left side so it sits opposite the Shoot button on the right.
        const group = new Konva.Group({ x: 160, y: stageH - 120 });
        const base = new Konva.Circle({ x: 0, y: 0, radius: 18, fill: "#333" });
        const barrel = new Konva.Rect({
          x: -8,
          y: -30,
          width: 16,
          height: 40,
          fill: "#222",
          cornerRadius: 4,
        });
        group.add(base);
        group.add(barrel);
        this.hudLayer.add(group);
        this.cannonGroup = group;
        this.cannonBarrel = barrel;
      }

      // Compute canonical start/target positions
      const deckX = this.cannonGroup.x() ?? 160;
      const deckY = this.cannonGroup.y() ?? stageH - 120;
      const piratePos = this.getEnemyStagePosition();
      const pirateX = piratePos.x;
      const pirateY = piratePos.y;

      let startX: number;
      let startY: number;
      let targetX: number = tx;
      let targetY: number = ty;

      if (who === "player") {
        // Player always fires from the deck cannon toward the enemy target
        startX = deckX;
        startY = deckY;
      } else {
        // Enemy always fires from the pirate ship toward player's target (tx,ty)
        startX = pirateX;
        startY = pirateY;
      }

      const ball = new Konva.Circle({
        x: startX,
        y: startY,
        radius: 8,
        fill: "#111",
        zIndex: 1300,
      });
      this.hudLayer.add(ball);
      this.hudLayer.batchDraw();

      const dur = 0.8;
      const tween = new Konva.Tween({
        node: ball,
        duration: dur,
        x: targetX,
        y: targetY,
        onFinish: () => {
          // explosion
          const expl = new Konva.Circle({
            x: tx,
            y: ty,
            radius: 6,
            fill: who === "player" ? "orange" : "red",
            opacity: 0.95,
          });
          this.hudLayer.add(expl);
          const eTween = new Konva.Tween({
            node: expl,
            duration: 0.35,
            radius: 36,
            opacity: 0,
            onFinish: () => {
              expl.destroy();
            },
          });
          eTween.play();
          ball.destroy();
          this.hudLayer.batchDraw();
          resolve();
        },
      });

      tween.play();
    });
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
      fontFamily: "Pirata One",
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
   * Show feedback for answer submission (from coworker's implementation)
   * Displays "Correct!" or "Incorrect!" message on screen
   * Supports both canvas-based and Konva-based rendering
   */
  public showFeedback(feedbackState: "none" | "correct" | "incorrect"): void {
    if (feedbackState === "none") return;

    // 🎨 Coworker's simplified canvas approach
    if (this.canvas && this.ctx) {
      this.ctx.font = '18px "Pirata One"';
      this.ctx.textAlign = "center";

      if (feedbackState === "correct") {
        this.ctx.fillStyle = "#4dff88";
        this.ctx.fillText(
          "✅ Correct!",
          this.canvas.width / 2,
          this.canvas.height / 2 + 80
        );
      } else if (feedbackState === "incorrect") {
        this.ctx.fillStyle = "#ff4d4d";
        this.ctx.fillText(
          "❌ Try again!",
          this.canvas.width / 2,
          this.canvas.height / 2 + 80
        );
      }
      return;
    }

    // Original Konva-based approach with animations
    const feedbackText = new Konva.Text({
      x: 400,
      y: 250,
      text: feedbackState === "correct" ? "✅ Correct!" : "❌ Incorrect!",
      fontSize: 48,
      fontFamily: "Pirata One",
      fill: feedbackState === "correct" ? "#00FF00" : "#FF0000",
      stroke: feedbackState === "correct" ? "#008800" : "#880000",
      strokeWidth: 3,
      align: "center",
      offsetX: 100, // Center the text
      opacity: 1,
      shadowColor: "black",
      shadowBlur: 10,
      shadowOffset: { x: 2, y: 2 },
      shadowOpacity: 0.8,
    });

    this.boatLayer.add(feedbackText);
    this.boatLayer.draw();

    // Animate feedback: scale up, then fade out
    const feedbackAnim = new Konva.Tween({
      node: feedbackText,
      duration: 0.3,
      scaleX: 1.2,
      scaleY: 1.2,
      onFinish: () => {
        // After scale up, fade out
        const fadeAnim = new Konva.Tween({
          node: feedbackText,
          duration: 1,
          opacity: 0,
          delay: 0.5,
          onFinish: () => {
            feedbackText.destroy();
            this.boatLayer.draw();
          },
        });
        fadeAnim.play();
      },
    });

    feedbackAnim.play();
  }

  /**
   * Clean up when switching screens
   */
  public destroy(): void {
    this.stage.destroy();
  }

  /**
   * Return the enemy ship position in stage coordinates (center of ship)
   */
  public getEnemyStagePosition(): { x: number; y: number } {
    const x = this.model.enemyX + 120;
    const y =
      this.model.enemyY + this.model.getWaveOffset(this.model.enemyX + 100, 6);
    return { x, y };
  }

  /**
   * Return the player ship position in stage coordinates (center of ship)
   */
  public getPlayerStagePosition(): { x: number; y: number } {
    const x = this.model.playerX + 60;
    const y =
      this.model.playerY + this.model.getWaveOffset(this.model.playerX, 8);
    return { x, y };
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
