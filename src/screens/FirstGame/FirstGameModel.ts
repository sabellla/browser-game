/**
 * FirstGameModel - The Brain of the Game
 *
 * This holds ALL the data for the pirate battle game:
 * - Player boat position, health, name
 * - Enemy boat position, health
 * - Wave animation state
 * - Game state (intro, playing, game over)
 *
 * It doesn't know HOW to draw things - that's the View's job!
 * It just stores the data and provides methods to change it.
 */
export class FirstGameModel {
  // === Player Data ===
  public playerName: string = "Captain";
  public playerShipColor: string = "white";
  public playerX: number = -150; // Start off-screen left
  public playerY: number = 380; // Lower on screen, on the water
  public playerHealth: number = 4; // 4 hearts

  // === Enemy Data ===
  public enemyX: number = 900; // Start off-screen right
  public enemyY: number = 300; // Also on the water, slightly higher than player for depth
  public enemyHealth: number = 4;

  // === Wave Animation Data ===
  // This controls the up-down motion of boats
  public waveTime: number = 0; // Changes over time to animate waves
  public waveSpeed: number = 0.02; // How fast waves move

  // === Game State ===
  public gameState: "intro" | "playing" | "gameOver" = "intro";
  public introComplete: boolean = false;

  // === Answer Checking (from sabella's implementation) ===
  private correctAnswer: string = "10"; // placeholder for now
  private feedbackState: "none" | "correct" | "incorrect" = "none";

  /**
   * Update wave animation time
   * This makes the boats bob up and down smoothly!
   */
  public updateWaveTime(): void {
    this.waveTime += this.waveSpeed;
  }

  /**
   * Calculate wave offset using sin function
   * This is the MAGIC that makes smooth waves! 🌊
   *
   * Math.sin() goes from -1 to +1 in a smooth wave pattern
   * We multiply by amplitude to control how HIGH the waves are
   */
  public getWaveOffset(x: number, amplitude: number = 10): number {
    // frequency controls how many waves fit on screen
    const frequency = 0.01;
    return amplitude * Math.sin(frequency * x + this.waveTime);
  }

  /**
   * Move player boat right (sailing in during intro)
   */
  public movePlayerForward(speed: number = 2): void {
    this.playerX += speed;
  }

  /**
   * Move enemy boat left (sailing in during intro)
   */
  public moveEnemyForward(speed: number = 1.5): void {
    this.enemyX -= speed;
  }

  /**
   * Check if intro animation is complete
   * Player reaches center-left, enemy reaches upper-right area on water
   */
  public checkIntroComplete(): boolean {
    if (this.playerX >= 80 && this.enemyX <= 580) {
      this.introComplete = true;
      this.gameState = "playing";
      return true;
    }
    return false;
  }

  /**
   * Damage player (lose a heart)
   */
  public damagePlayer(): void {
    this.playerHealth = Math.max(0, this.playerHealth - 1);
    if (this.playerHealth === 0) {
      this.gameState = "gameOver";
    }
  }

  /**
   * Damage enemy (lose a skull)
   */
  public damageEnemy(): void {
    this.enemyHealth = Math.max(0, this.enemyHealth - 1);
    if (this.enemyHealth === 0) {
      this.gameState = "gameOver";
    }
  }

  /**
   * Reset game to initial state
   */
  public reset(): void {
    this.playerX = -150;
    this.playerY = 380; // Match initial player Y position
    this.playerHealth = 4;
    this.enemyX = 900;
    this.enemyY = 300; // Match initial enemy Y position
    this.enemyHealth = 4;
    this.waveTime = 0;
    this.gameState = "intro";
    this.introComplete = false;
    this.feedbackState = "none"; // Reset answer feedback
  }

  /**
   * Check player's answer to a math question
   * (From coworker's implementation)
   */
  public checkAnswer(answer: string): void {
    if (answer === this.correctAnswer) {
      this.feedbackState = "correct";
    } else {
      this.feedbackState = "incorrect";
    }
  }

  /**
   * Get the current feedback state
   * (From coworker's implementation)
   */
  public getFeedbackState(): "none" | "correct" | "incorrect" {
    return this.feedbackState;
  }

  /**
   * Reset feedback state
   * (From coworker's implementation)
   */
  public resetFeedback(): void {
    this.feedbackState = "none";
  }

  /**
   * Set a new correct answer for the current question
   * Useful for generating new questions
   */
  public setCorrectAnswer(answer: string): void {
    this.correctAnswer = answer;
  }

  /**
   * Get the current correct answer (for debugging/testing)
   */
  public getCorrectAnswer(): string {
    return this.correctAnswer;
  }
}
