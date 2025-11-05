# HUD (Heads-Up Display)

MVC-based HUD system for displaying game progress.

## 📂 Structure

```
src/screens/HUD/
├── HUDModel.ts       - Data model (game state, health, objectives)
├── HUDView.ts        - Konva visual display (hearts, skulls, text)
└── HUDController.ts  - Controller (manages Model & View)
```

## 🎮 Usage

### Basic Setup

```typescript
import { HUDModel } from "./screens/HUD/HUDModel";
import { HUDController } from "./screens/HUD/HUDController";

// Create model (shared across games)
const hudModel = new HUDModel();

// In your game (FirstGame or SecondGame):
const hudLayer = new Konva.Layer();
stage.add(hudLayer);

const hudController = new HUDController(hudLayer, hudModel);

// Set game state
hudModel.setCurrentGame("firstGame");
hudController.update();
```

### Game 1 (Cannon Battle)

```typescript
// When player hits enemy
hudModel.damageEnemy(1);
hudModel.setObjective("Nice shot!");
hudController.update();

// When player takes damage
hudModel.damagePlayer(1);
hudModel.setObjective("ARRRR! Be careful!");
hudController.update();
```

### Game 2 (Island Questions)

**Game Mechanics:**

- 5 islands total
- Islands 1-4: Collect one map piece per island
- Island 5: Find the treasure!
- Wrong answer = lose 1 heart + move down a position (can't go below start)
- Fresh 4 hearts at the start

```typescript
// Fresh hearts for Game 2!
hudModel.resetPlayerHealth();
hudModel.setCurrentGame("secondGame");
hudController.update();

// When landing on a new island
hudModel.setCurrentIsland(2); // Island 2
hudModel.setObjective("Island 2: Answer to collect map piece!");
hudController.update();

// Correct answer - collect map piece & advance
hudModel.collectMapPiece();
hudModel.advanceToNextIsland();
hudModel.setObjective(
  `Map piece collected! ${hudModel.getMapPieces().collected}/4`
);
hudController.update();

// Wrong answer - lose health, move down
hudModel.damagePlayer(1);
hudModel.setObjective("Wrong! You slipped down!");
hudController.update();

// Reaching final island (Island 5)
if (hudModel.isOnFinalIsland() && hudModel.hasAllMapPieces()) {
  hudModel.setCurrentGame("victory");
  hudModel.setObjective("You found the treasure! 🏆");
  hudController.update();
}
```

## 🎨 Visual Display

**Game 1:**

```
┌──────────────────────────────────────────────┐
│ You: ❤️❤️❤️❤️  Enemy: 💀💀💀💀                 │
│          Defeat the enemy ship!              │
├──────────────────────────────────────────────┤
```

**Game 2:**

```
┌──────────────────────────────────────────────┐
│ You: ❤️❤️❤️❤️   Island 3/5          🗺️ 2/4 │
├──────────────────────────────────────────────┤
```

_Note: 4 map pieces from islands 1-4, treasure found on island 5_

## 📊 Model API

### Health Management

- `getPlayerHealth()` - Returns current player health (0-4)
- `damagePlayer(amount)` - Reduce player health (no healing in game!)
- `resetPlayerHealth()` - Reset to 4 hearts (for Game 2 fresh start)
- `isPlayerDefeated()` - Check if health is 0

### Enemy (Game 1 only)

- `getEnemyHealth()` - Returns enemy health (0-4)
- `damageEnemy(amount)` - Reduce enemy health
- `isEnemyDefeated()` - Check if enemy is defeated
- `resetEnemyHealth()` - Reset enemy to 4 hits

### Map Pieces (Game 2 only)

- `getMapPieces()` - Returns `{collected, total}` (max 4 pieces)
- `collectMapPiece()` - Increment collected pieces (one per island)
- `hasAllMapPieces()` - Check if all 4 pieces collected

### Island Tracking (Game 2 only)

- `getCurrentIsland()` - Returns current island number (1-5)
- `setCurrentIsland(island)` - Set current island
- `advanceToNextIsland()` - Move to next island
- `isOnFinalIsland()` - Check if on island 5 (treasure island)

### Game State

- `getCurrentGame()` - Returns "menu" | "firstGame" | "secondGame" | "victory"
- `setCurrentGame(game)` - Change game state (auto-updates HUD)
- `getCurrentObjective()` - Get current objective text
- `setObjective(text)` - Set custom objective

## 🔄 Auto-Switching

The HUD automatically shows/hides elements based on `currentGame`:

- **FirstGame**: Shows enemy skulls, hides map pieces
- **SecondGame**: Shows map pieces, hides enemy skulls
- **Always visible**: Player hearts, objective text
