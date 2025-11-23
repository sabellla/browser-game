
import Konva from 'konva';
import { PlayerModel } from './PlayerModel';

/**
 * This is the PlayerView. It's like the TV screen for our game.
 * It draws everything you see, like the buttons and pictures.
 * It gets the information from the Model (the box of information) to show the right things.
 * When you click on something, it tells the Controller.
 */
export class PlayerView {

    //thes are all the things we need to draw on the screen
    //stage is the canvas
    // layer is where we draw
    //model is how we update the view based on the models info
    private stage: Konva.Stage;
    private layer: Konva.Layer;
    private model: PlayerModel;

    // these tracks text input state
    private isEditingName: boolean = false; // This tells us if the player is currently typing their name.
    private nameInputText!: Konva.Text; // This is the text that shows the player's name.
    private nameInputCursor!: Konva.Line; // This is the little blinking line that shows where the player is typing.

    /**
     * This is a special function that runs when we first create our PlayerView screen.
     * @param containerId this is the id of the HTML element where we will put our game screen.
     *  need by konva
     * @param model This is our box of information (PlayerModel).
     */
    constructor(containerId: string, model: PlayerModel) {
        this.model = model;

        // making it the same size as the menu screen
        this.stage = new Konva.Stage({
            container: containerId,
            width: 800, // Make it as wide as the menu screen.
            height: 600, // Make it as tall as the menu screen.
        });

        // create a new layer to draw on
        this.layer = new Konva.Layer();
        // adds the layer to the stage
        this.stage.add(this.layer);

        // We draw everything for the first time.
        this.draw();
        // For debugging: log clicks on the stage
        this.stage.on('click', (e) => {
        console.log('Stage clicked:', (e.target as Konva.Node).name());
        });
        /**
         * listens for clicks on the stage.
         * if you clicks on the name box, sets editingname to true
         * if you clicks anywhere else, sets editingname to false
         *  put here so we can make the view interactive aso soon as its created
         */
        this.stage.on('click', (e) => {
            // If the player clicks on the name box
            if ((e.target as Konva.Node).getAttr('name') === 'nameInputRect') {
                // ...we tell the computer that the player is typing their name.
                this.isEditingName = true;
                // We make the little blinking line appear.
                this.nameInputCursor.visible(true);
                // We tell the screen to hurry up and show the new drawings.
                this.layer.batchDraw();
            } else {
                // If the player clicks anywhere else...
                // ...we tell the computer that the player is not typing their name anymore.
                this.isEditingName = false;
                // We make the little blinking line disappear.
                this.nameInputCursor.visible(false);
                // We tell the screen to hurry up and show the new drawings.
                this.layer.batchDraw();
            }
        });

        // listens for key presses and calls handleNameInput to add or delete keys
        // saves the name as u type 
        window.addEventListener('keydown', (e) => {
            // If the player is typing their name
            if (this.isEditingName) {
                // we tell the computer to handle the key that was pressed.
                this.handleNameInput(e);
            }
        });
    }


    // redraws everything on the screen
    //we do this to show any updates the user made like picking color or typing letter
    public render() {
        // Erase everything on the layer.
        this.layer.destroyChildren();
        // Draw everything again.
        this.draw();
        // This tells the screen to hurry up and show the new drawings.
        this.layer.batchDraw();
    }


    /**
     * This function updates the ship image when the player picks a new color.
     * @param color The new ship color to show.
    */
    // maps a color to a ship image
    public updateShipImage(color: string) {
        // We find the ship image on the screen.
        const shipImage = this.layer.findOne('.shipImage') as Konva.Image;
        // If we can't find the ship image, we stop.
        if (!shipImage) return;

        // depending the color the user picked we set the ship image to the right picture
        let shipImageSrc = '/ship(1).png'; // Default ship picture.
        if (color === 'green') {
            shipImageSrc = '/ship(4).png'; 
        } else if (color === 'blue') {
            shipImageSrc = '/ship(5).png'; 
        } else if (color === 'yellow') {
            shipImageSrc = '/ship(6).png'; 
        } else if (color === 'white') {
            shipImageSrc = '/ship(1).png'; 
        }

        // we create an new image object
        const imageObj = new Image();
        // when the image loads change the ship image on the screen
        imageObj.onload = () => {
            // set the ship image to the new picture
            shipImage.image(imageObj);
            // draws it fast on screen
            this.layer.batchDraw();
        };
        // where to get the picture from the above if statements
        imageObj.src = shipImageSrc;
    }
        // this function goes thru the ship color circles and adds gold border to the selected color
        public highlightSelectedColor(selectedColor: string) {
            //find all konva circles that are labeled shipColor
            const circles = this.layer.find('.shipColor') as Konva.Circle[];
            // loop thru circles and add gold border to selected color
            circles.forEach((circle) => {
                const color = circle.fill();
                if (color === selectedColor) {
                circle.stroke('gold');
                circle.strokeWidth(4);
                } else {
                circle.stroke('black');
                circle.strokeWidth(2);
                }
            });

            this.layer.batchDraw();
        }


    /**
     * This is where we draw all the shapes and words on the screen.
     * and the tan background 
     */
    private draw() {

        const background = new Konva.Rect({
            x: 0,
            y: 0,
            width: this.stage.width(),
            height: this.stage.height(),
            fill: '#D2B48C', // A tan color, like old paper.
            cornerRadius: 0, 
        });
        this.layer.add(background);


        // This is the title at the top of the screen.
        const title = new Konva.Text({
            x: 0,
            y: 20,
            width: this.stage.width(),
            text: 'PERSONALIZE YOUR ADVENTURE',
            fontSize: 30,
            fontFamily: 'Pirata One',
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
            fontFamily: 'Pirata One',
            fill: 'black',
        });
        this.layer.add(captainNameLabel);

        // This is the white box where you can type your name. 
        const nameInputRect = new Konva.Rect({
            x: 50,
            y: 110,
            width: 300,
            height: 40,
            fill: 'white',
            stroke: 'black',
            strokeWidth: 2,
            cornerRadius: 5,
            name: 'nameInputRect', // We give the box a name so we can find it later.
        });
        this.layer.add(nameInputRect);

        // This is the text that will show what the player is typing.
        // new konva.Text to show the typed name
        this.nameInputText = new Konva.Text({
            x: 60,
            y: 120,
            //gets name from the model
            text: this.model.getPlayerName(),
            fontSize: 18,
            fontFamily: 'Pirata One',
            fill: 'black',
        });
        this.layer.add(this.nameInputText);

        // This is the little blinking line that shows where the player is typing.
        this.nameInputCursor = new Konva.Line({
            points: [60, 115, 60, 145],
            stroke: 'black',
            strokeWidth: 1,
            visible: false, // make it invisible at first.
        });
        this.layer.add(this.nameInputCursor);

        //  tell the little blinking line to start blinking.
        this.startCursorAnimation();

        // This is the label that says "SHIP COLOR".
        const shipColorLabel = new Konva.Text({
            x: 450,
            y: 80,
            text: 'SHIP COLOR',
            fontSize: 20,
            fontFamily: 'Pirata One',
            fill: 'black',
        });
        this.layer.add(shipColorLabel);

        // This is where we will show the picture of the ship.
        const shipImage = new Konva.Image({
            x: 450,
            y: 110,
            width: 150,
            height: 150,
            name: 'shipImage',
        }as unknown as Konva.ImageConfig);
        this.layer.add(shipImage);
        this.updateShipImage('white');

        // These are the little circles of color you can pick for your ship.
        const shipColors = ['white', 'green', 'blue', 'yellow'];
        shipColors.forEach((color, index) => {
            const colorCircles = new Konva.Circle({
                x: 470 + index * 40,
                y: 280,
                radius: 15,
                fill: color,
                // if this the color user chose draw a gold border around it.
                stroke: color === this.model.getShipColor() ? 'gold' : 'black',
                strokeWidth: color === this.model.getShipColor() ? 4 : 2,
                name: 'shipColor'
            });
            this.layer.add(colorCircles);
        });

        // This is the label that says "CHOOSE YOUR CHARCTER".
        const avatarLabel = new Konva.Text({
            x: 0,
            y: 330,
            width: this.stage.width(),
            text: 'CHOOSE YOUR CHARCTER',
            fontSize: 20,
            fontFamily: 'Pirata One',
            fill: 'black',
            align: 'center',
        });
        this.layer.add(avatarLabel);

        // This is the images for the male avatar
        Konva.Image.fromURL('/boypirate.png', (maleAvatar) => {
            maleAvatar.setAttrs({
                x: this.stage.width() / 2 - 120,
                y: 360,
                width: 100,
                height: 100,
                name: 'avatar',
                avatarType: 'male',
                stroke: this.model.getAvatar() === 'male' ? 'gold' : null,
                strokeWidth: this.model.getAvatar() === 'male' ? 6 : 0,
            } as unknown as Konva.ImageConfig);
            this.layer.add(maleAvatar);
            this.layer.batchDraw();
        });

        // This is the word "Male" under the box.
        const maleText = new Konva.Text({
            x: this.stage.width() / 2 - 90,
            y: 470,
            text: 'Male',
        });
        this.layer.add(maleText);

        // This is image for the female avatar.
        Konva.Image.fromURL('/girlpirate.png', (femaleAvatar) => {
            femaleAvatar.setAttrs({
                x: this.stage.width() / 2 + 20,
                y: 360,
                width: 100,
                height: 100,
                name: 'avatar',
                avatarType: 'female',
                stroke: this.model.getAvatar() === 'female' ? 'gold' : null,
                strokeWidth: this.model.getAvatar() === 'female' ? 6 : 0,
            } as unknown as Konva.ImageConfig);
            this.layer.add(femaleAvatar);
            this.layer.batchDraw();
        });

        // This is the word "Female" under the box.
        const femaleText = new Konva.Text({
            x: this.stage.width() / 2 + 50,
            y: 470,
            text: 'Female',
        });
        this.layer.add(femaleText);



        // This is the big button at the bottom to start the game.

        const startButton = new Konva.Label({
            x: this.stage.width() / 2 - 75, // Center the button
            y: 540,
            name: 'startButton',
            listening: true,
        });

        // customziing the button 
        const startTag = new Konva.Tag({
            fill: '#8B4513',
            lineJoin: 'round',
            shadowColor: 'black',
            shadowBlur: 10,
            shadowOffset: { x: 10, y: 10 },
            shadowOpacity: 0.5,
            cornerRadius: 10,
            listening: true,
        });
        startButton.add(startTag);

        // This is the text on the button.
        const startText = new Konva.Text({
            text: 'START GAME',
            fontFamily: 'Pirata One',
            fontSize: 24,
            padding: 15,
            fill: 'white',
            listening: true,
        });
        startButton.add(startText);
        this.layer.add(startButton);
        // Bring the button to the top so it receives mouse click events
        startButton.moveToTop();

        // Attach click handler here to ensure it's set after the button and can use it
        const startGameHandler = () => {
            console.log('Start Game button clicked!');
            if (this._startGameHandler) this._startGameHandler();
        };
        // makes it so anywhere they click on the button it works
        startTag.on('click', startGameHandler);
        startText.on('click', startGameHandler);
        startButton.on('click', startGameHandler);
        
        // It waits for the Controller to tell it what to do.
    }

    // This function is like a little helper that takes care of the player typing their name.
    private handleNameInput(e: KeyboardEvent) {
        // If the player presses the backspace key delete
        if (e.key === 'Backspace') {
            // we get the text that is currently in the name box.
            const currentText = this.nameInputText.text();
            // We take away the last letter.
            this.nameInputText.text(currentText.slice(0, -1));
        } else if (e.key.length === 1) {
            // If the player presses any other key that is just one letter
            //  add that letter to the end of the name.
            this.nameInputText.text(this.nameInputText.text() + e.key);
        }
        // We move the little blinking line to the end of the name.
        this.updateCursorPosition();
        // We tell the screen to hurry up and show the new drawings.
        this.layer.batchDraw();
    }

    // This function moves the little blinking line to the end of the name.
    private updateCursorPosition() {
        // We find out how wide the name is.
        const textWidth = this.nameInputText.width();
        // We move the little blinking line to the end of the name.
        this.nameInputCursor.x(textWidth);
    }

    // This function makes the little blinking line blink.
    private startCursorAnimation() {
        // We create a new animation.
        const anim = new Konva.Animation(() => {
            // The little blinking line should only be visible when the player is typing their name.
            if (!this.isEditingName) {
                this.nameInputCursor.visible(false);
                return;
            }
            // This makes the little blinking line appear and disappear.
            this.nameInputCursor.visible(!this.nameInputCursor.visible());
        }, this.layer);
        // We start the animation.
        anim.start();
    }

    // This function gives the player's name to the controller.
    public getPlayerName() {
        return this.nameInputText.text();
    }

    // These functions are for the Controller to use

    /**
     * This tells the screen what to do when you click on a ship color.
     * @param handler This is the function the Controller gives us to run.
     */
    public ShipColorSelection(handler: (color: string) => void) {
        this.layer.on('click', (e) => {
            // If the player clicked on a ship color circle
            if ((e.target as Konva.Node).name() === 'shipColor') {
                // We get the color of the ship they clicked on
                const color = (e.target as Konva.Node).getAttr('fill');
                // calls the handler function in the controller with the selected color
                handler(color);
            }
        });
    }


    /**
     * This tells the screen what to do when you click the start button.
     * @param handler This is the function the Controller gives us to run.
     */
    private _startGameHandler?: () => void;
     //store the start game handler function so the start button can use it
    public StartGame(handler: () => void) {
        // Store the handler for use in the click event
        this._startGameHandler = handler;
    }

    
    /**
     * Sets up click handlers for avatar images and highlights the selected avatar.
     * @param handler Function to call with the selected avatar type ('male' or 'female').
     */
    public AvatarSelection(handler: (avatar: string) => void) {
        // Wait for images to be loaded (Konva.Image.fromURL is async)
        setTimeout(() => {
            // Find all avatar images and set up click handlers
            this.layer.find('Image').forEach(img => {
                // only set up handlers for avatar images
                if (img.getAttr('name') === 'avatar') {
                    img.off('click'); // Remove previous click listeners to avoid stacking
                    // add new click listener that calls the handler with the avatar type
                    img.on('click', () => {
                        const avatarType = img.getAttr('avatarType');
                        this.model.setAvatar(avatarType); // update model immediately
                        this.highlightSelectedAvatar(avatarType); // highlight immediately
                        handler(avatarType);
                    });
                }
            });
            // Also highlight the current avatar on first setup
            this.highlightSelectedAvatar(this.model.getAvatar());
        }, 100); // Delay to ensure images are loaded
    }

    /**
     * Highlights the selected avatar with a gold border.
     * @param selectedAvatar 'male' or 'female'
     */
    public highlightSelectedAvatar(selectedAvatar: string) {
        this.layer.find('Image').forEach(img => {
            if (img.getAttr('name') === 'avatar') {
                // add border to selected avatar
                if (img.getAttr('avatarType') === selectedAvatar) {
                    img.setAttr('stroke', 'gold');
                    img.setAttr('strokeWidth', 6);
                }
                // remove border from non-selected avatars 
                else {
                    img.setAttr('stroke', null);
                    img.setAttr('strokeWidth', 0);
                }
            }
        });
        this.layer.batchDraw();
    }


}






