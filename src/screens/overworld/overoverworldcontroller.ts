import { OverworldModel } from './overworldmodel';
import { OverworldView } from './overworldview';

/**
 *
 * this just wires up the basics and draws the initial ship.
 */
export class OverworldController {
	private model: OverworldModel;
	private view: OverworldView;
	private visitedIslands: Set<string> = new Set(); // Track which islands have been visited
	private currentIsland: string | null = null; // Track which island we're currently on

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
				
				// Check for island collision
				const collidedIsland = this.model.checkIslandCollision();
				
				// Only trigger collision if we're entering a new island
				if (collidedIsland && collidedIsland !== this.currentIsland) {
					this.currentIsland = collidedIsland;
					this.handleIslandCollision(collidedIsland);
				} else if (!collidedIsland) {
					// We're no longer on any island
					this.currentIsland = null;
				}
			}
		});
	}

	/**
	 * Handles collision with an island - triggers screen transition
	 * @param islandId The ID of the collided island
	 */
	private handleIslandCollision(islandId: string) {
		console.log(`Ship entered ${islandId}!`);
		
		const isFirstVisit = !this.visitedIslands.has(islandId);
		this.visitedIslands.add(islandId);
		
		// Show different messages for first visit vs return visit
		const visitType = isFirstVisit ? 'discovered' : 'returned to';
		
		switch (islandId) {
			case 'island1':
				alert(`You ${visitType} the First Island! (This will open the First Game)`);
				// TODO: Trigger first game screen
				break;
			case 'island2':
				alert(`You ${visitType} the Second Island! (This will open a different screen)`);
				// TODO: Trigger second game or different screen
				break;
			case 'island3':
				alert(`You ${visitType} the Third Island!`);
				// TODO: Trigger another screen
				break;
			case 'island4':
				alert(`You ${visitType} the Fourth Island!`);
				// TODO: Trigger another screen
				break;
			case 'island5':
				alert(`You ${visitType} the Central Island!`);
				// TODO: Trigger central hub or special screen
				break;
			default:
				alert(`You ${visitType} an unknown island: ${islandId}`);
		}
	}
}
