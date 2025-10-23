### US1 - Display of Game Menu
- [] Create HTML(?) layout for landing screen
- [] Add game title
- [] Add start button
- [] Add non-functional (for now) instructions, "about"/settings, difficulty selector buttons
- [] Style layout with CSS
- [] Test clicking start button loads next page

### US2 - Start of Game
- [] Create overview page that is navigated to once start button is clicked
  - [] Add text explaining goal/how to of game (US3)
  - [] Add continue button
- [] Style layout with CSS

### US3 - Display of Game Instructions
- [] Goes with US2, add text to next screen after clicking start button
  - [] Text should be something like "You've been shipwrecked, solve the equations to take your boat to safety"
  - [] Possibly include different techniques to solve equations (would need another user story for this- something about going back to this page when needed)
- [] Create HTML(?) section to display current system of linear equations
  - [] Start with hardcoded sample equations
- [] Ensure correct format of equations
- [] Add container for user input of solutions
  - [] x = [   ] , etc
- [] Add non-functional (for now) "Submit" button

### US4 - Understanding Game's Objective
- [] Create "Problem" page - goes with US7
- [] Add text explaining that the opponent is hijacking/attacking etc, need to solve equations to get to safety
- [] Add (placeholder) image of opponent/opponents ship- should be clear to user
  - [] Ensure use of these same images in all instances of opponent
- [] Same idea for mini games, use problem page with text explanations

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
