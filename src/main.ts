
import { MenuController } from './screens/Menu/MenuController';
import { FirstGameController } from './screens/FirstGame/FirstGameController';
import { PlayerModel } from './screens/UserCustomization/PlayerModel';
import { PlayerView } from './screens/UserCustomization/PlayerView';
import { PlayerController } from './screens/UserCustomization/PlayerController';
import { HowtoplayController } from "./screens/Instructions/HowtoplayController";


// Create application container to center screens
const appContainer = document.createElement('div');
appContainer.id = 'app-container';
appContainer.style.display = 'flex';
appContainer.style.justifyContent = 'center';
appContainer.style.alignItems = 'center';
appContainer.style.width = '100%';
appContainer.style.height = '100vh';
appContainer.style.boxSizing = 'border-box';
appContainer.style.padding = '0';
document.body.style.margin = '0';
document.body.appendChild(appContainer);

// Create a fixed-size inner container (this will be scaled to fit the viewport)
const uiContainer = document.createElement('div');
uiContainer.id = 'ui-container';
uiContainer.style.width = '800px';
uiContainer.style.height = '600px';
uiContainer.style.position = 'relative';
uiContainer.style.transformOrigin = 'center center';
uiContainer.style.boxSizing = 'border-box';
appContainer.appendChild(uiContainer);

// Create and set up the canvas (logical drawing resolution remains 800x600)
const canvas = document.createElement("canvas");
canvas.width = 800;
canvas.height = 600;
canvas.style.display = 'block';
canvas.style.boxShadow = '0 4px 10px rgba(0,0,0,0.2)';
uiContainer.appendChild(canvas);

// Create a container for the user customization screen
const customizationContainer = document.createElement('div');
customizationContainer.id = 'user-customization-container';
customizationContainer.style.display = 'none'; // Hidden by default
customizationContainer.style.width = '800px';
customizationContainer.style.height = '600px';
customizationContainer.style.position = 'absolute';
customizationContainer.style.top = '0';
customizationContainer.style.left = '0';
uiContainer.appendChild(customizationContainer);

// Create a container div for Konva-based screens
const gameContainer = document.createElement("div");
gameContainer.style.position = "absolute";
gameContainer.style.top = '0';
gameContainer.style.left = '0';
gameContainer.style.width = "800px";
gameContainer.style.height = "600px";
gameContainer.style.display = 'none';
uiContainer.appendChild(gameContainer);

// Scale uiContainer to best fit viewport while preserving aspect ratio
function resizeUI() {
  const targetW = 800;
  const targetH = 600;
  const scale = Math.min(window.innerWidth / targetW, window.innerHeight / targetH);
  uiContainer.style.transform = `scale(${scale})`;
}

window.addEventListener('resize', resizeUI);
// Initial scale
resizeUI();

// Game state management
let menuController: MenuController | null = null;
let firstGameController: FirstGameController | null = null;
let playerController: PlayerController | null = null;
let instructionsController: HowtoplayController | null = null;

// Initialize menu
function initializeMenu() {
    // Clean up any existing first game
    firstGameController = null;
    customizationContainer.style.display = 'none';
    canvas.style.display = 'block';

    menuController = new MenuController(
        canvas,
        showUserCustomization,  // Called when "Start Game" is clicked
        showHowTo   // Called when "How To" is clicked
    );
    menuController.start();
}

// Show user customization screen
function showUserCustomization() {
    if (menuController) {
        menuController.dispose();
        menuController = null;
    }

    canvas.style.display = 'none';
    customizationContainer.style.display = 'block';

    const playerModel = new PlayerModel();
    const playerView = new PlayerView('user-customization-container', playerModel);
    playerController = new PlayerController(playerModel, playerView);
    playerController.init();

    // For now, the PlayerController's handleStartGame does nothing
    // In a real scenario, it would trigger the transition to the next screen.
}


// Start game function (this will be called when the game actually starts after customization)
function startGame() {
    // Dispose customization screen and switch to first game
    if (playerController) {
        customizationContainer.style.display = 'none';
        playerController = null;
    }

    canvas.style.display = 'block';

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
