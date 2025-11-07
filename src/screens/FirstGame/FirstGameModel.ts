export class FirstGameModel {
	private correctAnswer: string;
	private feedbackState: 'none' | 'correct' | 'incorrect';

	constructor() {
		this.correctAnswer = '10'; // placeholder for now
		this.feedbackState = 'none';
	}

	checkAnswer(answer: string) {
		if (answer === this.correctAnswer) {
			this.feedbackState = 'correct';
		} else {
			this.feedbackState = 'incorrect';
		}
	}

	getFeedbackState() {
		return this.feedbackState;
	}

	resetFeedback() {
		this.feedbackState = 'none';
	}
}
