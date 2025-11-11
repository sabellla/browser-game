# First Game (Pirate Battle Mini-Game)

## Overview

The First Game is a pirate-themed battle mini-game where players engage in ship-to-ship combat. This mini-game is **NOT automatically started** when the user clicks "Start Game" - it is designed to be triggered by the overworld or other game logic when appropriate.

## Architecture

This game follows the **MVC (Model-View-Controller)** pattern with three main components:

### FirstGameController

**Orchestrates the game logic and coordinates between Model and View**

#### Dual API Support

The controller supports **two different implementations** to accommodate different team workflows:

1. **Konva-based API (Detailed Pirate Battle)**

   - Full-featured pirate battle with animations
   - Ships sailing in, wave animations, combat mechanics
   - HUD with health bars and objectives
   - Constructor: `new FirstGameController(container: HTMLDivElement, playerData?: {...})`

2. **Canvas-based API (Simplified)**
   - Lightweight canvas rendering
   - Simple draw/clear methods
   - Answer submission system
   - Constructor: `new FirstGameController(canvas: HTMLCanvasElement)`

#### Key Methods

- `start()` - Begin the game loop and animations
- `draw()` - Alias for `start()` (coworker's API compatibility)
- `submitAnswer(answer: string)` - Submit an answer and get feedback
- `makeNavButton()` - Create navigation button to next game
- `goToSecondGame()` - Navigate to second game
- `gameLoop()` - Main game loop (60 FPS)
- `handleIntro()` - Handle ship sailing animations
- `handlePlaying()` - Handle combat phase
- Damage handlers for click-based combat

---

### FirstGameModel

**Stores all game state data**

#### Game State

- Player and enemy ship positions (`playerX`, `playerY`, `enemyX`, `enemyY`)
- Health tracking (`playerHealth`, `enemyHealth`)
- Wave animation time (`waveTime`)
- Game phase (`gameState`: "intro" | "playing" | "victory" | "defeat")

#### Answer-Checking System (Coworker's Integration)

- `correctAnswer: string` - The correct answer for the question
- `feedbackState: "none" | "correct" | "incorrect"` - Current feedback state

#### Key Methods

- `checkAnswer(answer: string): boolean` - Check if answer is correct and update feedback
- `getFeedbackState()` - Get current feedback state
- `resetFeedback()` - Clear feedback state
- `setCorrectAnswer(answer: string)` - Set the correct answer
- `damagePlayer(amount: number)` - Apply damage to player
- `damageEnemy(amount: number)` - Apply damage to enemy
- `reset()` - Reset all game state

---

### FirstGameView

**Renders all visual elements**

#### Dual Rendering Support

The view supports **both Konva and plain Canvas** rendering:

1. **Konva-based Rendering (Full Featured)**

   - Multi-layer rendering (background, boats, HUD)
   - Animated ocean waves with sine functions
   - Ship sprites with bobbing animations
   - Hit effects and visual feedback
   - Professional animations using Konva.Tween

2. **Canvas 2D Rendering (Simplified)**
   - Direct canvas 2D context drawing
   - Simple placeholder graphics
   - Text-based feedback

#### Key Methods

- `clear()` - Clear both canvas and Konva layers
- `draw()` - Render simple placeholder screen (canvas API)
- `render(deltaTime: number)` - Full game rendering with animations (Konva API)
- `showFeedback(state)` - Display answer feedback (supports both APIs)
- `drawBackground()` - Render ocean and sky
- `updateShips()` - Update and render ships
- `drawWaves()` - Animate ocean waves
- `showHitEffect()` - Display damage animations

---

## Integration Guide

### How FirstGame is Connected to the App

#### ⚠️ Important: FirstGame is NOT Auto-Started

When the user clicks "Start Game" from the menu:

1. User customizes their character
2. User sees instructions (if first time)
3. User enters the **overworld** (free-moving boat)
4. FirstGame is **NOT launched automatically**

#### Launching FirstGame from Overworld

The `startGame()` function in `main.ts` prepares the DOM but **does NOT start the game**. Instead, it exposes a global launcher:

```typescript
// In main.ts, after startGame() is called:
window.launchFirstGame(playerData?: { name: string; shipColor: string })
```

**To launch FirstGame from your overworld code:**

```typescript
// When player triggers the mini-game (e.g., collides with enemy):
if ((window as any).launchFirstGame) {
  (window as any).launchFirstGame({
    name: playerName,
    shipColor: playerShipColor,
  });
}
```

---

## Team Integration Notes

### Coworker Implementations Merged

We successfully integrated **three different implementations** from team members:

#### Controller Integration

- **Original**: Detailed Konva-based game loop with MVC coordination
- **Coworker's**: Canvas-based with `draw()`, `submitAnswer()`, navigation buttons
- **Solution**: Dual constructor signature accepting both `HTMLDivElement` and `HTMLCanvasElement`

#### Model Integration

- **Original**: Game state tracking (positions, health, combat)
- **Coworker's**: Answer-checking system (`checkAnswer`, `getFeedbackState`)
- **Solution**: Added answer-checking fields/methods alongside existing game state

#### View Integration

- **Original**: Full Konva rendering with multi-layer animations
- **Coworker's**: Simple canvas 2D rendering with `clear()`, `draw()`, `showFeedback()`
- **Solution**: View detects which API to use based on constructor parameter type

### Compatibility

Both APIs work side-by-side without conflicts. The system automatically detects which approach to use based on:

- Constructor parameter type (HTMLDivElement vs HTMLCanvasElement)
- Presence of canvas/ctx properties
- Optional chaining for methods that may not exist

---

## HUD Integration

FirstGame displays a **Heads-Up Display (HUD)** showing:

- ❤️ Player health (hearts)
- 💀 Enemy health (skulls)
- 🗺️ Map pieces collected
- 🎯 Current objective text

The HUD is automatically updated during gameplay via `HUDController` and `HUDModel`.

---

## Instructions Flow

If the user has **not viewed instructions** before starting:

1. User completes customization
2. **Instructions automatically shown**
3. User proceeds to overworld

If the user has **already viewed instructions** (via "How To" button or in a previous session):

1. User completes customization
2. **Goes directly to overworld** (instructions skipped)

This is tracked using:

- `hasViewedInstructions` variable in `main.ts`
- `localStorage` key: `"piratesLinearSeas_firstGameInstructionsViewed"`

---

## Future Enhancements

- [ ] Connect FirstGame launch to overworld collision/interaction system
- [ ] Add transition animations between overworld and mini-game
- [ ] Implement victory rewards (map pieces, etc.)
- [ ] Add difficulty scaling based on player progress

---

## File Structure

```
src/screens/FirstGame/
├── FirstGameController.ts  # Game logic coordinator
├── FirstGameModel.ts        # Game state data
├── FirstGameView.ts         # Visual rendering
└── README.md               # This file
```

---

## Dependencies

- **Konva** - Canvas rendering library for animations
- **HUDController/HUDModel** - Health/objective display
- **PlayerModel** - Player customization data

---

## Testing

To test FirstGame in isolation:

1. Use the "Pirate Battle Test" button in `index.html`
2. Or call `window.launchFirstGame()` from browser console after clicking "Start Game"

---

## Contact

For questions about FirstGame integration, refer to:

- `src/main.ts` - App initialization and flow control
- `src/screens/HUD/` - HUD system documentation
- This README - FirstGame architecture and integration
