// HUDModel - Data model for tracking game progress
export class HUDModel {
  private playerHealth: number = 4; // 4 hearts (25% per hit)
  private enemyHealth: number = 4; // Enemy also has 4 hits
  private currentGame: "menu" | "firstGame" | "secondGame" | "victory" = "menu";
  private currentObjective: string = "Start your adventure";
  private mapPiecesCollected: number = 0;
  private totalMapPieces: number = 4; // 4 islands = 4 map pieces
  private currentIsland: number = 1; // Tracks which island player is on (1-5)

  // Player Health Management
  public getPlayerHealth(): number {
    return this.playerHealth;
  }

  public damagePlayer(amount: number = 1): void {
    this.playerHealth = Math.max(0, this.playerHealth - amount);
  }

  public isPlayerDefeated(): boolean {
    return this.playerHealth <= 0;
  }

  // Reset health to full (for Game 2 fresh start)
  public resetPlayerHealth(): void {
    this.playerHealth = 4;
  }

  // Enemy Health Management (FirstGame only)
  public getEnemyHealth(): number {
    return this.enemyHealth;
  }

  public damageEnemy(amount: number = 1): void {
    this.enemyHealth = Math.max(0, this.enemyHealth - amount);
  }

  public isEnemyDefeated(): boolean {
    return this.enemyHealth <= 0;
  }

  public resetEnemyHealth(): void {
    this.enemyHealth = 4;
  }

  // Game State Management
  public getCurrentGame(): string {
    return this.currentGame;
  }

  public setCurrentGame(
    game: "menu" | "firstGame" | "secondGame" | "victory"
  ): void {
    this.currentGame = game;
    this.updateObjectiveForGame(game);
  }

  // Objective Management
  public getCurrentObjective(): string {
    return this.currentObjective;
  }

  public setObjective(objective: string): void {
    this.currentObjective = objective;
  }

  private updateObjectiveForGame(
    game: "menu" | "firstGame" | "secondGame" | "victory"
  ): void {
    switch (game) {
      case "menu":
        this.currentObjective = "Start your adventure";
        break;
      case "firstGame":
        this.currentObjective = "Defeat the enemy ship!";
        break;
      case "secondGame":
        this.currentObjective = "Collect all map pieces";
        break;
      case "victory":
        this.currentObjective = "You found the treasure!";
        break;
    }
  }

  // Map Pieces (SecondGame) - One piece per island
  public getMapPieces(): { collected: number; total: number } {
    return {
      collected: this.mapPiecesCollected,
      total: this.totalMapPieces,
    };
  }

  public collectMapPiece(): void {
    this.mapPiecesCollected = Math.min(
      this.totalMapPieces,
      this.mapPiecesCollected + 1
    );
  }

  public hasAllMapPieces(): boolean {
    return this.mapPiecesCollected >= this.totalMapPieces;
  }

  // Island Management (SecondGame)
  public getCurrentIsland(): number {
    return this.currentIsland;
  }

  public setCurrentIsland(island: number): void {
    this.currentIsland = Math.max(1, Math.min(5, island)); // Keep between 1-5
  }

  public advanceToNextIsland(): void {
    this.currentIsland = Math.min(5, this.currentIsland + 1);
  }

  public isOnFinalIsland(): boolean {
    return this.currentIsland === 5; // Island 5 has the treasure
  }

  // Reset for new game session
  public reset(): void {
    this.playerHealth = 4;
    this.enemyHealth = 4;
    this.currentGame = "menu";
    this.currentObjective = "Start your adventure";
    this.mapPiecesCollected = 0;
    this.currentIsland = 1;
  }
}
