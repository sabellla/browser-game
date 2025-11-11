import { FirstGameView } from './FirstGameView';
import { FirstGameModel } from './FirstGameModel';

/**
 * FirstGameController - The Boss of the Game
 *
 * This connects the Model (data) and View (visuals) together.
 * It handles:
 * - Game loop (animation frame by frame)
 * - User interactions (keyboard, mouse clicks)
 * - Game flow (intro → playing → game over)
 * - Communication between Model and View
 * - HUD updates (health, objective)
 *
 * EDUCATION: The Controller is like a movie director!
 * - It tells the actors (Model and View) what to do
 * - It makes sure everything happens at the right time
 * - It responds to events (player presses a key, time passes)
 */
export class FirstGameController {
	private view: FirstGameView;
	private model: FirstGameModel;

	constructor(canvas: HTMLCanvasElement) {
		this.view = new FirstGameView(canvas);
		this.model = new FirstGameModel();
	}

	start() {
		this.view.draw();
	}

	submitAnswer(answer: string) {
		this.model.checkAnswer(answer);
		this.view.showFeedback(this.model.getFeedbackState());
	}
}

  makeNavButton() {
    const parent = this.canvas.parentElement ?? document.body;

    if (!parent.style.position) {
      parent.style.position = "relative";
    }

    const btn = document.createElement("button");
    btn.innerText = "Go to Second Game";
    Object.assign(btn.style, {
      position: "absolute",
      right: "16px",
      bottom: "16px",
      padding: "10px 14px",
      borderRadius: "10px",
      background: "#ffd166",
      fontWeight: "600",
      cursor: "pointer",
      zIndex: "500",
    });

    btn.addEventListener("click", () => {
      this.goToSecondGame();
    });

    parent.appendChild(btn);
    this.button = btn;
  }

  goToSecondGame() {
    // Remove first game button + clear view
    this.button?.remove();
    this.view.clear?.();

    // Create the second game controller and start it
    const second = new SecondGameController(this.canvas);
    second.start?.();
  }
}
