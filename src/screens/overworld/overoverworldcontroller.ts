import { OverworldModel, type Island } from "./overworldmodel";
import { OverworldView } from "./overworldview";
import { getQuestionForIsland } from "./overworldQuiz/generator";
import { createQuizOverlay } from "./overworldQuizOverlay";

/**
 *
 * this just wires up the basics and draws the initial ship.
 */
export class OverworldController {
  private model: OverworldModel;
  private view: OverworldView;
  private quizOverlay = createQuizOverlay();
  // Tracks the last island that triggered a proximity encounter so we only fire once per visit.
  private lastProximityIsland: string | null = null;
  private postQuizHandler?: (payload: {
    island: Island;
    trigger: "click" | "proximity";
  }) => void;
  private movementEnabled = false;
  private movementListenerAttached = false;
  private readonly keydownListener: (e: KeyboardEvent) => void;

  constructor(model: OverworldModel, view: OverworldView) {
    this.model = model;
    this.view = view;
    this.keydownListener = (e) => this.handleMovementKey(e);
  }

  /**
   * Initializes the view and draws the ship at the starting position.
   */
  // This function starts the overworld! It draws the sea, the ship, and puts the ship in the right spot.
  public init(playerName?: string) {
    // Get sea size from the model
    const dims = this.model.getSeaDimensions();
    this.view.init(dims.width, dims.height, playerName);
    // Draw the ship at its starting position
    this.view.setShipPosition(this.model.getShipPosition());
    // Wire click handlers before we draw markers so both islands + flags respond to clicks.
    this.view.setIslandClickHandler((islandId) => {
      const island = this.model.getIsland(islandId);
      if (!island) return;
      this.handleIslandSelection(island, "click");
    });
    this.view.showIslands?.(this.model.getIslands());

    //Sabell set up island click handling (now handled above with battle hookup)
  }

  public setMovementEnabled(enabled: boolean) {
    this.movementEnabled = enabled;
    if (enabled && !this.movementListenerAttached) {
      window.addEventListener("keydown", this.keydownListener);
      this.movementListenerAttached = true;
    } else if (!enabled && this.movementListenerAttached) {
      window.removeEventListener("keydown", this.keydownListener);
      this.movementListenerAttached = false;
    }
  }

  private handleMovementKey(e: KeyboardEvent) {
    if (!this.movementEnabled) return;
    let moved = false;
    let direction: "up" | "down" | "left" | "right" | undefined = undefined;

    switch (e.key.toLowerCase()) {
      case "w":
        this.model.moveShip("up");
        direction = "up";
        moved = true;
        break;
      case "a":
        this.model.moveShip("left");
        direction = "left";
        moved = true;
        break;
      case "s":
        this.model.moveShip("down");
        direction = "down";
        moved = true;
        break;
      case "d":
        this.model.moveShip("right");
        direction = "right";
        moved = true;
        break;
    }
    if (moved && direction) {
      this.view.setShipPosition(this.model.getShipPosition());
      this.view.setShipDirection(direction);
      // After every movement, check whether the ship is touching a flag/island marker.
      this.checkShipAgainstIslands();
    }
  }

  /**
   * Main entry for both clicks and movement-based triggers.
   * If the shell registered a battle handler we call it, otherwise fall back to the quiz flow.
   */
  private handleIslandSelection(
    island: Island,
    trigger: "click" | "proximity"
  ) {
    if (island.cleared) {
      return;
    }

    // Always run the math question first so the player earns the battle.
    this.launchQuestion(island.id, trigger);
  }

  /**
   * Checks whether the ship currently overlaps an island marker.
   * We trigger the handler once per island until the player sails away.
   */
  private checkShipAgainstIslands() {
    const shipPosition = this.model.getShipPosition();
    const island = this.model.getIslandByPosition(shipPosition);
    if (!island) {
      this.lastProximityIsland = null;
      return;
    }

    if (this.lastProximityIsland === island.id) {
      return;
    }

    this.lastProximityIsland = island.id;
    this.handleIslandSelection(island, "proximity");
  }

  public setPostQuizHandler(
    handler: (payload: {
      island: Island;
      trigger: "click" | "proximity";
    }) => void
  ) {
    this.postQuizHandler = handler;
  }

  public completeIsland(id: string) {
    this.model.markIslandCleared(id);
    this.view.markIslandCleared?.(id);
    console.log(` Island ${id} fully completed.`);
  }
  public markIslandUncompleted(id: string) {
    const island = this.model.getIsland(id);
    if (island) {
      island.cleared = false;
      // Refresh the islands display to show the flag again
      this.view.showIslands?.(this.model.getIslands());
      console.log(` Island ${id} marked as uncompleted.`);
    }
  }
  private async launchQuestion(
    islandId: string,
    trigger: "click" | "proximity"
  ) {
    const island = this.model.getIsland(islandId);
    if (!island) return;
    const problem = getQuestionForIsland(island);
    this.quizOverlay.mount(problem, (result) => {
      if (result === "success") {
        // Move ship to dock next to the island
        this.model.moveShipToIsland(island);
        // Update the view to show the new ship position
        this.view.setShipPosition(this.model.getShipPosition());

        // Add success feedback
        console.log(` Ship successfully docked at ${island.id}!`);

        // Optional: Add visual celebration effect
        this.celebrateSuccess(island);

        // After the celebration we can now notify the main shell to launch the battle.
        if (this.postQuizHandler) {
          this.postQuizHandler({ island, trigger });
        }
      } else if (result === "exit") {
        console.log(` Ship decided not to visit ${island.id}`);
      }
    });
  }

  /**
   * Add a brief celebration effect when player successfully solves a problem
   */
  private celebrateSuccess(island: {
    id: string;
    x: number;
    y: number;
    equation: string;
  }): void {
    // Simple console celebration - could be enhanced with visual effects later
    setTimeout(() => {
      console.log(` Welcome to ${island.id}! Problem solved successfully!`);
    }, 500);
  }
}
