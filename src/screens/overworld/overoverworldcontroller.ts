import { OverworldModel } from './overworldmodel';
import { OverworldView } from './overworldview';

/**
 *
 * this just wires up the basics and draws the initial ship.
 */
export class OverworldController {
	private model: OverworldModel;
	private view: OverworldView;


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


}
