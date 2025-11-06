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

**Part B: In-Game Equation Display (BELONGS IN FIRSTGAME - NOT DONE)**

- [] Create HTML/Canvas or konva section in FirstGame to display linear equations
  - [] Start with hardcoded sample equations
- [] Ensure correct format of equations (e.g., "2x + 3y = 10")
- [] Add container for user input of solutions
  - [] x = [input field], y = [input field]
- [] Add functional "Submit" button to check answers
- [] Display feedback on correctness

### US4 - Understanding Game's Objective

- [x] Created "Cannon Battle" instruction slide explaining objective
- [x] Add text explaining opponent ship attacking
- [x] Text clearly states: need to solve graphing problems to aim cannons
- [] Add placeholder image of opponent ship to instructions
  - [] Could add second ship (darker/enemy colored) to instruction slide
- [] Ensure opponent ship visual is used consistently in FirstGame
- [] Add visual distinction between player and opponent in actual gameplay

### US5 - Progress Tracking

- []

### US6 - Game Personalization

- [] On page after clicking start, add prompt to ask for player name
- [] need container and submit button
  -[] Store name in variable
- [] Same page, add prompt to ask for color choice of ship
  - [] need container and submit button
- [] Store color in variable, link to update future screens with color of ship
- [] Ensure name is saved in all succeeding user prompts, ensure ship is correct color in all succeeding visuals
- [] Ensure skipping personalization does not break flow of game

### US7 - Opponent Distinction

- [] Create a clear opponent, such as a large black pirate ship or specific character (goes with US4)
- [] Update UI to visually separate player vs opponent areas of screen

### US8 - Mini Game Repetition

- [] For each mini game, create a Replay button once game has finished
  - [] Clicking button should take the user back to the first page of mini game
  - [] First page of mini game includes objective and instructions
- [] Alonside Replay button, add a Continue On button to give user choice
  - [] User can only access Continue On once they complete the game, which involves getting answers correct
  - [] Continue on should send user out of mini game back to where they left off in overhead game

### US9 - Feedback for Incorrectness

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
