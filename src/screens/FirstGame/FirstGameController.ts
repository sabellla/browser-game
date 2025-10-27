import { FirstGameView } from './FirstGameView';

export class FirstGameController {
	private view: FirstGameView;

	constructor(canvas: HTMLCanvasElement) {
		this.view = new FirstGameView(canvas);
	}

	start() {
		this.view.draw();
	}
}

