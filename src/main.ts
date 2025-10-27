import { MenuController } from './screens/Menu/MenuController';

// Create and set up the canvas
const canvas = document.createElement('canvas');
canvas.width = 800;
canvas.height = 600;
document.body.appendChild(canvas);

// Game state management
let currentController: MenuController;

// Initialize menu
function initializeMenu() {
    currentController = new MenuController(
        canvas,
        startGame,  // Called when "Start Game" is clicked
        showHowTo   // Called when "How To" is clicked
    );
    currentController.start();
}

// Start game function
function startGame() {
    console.log('Starting game...');
    // TODO: Initialize FirstGameController here
}

// Show how to play function
function showHowTo() {
    console.log('Showing how to play...');
    // TODO: Show instructions screen
}

// Start with the menu
initializeMenu();
