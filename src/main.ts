import { MenuController } from './screens/Menu/MenuController';
import { FirstGameController } from './screens/FirstGame/FirstGameController';
import { PlayerModel } from './screens/UserCustomization/PlayerModel';
import { PlayerView } from './screens/UserCustomization/PlayerView';
import { PlayerController } from './screens/UserCustomization/PlayerController';

// Create and set up the canvas
const canvas = document.createElement('canvas');
canvas.width = 800;
canvas.height = 600;
document.body.appendChild(canvas);

// Create a container for the user customization screen
const customizationContainer = document.createElement('div');
customizationContainer.id = 'user-customization-container';
customizationContainer.style.display = 'none'; // Hidden by default
document.body.appendChild(customizationContainer);


// Game state management
let menuController: MenuController | null = null;
let firstGameController: FirstGameController | null = null;
let playerController: PlayerController | null = null;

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

    // For now, the PlayerController's handleStartGame will just log and alert.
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
    console.log('Showing how to play...');
    // TODO: Show instructions screen
}

// Start with the menu
initializeMenu();
