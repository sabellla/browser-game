// fix structure later just for testing now
import {
  OverworldModel,
  type Island,
} from "./screens/overworld/overworldmodel";
import { OverworldView } from "./screens/overworld/overworldview";
import { OverworldController } from "./screens/overworld/overoverworldcontroller";
import { SecondGameController } from "./screens/SecondGame/SecondGameController"; // ⬅️ add

import { MenuController } from "./screens/Menu/MenuController";
import { FirstGameController } from "./screens/FirstGame/FirstGameController";
// --- GLOBAL LAUNCH FUNCTION FOR RANDOM ENCOUNTERS ---
// Ensure a lightweight launcher exists so overworld can call `window.launchFirstGame()` anytime.
if (
  typeof window !== "undefined" &&
  !(window as any)._firstGameBootstrapInstalled
) {
  (window as any)._firstGameBootstrapInstalled = true;
  (window as any).launchFirstGame = function (
    overridePlayerData?: { name?: string; shipColor?: string },
    onComplete?: () => void
  ) {
    // Find or create the Konva container used for FirstGame
    let container = document.getElementById(
      "konva-container"
    ) as HTMLDivElement | null;
    if (!container) {
      container = document.createElement("div");
      container.id = "konva-container";
      document.body.appendChild(container);
    }

    // Ensure container styling so visuals align
    Object.assign(container.style, {
      position: "relative",
      width: "800px",
      height: "600px",
      margin: "0 auto",
      padding: "0",
      boxSizing: "border-box",
      overflow: "hidden",
      background: "transparent",
    } as CSSStyleDeclaration);

    // Clear any previous children so we get a fresh stage
    while (container.firstChild) container.removeChild(container.firstChild);

    // Prepare player data (fallbacks)
    const pd = overridePlayerData || { name: "Captain", shipColor: "white" };

    // Instantiate and start the FirstGameController
    try {
      const controller = new FirstGameController(
        container as any,
        pd as any,
        onComplete
      );
      controller.start?.();
      // Expose for debugging
      (window as any)._firstGameController = controller;
    } catch (err) {
      console.error("launchFirstGame failed:", err);
    }
  };
}
import { PlayerModel } from "./screens/UserCustomization/PlayerModel";
import { PlayerView } from "./screens/UserCustomization/PlayerView";
import { PlayerController } from "./screens/UserCustomization/PlayerController";
import { HowtoplayController } from "./screens/Instructions/HowtoplayController";
// TEMPORARY: Import SecondGame instructions for testing
// import { HowtoplayController as Game2InstructionsController } from "./screens/SecondGame/Instructions/HowtoplayController"; // removed, only using main HowtoplayController
// TEMPORARY: Import HUD test
import { testHUD } from "./screens/HUD/HUDTest"; // remove later

// Overworld MVC setup
const overworldModel = new OverworldModel();
const overworldView = new OverworldView();
const overworldController = new OverworldController(
  overworldModel,
  overworldView
);
// Whenever the player clears the quiz on an island, launch the battle flow defined below.
overworldController.setPostQuizHandler(handleIslandBattleRequest);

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
gameContainer.style.display = "none";
document.body.appendChild(gameContainer);

// Game state management
let menuController: MenuController | null = null;
let firstGameController: FirstGameController | null = null;
let secondGameController: SecondGameController | null = null; // ⬅️ add next to other controllers
let playerController: PlayerController | null = null;
let instructionsController: HowtoplayController | null = null;
// let game2InstructionsController: Game2InstructionsController | null = null; // removed, no such class
// Additional state used by startup flow
let playerData: { name: string; shipColor: string } | null = null;
let hasViewedInstructions: boolean = false; // Track if user has viewed instructions
const INSTRUCTIONS_VIEWED_KEY = "piratesLinearSeas_firstGameInstructionsViewed";
let isIslandBattleInProgress = false; // Prevents double-launching the first mini-game

// Check if user has already viewed instructions (from previous session)
if (localStorage.getItem(INSTRUCTIONS_VIEWED_KEY) === "true") {
  hasViewedInstructions = true;
}

// (Game2 instructions temporary helpers removed)

// Initialize menu
function initializeMenu() {
  overworldController.setMovementEnabled(false);
  // Clean up any existing first game
  firstGameController = null;
  customizationContainer.style.display = "none";
  canvas.style.display = "block";

  menuController = new MenuController(
    canvas,
    showUserCustomization, // "Start Game"
    showHowTo, // "How To"
    startSecondGame // ✅ NEW: second minigame
  );
  menuController.start();
}
type SecondGameStartOptions = {
  goalMountains?: number;
  showCompletionAlert?: boolean;
  onComplete?: () => void;
};

function startSecondGame(options?: SecondGameStartOptions) {
  console.log("Starting Second Minigame…");
  overworldController.setMovementEnabled(false);

  // Clean up / hide other screens
  if (menuController) {
    menuController.dispose();
    menuController = null;
  }
  if (instructionsController) {
    instructionsController.destroy?.();
    instructionsController = null;
  }
  if (playerController) {
    customizationContainer.style.display = "none";
    playerController = null;
  }
  firstGameController = null;

  // This minigame uses the main canvas (not the Konva div)
  gameContainer.style.display = "none";
  canvas.style.display = "block";

  // Restart controller fresh
  secondGameController?.dispose?.();
  secondGameController = new SecondGameController(canvas, {
    goalMountains: options?.goalMountains,
    showCompletionAlert: options?.showCompletionAlert,
    onComplete: () => {
      secondGameController?.dispose?.();
      secondGameController = null;
      options?.onComplete?.();
    },
  });
  secondGameController.start();

  // (Optional) add a temporary back-to-menu hotkey while testing
  if (!options?.onComplete) {
    window.addEventListener("keydown", onBackToMenuOnce, { once: true });
    function onBackToMenuOnce(e: KeyboardEvent) {
      if (e.key === "Escape") {
        secondGameController?.dispose?.();
        secondGameController = null;
        initializeMenu();
      }
    }
  }
}

// Expose startSecondGame globally so other modules (overworld) can invoke it
if (typeof window !== "undefined") {
  (window as any).startSecondGame = startSecondGame;
}

// Show user customization screen this to save the ship they chose
let lastPlayerModel: PlayerModel | null = null;
function showUserCustomization() {
  console.log("Showing user customization screen...");
  overworldController.setMovementEnabled(false);
  if (menuController) {
    menuController.dispose();
    menuController = null;
  }

  // This is to hide the canvas
  canvas.style.display = "none";
  // This is to hide the game container
  gameContainer.style.display = "none";
  // This is to show the customization container
  customizationContainer.style.display = "block";

  const playerModel = new PlayerModel();
  lastPlayerModel = playerModel; //saves chose ship

  const playerView = new PlayerView(
    "user-customization-container",
    playerModel
  );
  playerController = new PlayerController(
    playerModel,
    playerView,
    showOverworld
  );

  // Decide what happens after customization:
  // If user hasn't viewed instructions, show them first. Otherwise go to overworld.
  const nextStep = hasViewedInstructions
    ? showOverworld
    : showInstructionsBeforeOverworld;

  playerController = new PlayerController(playerModel, playerView, nextStep);
  playerController.init();
}

// Show instructions before going to overworld (for first-time players)

function showInstructionsBeforeOverworld() {
  console.log("Showing instructions before overworld...");

  // Mark that user has now viewed instructions
  hasViewedInstructions = true;
  localStorage.setItem(INSTRUCTIONS_VIEWED_KEY, "true");

  // Dispose customization screen
  if (playerController) {
    customizationContainer.style.display = "none";
    playerController = null;
  }

  // Hide other screens
  canvas.style.display = "none";
  customizationContainer.style.display = "none";
  gameContainer.style.display = "block";

  // Clear the container
  gameContainer.innerHTML = "";

  // Create instructions controller - when done, go to overworld
  instructionsController = new HowtoplayController(
    gameContainer,
    800,
    600,
    showOverworld // After instructions, go to overworld
  );
}

// Show the overworld after customization
function showOverworld(skipInit = false) {
  console.log("Transitioning to overworld...");
  // Hide the customization and menu/game screens
  customizationContainer.style.display = "none";
  canvas.style.display = "none";
  gameContainer.style.display = "none";
  // Show the overworld
  const konvaContainer = document.getElementById("konva-container");
  if (konvaContainer) {
    konvaContainer.style.display = "block";

    // Only initialize if not already initialized (e.g., first time or after customization)
    if (!skipInit) {
      let playerName = lastPlayerModel
        ? lastPlayerModel.getPlayerName()
        : playerData?.name ?? "";
      overworldController.init(playerName);
      // Set the ship image based on the color the player picked
      const colorChoice = lastPlayerModel
        ? lastPlayerModel.getShipColor()
        : playerData?.shipColor ?? "white";
      const resolvedName =
        playerName && playerName.trim().length > 0 ? playerName : "Captain";
      const resolvedColor = colorChoice || "white";
      let shipImageSrc = "/ship(1).png";
      if (resolvedColor === "green") {
        shipImageSrc = "/ship(4).png";
      } else if (resolvedColor === "blue") {
        shipImageSrc = "/ship(5).png";
      } else if (resolvedColor === "yellow") {
        shipImageSrc = "/ship(6).png";
      }
      overworldView.setShipImage(shipImageSrc);
      overworldView.setPlayerName(resolvedName);
      playerData = { name: resolvedName, shipColor: resolvedColor };
    }

    overworldController.setMovementEnabled(true);
  }
}

// Start game function (this will be called when the game actually starts after customization)
// NOTE: This function now ONLY prepares the DOM container for FirstGame.
// It does NOT automatically start the FirstGame - that should be triggered by the overworld
// or coworker's free-moving boat implementation when ready.
function startGame() {
  overworldController.setMovementEnabled(false);
  // Dispose customization screen and switch to first game
  if (playerController) {
    // This is to hide the customization container
    customizationContainer.style.display = "none";
    playerController = null;
  }

  // This is to hide the game container
  gameContainer.style.display = "none";
  // This is to show the canvas
  canvas.style.display = "block";

  // Hide canvas and old game container, create new one for Konva
  canvas.style.display = "none";
  gameContainer.style.display = "block";
  gameContainer.innerHTML = ""; // Clear previous content

  // Also hide the overworld canvas so the battle takes the full focus.
  const overworldCanvas = document.getElementById("konva-container");
  if (overworldCanvas) {
    overworldCanvas.style.display = "none";
  }

  // Create a new div for the first game (DOM prepared but game not started)
  const firstGameContainer = document.createElement("div");
  firstGameContainer.style.width = "800px";
  firstGameContainer.style.height = "600px";
  gameContainer.appendChild(firstGameContainer);

  // ⚠️ IMPORTANT: FirstGame is NOT started here automatically!
  // Instead, we expose a launcher that the overworld or free-moving boat logic can call.
  // This keeps FirstGame decoupled from the start flow..
  const launchFirstBattle = (
    overridePlayerData?: {
      name: string;
      shipColor: string;
    },
    onComplete?: () => void
  ) => {
    if (firstGameController) {
      console.warn("FirstGame already launched");
      return;
    }

    const dataToUse = overridePlayerData || playerData || undefined;

    // FirstGameController currently expects a single container argument.
    firstGameController = new FirstGameController(
      firstGameContainer as any,
      dataToUse as any,
      onComplete
    );

    // If we have player customization data, try to apply it (best-effort via any cast)
    if (dataToUse) {
      try {
        // set model/player name if available
        (firstGameController as any).model =
          (firstGameController as any).model || {};
        (firstGameController as any).model.playerName = dataToUse.name;
        (firstGameController as any).model.playerShipColor =
          dataToUse.shipColor;
        // also try to call view helper if present
        if (
          (firstGameController as any).view &&
          typeof (firstGameController as any).view.setPlayerShipColor ===
            "function"
        ) {
          (firstGameController as any).view.setPlayerShipColor(
            dataToUse.shipColor
          );
        }
      } catch (e) {
        // ignore if controller shape differs
      }
    }

    if (firstGameController.start) firstGameController.start();

    // remove the launcher to prevent accidental re-launch
  };

  (window as any).launchFirstGame = launchFirstBattle;

  // 🚫 DO NOT call window.launchFirstGame() here!
  // The overworld or free-moving boat logic will call it when the mini-game should start.
  console.log(
    "FirstGame container prepared. Call window.launchFirstGame() to start the game."
  );
}

/**
 * Creates the player profile we pass to FirstGame, falling back to defaults when
 * the customization screen has not run yet.
 */
function derivePlayerProfile(): { name: string; shipColor: string } {
  const nameCandidate =
    lastPlayerModel?.getPlayerName?.() || playerData?.name || "Captain";
  const colorCandidate =
    lastPlayerModel?.getShipColor?.() || playerData?.shipColor || "white";
  return {
    name:
      nameCandidate && nameCandidate.trim().length > 0
        ? nameCandidate
        : "Captain",
    shipColor: colorCandidate || "white",
  };
}

/**
 * Responds to overworld island interactions by spinning up the battle mini-game
 * using the very same flow as the "Test Pirate Battle" button.
 */
function handleIslandBattleRequest(payload: {
  island: Island;
  trigger: "click" | "proximity";
}) {
  if (isIslandBattleInProgress) {
    console.warn(
      "Ignoring island battle request because one is already running."
    );
    return;
  }

  isIslandBattleInProgress = true;
  const islandId = payload.island.id;
  const profile = derivePlayerProfile();
  playerData = profile;
  console.log(
    `Launching FirstGame from island ${payload.island.id} via ${payload.trigger}.`
  );

  startGame();

  setTimeout(() => {
    const launch = (window as any).launchFirstGame as
      | ((
          data?: { name: string; shipColor: string },
          onComplete?: (result?: {
            success: boolean;
            islandId?: string;
          }) => void,
          islandId?: string
        ) => void)
      | undefined;
    if (typeof launch !== "function") {
      console.error(
        "launchFirstGame was not ready after preparing the game container."
      );
      isIslandBattleInProgress = false;
      return;
    }

    launch(
      profile,
      (result?: { success: boolean; islandId?: string }) => {
        if (result && result.success) {
          // Victory: clean up and proceed to second game
          firstGameController = null;
          gameContainer.innerHTML = "";
          gameContainer.style.display = "none";
          startSecondGame({
            goalMountains: 3,
            showCompletionAlert: false,
            onComplete: () => finalizeIslandBattle(islandId),
          });
        } else {
          // Defeat: Return to overworld immediately, then show message overlay
          isIslandBattleInProgress = false; // Reset flag FIRST to allow retry
          firstGameController = null;
          gameContainer.innerHTML = "";
          gameContainer.style.display = "none";
          gameContainer.style.visibility = "visible"; // Reset visibility for next time
          overworldController.markIslandUncompleted(islandId);
          showOverworld(true);
        }
      },
      islandId
    );
  }, 75);
}

function finalizeIslandBattle(islandId: Island["id"]) {
  console.log(`Island ${islandId} fully cleared after both mini-games.`);
  isIslandBattleInProgress = false;
  overworldController.completeIsland(islandId);
  showOverworld();
}

// Show how to play function
function showHowTo() {
  console.log("Showing how to play...");
  overworldController.setMovementEnabled(false);

  // Mark that user viewed instructions via "How To" button from menu
  hasViewedInstructions = true;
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
  customizationContainer.style.display = "none";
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
      showUserCustomization();
    }
  );
}

// (Removed temporary Game2 instructions test helper to keep build clean)

// TEMPORARY: Add test button for Second Game Instructions (Island)
const testButton = document.getElementById("testButton");
if (testButton) {
  testButton.addEventListener("click", () => {
    console.log("Showing Second Game Instructions (Island)...");

    // Hide menu and other screens
    if (menuController) {
      menuController.dispose();
      menuController = null;
    }
    canvas.style.display = "none";
    customizationContainer.style.display = "none";
    gameContainer.style.display = "block";
    gameContainer.innerHTML = "";

    // Show instructions for the second game with "second" gameType
    // This will eventually be triggered when player reaches first island
    instructionsController = new HowtoplayController(
      gameContainer,
      800,
      600,
      () => {
        // After instructions complete, show message that game is coming soon
        console.log("Island instructions complete - game coming soon");
        if (instructionsController) {
          instructionsController.destroy();
          instructionsController = null;
        }

        // Show coming soon message
        gameContainer.innerHTML = `
          <div style="
            width: 800px;
            height: 600px;
            background: linear-gradient(to bottom, #1a1a2e, #0f3460);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: white;
            font-family: Arial, sans-serif;
          ">
            <h1 style="font-size: 48px; margin-bottom: 20px;">🏝️ Island Adventure</h1>
            <p style="font-size: 24px; margin-bottom: 40px;">Second Game Coming Soon!</p>
            <button id="backToMenuFromIsland" style="
              padding: 15px 30px;
              font-size: 20px;
              background: #e94560;
              color: white;
              border: none;
              border-radius: 10px;
              cursor: pointer;
            ">Back to Menu</button>
          </div>
        `;

        document
          .getElementById("backToMenuFromIsland")
          ?.addEventListener("click", () => {
            gameContainer.style.display = "none";
            initializeMenu();
          });
      },
      "second" // Pass gameType as "second" for island instructions
    );
  });
}

// TEMPORARY: Add test button listener (removed due to no Game2 test handler)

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

    // Prepare the game container and expose the launcher
    startGame();

    // Actually launch the FirstGame immediately for testing
    setTimeout(() => {
      if ((window as any).launchFirstGame) {
        (window as any).launchFirstGame(playerData);
      }
    }, 100);
  });
}

// Start with the menu
initializeMenu();
