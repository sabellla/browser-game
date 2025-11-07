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
	public init(containerId: string) {
		// Get sea size from the model
		const dims = this.model.getSeaDimensions();
		this.view.init(containerId, dims.width, dims.height);
		// Draw the ship at its starting position
		this.view.setShipPosition(this.model.getShipPosition());
	}
}
