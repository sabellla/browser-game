import Konva from "konva";
import { HUDController } from "./HUDController";
import { HUDModel } from "./HUDModel";

/**
 * Simple test file to demonstrate HUD functionality
 * Run this by importing it in main.ts temporarily
 */
export function testHUD() {
  // Create a stage (the canvas container)
  const stage = new Konva.Stage({
    container: "app", // assumes your index.html has a div with id="app"
    width: 800,
    height: 600,
  });

  // Create a layer for the HUD
  const hudLayer = new Konva.Layer();
  stage.add(hudLayer);

  // Initialize the HUD Model and Controller
  const hudModel = new HUDModel();
  const hudController = new HUDController(hudLayer, hudModel);

  console.log("HUD Test initialized!");
  console.log("Try these commands in the browser console:");
  console.log("  testGame1() - Test Game 1 (Cannon Battle) HUD");
  console.log("  testGame2() - Test Game 2 (Island Questions) HUD");
  console.log("  damagePlayer() - Remove a heart");
  console.log("  damageEnemy() - Remove an enemy skull");
  console.log("  collectMapPiece() - Collect a map piece");
  console.log("  advanceIsland() - Go to next island");

  // Expose functions to the window object for easy testing
  (window as any).testGame1 = () => {
    console.log("Testing Game 1 (Cannon Battle)...");
    hudController.getModel().setCurrentGame("firstGame");
    hudController.getModel().resetPlayerHealth();
    hudController.getModel().resetEnemyHealth();
    hudController.update();
    console.log(
      "✅ Game 1 HUD displayed - You should see hearts (player) and skulls (enemy)"
    );
  };

  (window as any).testGame2 = () => {
    console.log("Testing Game 2 (Island Questions)...");
    hudController.getModel().setCurrentGame("secondGame");
    hudController.getModel().resetPlayerHealth();
    hudController.update();
    console.log(
      "✅ Game 2 HUD displayed - You should see hearts, island counter, and map pieces"
    );
  };

  (window as any).damagePlayer = () => {
    const model = hudController.getModel();
    model.damagePlayer();
    hudController.update();
    console.log(`💔 Player damaged! Health: ${model.getPlayerHealth()}/4`);
  };

  (window as any).damageEnemy = () => {
    const model = hudController.getModel();
    model.damageEnemy();
    hudController.update();
    console.log(`💀 Enemy damaged! Health: ${model.getEnemyHealth()}/4`);
  };

  (window as any).collectMapPiece = () => {
    const model = hudController.getModel();
    model.collectMapPiece();
    hudController.update();
    const mapPieces = model.getMapPieces();
    console.log(
      `🗺️ Map piece collected! Total: ${mapPieces.collected}/${mapPieces.total}`
    );
  };

  (window as any).advanceIsland = () => {
    const model = hudController.getModel();
    if (model.getCurrentIsland() < 5) {
      model.advanceToNextIsland();
      hudController.update();
      console.log(`🏝️ Advanced to island ${model.getCurrentIsland()}/5`);
    } else {
      console.log("⚠️ Already at final island (5/5)");
    }
  };

  // Start with Game 1 test
  (window as any).testGame1();
}
