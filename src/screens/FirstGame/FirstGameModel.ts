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
  private correctAnswer: string;
  private feedbackState: "none" | "correct" | "incorrect";
  public waveTime: number = 0;
  // Player and enemy positions (starting battle placement)
  // Player should be bottom-right, pirate to the left and slightly higher
  public playerX: number = 500;
  public playerY: number = 440;
  public playerName: string = "Player";
  public enemyX: number = 260;
  // Pirate ship slightly higher than the player's ship
  public enemyY: number = 420;
  public playerShipColor: string = "brown"; //default ship color
  public gameState: "intro" | "transitioning" | "playing" | "gameOver" =
    "intro";
  // Health uses 4 "hearts" (each = 25%) to match the HUD model
  public playerHealth: number = 4;
  public enemyHealth: number = 4; // 4 hearts = full health
  private battlePlayerX: number | null = null;
  private battleEnemyX: number | null = null;

  constructor() {
    this.correctAnswer = "10"; // placeholder
    this.feedbackState = "none";
  }

  checkAnswer(answer: string) {
    if (answer === this.correctAnswer) {
      this.feedbackState = "correct";
    } else {
      this.feedbackState = "incorrect";
    }
  }

  getFeedbackState() {
    return this.feedbackState;
  }

  resetFeedback() {
    this.feedbackState = "none";
  }

  public updateWaveTime(delta: number = 0.05) {
    this.waveTime += delta;
  }

  public getWaveOffset(x: number, amplitude: number): number {
    return amplitude * Math.sin(0.02 * x + this.waveTime);
  }

  public movePlayerForward(distance: number) {
    this.playerX += distance;
  }

  public moveEnemyForward(distance: number) {
    this.enemyX -= distance;
  }

  public checkIntroComplete(): boolean {
    return this.playerX >= 300; //placeholder value to end intro
  }

  public storeBattlePositions(): void {
    this.battlePlayerX = this.playerX;
    this.battleEnemyX = this.enemyX;
  }

  public alignShipsForBattle(): void {
    if (this.battlePlayerX !== null) {
      this.playerX = this.battlePlayerX;
    }
    if (this.battleEnemyX !== null) {
      this.enemyX = this.battleEnemyX;
    }
  }

  public setGameState(
    state: "intro" | "transitioning" | "playing" | "gameOver"
  ): void {
    this.gameState = state;
  }

  public damagePlayer(amount: number = 1) {
    this.playerHealth = Math.max(0, this.playerHealth - amount);
  }

  public damageEnemy(amount: number = 1) {
    this.enemyHealth = Math.max(0, this.enemyHealth - amount);
  }
}
