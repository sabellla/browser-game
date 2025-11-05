import Konva from "konva";
import { HUDModel } from "./HUDModel";
import { HUDView } from "./HUDView";

/**
 * HUDController - Controller component for the HUD
 * Follows MVC pattern: manages interaction between Model and View
 */
export class HUDController {
  private model: HUDModel;
  private view: HUDView;

  constructor(layer: Konva.Layer, model: HUDModel) {
    this.model = model;
    this.view = new HUDView(layer, model);
  }

  /**
   * Update HUD display
   * Call this after any game state changes
   */
  public update(): void {
    this.view.update();
  }

  /**
   * Set objective text
   */
  public setObjective(objective: string): void {
    this.model.setObjective(objective);
    this.view.update();
  }

  /**
   * Show or hide HUD
   */
  public setVisible(visible: boolean): void {
    this.view.setVisible(visible);
  }

  /**
   * Get the model (for direct access if needed)
   */
  public getModel(): HUDModel {
    return this.model;
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.view.destroy();
  }
}
