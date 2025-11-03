import { MenuController } from "./screens/Menu/MenuController";
import { FirstGameController } from "./screens/FirstGame/FirstGameController";
import { HowtoplayController } from "./screens/Instructions/HowtoplayController";

// Create and set up the canvas
const canvas = document.createElement("canvas");
canvas.width = 800;
canvas.height = 600;
document.body.appendChild(canvas);

// Create a container div for Konva-based screens
const gameContainer = document.createElement("div");
gameContainer.style.position = "relative";
gameContainer.style.width = "800px";
gameContainer.style.height = "600px";
document.body.appendChild(gameContainer);

// Game state management
let menuController: MenuController | null = null;
let firstGameController: FirstGameController | null = null;
let instructionsController: HowtoplayController | null = null;

// Initialize menu
function initializeMenu() {
  // Clean up any existing controllers
  firstGameController = null;
  instructionsController = null;

  // Show canvas, hide game container
  canvas.style.display = "block";
  gameContainer.style.display = "none";

  menuController = new MenuController(
    canvas,
    startGame, // Called when "Start Game" is clicked
    showHowTo // Called when "How To" is clicked
  );
  menuController.start();
}

// Start game function
function startGame() {
  // Dispose menu listeners and switch to first game
  if (menuController) {
    menuController.dispose();
    menuController = null;
  }

  // Hide game container, show canvas
  gameContainer.style.display = "none";
  canvas.style.display = "block";

  firstGameController = new FirstGameController(canvas);
  firstGameController.start();
}

// Show how to play function
function showHowTo() {
  console.log("Showing how to play...");

  // Dispose menu
  if (menuController) {
    menuController.dispose();
    menuController = null;
  }

  // Hide canvas, show game container
  canvas.style.display = "none";
  gameContainer.style.display = "block";

  // Clear the container
  gameContainer.innerHTML = "";

  // Create instructions controller
  instructionsController = new HowtoplayController(
    gameContainer,
    800,
    600,
    () => {
      // When instructions complete, start the game
      if (instructionsController) {
        instructionsController.destroy();
        instructionsController = null;
      }
      startGame();
    }
  );
}

// Start with the menu
initializeMenu();
