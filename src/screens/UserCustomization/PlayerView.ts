
import Konva from 'konva';
// We need our box of information (PlayerModel) to know what to draw.
import { PlayerModel } from './PlayerModel';

/**
 * This is the PlayerView. It's like the TV screen for our game.
 * It draws everything you see, like the buttons and pictures.
 * It gets the information from the Model (the box of information) to show the right things.
 * When you click on something, it tells the Controller.
 */
export class PlayerView {

    private stage: Konva.Stage;
    // A layer is like a clear sheet of plastic we put on top of our paper.
    // We can draw things on the layer.
    private layer: Konva.Layer;
    // This is our box of information.
    private model: PlayerModel;

    private isEditingName: boolean = false;
    private nameInputText: Konva.Text;
    private nameInputCursor: Konva.Line;

    /**
     * This is a special function that runs when we first create our PlayerView screen.
     * @param containerId This is the name of the box in our webpage where the game will go.
     * @param model This is our box of information (PlayerModel).
     */
    constructor(containerId: string, model: PlayerModel) {
        this.model = model;

        // We create our big piece of paper (Stage) and tell it where to go on the webpage.
        this.stage = new Konva.Stage({
            container: containerId,
            width: 800, // Make it as wide as the menu screen.
            height: 600, // Make it as tall as the menu screen.
        });

        // We create a clear sheet of plastic (Layer) to draw on.
        this.layer = new Konva.Layer();
        // We put the layer on top of our paper (Stage).
        this.stage.add(this.layer);

        // We draw everything for the first time.
        this.draw();

        this.stage.on('click', (e) => {
            if (e.target.getAttr('name') === 'nameInputRect') {
                this.isEditingName = true;
                this.nameInputCursor.visible(true);
                this.layer.batchDraw();
            } else {
                this.isEditingName = false;
                this.nameInputCursor.visible(false);
                this.layer.batchDraw();
            }
        });

        window.addEventListener('keydown', (e) => {
            if (this.isEditingName) {
                this.handleNameInput(e);
            }
        });
    }

    /**
     * This function draws everything on the screen.
     * It's like erasing the clear sheet and drawing everything again to show what's new.
     */
    public render() {
        // Erase everything on the layer.
        this.layer.destroyChildren();
        // Draw everything again.
        this.draw();
        // This tells the screen to hurry up and show the new drawings.
        this.layer.batchDraw();
    }

    /**
     * This is where we draw all the shapes and words on the screen.
     */
    private draw() {
        // We draw a big rectangle to look like an old paper scroll.
        const background = new Konva.Rect({
            x: 0,
            y: 0,
            width: this.stage.width(),
            height: this.stage.height(),
            fill: '#D2B48C', // A tan color, like old paper.
            cornerRadius: 0, // No corner radius for a full-screen background
        });
        this.layer.add(background);

        // --- Here we make all the things you see on the screen ---

        // This is the title at the top of the screen.
        const title = new Konva.Text({
            x: 0,
            y: 20,
            width: this.stage.width(),
            text: 'PERSONALIZE YOUR ADVENTURE',
            fontSize: 30,
            fontFamily: 'Calibri',
            fill: 'black',
            align: 'center',
        });
        this.layer.add(title);

        // This is the label that says "CAPTAIN'S NAME".
        const captainNameLabel = new Konva.Text({
            x: 50,
            y: 80,
            text: "CAPTAIN'S NAME",
            fontSize: 20,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(captainNameLabel);

        // This is the box where you can type your name.
        const nameInputRect = new Konva.Rect({
            x: 50,
            y: 110,
            width: 300,
            height: 40,
            fill: 'white',
            stroke: 'black',
            strokeWidth: 2,
            cornerRadius: 5,
            name: 'nameInputRect',
        });
        this.layer.add(nameInputRect);

        // This is the text that will be displayed in the input box
        this.nameInputText = new Konva.Text({
            x: 60,
            y: 120,
            text: this.model.getPlayerName(),
            fontSize: 18,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(this.nameInputText);

        // This is the cursor for the input box
        this.nameInputCursor = new Konva.Line({
            points: [60, 115, 60, 145],
            stroke: 'black',
            strokeWidth: 1,
            visible: false,
        });
        this.layer.add(this.nameInputCursor);

        this.startCursorAnimation();

        // This is the label that says "SHIP COLOR".
        const shipColorLabel = new Konva.Text({
            x: 450,
            y: 80,
            text: 'SHIP COLOR',
            fontSize: 20,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(shipColorLabel);

        // This is where we will show the picture of the ship.
        const shipImage = new Konva.Image({
            x: 450,
            y: 110,
            width: 150,
            height: 150,
        });
        this.layer.add(shipImage);

        // We get the ship picture from our files.
        const imageObj = new Image();
        imageObj.onload = () => {
            // When the picture is ready, we put it on the screen.
            shipImage.image(imageObj);
            this.layer.batchDraw();
        };
        imageObj.src = '/boat.png'; // The picture is named boat.png

        // These are the little circles of color you can pick for your ship.
        const shipColors = ['red', 'blue', 'green', '#006400', 'black'];
        shipColors.forEach((color, index) => {
            const colorSwatch = new Konva.Circle({
                x: 470 + index * 40,
                y: 280,
                radius: 15,
                fill: color,
                // If this is the color you picked, we draw a gold border around it.
                stroke: color === this.model.getShipColor() ? 'gold' : 'black',
                strokeWidth: color === this.model.getShipColor() ? 4 : 2,
            });
            this.layer.add(colorSwatch);
        });

        // This is the label that says "CHOOSE YOUR CHARCTER".
        const avatarLabel = new Konva.Text({
            x: 0,
            y: 330,
            width: this.stage.width(),
            text: 'CHOOSE YOUR CHARCTER',
            fontSize: 20,
            fontFamily: 'Calibri',
            fill: 'black',
            align: 'center',
        });
        this.layer.add(avatarLabel);

        // This is the box for the boy avatar.
        const maleAvatar = new Konva.Rect({
            x: this.stage.width() / 2 - 120,
            y: 360,
            width: 100,
            height: 100,
            fill: 'lightblue',
            stroke: 'black',
            strokeWidth: 2,
            name: 'avatar',
            avatarType: 'male',
        });
        this.layer.add(maleAvatar);

        // This is the word "Boy" under the box.
        const maleText = new Konva.Text({
            x: this.stage.width() / 2 - 90,
            y: 470,
            text: 'Male',
        });
        this.layer.add(maleText);

        // This is the box for the girl avatar.
        const femaleAvatar = new Konva.Rect({
            x: this.stage.width() / 2 + 20,
            y: 360,
            width: 100,
            height: 100,
            fill: 'lightpink',
            stroke: 'black',
            strokeWidth: 2,
            name: 'avatar',
            avatarType: 'female',
        });
        this.layer.add(femaleAvatar);

        // This is the word "Girl" under the box.
        const femaleText = new Konva.Text({
            x: this.stage.width() / 2 + 50,
            y: 470,
            text: 'Female',
        });
        this.layer.add(femaleText);

            // These are the little circles of color for the skin tone.
            const skinTones = ['#FFDFC4', '#E0AC87', '#C68642', '#8D5524', '#61380B', '#3a2d27'];
            const startX = (this.stage.width() - (skinTones.length * 40 - 20)) / 2; // Center the swatches
            skinTones.forEach((color, index) => {
                const colorSwatch = new Konva.Circle({
                    x: startX + index * 40,
                    y: 510,
                    radius: 15,
                    fill: color,
                    stroke: 'black',
                    strokeWidth: 2,
                    name: 'skinTone',
                });
                this.layer.add(colorSwatch);
            });


        // This is the big button at the bottom to start the game.
        const startButton = new Konva.Label({
            x: this.stage.width() / 2 - 75, // Center the button
            y: 540,
        });

        // We give the button a brown background and a shadow to make it look cool.
        startButton.add(new Konva.Tag({
            fill: '#8B4513',
            lineJoin: 'round',
            shadowColor: 'black',
            shadowBlur: 10,
            shadowOffset: { x: 10, y: 10 },
            shadowOpacity: 0.5,
            cornerRadius: 10,
        }));

        // This is the text on the button.
        startButton.add(new Konva.Text({
            text: 'START GAME',
            fontFamily: 'Calibri',
            fontSize: 24,
            padding: 15,
            fill: 'white',
        }));
        this.layer.add(startButton);

        // The screen doesn't do anything when you click the button.
        // It waits for the Controller to tell it what to do.
    }

    private handleNameInput(e: KeyboardEvent) {
        if (e.key === 'Backspace') {
            const currentText = this.nameInputText.text();
            this.nameInputText.text(currentText.slice(0, -1));
        } else if (e.key.length === 1) {
            this.nameInputText.text(this.nameInputText.text() + e.key);
        }
        this.updateCursorPosition();
        this.layer.batchDraw();
    }

    private updateCursorPosition() {
        const textWidth = this.nameInputText.width();
        this.nameInputCursor.x(60 + textWidth);
    }

    private startCursorAnimation() {
        const anim = new Konva.Animation(() => {
            // The cursor should only be visible when isEditingName is true
            if (!this.isEditingName) {
                this.nameInputCursor.visible(false);
                return;
            }
            // Blink the cursor
            this.nameInputCursor.visible(!this.nameInputCursor.visible());
        }, this.layer);
        anim.start();
    }

    public getPlayerName() {
        return this.nameInputText.text();
    }

    // --- These functions are for the Controller to use ---

    /**
     * This tells the screen what to do when you click on a ship color.
     * @param handler This is the function the Controller gives us to run.
     */
    public ShipColorSelection(handler: (color: string) => void) {
        // We find all the circles on the screen.
        this.layer.find('Circle').forEach(circle => {
            // When you click on a circle...
            circle.on('click', () => {
                // ...we get its color...
                const color = circle.fill();
                if (color) {
                    // ...and we run the function the Controller gave us.
                    handler(color);
                }
            });
        });
    }

    /**
     * This tells the screen what to do when you click the start button.
     * @param handler This is the function the Controller gives us to run.
     */
    public StartGame(handler: () => void) {
        // We find the button and tell it to run the Controller's function when it's clicked.
        this.layer.findOne('Label').on('click', handler);
    }

    /**
     * This tells the screen what to do when you click on an avatar box.
     * @param handler This is the function the Controller gives us to run.
     */
    public AvatarSelection(handler: (avatar: string) => void) {
        // We find all the rectangles on the screen.
        this.layer.find('Rect').forEach(rect => {
            // If the rectangle is an avatar box...
            if (rect.getAttr('name') === 'avatar') {
                // ...we tell it to run the Controller's function when it's clicked.
                rect.on('click', () => {
                    handler(rect.getAttr('avatarType'));
                });
            }
        });
    }

    /**
     * This tells the screen what to do when you click on a skin tone color.
     * @param handler This is the function the Controller gives us to run.
     */
    public SkinToneSelection(handler: (color: string) => void) {
        // We find all the circles on the screen.
        this.layer.find('Circle').forEach(circle => {
            // If the circle is a skin tone circle...
            if (circle.getAttr('name') === 'skinTone') {
                // ...we tell it to run the Controller's function when it's clicked.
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






