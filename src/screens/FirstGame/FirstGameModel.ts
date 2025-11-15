/**
 * FirstGameModel - The Brain of the Game
 *
 * This holds ALL the data for the pirate battle game:
 * - Player boat position, health, name
 * - Enemy boat position, health
 * - Wave animation state
 * - Game state (intro, playing, game over)
 *
 * It doesn't know HOW to draw things - that's the View's job!
 * It just stores the data and provides methods to change it.
 */
export class FirstGameModel {
	private correctAnswer: string;
	private feedbackState: 'none' | 'correct' | 'incorrect';

	constructor() {
		this.correctAnswer = '10'; // placeholder 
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
