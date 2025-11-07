import Konva from "konva";

	/**
     * image of the ship
	 */
	public setShipImage(url: string): Promise<void> {
		return new Promise((resolve, reject) => {
			const imageObj = new window.Image();
			imageObj.onload = () => {
				// Remove the old rectangle ship shape
				if (this.shipShape) {
					this.shipShape.destroy();
				}
				// Create a new Konva.Image at the current ship position
				const shipImage = new Konva.Image({
					x: this.shipShape ? this.shipShape.x() : 100,
					y: this.shipShape ? this.shipShape.y() : 100,
					image: imageObj,
					width: 48,
					height: 48,
				});
				this.shipShape = shipImage;
				this.layer.add(shipImage);
				this.layer.batchDraw();
				resolve();
			};
			imageObj.onerror = (err) => reject(err);
			imageObj.src = url;
		});
	}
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


	/**
	 * setShipPosition: move the ship shape to the given position and redraw the layer.
	 */
	public setShipPosition(position: { x: number; y: number }) {
        //iniit has to run first otherwise we would get errors 
		if (!this.layer || !this.shipShape) return;

        // making new position for ship
		this.shipShape.x(position.x);
		this.shipShape.y(position.y);

		this.layer.batchDraw();
	}



	/**
	 * setShipImage: replaces the ship rectangle with an image from the given URL.
	 */
	public setShipImage(url: string): Promise<void> {
		return new Promise((resolve, reject) => {
			const imageObj = new window.Image();
			imageObj.onload = () => {
				// Remove the old rectangle ship shape
				if (this.shipShape) {
					this.shipShape.destroy();
				}
				// Create a new image at the current ship position
				const shipImage = new Konva.Image({
					x: this.shipShape ? this.shipShape.x() : 100,
					y: this.shipShape ? this.shipShape.y() : 100,
					image: imageObj,
					width: 48,
					height: 48,
				});
				this.shipShape = shipImage;
				this.layer.add(shipImage);
				this.layer.batchDraw();
				resolve();
			};
			imageObj.onerror = (err) => reject(err);
			imageObj.src = url;
		});
	}
}

