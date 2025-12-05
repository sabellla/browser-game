import { FirstGameModel } from "./FirstGameModel";
import { FirstGameView } from "./FirstGameView";
import { HUDModel } from "../HUD/HUDModel";
import { HUDController } from "../HUD/HUDController";
import { KonvaTransitionManager } from "../../effects/transitions/KonvaTransitionManager";
import { BattleScreen } from "../Battle/BattleScreen";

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
  private onComplete?: (result?: {
    success: boolean;
    islandId?: string;
  }) => void;
  private model: FirstGameModel;
  private view: FirstGameView;
  private hudModel: HUDModel;
  private hudController: HUDController;
  private animationFrameId: number | null = null;
  private canvas?: HTMLCanvasElement;
  private button?: HTMLButtonElement;
  private transitionManager: KonvaTransitionManager;
  private battleScreen: BattleScreen | null = null;
  private isTransitioning = false;
  // Timer id used to delay queuing the battle transition when intro finishes
  private pendingIntroTimer: number | null = null;
  private introDialogShown: boolean = false;
  private introDialogElement: HTMLDivElement | null = null;
  private battleAudio?: HTMLAudioElement;
  private islandId?: string;

  /**
   * Constructor - Set up the game
   * Supports both HTMLDivElement (container) and HTMLCanvasElement for backward compatibility
   *
   * @param containerOrCanvas - The HTML div/canvas where we'll create the Konva stage
   * @param playerData - Data from character customization (name, ship color)
   */
  constructor(
    containerOrCanvas: HTMLDivElement | HTMLCanvasElement,
    playerData?: { name: string; shipColor: string },
    onComplete?: (result?: { success: boolean; islandId?: string }) => void,
    islandId?: string
  ) {
    this.onComplete = onComplete;
    this.islandId = islandId;
    // Create the Model (data storage)
    this.model = new FirstGameModel();
    // Expose controller globally for BattleScreen access
    (window as any).firstGameController = this;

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

    // Set up transition manager to run wave curtain effects safely under the HUD bar
    this.transitionManager = new KonvaTransitionManager(
      this.view.getStage(),
      70
    );

    // Set up event listeners
    this.setupEventListeners();
    // Listen for graph updates (WASD / slope changes) so we can rotate the Konva cannon
    window.addEventListener("graph:update", (ev: Event) => {
      try {
        const detail = (ev as CustomEvent).detail as {
          slope: number;
          intercept: number;
          xShift: number;
        };
        (this.view as any).updateCannonRotation?.(detail.slope, detail.xShift);
      } catch {}
    });
  }

  /**
   * Start the game!
   * This kicks off the animation loop
   */
  public start(): void {
    console.log("🏴‍☠️ Starting Pirate Battle!");
    console.log(`Captain ${this.model.playerName} is ready to sail!`);
    console.log(
      `🚢 Initial state: ${this.model.gameState}, PlayerX: ${this.model.playerX}, EnemyX: ${this.model.enemyX}`
    );

    // Start the game loop
    this.gameLoop();
  }

  /**
   * The Game Loop - The Heart of the Game! ❤️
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
      case "transitioning":
        this.handleTransitioning();
        break;
      case "playing":
        this.handlePlaying();
        break;
      case "gameOver":
        this.handleGameOver();
        return; // Stop the game loop - don't schedule next frame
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
    // We'll move ships explicitly toward each other and clamp them when
    // they reach the intended meeting positions to avoid overshooting.
    const playerSpeed = -2; // move leftwards
    const enemySpeed = 1.5; // move rightwards

    const nextPlayerX = this.model.playerX + playerSpeed;
    const nextEnemyX = this.model.enemyX + enemySpeed;

    // Meeting coordinates (where they should stop and start the transition)
    const meetingPlayerX = 520;
    const meetingEnemyX = 140;

    // Debug: log first frame of intro
    if (this.model.playerX === 920 && this.model.enemyX === -120) {
      console.log(
        `🎬 Starting intro animation! PlayerX: ${this.model.playerX}, EnemyX: ${this.model.enemyX}`
      );
    }

    // If the next positions would cross or reach the meeting area, clamp them
    if (
      nextPlayerX <= meetingPlayerX ||
      nextEnemyX >= meetingEnemyX ||
      nextPlayerX <= nextEnemyX
    ) {
      // Lock ships into battle positions
      this.model.playerX = meetingPlayerX;
      this.model.enemyX = meetingEnemyX;
      this.model.storeBattlePositions();
      console.log(
        `⚓ Ships reached battle positions! PlayerX: ${this.model.playerX}, EnemyX: ${this.model.enemyX}`
      );
      // Make sure the view updates immediately
      try {
        this.view.updateBoats();
      } catch {}

      // Show an introductory dialog explaining the situation and rules.
      if (!this.introDialogShown) {
        this.showIntroDialog(
          [
            "ARRRR! We have found a pirate ship!",
            "Prepare to engage — solve equations on the graph to fire cannons.",
            "Controls: WASD to move your line, Arrow keys to adjust slope. Match the target line, then press Shoot.",
          ],
          4000,
          () => {
            if (!this.isTransitioning) this.beginBattleTransition();
          }
        );
      }
    } else {
      // Normal per-frame motion toward each other
      this.model.playerX = nextPlayerX;
      this.model.enemyX = nextEnemyX;
      // If a timer was scheduled previously but they moved apart again, clear it
      if (this.pendingIntroTimer !== null) {
        clearTimeout(this.pendingIntroTimer);
        this.pendingIntroTimer = null;
      }
    }
  }

  /**
   * Show a simple modal dialog overlay with lines of text and a Continue button.
   * auto-advances after `autoMs` milliseconds if provided.
   */
  private showIntroDialog(
    lines: string[],
    autoMs: number,
    onComplete: () => void
  ) {
    this.introDialogShown = true;
    const overlay = document.createElement("div");
    Object.assign(overlay.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "100%",
      height: "100%",
      background: "rgba(0,0,0,0.45)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: "2000",
      pointerEvents: "auto",
    } as CSSStyleDeclaration);

    const box = document.createElement("div");
    Object.assign(box.style, {
      width: "640px",
      maxWidth: "90%",
      background: "#111",
      color: "#fff",
      padding: "20px",
      borderRadius: "10px",
      boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
      fontFamily: "Pirata One, serif",
      textAlign: "center",
    } as CSSStyleDeclaration);

    lines.forEach((l) => {
      const p = document.createElement("p");
      p.textContent = l;
      Object.assign(p.style, {
        margin: "8px 0",
        fontSize: "18px",
      } as CSSStyleDeclaration);
      box.appendChild(p);
    });

    const btn = document.createElement("button");
    btn.textContent = "Continue";
    Object.assign(btn.style, {
      marginTop: "12px",
      padding: "8px 14px",
      borderRadius: "8px",
      border: "none",
      background: "#37b24d",
      color: "white",
      fontWeight: "700",
      cursor: "pointer",
    } as CSSStyleDeclaration);

    let timerId: number | null = null;
    const finish = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (overlay.parentElement) overlay.parentElement.removeChild(overlay);
      this.introDialogElement = null;
      onComplete();
    };

    btn.addEventListener("click", finish);
    box.appendChild(btn);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    this.introDialogElement = overlay;

    if (autoMs && autoMs > 0) {
      timerId = window.setTimeout(() => finish(), autoMs);
      this.pendingIntroTimer = timerId;
    }
  }

  private handleTransitioning(): void {
    // Keep ships locked together while the transition plays
    this.model.alignShipsForBattle();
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
      // Check for player defeat
      if (this.model.playerHealth <= 0 && this.model.gameState !== "gameOver") {
        this.model.setGameState("gameOver");
      }
    }

    if (this.hudModel.getEnemyHealth() !== this.model.enemyHealth) {
      const healthDiff =
        this.hudModel.getEnemyHealth() - this.model.enemyHealth;
      for (let i = 0; i < healthDiff; i++) {
        this.hudModel.damageEnemy();
      }
      this.hudController.update();
      // Check for enemy defeat
      if (this.model.enemyHealth <= 0 && this.model.gameState !== "gameOver") {
        this.model.setGameState("gameOver");
      }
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
      // Show failure message and notify completion handler
      this.showDefeatMessage();
    } else if (this.model.enemyHealth === 0) {
      this.hudController.setObjective("🎉 Victory! You defeated the enemy!");
      // Call completion with success
      if (this.onComplete) {
        this.onComplete({ success: true, islandId: this.islandId });
      }
    }

    console.log("💀 Game Over!");
  }

  /**
   * Show defeat message and return to overworld after delay
   */
  private showDefeatMessage(): void {
    // Call onComplete immediately to return to overworld
    if (this.onComplete) {
      this.onComplete({ success: false, islandId: this.islandId });
    }

    // After a brief delay (let overworld load), show the defeat overlay
    setTimeout(() => {
      // Remove any existing defeat message first
      const existingMessage = document.getElementById("defeat-message");
      if (existingMessage && existingMessage.parentElement) {
        existingMessage.parentElement.removeChild(existingMessage);
      }

      // Create overlay on top of overworld
      const overlay = document.createElement("div");
      overlay.id = "defeat-message";
      overlay.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #2d1b1b 0%, #1a0000 100%);
        color: #ff6b6b;
        padding: 20px 40px;
        border-radius: 12px;
        border: 3px solid #ff3838;
        font-family: 'Pirata One', serif;
        font-size: 24px;
        text-align: center;
        box-shadow: 0 8px 24px rgba(255, 56, 56, 0.6);
        z-index: 999999;
        opacity: 1;
        transition: opacity 0.3s ease-out;
      `;
      overlay.textContent = "⚔️ Defeated! Try again.";

      document.body.appendChild(overlay);

      // Remove message after 1.5 seconds
      setTimeout(() => {
        overlay.style.opacity = "0";
        setTimeout(() => {
          if (overlay.parentElement) {
            overlay.parentElement.removeChild(overlay);
          }
        }, 300);
      }, 1500);
    }, 100);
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
      try {
        const enemyPos = (this.view as any).getEnemyStagePosition?.();
        if (enemyPos) this.view.showHitEffect(enemyPos.x, enemyPos.y, true);
        else
          this.view.showHitEffect(
            this.model.enemyX + 180,
            this.model.enemyY + 60,
            true
          );
      } catch {
        this.view.showHitEffect(
          this.model.enemyX + 180,
          this.model.enemyY + 60,
          true
        );
      }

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
      try {
        const playerPos = (this.view as any).getPlayerStagePosition?.();
        if (playerPos) this.view.showHitEffect(playerPos.x, playerPos.y, false);
        else
          this.view.showHitEffect(
            this.model.playerX + 50,
            this.model.playerY + 50,
            false
          );
      } catch {
        this.view.showHitEffect(
          this.model.playerX + 50,
          this.model.playerY + 50,
          false
        );
      }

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
    // account for view's right-shift when rendering enemy (+120)
    const enemyBounds = {
      x: this.model.enemyX + 120,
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
    // account for view's right-shift of player ship (+60)
    const playerBounds = {
      x: this.model.playerX + 60,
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
    // Trigger battle responses: incorrect submissions cause enemy to fire.
    if (feedbackState === "incorrect") {
      this.battleScreen?.enemyFire?.();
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

    this.battleScreen?.destroy();
    this.battleScreen = null;
    // hide deck overlay if present
    try {
      (this.view as any).hideDeckView?.();
    } catch {}
    // Clear any pending intro timer to avoid starting transition after destroy
    if (this.pendingIntroTimer !== null) {
      clearTimeout(this.pendingIntroTimer);
      this.pendingIntroTimer = null;
    }
    // Remove intro dialog if present
    if (this.introDialogElement) {
      try {
        if (this.introDialogElement.parentElement)
          this.introDialogElement.parentElement.removeChild(
            this.introDialogElement
          );
      } catch {}
      this.introDialogElement = null;
    }
    if (this.battleAudio) {
      this.battleAudio.pause();
      this.battleAudio = undefined;
    }

    console.log("🧹 Game cleaned up");
  }

  private beginBattleTransition(): void {
    if (this.isTransitioning) return;

    this.isTransitioning = true;
    this.model.storeBattlePositions();
    this.model.alignShipsForBattle();
    this.model.setGameState("transitioning");
    this.startBattleTransition();
  }

  private startBattleTransition(): void {
    const container = this.view.getStage().container();

    this.playBattleAudio();

    void this.transitionManager
      .play(
        "waveCurtain",
        async () => {
          if (!this.battleScreen) {
            this.battleScreen = new BattleScreen(container, {
              onPlayerFire: () => {
                // Animate Konva cannon from player's deck to enemy, then apply damage
                try {
                  const enemyPos = (this.view as any).getEnemyStagePosition?.();
                  const tx = enemyPos ? enemyPos.x : this.model.enemyX + 180;
                  const ty = enemyPos ? enemyPos.y : this.model.enemyY + 60;
                  (this.view as any)
                    .animateKonvaCannon?.("player", tx, ty)
                    .then(() => this.handlePlayerShot())
                    .catch(() => this.handlePlayerShot());
                } catch {
                  this.handlePlayerShot();
                }
              },
              onEnemyFire: () => {
                try {
                  const playerPos = (
                    this.view as any
                  ).getPlayerStagePosition?.();
                  const tx = playerPos ? playerPos.x : this.model.playerX + 110;
                  const ty = playerPos ? playerPos.y : this.model.playerY + 50;
                  (this.view as any)
                    .animateKonvaCannon?.("enemy", tx, ty)
                    .then(() => this.handleEnemyShot())
                    .catch(() => this.handleEnemyShot());
                } catch {
                  this.handleEnemyShot();
                }
              },
            });
            // Request the view to show the Konva deck overlay
            try {
              (this.view as any).showDeckView?.();
            } catch {}
          }
          this.battleScreen.show();
        },
        { durationMs: 2800 }
      )
      .then(() => {
        this.model.alignShipsForBattle();
        // Position ships so the enemy appears ahead when we switch to deck view
        // (place enemy slightly left and higher so it shows through the deck window)
        try {
          this.model.enemyX = 140;
          this.model.enemyY = 240;
          // position player a bit right/bottom so deck foreground lines up
          this.model.playerX = 520;
          this.model.playerY = 440;
        } catch {}
        // If battleScreen exists, notify it of enemy target coordinates (so cannon aims correctly)
        try {
          const enemyPos = (this.view as any).getEnemyStagePosition?.();
          if (enemyPos) {
            this.battleScreen?.setEnemyTarget?.(enemyPos.x, enemyPos.y);
          } else {
            this.battleScreen?.setEnemyTarget?.(
              this.model.enemyX + 180,
              this.model.enemyY + 60
            );
          }
        } catch {}
        this.model.setGameState("playing");
        this.isTransitioning = false;
        this.hudController.setObjective(
          "Graph battle underway! Solve equations to fire cannons!"
        );
      })
      .catch(() => {
        this.model.alignShipsForBattle();
        this.model.setGameState("playing");
        this.isTransitioning = false;
      });
  }

  private playBattleAudio(): void {
    if (typeof Audio === "undefined") return;

    if (!this.battleAudio) {
      this.battleAudio = new Audio("/sfx/battle-sound.mp3");
      this.battleAudio.preload = "auto";
      this.battleAudio.volume = 0.8;
    }

    try {
      this.battleAudio.load();
      this.battleAudio.currentTime = 0;
      void this.battleAudio.play();
    } catch {
      // Ignore autoplay restrictions silently
    }
  }

  /**
   * Called when the player successfully fires (hit the enemy).
   * Applies damage, updates HUD and shows hit effect.
   */
  private handlePlayerShot(): void {
    // Remove 1 heart (25%) from enemy
    this.model.damageEnemy(1);
    this.hudController.update();

    // Visual feedback on enemy ship
    try {
      const enemyPos = (this.view as any).getEnemyStagePosition?.();
      if (enemyPos) this.view.showHitEffect(enemyPos.x, enemyPos.y, true);
      else
        this.view.showHitEffect(
          this.model.enemyX + 180,
          this.model.enemyY + 60,
          true
        );
    } catch {
      this.view.showHitEffect(
        this.model.enemyX + 180,
        this.model.enemyY + 60,
        true
      );
    }

    if (this.model.enemyHealth === 0) {
      console.log("🎉 Enemy defeated!");
      this.model.setGameState("gameOver");
      // Notify any external caller that the battle was won
      try {
        this.onComplete?.();
      } catch {}
    }
  }

  /**
   * Called when the enemy fires at the player.
   * Applies damage to player, updates HUD and shows hit effect.
   */
  private handleEnemyShot(): void {
    // Remove 1 heart (25%) from player
    this.model.damagePlayer(1);
    this.hudController.update();

    // Visual feedback on player ship
    try {
      const playerPos = (this.view as any).getPlayerStagePosition?.();
      if (playerPos) this.view.showHitEffect(playerPos.x, playerPos.y, false);
      else
        this.view.showHitEffect(
          this.model.playerX + 110,
          this.model.playerY + 50,
          false
        );
    } catch {
      this.view.showHitEffect(
        this.model.playerX + 110,
        this.model.playerY + 50,
        false
      );
    }

    if (this.model.playerHealth === 0) {
      console.log("💀 You were defeated!");
      this.model.setGameState("gameOver");
    }
  }
}
