import { FirstGameModel } from "./FirstGameModel";
import { FirstGameView } from "./FirstGameView";
import { HUDModel } from "../HUD/HUDModel";
import { HUDController } from "../HUD/HUDController";

/**
 * FirstGameController - The Boss of the Game
 *
 * This connects the Model (data) and View (visuals) together.
 * It handles:
 * - Game loop (animation frame by frame)
 * - User interactions (keyboard, mouse clicks)
 * - Game flow (intro → playing → game over)
 * - Communication between Model and View
 * - HUD updates (health, objective)
 *
 * EDUCATION: The Controller is like a movie director!
 * - It tells the actors (Model and View) what to do
 * - It makes sure everything happens at the right time
 * - It responds to events (player presses a key, time passes)
 */
export class FirstGameController {
  private model: FirstGameModel;
  private view: FirstGameView;
  private hudModel: HUDModel;
  private hudController: HUDController;
  private animationFrameId: number | null = null;
  private canvas?: HTMLCanvasElement;
  private button?: HTMLButtonElement;

  /**
   * Constructor - Set up the game
   * Supports both HTMLDivElement (container) and HTMLCanvasElement for backward compatibility
   *
   * @param containerOrCanvas - The HTML div/canvas where we'll create the Konva stage
   * @param playerData - Data from character customization (name, ship color)
   */
  constructor(
    containerOrCanvas: HTMLDivElement | HTMLCanvasElement,
    playerData?: { name: string; shipColor: string }
  ) {
    // Create the Model (data storage)
    this.model = new FirstGameModel();

    // If player customization data is provided, use it!
    if (playerData) {
      this.model.playerName = playerData.name || "Captain";
      this.model.playerShipColor = playerData.shipColor || "white";
    }

    // Support both canvas and container for backward compatibility
    let container: HTMLDivElement;
    if (containerOrCanvas instanceof HTMLCanvasElement) {
      this.canvas = containerOrCanvas;
      // If canvas is passed, use its parent or create a wrapper div
      container =
        (containerOrCanvas.parentElement as HTMLDivElement) ||
        document.createElement("div");
    } else {
      container = containerOrCanvas;
    }

    // Create the View (visual display)
    this.view = new FirstGameView(container, this.model);

    // Apply player's ship color
    this.view.setPlayerShipColor(this.model.playerShipColor);

    // 🎯 Create the HUD!
    this.hudModel = new HUDModel();
    this.hudModel.setCurrentGame("firstGame"); // Set game to FirstGame mode
    this.hudModel.resetPlayerHealth();
    this.hudModel.resetEnemyHealth();

    // Get the HUD layer from the view and create HUD controller
    const hudLayer = this.view.getHUDLayer();
    this.hudController = new HUDController(hudLayer, this.hudModel);

    // Initial HUD update
    this.hudController.update();

    // Set up event listeners
    this.setupEventListeners();
  }

  /**
   * Start the game!
   * This kicks off the animation loop
   */
  public start(): void {
    console.log("🏴‍☠️ Starting Pirate Battle!");
    console.log(`Captain ${this.model.playerName} is ready to sail!`);

    // Start the game loop
    this.gameLoop();
  }

  /**
   * The Game Loop - The Heart of the Game!
   *
   * EDUCATION: This is called 60 times per second (60 FPS)!
   * - It updates the model (move boats, animate waves)
   * - It tells the view to redraw everything
   * - It checks game state (intro, playing, game over)
   * - Then it calls itself again for the next frame
   *
   * This is how we create smooth animations!
   */
  private gameLoop = (): void => {
    // Update wave animation
    this.model.updateWaveTime();

    // Handle different game states
    switch (this.model.gameState) {
      case "intro":
        this.handleIntro();
        break;
      case "playing":
        this.handlePlaying();
        break;
      case "gameOver":
        this.handleGameOver();
        break;
    }

    // Render the updated state
    this.view.render();

    // Schedule next frame (this creates the loop!)
    // requestAnimationFrame runs our function again before the next repaint
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  /**
   * Handle the intro animation
   * Both ships sail in from opposite sides
   */
  private handleIntro(): void {
    // Move player ship from left
    this.model.movePlayerForward(2);

    // Move enemy ship from right
    this.model.moveEnemyForward(1.5);

    // Check if intro is complete
    if (this.model.checkIntroComplete()) {
      console.log("⚔️ Intro complete! Battle begins!");
      this.showInstructionsPopup();
    }
  }

  // Show instructions popup after intro animation
  private showInstructionsPopup(): void {
    // Only allow one overlay at a time
    if ((this as any)._instructionsOverlay) return;
    const stage = this.view.getStage();
    const layer = new (window as any).Konva.Layer();
    // Dim background
    const bg = new (window as any).Konva.Rect({
      x: 0, y: 0, width: stage.width(), height: stage.height(),
      fill: 'rgba(0,0,0,0.7)',
      listening: true
    });
    // Main box
    const boxW = 480, boxH = 240;
    const box = new (window as any).Konva.Rect({
      x: (stage.width() - boxW) / 2,
      y: (stage.height() - boxH) / 2,
      width: boxW,
      height: boxH,
      fill: '#222',
      cornerRadius: 18,
      shadowColor: '#000',
      shadowBlur: 24,
      shadowOffset: { x: 0, y: 8 },
      opacity: 1,
      listening: true,
    });
    // Title
    const title = new (window as any).Konva.Text({
      x: (stage.width() - boxW) / 2,
      y: (stage.height() - boxH) / 2 + 32,
      width: boxW,
      text: 'Battle Instructions',
      fontSize: 32,
      fontFamily: 'Pirata One, Arial',
      fill: '#ffd700',
      align: 'center',
      listening: false,
    });
    // Instructions
    const instr = new (window as any).Konva.Text({
      x: (stage.width() - boxW) / 2 + 24,
      y: (stage.height() - boxH) / 2 + 80,
      width: boxW - 48,
      text: 'To defeat the enemy, please match the line and shoot!',
      fontSize: 20,
      fontFamily: 'Arial',
      fill: '#fff',
      align: 'center',
      listening: false,
    });
    // Button
    const btnW = 180, btnH = 48;
    const btn = new (window as any).Konva.Rect({
      x: (stage.width() - btnW) / 2,
      y: (stage.height() - boxH) / 2 + boxH - btnH,
      width: btnW,
      height: btnH,
      fill: '#ffd700',
      cornerRadius: 10,
      shadowColor: '#000',
      shadowBlur: 8,
      shadowOffset: { x: 0, y: 2 },
      opacity: 1,
      listening: true,
    });
    const btnText = new (window as any).Konva.Text({
      x: (stage.width() - btnW) / 2,
      y: (stage.height() - boxH) / 2 + boxH - btnH - 5,
      width: btnW,
      height: btnH,
      text: 'Continue',
      fontSize: 22,
      fontFamily: 'Pirata One, Arial',
      fill: '#222',
      align: 'center',
      verticalAlign: 'middle',
      listening: false,
    });
    // Button interactivity
    btn.on('mouseenter', () => { btn.fill('#ffe066'); layer.draw(); });
    btn.on('mouseleave', () => { btn.fill('#ffd700'); layer.draw(); });
    btn.on('click tap', () => {
      stage.container().style.cursor = '';
      layer.destroy();
      (this as any)._instructionsOverlay = null;
      this.hudController.setObjective(
        "Battle has begun! Solve equations to fire cannons!"
      );
      this.model.gameState = "playing";
    });
    // Cursor change
    btn.on('mouseover', () => { stage.container().style.cursor = 'pointer'; });
    btn.on('mouseout', () => { stage.container().style.cursor = ''; });
    // Add to layer
    layer.add(bg);
    layer.add(box);
    layer.add(title);
    layer.add(instr);
    layer.add(btn);
    layer.add(btnText);
    stage.add(layer);
    layer.moveToTop();
    (this as any)._instructionsOverlay = layer;
  }

  /**
   * Handle the main gameplay
   * This is where battle mechanics will go!
   */
  private handlePlaying(): void {
    // TODO: This is where you'll add:
    // - Equation generation
    // - Cannon firing
    // - Hit detection
    // - Scoring

    // Sync model health with HUD model
    this.syncHealthWithHUD();

    // For now, boats just bob on the waves
    // (The wave motion is handled automatically in the model/view)
  }

  /**
   * Sync game model health with HUD model
   * This keeps the HUD hearts/skulls updated!
   */
  private syncHealthWithHUD(): void {
    // Check if player or enemy health changed and update HUD
    if (this.hudModel.getPlayerHealth() !== this.model.playerHealth) {
      // Update HUD to match game model
      const healthDiff =
        this.hudModel.getPlayerHealth() - this.model.playerHealth;
      for (let i = 0; i < healthDiff; i++) {
        this.hudModel.damagePlayer();
      }
      this.hudController.update();
    }

    if (this.hudModel.getEnemyHealth() !== this.model.enemyHealth) {
      const healthDiff =
        this.hudModel.getEnemyHealth() - this.model.enemyHealth;
      for (let i = 0; i < healthDiff; i++) {
        this.hudModel.damageEnemy();
      }
      this.hudController.update();
    }
  }

  /**
   * Handle game over state
   */
  private handleGameOver(): void {
    // Stop the game loop
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    // Update HUD objective
    if (this.model.playerHealth === 0) {
      this.hudController.setObjective("💀 Defeated! The enemy wins...");
    } else if (this.model.enemyHealth === 0) {
      this.hudController.setObjective("🎉 Victory! You defeated the enemy!");
    }

    // TODO: Show game over screen
    console.log("💀 Game Over!");
  }

  /**
   * Set up keyboard and mouse event listeners
   *
   * EDUCATION: Event listeners let us respond to user input!
   * - 'keydown' = when player presses a key
   * - 'click' = when player clicks the mouse
   */
  private setupEventListeners(): void {
    // Listen for keyboard input
    window.addEventListener("keydown", this.handleKeyPress);

    // Listen for clicks on the Konva stage
    const stage = this.view.getStage();
    stage.on("click", this.handleClick);
  }

  /**
   * Handle keyboard input
   */
  private handleKeyPress = (e: KeyboardEvent): void => {
    // Only respond during gameplay
    if (this.model.gameState !== "playing") return;

    switch (e.key) {
      case " ":
        console.log("🔥 Spacebar pressed - Fire cannon!");
        // TODO: Fire cannon
        break;
      case "Enter":
        console.log("✅ Enter pressed - Submit answer");
        // TODO: Submit answer
        break;
    }
  };

  /**
   * Handle mouse clicks
   *
   * EDUCATION: We check WHERE the user clicked to determine what action to take!
   * - Click on enemy ship = Attack enemy (test damage)
   * - Click on your ship = Test player taking damage
   * - Later: Click on buttons, answer options, etc.
   */
  private handleClick = (): void => {
    // Only respond during gameplay (allow clicks during intro for testing)
    if (this.model.gameState === "gameOver") return;

    const pointerPos = this.view.getStage().getPointerPosition();

    if (!pointerPos) return;

    console.log(`🖱️ Clicked at (${pointerPos.x}, ${pointerPos.y})`);

    // Check if clicked on enemy ship (top-right area)
    if (this.isClickOnEnemy(pointerPos)) {
      console.log("💥 Hit the enemy ship!");
      this.model.damageEnemy();
      this.hudController.update();

      // Visual feedback
      this.view.showHitEffect(
        this.model.enemyX + 60,
        this.model.enemyY + 60,
        true
      );

      if (this.model.enemyHealth === 0) {
        console.log("🎉 Enemy defeated!");
      }
    }
    // Check if clicked on player ship (for testing)
    else if (this.isClickOnPlayer(pointerPos)) {
      console.log("😱 Your ship took damage!");
      this.model.damagePlayer();
      this.hudController.update();

      // Visual feedback
      this.view.showHitEffect(
        this.model.playerX + 50,
        this.model.playerY + 50,
        false
      );

      if (this.model.playerHealth === 0) {
        console.log("💀 You were defeated!");
      }
    }
    // General click (might be on UI elements later)
    else {
      console.log("📍 Clicked on water/sky");
      // TODO: Handle UI button clicks, answer selections, etc.
    }
  };

  /**
   * Check if click position is on the enemy ship
   */
  private isClickOnEnemy(pos: { x: number; y: number }): boolean {
    const enemyBounds = {
      x: this.model.enemyX,
      y: this.model.enemyY,
      width: 120,
      height: 120,
    };

    return (
      pos.x >= enemyBounds.x &&
      pos.x <= enemyBounds.x + enemyBounds.width &&
      pos.y >= enemyBounds.y &&
      pos.y <= enemyBounds.y + enemyBounds.height
    );
  }

  /**
   * Check if click position is on the player ship
   */
  private isClickOnPlayer(pos: { x: number; y: number }): boolean {
    const playerBounds = {
      x: this.model.playerX,
      y: this.model.playerY,
      width: 100,
      height: 100,
    };

    return (
      pos.x >= playerBounds.x &&
      pos.x <= playerBounds.x + playerBounds.width &&
      pos.y >= playerBounds.y &&
      pos.y <= playerBounds.y + playerBounds.height
    );
  }

  /**
   * Simplified draw method for backward compatibility
   * Alias to start() for simpler usage
   */
  public draw(): void {
    this.start();
  }

  /**
   * Submit an answer to a question/equation
   * @param answer - The player's answer as a string
   */
  public submitAnswer(answer: string): void {
    // Check answer using model (if implemented)
    (this.model as any).checkAnswer?.(answer);

    // Show feedback using view (if implemented)
    const feedbackState = (this.model as any).getFeedbackState?.();
    if (feedbackState) {
      (this.view as any).showFeedback?.(feedbackState);
    }
  }
  /**
   * Create a navigation button to go to the second game
   * This is useful for testing or transitioning between game levels
   */
  public makeNavButton(): void {
    if (!this.canvas) {
      console.warn("Canvas not available for nav button");
      return;
    }

    const parent = this.canvas.parentElement ?? document.body;

    if (!parent.style.position) {
      parent.style.position = "relative";
    }

    const btn = document.createElement("button");
    btn.innerText = "Go to Second Game";
    Object.assign(btn.style, {
      position: "absolute",
      right: "16px",
      bottom: "16px",
      padding: "10px 14px",
      borderRadius: "10px",
      background: "#ffd166",
      fontWeight: "600",
      cursor: "pointer",
      zIndex: "500",
    });

    btn.addEventListener("click", () => {
      this.goToSecondGame();
    });

    parent.appendChild(btn);
    this.button = btn;
  }

  /**
   * Navigate to the second game
   * Cleans up current game and loads the next one
   */
  public goToSecondGame(): void {
    // Remove first game button + clear view
    this.button?.remove();
    (this.view as any).clear?.();

    // Import SecondGameController dynamically to avoid circular dependencies
    // Note: You'll need to implement SecondGameController
    if (this.canvas) {
      import("../SecondGame/SecondGameController")
        .then(({ SecondGameController }) => {
          const second = new (SecondGameController as any)(this.canvas);
          (second as any).start?.();
        })
        .catch((err) => {
          console.error("Failed to load SecondGameController:", err);
        });
    }
  }

  /**
   * Clean up when leaving the game
   * IMPORTANT: Always clean up to prevent memory leaks!
   */
  public destroy(): void {
    // Stop the game loop
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    // Remove event listeners
    window.removeEventListener("keydown", this.handleKeyPress);

    // Remove nav button if exists
    this.button?.remove();

    // Destroy the HUD
    this.hudController.destroy();

    // Destroy the view
    this.view.destroy();

    console.log("🧹 Game cleaned up");
  }
}
