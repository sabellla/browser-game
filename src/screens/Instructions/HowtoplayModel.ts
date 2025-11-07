export class HowtoplayModel {
  private instructionsRead: boolean = false; // checks to see if the user has rtead the instructions

  constructor() {
    // Load saved state if user has seen instructions before
    this.loadState();
  }

  public markAsRead(): void {
    this.instructionsRead = true;
    this.saveState();
  }

  public hasBeenRead(): boolean {
    return this.instructionsRead;
  }

  private saveState(): void {
    try {
      localStorage.setItem(
        "piratesLinearSeas_instructionsRead",
        JSON.stringify(this.instructionsRead)
      );
    } catch (error) {
      console.warn("Could not save instructions state:", error);
    }
  }

  private loadState(): void {
    try {
      const saved = localStorage.getItem("piratesLinearSeas_instructionsRead");
      if (saved !== null) {
        this.instructionsRead = JSON.parse(saved);
      }
    } catch (error) {
      console.warn("Could not load instructions state:", error);
    }
  }

  public reset(): void {
    this.instructionsRead = false;
    this.saveState();
  }
}
