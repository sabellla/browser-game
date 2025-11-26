import { OverworldModel } from './overworldmodel';
import { OverworldView } from './overworldview';
import { getQuestionForIsland } from './overworldQuiz/generator';
import { createQuizOverlay } from './overworldQuizOverlay';

/**
 *
 * this just wires up the basics and draws the initial ship.
 */
export class OverworldController {
	private model: OverworldModel;
	private view: OverworldView;
	private quizOverlay = createQuizOverlay();


	constructor(model: OverworldModel, view: OverworldView) {
		this.model = model;
		this.view = view;
	}

	/**
	 * Initializes the view and draws the ship at the starting position.
	 */
	// This function starts the overworld! It draws the sea, the ship, and puts the ship in the right spot.
	public init(playerName?: string) {
		// Get sea size from the model
		const dims = this.model.getSeaDimensions();
		this.view.init(dims.width, dims.height, playerName);
		// Draw the ship at its starting position
		this.view.setShipPosition(this.model.getShipPosition());
		this.view.showIslands?.(this.model.getIslands());

		//Sabell set up island click handling
		this.view.setIslandClickHandler((islandId) => {
			const island = this.model.getIsland(islandId);
			if (!island || island.cleared) return;
			this.launchQuestion(island);
		});

		// Add WASD keyboard handling
		window.addEventListener('keydown', (e) => {
			let moved = false;
			let direction: 'up' | 'down' | 'left' | 'right' | undefined = undefined;
			
			switch (e.key.toLowerCase()) {
				case 'w':
					this.model.moveShip('up');
					direction = 'up';
					moved = true;
					break;
				case 'a':
					this.model.moveShip('left');
					direction = 'left';
					moved = true;
					break;
				case 's':
					this.model.moveShip('down');
					direction = 'down';
					moved = true;
					break;
				case 'd':
					this.model.moveShip('right');
					direction = 'right';
					moved = true;
					break;
			}
			if (moved && direction) {
				this.view.setShipPosition(this.model.getShipPosition());
				this.view.setShipDirection(direction);
			}
		});
	}
	private async launchQuestion(island: { id: string; x: number; y: number; equation: string; }) {
		const problem = getQuestionForIsland(island);
		this.quizOverlay.mount(problem, (result) => {
			if (result === "success") {
				// Move ship to dock next to the island
				this.model.moveShipToIsland(island);
				// Update the view to show the new ship position
				this.view.setShipPosition(this.model.getShipPosition());
				this.model.markIslandCleared(island.id);
				this.view.markIslandCleared?.(island.id);
				
				// Add success feedback
				console.log(`⚓ Ship successfully docked at ${island.id}!`);
				
				// Optional: Add visual celebration effect
				this.celebrateSuccess(island);
			} else if (result === "exit") {
				console.log(`🚢 Ship decided not to visit ${island.id}`);
			}
		});

	}

	/**
	 * Add a brief celebration effect when player successfully solves a problem
	 */
	private celebrateSuccess(island: { id: string; x: number; y: number; equation: string; }): void {
		// Simple console celebration - could be enhanced with visual effects later
		setTimeout(() => {
			console.log(`🎉 Welcome to ${island.id}! Problem solved successfully!`);
		}, 500);
	}



}
