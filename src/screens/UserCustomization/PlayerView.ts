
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
        // Create a background scroll image placeholder
        const background = new Konva.Rect({
            x: 50,
            y: 20,
            width: this.stage.width() - 100,
            height: this.stage.height() - 40,
            fill: '#D2B48C', // A tan color for the scroll
            cornerRadius: 10,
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

        // Captain's Name Input Placeholder
        const nameInput = new Konva.Rect({
            x: 100,
            y: 180,
            width: 300,
            height: 40,
            fill: 'white',
            stroke: 'black',
            strokeWidth: 2,
            cornerRadius: 5,
        });
        this.layer.add(nameInput);

        const nameInputText = new Konva.Text({
            x: 110,
            y: 190,
            text: 'Enter your name...',
            fontSize: 18,
            fontFamily: 'Calibri',
            fill: 'gray',
        });
        this.layer.add(nameInputText);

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
        const shipColors = ['red', 'blue', 'green', '#006400', 'black'];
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
            x: this.stage.width() / 2 - 100,
            y: 420,
            text: 'CHOOSE YOUR AVATAR',
            fontSize: 20,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(avatarLabel);

        // Avatar Placeholders
        const pirateAvatar = new Konva.Rect({
            x: this.stage.width() / 2 - 150,
            y: 460,
            width: 100,
            height: 100,
            fill: 'lightblue',
            stroke: 'black',
            strokeWidth: 2,
            name: 'avatar',
            avatarType: 'pirate',
        });
        this.layer.add(pirateAvatar);

        const pirateText = new Konva.Text({
            x: this.stage.width() / 2 - 130,
            y: 500,
            text: 'Pirate',
        });
        this.layer.add(pirateText);

        const girlAvatar = new Konva.Rect({
            x: this.stage.width() / 2 + 50,
            y: 460,
            width: 100,
            height: 100,
            fill: 'lightpink',
            stroke: 'black',
            strokeWidth: 2,
            name: 'avatar',
            avatarType: 'girl',
        });
        this.layer.add(girlAvatar);

        const girlText = new Konva.Text({
            x: this.stage.width() / 2 + 80,
            y: 500,
            text: 'Girl',
        });
        this.layer.add(girlText);

        // Skin tone swatches
        const skinTones = ['#FFDFC4', '#E0AC87', '#C68642', '#8D5524', '#61380B', '#3a2d27'];
        skinTones.forEach((color, index) => {
            const colorSwatch = new Konva.Circle({
                x: this.stage.width() / 2 - 100 + index * 40,
                y: 590,
                radius: 15,
                fill: color,
                stroke: 'black',
                strokeWidth: 2,
                name: 'skinTone',
            });
            this.layer.add(colorSwatch);
        });


        // "START TREASURE HUNT" Button
        const startButton = new Konva.Label({
            x: this.stage.width() / 2 - 150,
            y: this.stage.height() - 100,
        });

        startButton.add(new Konva.Tag({
            fill: '#8B4513', // A brown color for the button
            lineJoin: 'round',
            shadowColor: 'black',
            shadowBlur: 10,
            shadowOffset: { x: 10, y: 10 },
            shadowOpacity: 0.5,
            cornerRadius: 10,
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

    /**
     * Binds a click event handler to the avatar selection boxes.
     * @param handler The function to execute when an avatar is clicked.
     */
    public bindAvatarSelection(handler: (avatar: string) => void) {
        this.layer.find('Rect').forEach(rect => {
            if (rect.getAttr('name') === 'avatar') {
                rect.on('click', () => {
                    handler(rect.getAttr('avatarType'));
                });
            }
        });
    }

    /**
     * Binds a click event handler to the skin tone swatches.
     * @param handler The function to execute when a skin tone is clicked.
     */
    public bindSkinToneSelection(handler: (color: string) => void) {
        this.layer.find('Circle').forEach(circle => {
            if (circle.getAttr('name') === 'skinTone') {
                circle.on('click', () => {
                    const color = circle.fill();
                    if (color) {
                        handler(color);
                    }
                });
            }
        });
    }
}






