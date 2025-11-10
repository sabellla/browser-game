
import Konva from "konva";

export class OverworldView {
	private stage!: Konva.Stage;
	private layer!: Konva.Layer;
	private shipShape!: Konva.Shape;
	private nameLabel?: Konva.Text;
	private seaWidth: number = 800;
	private seaHeight: number = 600;

	/**
	 * setShipDirection: rotates the ship to face the given direction.
	 * @param direction 'up' | 'down' | 'left' | 'right'
	 */
	public setShipDirection(direction: 'up' | 'down' | 'left' | 'right') {
		if (!this.shipShape) return;
		let angle = 0;
		switch (direction) {
			case 'up':
				angle = 0;
				break;
			case 'right':
				angle = 90;
				break;
			case 'down':
				angle = 180;
				break;
			case 'left':
				angle = -90;
				break;
			default:
				angle = 0;
		}
		this.shipShape.rotation(angle);
		this.layer.batchDraw();
	}

	/**
	 * init: create the Konva stage and layer and draw the sea background.
	 */
	// This function sets up our game screen. It draws the sea, the ship, and the player's name.
	// We always use the 'konva-container' for our game area.
	public init(width?: number, height?: number, playerName?: string) {
		// If someone gives us a width/height, use it. Otherwise, use our default.
		this.seaWidth = width ?? this.seaWidth;
		this.seaHeight = height ?? this.seaHeight;

		// Make our big piece of paper (the stage) in the 'konva-container' box.
		this.stage = new Konva.Stage({
			container: 'konva-container',
			width: this.seaWidth,
			height: this.seaHeight,
		});

		// Make a clear sheet to draw on (the layer)
		this.layer = new Konva.Layer();
		this.stage.add(this.layer);

		// Draw the sea! It's a big blue rectangle with a gradient.
		const sea = new Konva.Rect({
			x: 0,
			y: 0,
			width: this.seaWidth,
			height: this.seaHeight,
			fillLinearGradientStartPoint: { x: 0, y: 0 },
			fillLinearGradientEndPoint: { x: 0, y: this.seaHeight },
			fillLinearGradientColorStops: [
				0, '#4f9dd9',   // deep blue at the top
				0.5, '#1e90ff', // mid blue
				1, '#87ceeb'    // light blue at the bottom
			]
		});
		this.layer.add(sea);

		// Draw the ship! (We start with a blue rectangle, but this can be changed to a picture)
		this.shipShape = new Konva.Rect({
			x: 100,
			y: 100,
			width: 40,
			height: 40,
			fill: 'blue',
			stroke: 'black',
			strokeWidth: 2,
			offset: { x: 20, y: 20 }, // Center of the ship for rotation
		});
		this.layer.add(this.shipShape);

		// Draw the player's name above the ship
	// make the label wide enough for a name of length 15 and do ... if it's too long
	const maxNameWidth = 170; // fits about 18 charcters
		let displayName = playerName || '';
		// Create a temp Konva.Text to measure width
		let tempText = new Konva.Text({
			text: displayName,
			fontSize: 15,
			fontFamily: 'Calibri',
		});
		if (tempText.width() > maxNameWidth) {
			// add ... if too long
			let truncated = displayName;
			while (truncated.length > 0 && tempText.width() > maxNameWidth) {
				truncated = truncated.slice(0, -1);
				tempText.text(truncated + '...');
			}
			displayName = truncated + '...';
		}
		this.nameLabel = new Konva.Text({
			x: 100,
			y: 55, // Positioned higher above the initial ship position (was 80, now 55)
			text: displayName,
			fontSize: 18,
			fontFamily: 'Calibri',
			fill: 'white',
			align: 'center',
			width: maxNameWidth,
		});
		this.layer.add(this.nameLabel);

		// Show everything on the screen!
		this.layer.draw();
	}


	/**
	 * setShipPosition: move the ship shape to the given position and redraw the layer.
	 */
	public setShipPosition(position: { x: number; y: number }) {
		if (!this.layer || !this.shipShape) return;
		this.shipShape.x(position.x);
		this.shipShape.y(position.y);
		// Move the name label above the ship - positioned higher so it's not covered
		if (this.nameLabel) {
			const labelWidth = this.nameLabel.width();
			this.nameLabel.x(position.x + 20 - labelWidth / 2); // Center above ship (ship is 40px wide)
			this.nameLabel.y(position.y - 45); // Moved higher above the ship (was -20, now -45)
		}
		this.layer.batchDraw();
	}

	public setPlayerName(name: string) {
		if (this.nameLabel) {
			const maxNameWidth = 170; // fits about 15 characters at fontSize 18
			let displayName = name;
			// Create a temp Konva.Text to measure width
			let tempText = new Konva.Text({
				text: displayName,
				fontSize: 18,
				fontFamily: 'Calibri',
			});
			if (tempText.width() > maxNameWidth) {
				// Truncate and add ellipsis if too long
				let truncated = displayName;
				while (truncated.length > 0 && tempText.width() > maxNameWidth) {
					truncated = truncated.slice(0, -1);
					tempText.text(truncated + '...');
				}
				displayName = truncated + '...';
			}
			this.nameLabel.text(displayName);
			this.nameLabel.width(maxNameWidth);
			this.layer.batchDraw();
		}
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
					offset: { x: 24, y: 24 }, // Center of the image for rotation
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

