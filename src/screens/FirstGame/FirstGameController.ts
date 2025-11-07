import { FirstGameView } from './FirstGameView';
import { FirstGameModel } from './FirstGameModel';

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

