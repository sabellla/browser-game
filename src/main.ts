import { MenuController } from "./screens/Menu/MenuController";
import { FirstGameController } from "./screens/FirstGame/FirstGameController";
import { PlayerModel } from "./screens/UserCustomization/PlayerModel";
import { PlayerView } from "./screens/UserCustomization/PlayerView";
import { PlayerController } from "./screens/UserCustomization/PlayerController";
import { HowtoplayController } from "./screens/Instructions/HowtoplayController";
// TEMPORARY: Import SecondGame instructions for testing
import { HowtoplayController as Game2InstructionsController } from "./screens/SecondGame/Instructions/HowtoplayController"; // remove later
// TEMPORARY: Import HUD test
import { testHUD } from "./screens/HUD/HUDTest"; // remove later

// Create and set up the canvas
const canvas = document.createElement("canvas");
canvas.width = 800;
canvas.height = 600;
document.body.appendChild(canvas);

// may need to make into one container later
// Create a container for the user customization screen
const customizationContainer = document.createElement("div");
customizationContainer.id = "user-customization-container";
customizationContainer.style.display = "none"; // Hidden by default
document.body.appendChild(customizationContainer);

// Create a container div for Konva-based screens
const gameContainer = document.createElement("div");
gameContainer.style.position = "relative";
gameContainer.style.width = "800px";
gameContainer.style.height = "600px";
document.body.appendChild(gameContainer);

// Game state management
let menuController: MenuController | null = null;
let firstGameController: FirstGameController | null = null;
let playerController: PlayerController | null = null;
let instructionsController: HowtoplayController | null = null;
let game2InstructionsController: Game2InstructionsController | null = null; // remove later
// Store player data from customization
let playerData: { name: string; shipColor: string } | null = null;
// Track if user has viewed instructions through "How To" button
let hasViewedInstructionsViaHowTo: boolean = false;

// localStorage key for tracking if instructions have been shown
const INSTRUCTIONS_VIEWED_KEY = "piratesLinearSeas_firstGameInstructionsViewed";

// Helper function to reset instructions flag (for testing)
(window as any).resetInstructions = () => {
  localStorage.removeItem(INSTRUCTIONS_VIEWED_KEY);
  console.log("✅ Instructions flag reset! Next game will show instructions.");
};

// Initialize menu
function initializeMenu() {
  // Clean up any existing first game
  firstGameController = null;
  customizationContainer.style.display = "none";
  canvas.style.display = "block";

  menuController = new MenuController(
    canvas,
    showUserCustomization, // Called when "Start Game" is clicked
    showHowTo // Called when "How To" is clicked
  );
  menuController.start();
}

// Show user customization screen
function showUserCustomization() {
  if (menuController) {
    menuController.dispose();
    menuController = null;
  }

  canvas.style.display = "none";
  gameContainer.style.display = "none";
  customizationContainer.style.display = "block";

  const playerModel = new PlayerModel();
  const playerView = new PlayerView(
    "user-customization-container",
    playerModel
  );
  playerController = new PlayerController(playerModel, playerView);
  playerController.init();

  // Override the start game handler to capture player data and transition
  playerView.StartGame(() => {
    // IMPORTANT: Save the player's name input to the model first!
    playerModel.setPlayerName(playerView.getPlayerName());

    // Save player data (including ship color!)
    playerData = {
      name: playerModel.getPlayerName() || "Captain",
      shipColor: playerModel.getShipColor() || "white",
    };

    console.log("Player customization complete:", playerData);

    // Clean up customization screen
    customizationContainer.style.display = "none";

    // Check if instructions have already been shown
    const instructionsViewed = localStorage.getItem(INSTRUCTIONS_VIEWED_KEY);

    // If user clicked "How To" from menu, OR instructions haven't been shown yet, show them
    if (hasViewedInstructionsViaHowTo || !instructionsViewed) {
      // Mark instructions as viewed
      localStorage.setItem(INSTRUCTIONS_VIEWED_KEY, "true");
      showHowTo();
    } else {
      // Skip instructions and go straight to game
      startGame();
    }
  });
}

// Start game function (this will be called when the game actually starts after customization)
function startGame() {
  // Dispose customization screen and switch to first game
  if (playerController) {
    customizationContainer.style.display = "none";
    playerController = null;
  }

  // Hide canvas and old game container, create new one for Konva
  canvas.style.display = "none";
  gameContainer.style.display = "block";
  gameContainer.innerHTML = ""; // Clear previous content

  // Create a new div for the first game
  const firstGameContainer = document.createElement("div");
  firstGameContainer.style.width = "800px";
  firstGameContainer.style.height = "600px";
  gameContainer.appendChild(firstGameContainer);

  // Start the first game with player data from customization!
  firstGameController = new FirstGameController(
    firstGameContainer,
    playerData || undefined
  );
  firstGameController.start();
}

// Show how to play function
function showHowTo() {
  console.log("Showing how to play...");

  // Mark that user viewed instructions via "How To" button from menu
  hasViewedInstructionsViaHowTo = true;
  // Also mark in localStorage
  localStorage.setItem(INSTRUCTIONS_VIEWED_KEY, "true");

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

// TEMPORARY: Function to test SecondGame instructions
function showGame2Instructions() {
  console.log("Testing Game 2 instructions...");

  // Clean up any existing controllers
  if (menuController) {
    menuController.dispose();
    menuController = null;
  }
  if (instructionsController) {
    instructionsController.destroy();
    instructionsController = null;
  }
  if (firstGameController) {
    firstGameController = null;
  }

  // Hide canvas, show game container
  canvas.style.display = "none";
  gameContainer.style.display = "block";

  // Clear the container
  gameContainer.innerHTML = "";

  // Create Game 2 instructions controller
  game2InstructionsController = new Game2InstructionsController(
    gameContainer,
    800,
    600,
    () => {
      // When instructions complete, go back to menu
      if (game2InstructionsController) {
        game2InstructionsController.destroy();
        game2InstructionsController = null;
      }
      initializeMenu();
    }
  );
}

// TEMPORARY: Add test button listener
const testButton = document.getElementById("testButton");
if (testButton) {
  testButton.addEventListener("click", showGame2Instructions);
}

// TEMPORARY: Add HUD test button listener
const hudTestButton = document.getElementById("hudTestButton");
if (hudTestButton) {
  hudTestButton.addEventListener("click", () => {
    console.log("Starting HUD test...");
    testHUD();
  });
}

// TEMPORARY: Add Pirate Battle test button listener
const pirateTestButton = document.getElementById("pirateTestButton");
if (pirateTestButton) {
  pirateTestButton.addEventListener("click", () => {
    console.log("Testing Pirate Battle...");

    // Set up test player data
    playerData = {
      name: "Captain Blackbeard",
      shipColor: "green",
    };

    // Go straight to the game
    startGame();
  });
}

// Start with the menu
initializeMenu();
