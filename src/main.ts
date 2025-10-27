import { MenuController } from './screens/Menu/MenuController';
import { FirstGameController } from './screens/FirstGame/FirstGameController';

// Create and set up the canvas
const canvas = document.createElement('canvas');
canvas.width = 800;
canvas.height = 600;
document.body.appendChild(canvas);

// Game state management
let menuController: MenuController | null = null;
let firstGameController: FirstGameController | null = null;

// Initialize menu
function initializeMenu() {
    // Clean up any existing first game
    firstGameController = null;

    menuController = new MenuController(
        canvas,
        startGame,  // Called when "Start Game" is clicked
        showHowTo   // Called when "How To" is clicked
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

    firstGameController = new FirstGameController(canvas);
    firstGameController.start();
}

// Show how to play function
function showHowTo() {
    console.log('Showing how to play...');
    // TODO: Show instructions screen
}

// Start with the menu
initializeMenu();
