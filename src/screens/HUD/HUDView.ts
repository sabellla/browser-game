import Konva from "konva";
import { HUDModel } from "./HUDModel";

/**
 * HUDView - Visual display component for the HUD
 * Shows player progress using Konva
 * Persistent bar at top of screen that adapts to current game
 */
export class HUDView {
  private layer: Konva.Layer;
  private model: HUDModel;
  private hudGroup: Konva.Group;
  private objectiveText: Konva.Text | null = null;
  private playerHeartGroup: Konva.Group | null = null;
  private enemyHealthGroup: Konva.Group | null = null;
  private mapPiecesText: Konva.Text | null = null;

  constructor(layer: Konva.Layer, model: HUDModel) {
    this.layer = layer;
    this.model = model;
    this.hudGroup = new Konva.Group({
      x: 0,
      y: 0,
    });

    this.createHUD();
    this.layer.add(this.hudGroup);
  }

  private createHUD(): void {
    // Background bar for HUD
    const hudBackground = new Konva.Rect({
      x: 0,
      y: 0,
      width: 800,
      height: 70,
      fill: "rgba(0, 0, 0, 0.75)",
      shadowColor: "#000",
      shadowBlur: 5,
      shadowOffset: { x: 0, y: 2 },
    });
    this.hudGroup.add(hudBackground);

    // Gold border at bottom of HUD
    const border = new Konva.Rect({
      x: 0,
      y: 68,
      width: 800,
      height: 2,
      fill: "#FFD700",
    });
    this.hudGroup.add(border);

    // Current Objective (centered)
    this.objectiveText = new Konva.Text({
      x: 200,
      y: 15,
      width: 400,
      text: this.model.getCurrentObjective(),
      fontSize: 20,
      fontFamily: "Pirata One, Arial",
      fill: "#FFD700",
      align: "center",
    });
    this.hudGroup.add(this.objectiveText);

    // Player Health Hearts (left side)
    this.playerHeartGroup = new Konva.Group({ x: 20, y: 40 });
    this.createHearts(
      this.playerHeartGroup,
      this.model.getPlayerHealth(),
      true
    );
    this.hudGroup.add(this.playerHeartGroup);

    // "You:" label for player
    const youLabel = new Konva.Text({
      x: 20,
      y: 20,
      text: "You:",
      fontSize: 14,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      fontStyle: "bold",
    });
    this.hudGroup.add(youLabel);

    // Enemy Health (left side, will be toggled)
    this.enemyHealthGroup = new Konva.Group({ x: 150, y: 40 });
    this.createSkulls(this.enemyHealthGroup, this.model.getEnemyHealth());
    this.hudGroup.add(this.enemyHealthGroup);

    // "Enemy:" label
    const enemyLabel = new Konva.Text({
      x: 150,
      y: 20,
      text: "Enemy:",
      fontSize: 14,
      fontFamily: "Arial",
      fill: "#FF6666",
      fontStyle: "bold",
    });
    this.hudGroup.add(enemyLabel);

    // Map Pieces (right side, will be toggled)
    this.mapPiecesText = new Konva.Text({
      x: 680,
      y: 25,
      text: this.getMapPiecesDisplay(),
      fontSize: 18,
      fontFamily: "Arial",
      fill: "#FFD700",
      fontStyle: "bold",
    });
    this.hudGroup.add(this.mapPiecesText);
  }

  private createHearts(
    group: Konva.Group,
    count: number,
    _isPlayer: boolean // Prefixed with _ to indicate intentionally unused
  ): void {
    group.destroyChildren(); // Clear existing hearts

    const maxHearts = 4;
    const spacing = 25;

    for (let i = 0; i < maxHearts; i++) {
      const isFilled = i < count;

      // Heart shape using path
      const heart = new Konva.Path({
        x: i * spacing,
        y: 0,
        data: "M12,21.35L10.55,20.03C5.4,15.36 2,12.27 2,8.5C2,5.41 4.42,3 7.5,3C9.24,3 10.91,3.81 12,5.08C13.09,3.81 14.76,3 16.5,3C19.58,3 22,5.41 22,8.5C22,12.27 18.6,15.36 13.45,20.03L12,21.35Z",
        fill: isFilled ? "#FF0000" : "#333333",
        stroke: isFilled ? "#CC0000" : "#666666",
        strokeWidth: 1,
        scale: { x: 0.7, y: 0.7 },
      });

      group.add(heart);
    }
  }

  private createSkulls(group: Konva.Group, count: number): void {
    group.destroyChildren(); // Clear existing skulls

    const maxSkulls = 4;
    const spacing = 25;

    for (let i = 0; i < maxSkulls; i++) {
      const isActive = i < count;

      // Skull as a circle with features
      const skull = new Konva.Circle({
        x: i * spacing + 10,
        y: 10,
        radius: 10,
        fill: isActive ? "#CCCCCC" : "#333333",
        stroke: isActive ? "#999999" : "#555555",
        strokeWidth: 1,
      });
      group.add(skull);

      if (isActive) {
        // Eye sockets
        const eye1 = new Konva.Circle({
          x: i * spacing + 7,
          y: 8,
          radius: 2,
          fill: "#000000",
        });
        const eye2 = new Konva.Circle({
          x: i * spacing + 13,
          y: 8,
          radius: 2,
          fill: "#000000",
        });
        group.add(eye1, eye2);
      }
    }
  }

  private getMapPiecesDisplay(): string {
    const pieces = this.model.getMapPieces();
    return `🗺️ ${pieces.collected}/${pieces.total}`;
  }

  /**
   * Update HUD display with current progress
   * Call this after any game state change
   */
  public update(): void {
    // Update objective text
    if (this.objectiveText) {
      this.objectiveText.text(this.model.getCurrentObjective());
    }

    // Update player hearts
    if (this.playerHeartGroup) {
      this.createHearts(
        this.playerHeartGroup,
        this.model.getPlayerHealth(),
        true
      );
    }

    const currentGame = this.model.getCurrentGame();

    // Show/hide elements based on current game
    if (this.enemyHealthGroup) {
      if (currentGame === "firstGame") {
        this.enemyHealthGroup.visible(true);
        this.createSkulls(this.enemyHealthGroup, this.model.getEnemyHealth());
      } else {
        this.enemyHealthGroup.visible(false);
      }
    }

    if (this.mapPiecesText) {
      if (currentGame === "secondGame") {
        this.mapPiecesText.visible(true);
        this.mapPiecesText.text(this.getMapPiecesDisplay());
      } else {
        this.mapPiecesText.visible(false);
      }
    }

    this.layer.batchDraw();
  }

  /**
   * Show or hide the HUD
   */
  public setVisible(visible: boolean): void {
    this.hudGroup.visible(visible);
    this.layer.batchDraw();
  }

  /**
   * Update objective text dynamically
   */
  public setObjective(objective: string): void {
    this.model.setObjective(objective);
    this.update();
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.hudGroup.destroy();
  }
}
