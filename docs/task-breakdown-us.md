### US1 - Display of Game Menu

- [] Create HTML(?) layout for landing screen
- [] Add game title
- [] Add start button
- [] Add non-functional (for now) instructions, "about"/settings, difficulty selector buttons
- [] Style layout with CSS
- [] Test clicking start button loads next page

### US2 - Start of Game

- [x] Create overview page that is navigated to once start button is clicked
  - [x] Add text explaining goal/how to of game (US3)
  - [x] Add continue button ("Start Adventure!")
- [x] Style layout with Konva-based pirate theme
- [x] Create 3-slide instruction system (Welcome, Mission, How to Play)
- [x] Add animated pirate ship, treasure chest, and compass visuals
- [x] Implement navigation buttons (Previous, Next, Start Adventure)
- [] OPTIONAL: Make "Start Game" button also show instructions before launching game

### US3 - Display of Game Instructions (SPLIT: Instructions vs Gameplay)

**Part A: Instruction Screen (COMPLETE)**

- [x] Add text to instruction screen explaining game objective
- [x] Created pirate-themed explanatory text
- [x] Integrated with menu navigation ("How To Play" button)
- [x] Implemented automatic instruction display for first-time players
- [x] Added localStorage tracking to skip instructions for returning players

**Part B: In-Game Equation Display (BELONGS IN FIRSTGAME - PARTIALLY DONE)**

- [x] Integrated answer submission system in FirstGameController
- [x] Added `submitAnswer(answer: string)` method
- [x] Implemented feedback display system in FirstGameView
- [x] Added `showFeedback()` method with visual animations (✅/❌)
- [x] Created answer-checking logic in FirstGameModel
- [] Create HTML/Canvas or konva section in FirstGame to display linear equations
  - [] Start with hardcoded sample equations
- [] Ensure correct format of equations (e.g., "2x + 3y = 10")
- [] Add container for user input of solutions
  - [] x = [input field], y = [input field]
- [] Add functional "Submit" button to check answers (logic exists, UI needed)
- [x] Display feedback on correctness (✅ Correct! / ❌ Try again!)

### US4 - Understanding Game's Objective

- [x] Created "Cannon Battle" instruction slide explaining objective
- [x] Add text explaining opponent ship attacking
- [x] Text clearly states: need to solve graphing problems to aim cannons
- [x] Implemented HUD system to display health (hearts ❤️ and skulls 💀)
- [x] Added visual feedback for combat (hit effects, damage animations)
- [x] Integrated objective tracking in HUD display
- [] Add placeholder image of opponent ship to instructions
  - [] Could add second ship (darker/enemy colored) to instruction slide
- [x] Ensure opponent ship visual is used consistently in FirstGame (enemy ship renders during battle)
- [x] Add visual distinction between player and opponent in actual gameplay (separate positions, health displays)

### US5 - Progress Tracking

- []

### US6 - Game Personalization

- [x] On page after clicking start, add prompt to ask for player name
- [x] need container and submit button
- [x] Store name in variable (PlayerModel)
- [x] Same page, add prompt to ask for color choice of ship
  - [x] need container and submit button (visual color selection UI)
- [x] Store color in variable, link to update future screens with color of ship (PlayerModel tracks shipColor)
- [x] Ensure name is saved in all succeeding user prompts (passed to overworld and FirstGame)
- [x] Ensure ship is correct color in all succeeding visuals (overworldView.setShipImage() based on color)
- [] Ensure skipping personalization does not break flow of game (needs testing)

### US7 - Opponent Distinction

- [x] Create a clear opponent, such as a large black pirate ship or specific character (goes with US4)
- [x] Update UI to visually separate player vs opponent areas of screen (player left, enemy right)
- [x] Implement separate health tracking (player hearts ❤️ vs enemy skulls 💀)
- [x] Add visual combat feedback (hit effects, damage animations)

### US8 - Mini Game Repetition

- [x] Add navigation system to move between games
- [x] Created `goToSecondGame()` method in FirstGameController
- [x] Implemented `makeNavButton()` to create navigation buttons
- [] For each mini game, create a Replay button once game has finished
  - [] Clicking button should take the user back to the first page of mini game
  - [] First page of mini game includes objective and instructions
- [] Alongside Replay button, add a Continue On button to give user choice
  - [] User can only access Continue On once they complete the game, which involves getting answers correct
  - [] Continue on should send user out of mini game back to where they left off in overhead game

### US9 - Feedback for Incorrectness

- [x] Implemented visual feedback system for incorrect answers (❌ Try again!)
- [x] Implemented visual feedback for correct answers (✅ Correct!)
- [x] Created `showFeedback()` method in FirstGameView with animations
- [x] Feedback system supports both Konva animations and canvas text rendering
- [] Upon entering an incorrect answer, the game should spit out a detail/hint (ex. try using elimination)
- [] The feedback pop-up should include a "Try Again" button to exit the feedback and retry with new question
- [] Could add hints after 2 incorrect answers in a row
  - [] Or include a "Get a Hint" button next to "Try Again"
- [] "Your value for y is incorrect" - be specific with variables

### US10 - Gameplay Guidance

- []

### US11 - Game Modes

- [] Add menu options either on landing page or for each systems of equations question throughout game
- [] Easy = 1 system with hints enabled
- [] Normal = multiple systems/rounds with hints optional
- [] Hard = no hints
- Ensure mode selection actually affects game logic

---

## 📂 Architecture Notes: Instruction System

### Current Implementation (Game 1)

```
src/screens/
  ├── Instructions/
  │   ├── HowtoplayController.ts  ← Generic name, but only used for Game 1
  │   ├── HowtoplayModel.ts
  │   └── HowtoplayView.ts
  └── FirstGame/
      ├── FirstGameController.ts
      ├── FirstGameModel.ts
      └── FirstGameView.ts
```

**localStorage Key:** `piratesLinearSeas_instructionsRead`

### Planned Implementation (Game 2)

```
src/screens/
  ├── Instructions/              ← Keep for Game 1
  │   └── (current files)
  ├── FirstGame/
  │   └── (current files)
  └── SecondGame/
      ├── SecondGameController.ts
      ├── SecondGameModel.ts
      ├── SecondGameView.ts
      └── SecondGameInstructions/  ← NEW: Game 2 specific instructions
          ├── InstructionsController.ts
          ├── InstructionsModel.ts
          └── InstructionsView.ts
```

**localStorage Key for Game 2:** `piratesLinearSeas_instructionsRead_game2`

### Integration Strategy for Game 2 Instructions

1. **Copy the current Instructions folder structure** to `SecondGame/SecondGameInstructions/`
2. **Update the content in View** to explain Game 2 mechanics (different from cannon battle)
3. **Update localStorage key in Model** to track Game 2 instructions separately
4. **Update main.ts** to show Game 2 instructions before launching SecondGame

### Alternative: Shared Instructions with Dynamic Content

Could create one instruction system that accepts different content:

```typescript
new HowtoplayController(
  container,
  800,
  600,
  instructionContent, // Pass game-specific content
  onComplete
);
```

**Recommendation:** Keep separate instruction folders per game for clarity and maintainability.

---

## 🔧 Recent Technical Accomplishments

### FirstGame Integration & Architecture (Completed)

**✅ Team Code Integration**

- Merged three different implementations from team members into FirstGame
- Implemented dual API support: Konva-based (detailed) + Canvas-based (simplified)
- Both approaches work side-by-side without conflicts
- Controller accepts both `HTMLDivElement` and `HTMLCanvasElement` constructors

**✅ MVC Architecture Enhancements**

- **FirstGameController**: Added `draw()`, `submitAnswer()`, `makeNavButton()`, `goToSecondGame()`
- **FirstGameModel**: Added answer-checking system (`checkAnswer()`, `getFeedbackState()`, `resetFeedback()`)
- **FirstGameView**: Added `clear()`, `draw()`, dual-mode `showFeedback()` with animations

**✅ Game Flow Decoupling**

- FirstGame is NO LONGER auto-started when clicking "Start Game"
- Flow: Menu → Customization → Instructions (if first time) → Overworld
- FirstGame triggers from overworld via `window.launchFirstGame()`
- Created comprehensive integration guide in `src/screens/FirstGame/README.md`

**✅ HUD System Implementation**

- Real-time health display (❤️ hearts for player, 💀 skulls for enemy)
- Map pieces counter 🗺️
- Objective text display 🎯
- Fully integrated with FirstGame battle system

**✅ Instructions Flow Logic**

- `hasViewedInstructions` tracking (localStorage + session variable)
- First-time players automatically see instructions after customization
- Returning players skip directly to overworld
- Manual "How To Play" button marks instructions as viewed

**✅ Code Quality**

- Fixed all TypeScript compilation errors (PlayerView, HUDView, main.ts)
- Zero errors remaining in codebase
- Added proper type assertions and optional chaining for team code compatibility

**✅ Documentation**

- Created `src/screens/FirstGame/README.md` with complete architecture docs
- Documented dual API system, integration patterns, and launch instructions
- Added team collaboration notes and future enhancement suggestions

### Next Steps for FirstGame

- [ ] Connect FirstGame launch to overworld collision/interaction system
- [ ] Add equation display UI (hardcoded equations to start)
- [ ] Add input fields for x/y values with submit button
- [ ] Implement win/loss conditions tied to answer correctness
- [ ] Add replay/continue buttons after game completion
- [ ] Add detailed hints for incorrect answers

---
