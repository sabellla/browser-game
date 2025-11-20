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
	private feedbackState: 'none' | 'correct' | 'incorrect';
	public waveTime: number = 0;
	public playerX: number = 100;
  	public playerY: number = 400;
  	public playerName: string = "Player";
	public enemyX: number = 750;
	public enemyY: number = 350;
	public playerShipColor: string = "brown"; //default ship color
	public gameState: 'intro' | 'transitioning' | 'playing' | 'gameOver' = 'intro';
	public playerHealth: number = 100;
	public enemyHealth: number = 100;  //placeholder starting health values
  private battlePlayerX: number | null = null;
  private battleEnemyX: number | null = null;

	constructor() {
		this.correctAnswer = '10'; // placeholder 
		this.feedbackState = 'none';
	}

	checkAnswer(answer: string) {
		if (answer === this.correctAnswer) {
			this.feedbackState = 'correct';
		} else {
			this.feedbackState = 'incorrect';
		}
	}

	getFeedbackState() {
		return this.feedbackState;
	}

	resetFeedback() {
		this.feedbackState = 'none';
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
		return this.playerX >= 300; 	//placeholder value to end intro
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

	public setGameState(state: 'intro' | 'transitioning' | 'playing' | 'gameOver'): void {
		this.gameState = state;
	}

	public damagePlayer() {
		this.playerHealth = Math.max(0, this.playerHealth - 10); //placeholder damage value
	}

	public damageEnemy() {
		this.enemyHealth = Math.max(0, this.enemyHealth - 10); // placeholder damage value
	} 

}
