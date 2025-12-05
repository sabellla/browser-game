
import Konva from "konva";
import { OverworldModel } from "./overworldmodel";

export class OverworldView {
	private stage!: Konva.Stage;
	private layer!: Konva.Layer;
	private model: OverworldModel = new OverworldModel();

	private shipShape!: Konva.Shape;
	private nameLabel?: Konva.Text;
	private seaWidth: number = 800;
	private seaHeight: number = 600;
	private islandMarkers: Map<string, Konva.Group> = new Map();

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
		// Only rotate the ship shape, not the entire layer
		this.shipShape.rotation(angle);
		// Only redraw the main layer (not the debug layer)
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

		// Add island1.png to the overworld
		this.addIsland();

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
			fontFamily: 'Pirata One',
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
			fontFamily: 'Pirata One',
			fill: 'white',
			align: 'center',
			width: maxNameWidth,
		});
		this.layer.add(this.nameLabel);

		// Show everything on the screen!
		this.layer.draw();

		// Ensure any existing island markers are visible after initial draw
		this.islandMarkers.forEach((group) => this.layer.add(group));
		this.layer.batchDraw();
	}

	/**
	 * Render skull/flag markers for the islands provided by the model.
	 */
	public showIslands(
		islands: Array<{
			id: string;
			name?: string;
			x: number;
			y: number;
			cleared: boolean;
			radius?: number;
		}>
	) {
		if (!this.layer) return;
		// Remove existing markers
		this.islandMarkers.forEach((group) => group.destroy());
		this.islandMarkers.clear();

		for (const island of islands) {
			const group = new Konva.Group({ x: island.x, y: island.y });
			const radius = island.radius ?? 60;
			const flagYOffset = -radius - 16;

			const pole = new Konva.Rect({
				x: -6,
				y: flagYOffset - 2,
				width: 4,
				height: 36,
				fill: '#3a3a3a',
				cornerRadius: 2,
			});
			group.add(pole);

			const flagBg = new Konva.Rect({
				x: 4,
				y: flagYOffset - 2,
				width: 32,
				height: 22,
				fill: island.cleared ? '#6c757d' : '#000',
				cornerRadius: 6,
			});
			group.add(flagBg);

			const skull = new Konva.Text({
				x: 10,
				y: flagYOffset - 6,
				text: island.cleared ? '⚑' : '☠',
				fontSize: 14,
				fill: '#fff',
			});
			group.add(skull);

			if (radius < 50) {
				group.scale({ x: 0.9, y: 0.9 });
			}

			// Make flags feel interactive by mirroring the island click handler + cursor feedback.
			group.setAttr('data-island-id', island.id);
			group.on('mouseenter', () => {
				this.stage?.container().style.setProperty('cursor', 'pointer');
			});
			group.on('mouseleave', () => {
				this.stage?.container().style.setProperty('cursor', 'default');
			});
			group.on('click', () => {
				this.onIslandClick?.(island.id);
			});

			this.islandMarkers.set(island.id, group);
			this.layer.add(group);
		}

		this.layer.batchDraw();
	}

	/**
	 * Mark an island visually cleared (change flag style)
	 */
	public markIslandCleared(id: string) {
		const marker = this.islandMarkers.get(id);
		if (!marker) return;

		try {
			marker.getChildren().forEach((node: Konva.Node) => {
				if (node instanceof Konva.Text) {
					node.text('⚑');
				} else if (node instanceof Konva.Rect) {
					(node as Konva.Rect).fill('#6c757d');
				}
			});
			this.layer.batchDraw();
		} catch (err) {
			console.error('Failed to update island marker', err);
		}
	}


	/**
	 * setShipPosition: move the ship shape to the given position and redraw the layer.
	 */
	public setShipPosition(position: { x: number; y: number }) {
		if (!this.layer || !this.shipShape) return;
		this.shipShape.x(position.x);
		this.shipShape.y(position.y);
		// Move the name label above the ship
		if (this.nameLabel) {
			const labelWidth = this.nameLabel.width();
			this.nameLabel.x(position.x  - labelWidth / 2); // Center above ship 
			this.nameLabel.y(position.y - 45); // Moved higher above the ship 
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
				fontFamily: 'Pirata One',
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

	public animateShipTo(
		target: { x: number; y: number },
		duration: number = 1, // seconds
		onFinish?: () => void
	) {
		if (!this.shipShape) return;
	
		const tween = new Konva.Tween({
			node: this.shipShape,
			x: target.x,
			y: target.y,
			duration: duration,
			easing: Konva.Easings.EaseInOut,
	
			onFinish: () => {
				// Move name label too
				if (this.nameLabel) {
					const labelWidth = this.nameLabel.width();
					this.nameLabel.x(target.x - labelWidth / 2);
					this.nameLabel.y(target.y - 45);
				}
	
				if (onFinish) onFinish();
			}
		});
	
		tween.play();
	}
	
	

	//sabella code for event handler
	private onIslandClick?: (islandId: string) => void;
	public setIslandClickHandler(handler: (islandId: string) => void) {
		this.onIslandClick = handler;
	}

	/**
	 * addIsland: loads and displays island1.png on the overworld screen.
	 */
	private addIsland(): void {
		// Second island - lower left area
		const imageObj2 = new window.Image();
		imageObj2.onload = () => {
			const island2 = new Konva.Image({
				x: 100, // Position on the left side of the screen
				y: 400, // Position it in the lower area
				image: imageObj2,
				width: 150, // Make it slightly smaller
				height: 150,
				rotation: 30, // Rotate 30 degrees clockwise
				offsetX: 75, // Center the rotation around the middle of the island (width/2)
				offsetY: 75, // Center the rotation around the middle of the island (height/2)
			});
			island2.setAttr('islandID', 'island2');
			island2.on('click', () => {  //event listener
				if (this.onIslandClick) {                               //make island clickable
					this.onIslandClick('island2');
				}
			});
			this.layer.add(island2);
			this.layer.batchDraw();
		};
		imageObj2.onerror = (err) => {
			console.error('Failed to load second island1.png:', err);
		};
		imageObj2.src = '/island1.png';

		// Third island - upper left area
		const imageObj3 = new window.Image();
		imageObj3.onload = () => {
			const island3 = new Konva.Image({
				x: 280,
				y: 120,
				image: imageObj3,
				width: 120, // Make it smaller
				height: 120,
				rotation: -25, // Rotate 25 degrees counter-clockwise
				offsetX: 60, // Center the rotation around the middle of the island (width/2)
				offsetY: 60, // Center the rotation around the middle of the island (height/2)
			});
			island3.setAttr('islandID', 'island3');
			island3.on('click', () => {  //event listener
				if (this.onIslandClick) {                               //make island clickable
					this.onIslandClick('island3');
				}
			});
			this.layer.add(island3);
			this.layer.batchDraw();
		};
		imageObj3.onerror = (err) => {
			console.error('Failed to load third island1.png:', err);
		};
		imageObj3.src = '/island1.png';

		// Fourth island - lower right area
		const imageObj4 = new window.Image();
		imageObj4.onload = () => {
			const island4 = new Konva.Image({
				x: 450,
				y: 430,
				image: imageObj4,
				width: 200,
				height: 200,
				rotation: 55, // Rotate 75 degrees clockwise
				offsetX: 50, // Center the rotation around the middle of the island (width/2)
				offsetY: 50, // Center the rotation around the middle of the island (height/2)
			});
			island4.setAttr('islandID', 'island4');
			island4.on('click', () => {  //event listener
				if (this.onIslandClick) {                               //make island clickable
					this.onIslandClick('island4');
				}
			});
			this.layer.add(island4);
			this.layer.batchDraw();
		};
		imageObj4.onerror = (err) => {
			console.error('Failed to load fourth island1.png:', err);
		};
		imageObj4.src = '/island1.png';

		// Fifth island - center of the screen
		const imageObj5 = new window.Image();
		imageObj5.onload = () => {
			const island5 = new Konva.Image({
				x: 400, // Center horizontally (800/2 = 400)
				y: 300, // Center vertically (600/2 = 300)
				image: imageObj5,
				width: 130, // Medium size
				height: 130,
				rotation: -15, // Slight counter-clockwise rotation
				offsetX: 65, // Center the rotation around the middle of the island (width/2)
				offsetY: 65, // Center the rotation around the middle of the island (height/2)
			});
			island5.setAttr('islandID', 'island5');
			island5.on('click', () => {  //event listener
				if (this.onIslandClick) {                               //make island clickable
					this.onIslandClick('island5');
				}
			});
			this.layer.add(island5);
			this.layer.batchDraw();
		};
		imageObj5.onerror = (err) => {
			console.error('Failed to load fifth island1.png:', err);
		};
		imageObj5.src = '/island1.png';

		// Sixth island - right area of the screen
		const imageObj6 = new window.Image();
		imageObj6.onload = () => {
			const island6 = new Konva.Image({
				x: 600, // Position on the right side of the screen
				y: 150, // Position it in the upper-right area
				image: imageObj6,
				width: 140, // Medium size
				height: 140,
				rotation: 20, // Slight clockwise rotation
				offsetX: 70, // Center the rotation around the middle of the island (width/2)
				offsetY: 70, // Center the rotation around the middle of the island (height/2)
			});
			island6.setAttr('islandID', 'island6');
			island6.on('click', () => {  //event listener
				if (this.onIslandClick) {                               //make island clickable
					this.onIslandClick('island6');
				}
			});
			this.layer.add(island6);
			this.layer.batchDraw();
		};
		imageObj6.onerror = (err) => {
			console.error('Failed to load sixth island1.png:', err);
		};
		imageObj6.src = '/island1.png';

		// Seventh island - below island6 in right area
		const imageObj7 = new window.Image();
		imageObj7.onload = () => {
			const island7 = new Konva.Image({
				x: 620, // Position slightly right of island6
				y: 380, // Position further below island6 (island6 is at y=150)
				image: imageObj7,
				width: 120, // Slightly smaller than island6
				height: 120,
				rotation: -30, // Counter-clockwise rotation for variety
				offsetX: 60, // Center the rotation around the middle of the island (width/2)
				offsetY: 60, // Center the rotation around the middle of the island (height/2)
			});
			island7.setAttr('islandID', 'island7');
			island7.on('click', () => {  //event listener
				if (this.onIslandClick) {                               //make island clickable
					this.onIslandClick('island7');
				}
			});
			this.layer.add(island7);
			this.layer.batchDraw();
		};
		imageObj7.onerror = (err) => {
			console.error('Failed to load seventh island1.png:', err);
		};
		imageObj7.src = '/island1.png';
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

