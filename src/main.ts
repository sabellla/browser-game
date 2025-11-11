 // fix structure later just for testing now 
import { OverworldModel } from './screens/overworld/overworldmodel';
import { OverworldView } from './screens/overworld/overworldview';
import { OverworldController } from './screens/overworld/overoverworldcontroller';
// Overworld MVC setup
const overworldModel = new OverworldModel();
const overworldView = new OverworldView();
const overworldController = new OverworldController(overworldModel, overworldView);

// Show Overworld button logic
const showOverworldBtn = document.getElementById('showOverworldBtn');
const konvaContainer = document.getElementById('konva-container');
if (showOverworldBtn && konvaContainer) {
  showOverworldBtn.addEventListener('click', () => {
    // Hide menu canvas and customization
    canvas.style.display = 'none';
    customizationContainer.style.display = 'none';
    // Show overworld
    konvaContainer.style.display = 'block';
    overworldController.init('konva-container');
  });
}

import { MenuController } from './screens/Menu/MenuController';
import { FirstGameController } from './screens/FirstGame/FirstGameController';
import { PlayerModel } from './screens/UserCustomization/PlayerModel';
import { PlayerView } from './screens/UserCustomization/PlayerView';
import { PlayerController } from './screens/UserCustomization/PlayerController';
import { HowtoplayController } from "./screens/Instructions/HowtoplayController";
// TEMPORARY: Import SecondGame instructions for testing
// import { HowtoplayController as Game2InstructionsController } from "./screens/SecondGame/Instructions/HowtoplayController"; // removed, only using main HowtoplayController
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
// We are hiding the main game container so it doesn't show up when it's not supposed to
gameContainer.style.display = 'none';
document.body.appendChild(gameContainer);

// Game state management
let menuController: MenuController | null = null;
let firstGameController: FirstGameController | null = null;
let playerController: PlayerController | null = null;
let instructionsController: HowtoplayController | null = null;
// let game2InstructionsController: Game2InstructionsController | null = null; // removed, no such class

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

// Show user customization screen this to save the ship they chose
let lastPlayerModel: PlayerModel | null = null;
function showUserCustomization() {
  if (menuController) {
    menuController.dispose();
    menuController = null;
  }

  // This is to hide the canvas
  canvas.style.display = 'none';
  // This is to hide the game container
  gameContainer.style.display = 'none';
  // This is to show the customization container
  customizationContainer.style.display = 'block';

  const playerModel = new PlayerModel();
  lastPlayerModel = playerModel; //saves chose ship
  const playerView = new PlayerView('user-customization-container', playerModel);
    playerController = new PlayerController(playerModel, playerView, showOverworldAfterCustomization);
  playerController.init();
}

// Show the overworld after customization
function showOverworldAfterCustomization() {
  // Hide the customization and menu/game screens
  customizationContainer.style.display = 'none';
  canvas.style.display = 'none';
  gameContainer.style.display = 'none';
  // Show the overworld
  const konvaContainer = document.getElementById('konva-container');
  if (konvaContainer) {
    konvaContainer.style.display = 'block';
    let playerName = lastPlayerModel ? lastPlayerModel.getPlayerName() : '';
    overworldController.init(playerName);
    // Set the ship image based on the color the player picked
    if (lastPlayerModel) {
      let color = lastPlayerModel.getShipColor();
      let shipImageSrc = '/ship(1).png';
      if (color === 'green') {
        shipImageSrc = '/ship(4).png';
      } else if (color === 'blue') {
        shipImageSrc = '/ship(5).png';
      } else if (color === 'yellow') {
        shipImageSrc = '/ship(6).png';
      } else if (color === 'white') {
        shipImageSrc = '/ship(1).png';
      }
      overworldView.setShipImage(shipImageSrc);
      overworldView.setPlayerName(playerName);
    }
  }
}

// Start game function (this will be called when the game actually starts after customization)
function startGame() {
    // Dispose customization screen and switch to first game
    if (playerController) {
        // This is to hide the customization container
        customizationContainer.style.display = 'none';
        playerController = null;
    }

    // This is to hide the game container
    gameContainer.style.display = 'none';
    // This is to show the canvas
    canvas.style.display = 'block';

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
  // This is to hide the canvas
  canvas.style.display = "none";
  // This is to hide the customization container
  customizationContainer.style.display = 'none';
  // This is to show the game container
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
