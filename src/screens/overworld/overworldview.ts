import Konva from "konva";

export class OverworldView {
	private stage!: Konva.Stage;
	private layer!: Konva.Layer;
	private shipShape!: Konva.Shape;
	private seaWidth: number = 800;
	private seaHeight: number = 600;

	/**
	 * init: create the Konva stage and layer and draw the sea background.
	 */
	public init(containerId: string, width?: number, height?: number) {
		// Use provided width/height if given, otherwise keep defaults
		this.seaWidth = width ?? this.seaWidth;
		this.seaHeight = height ?? this.seaHeight;

		// Create the Konva stage inside the container element
		this.stage = new Konva.Stage({
			container: containerId,
			width: this.seaWidth,
			height: this.seaHeight,
		});

		// Create a layer for drawing
		this.layer = new Konva.Layer();
		this.stage.add(this.layer);

		// Draw a rectangle to represent the sea background
		const sea = new Konva.Rect({
			x: 0,
			y: 0,
			width: this.seaWidth,
			height: this.seaHeight,
			fill: '#87CEEB', // light blue
		});
		this.layer.add(sea);

		// Create a simple ship placeholder (rectangle). Position will be updated by render().
		this.shipShape = new Konva.Rect({
			x: 100,
			y: 100,
			width: 40,
			height: 40,
			fill: 'blue',
			stroke: 'black',
			strokeWidth: 2,
		});
		this.layer.add(this.shipShape);

		// Draw everything to the canvas
		this.layer.draw();
	}

	// NOTE: other view functions (render, setShipImage) will be added separately.
}

