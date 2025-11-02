
import Konva from 'konva';
import { PlayerModel } from './PlayerModel';

/**
 * The View in the MVC pattern. It is responsible for rendering the user interface.
 * The View gets data from the Model to display, but it doesn't directly modify the Model.
 * It listens for user input and forwards it to the Controller.
 */
export class PlayerView {
    private stage: Konva.Stage;
    private layer: Konva.Layer;
    private model: PlayerModel;

    /**
     * @param containerId The ID of the HTML element that will contain the Konva stage.
     * @param model The Model that holds the application's data.
     */
    constructor(containerId: string, model: PlayerModel) {
        this.model = model;

        // The Konva Stage is the top-level container for all visible content.
        this.stage = new Konva.Stage({
            container: containerId,
            width: window.innerWidth,
            height: window.innerHeight,
        });

        // A Layer is a container for shapes and other nodes.
        this.layer = new Konva.Layer();
        this.stage.add(this.layer);

        this.draw();
    }

    /**
     * Renders the entire view. This method is called to draw and redraw the UI.
     */
    public render() {
        this.layer.destroyChildren(); // Clear the layer before redrawing
        this.draw();
        this.layer.batchDraw(); // Efficiently redraw the layer
    }

    /**
     * Creates and draws all the visual elements on the screen.
     */
    private draw() {
        // Create a background. In a real application, this could be an image.
        const background = new Konva.Rect({
            x: 0,
            y: 0,
            width: this.stage.width(),
            height: this.stage.height(),
            fill: '#f0f0f0', // A light gray background
        });
        this.layer.add(background);

        // --- UI Elements ---

        // Title Text
        const title = new Konva.Text({
            x: this.stage.width() / 2 - 200,
            y: 50,
            text: 'PERSONALIZE YOUR ADVENTURE',
            fontSize: 30,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(title);

        // "CAPTAIN'S NAME" Label
        const captainNameLabel = new Konva.Text({
            x: 100,
            y: 150,
            text: "CAPTAIN'S NAME",
            fontSize: 20,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(captainNameLabel);

        // "SHIP COLOR" Label
        const shipColorLabel = new Konva.Text({
            x: 500,
            y: 150,
            text: 'SHIP COLOR',
            fontSize: 20,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(shipColorLabel);

        // Ship Image
        const shipImage = new Konva.Image({
            x: 500,
            y: 200,
            width: 150,
            height: 150,
        });
        this.layer.add(shipImage);

        // Load the ship image from the public folder.
        const imageObj = new Image();
        imageObj.onload = () => {
            shipImage.image(imageObj);
            this.layer.batchDraw();
        };
        imageObj.src = '/boat.png'; // Assumes boat.png is in the public folder

        // Color swatches for the ship
        const shipColors = ['red', 'blue', 'green', '#654321', 'black'];
        shipColors.forEach((color, index) => {
            const colorSwatch = new Konva.Circle({
                x: 520 + index * 40,
                y: 370,
                radius: 15,
                fill: color,
                stroke: color === this.model.getShipColor() ? 'gold' : 'black',
                strokeWidth: color === this.model.getShipColor() ? 4 : 2,
            });
            this.layer.add(colorSwatch);
        });

        // "CHOOSE YOUR AVATAR" Label
        const avatarLabel = new Konva.Text({
            x: 100,
            y: 450,
            text: 'CHOOSE YOUR AVATAR',
            fontSize: 20,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(avatarLabel);

        // "START TREASURE HUNT" Button
        const startButton = new Konva.Label({
            x: this.stage.width() / 2 - 150,
            y: this.stage.height() - 100,
        });

        startButton.add(new Konva.Tag({
            fill: 'green',
            lineJoin: 'round',
            shadowColor: 'black',
            shadowBlur: 10,
            shadowOffset: { x: 10, y: 10 },
            shadowOpacity: 0.5,
        }));

        startButton.add(new Konva.Text({
            text: 'START TREASURE HUNT',
            fontFamily: 'Calibri',
            fontSize: 24,
            padding: 15,
            fill: 'white',
        }));
        this.layer.add(startButton);

        // The view itself does not handle clicks. It just creates the button.
        // The Controller will be responsible for adding event listeners.
    }

    // --- Methods to be called by the Controller ---

    /**
     * Binds a click event handler to the ship color swatches.
     * @param handler The function to execute when a color swatch is clicked.
     */
    public bindShipColorSelection(handler: (color: string) => void) {
        this.layer.find('Circle').forEach(circle => {
            circle.on('click', () => {
                const color = circle.fill();
                if (color) {
                    handler(color);
                }
            });
        });
    }

    /**
     * Binds a click event handler to the start button.
     * @param handler The function to execute when the start button is clicked.
     */
    public bindStartGame(handler: () => void) {
        this.layer.findOne('Label').on('click', handler);
    }
}






