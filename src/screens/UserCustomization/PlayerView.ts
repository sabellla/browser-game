import Konva from "konva";
// We need our box of information (PlayerModel) to know what to draw.
import { PlayerModel } from "./PlayerModel";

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
  // Keep a direct reference to the ship image node so we don't rely on querying timing.
  private shipImage?: Konva.Image;
  // Cache preloaded ship images by color to avoid async races on click.
  private shipImagesCache: Record<string, HTMLImageElement> = {};

  // These are special secret boxes where we can keep things we need to remember.
  private isEditingName: boolean = false; // This tells us if the player is currently typing their name.
  private nameInputText!: Konva.Text; // This is the text that shows the player's name.
  private nameInputCursor!: Konva.Line; // This is the little blinking line that shows where the player is typing.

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

    // This is like telling the computer to listen for clicks on the paper.
    this.stage.on("click", (e) => {
      // If the player clicks on the name box...
      if ((e.target as any).getAttr("name") === "nameInputRect") {
        // ...we tell the computer that the player is typing their name.
        this.isEditingName = true;
        // We make the little blinking line appear.
        this.nameInputCursor.visible(true);
        // We tell the screen to hurry up and show the new drawings.
        this.layer.batchDraw();
    }

    /**
     * This function updates the ship image when the player picks a new color.
     * @param color The new ship color to show.
    */
    /**
     * This function updates the ship image when the player picks a new color.
     * @param color The new ship color to show.
    */
    public updateShipImage(color: string) {
        // We find the ship image on the screen.
        const shipImage = this.layer.findOne('.shipImage') as Konva.Image;
        // If we can't find the ship image, we stop.
        if (!shipImage) return;

        // We figure out which picture to use based on the color the player picked.
        let shipImageSrc = '/ship(1).png'; // This is the default picture.
        if (color === 'green') {
            shipImageSrc = '/ship(4).png'; // If the player picked green, we use the green ship picture.
        } else if (color === 'blue') {
            shipImageSrc = '/ship(5).png'; // If the player picked blue, we use the blue ship picture.
        } else if (color === 'yellow') {
            shipImageSrc = '/ship(6).png'; // If the player picked yellow, we use the yellow ship picture.
        } else if (color === 'white') {
            shipImageSrc = '/ship(1).png'; // If the player picked white, we use the default ship picture.
        }

        // We create a new image object. creates all the images can ignore error 
        // about the ship / avater iamge
        const imageObj = new Image();
        // We tell the computer what to do when the picture is ready.
        imageObj.onload = () => {
            // When the picture is ready, we put it on the screen.
            shipImage.image(imageObj);
            // We tell the screen to hurry up and show the new drawings.
            this.layer.batchDraw();
        };
        // We tell the computer where to find the picture.
        imageObj.src = shipImageSrc;
    }
        
        public highlightSelectedColor(selectedColor: string) {
            const circles = this.layer.find('.shipColor') as Konva.Circle[];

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
            name: 'nameInputRect', // We give the box a name so we can find it later.
        });
        this.layer.add(nameInputRect);

        // This is the text that will show what the player is typing.
        this.nameInputText = new Konva.Text({
            x: 60,
            y: 120,
            text: this.model.getPlayerName(),
            fontSize: 18,
            fontFamily: 'Calibri',
            fill: 'black',
        });
        this.layer.add(this.nameInputText);

        // This is the little blinking line that shows where the player is typing.
        this.nameInputCursor = new Konva.Line({
            points: [60, 115, 60, 145],
            stroke: 'black',
            strokeWidth: 1,
            visible: false, // We make it invisible at first.
        });
        this.layer.add(this.nameInputCursor);

        // We tell the little blinking line to start blinking.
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
                // If this is the color you picked, we draw a gold border around it.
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
            fontFamily: 'Calibri',
            fill: 'black',
            align: 'center',
        });
        this.layer.add(avatarLabel);

        // This is the box for the male avatar.
        Konva.Image.fromURL('/boypirate.png', (maleAvatar) => {
            maleAvatar.setAttrs({
                x: this.stage.width() / 2 - 120,
                y: 360,
                width: 100,
                height: 100,
                name: 'avatar',
                avatarType: 'male',
            }as unknown as Konva.ImageConfig); //silences the no image: warning 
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

        // This is the box for the female avatar.
        Konva.Image.fromURL('/girlpirate.png', (femaleAvatar) => {
            femaleAvatar.setAttrs({
                x: this.stage.width() / 2 + 20,
                y: 360,
                width: 100,
                height: 100,
                name: 'avatar',
                avatarType: 'female',
            }as unknown as Konva.ImageConfig);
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

        // We give the button a brown background and a shadow to make it look cool.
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
            fontFamily: 'Calibri',
            fontSize: 24,
            padding: 15,
            fill: 'white',
            listening: true,
        });
        startButton.add(startText);
        this.layer.add(startButton);
        // Bring the button to the top so it receives pointer events
        startButton.moveToTop();

        // Attach click handler directly here for reliability
        const startGameHandler = () => {
            console.log('Start Game button clicked!');
            if (this._startGameHandler) this._startGameHandler();
        };
        startTag.on('click', startGameHandler);
        startText.on('click', startGameHandler);
        startButton.on('click', startGameHandler);

        // The screen doesn't do anything when you click the button.
        // It waits for the Controller to tell it what to do.
    }

    // This function is like a little helper that takes care of the player typing their name.
    private handleNameInput(e: KeyboardEvent) {
        // If the player presses the backspace key...
        if (e.key === 'Backspace') {
            // ...we get the text that is currently in the name box.
            const currentText = this.nameInputText.text();
            // We take away the last letter.
            this.nameInputText.text(currentText.slice(0, -1));
        } else if (e.key.length === 1) {
            // If the player presses any other key that is just one letter...
            // ...we add that letter to the end of the name.
            this.nameInputText.text(this.nameInputText.text() + e.key);
        }
        // We move the little blinking line to the end of the name.
        this.updateCursorPosition();
        // We tell the screen to hurry up and show the new drawings.
        this.layer.batchDraw();
      }
    });

    // This is like telling the computer to listen for when the player presses a key on the keyboard.
    window.addEventListener("keydown", (e) => {
      // If the player is typing their name...
      if (this.isEditingName) {
        // ...we tell the computer to handle the key that was pressed.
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
   * This function updates the ship image when the player picks a new color.
   * @param color The new ship color to show.
   */
  /**
   * This function updates the ship image when the player picks a new color.
   * @param color The new ship color to show.
   */
  public updateShipImage(color: string) {
    if (!this.shipImage) return; // Ship image node not yet created.
    const desiredColor = color || "white";
    const cached = this.shipImagesCache[desiredColor];
    if (cached && cached.complete) {
      this.shipImage.image(cached);
      this.layer.batchDraw();
      return;
    }
    // Fallback: if not cached yet, preload and then set
    const img = new Image();
    img.onload = () => {
      this.shipImagesCache[desiredColor] = img;
      if (this.shipImage) {
        this.shipImage.image(img);
        this.layer.batchDraw();
      }
    };
    img.src = this.getShipImageSrc(desiredColor);
  }

  // Resolve image path for a given color
  private getShipImageSrc(color: string): string {
    switch (color) {
      case "green":
        return "/ship(4).png";
      case "blue":
        return "/ship(5).png";
      case "yellow":
        return "/ship(6).png";
      case "white":
      default:
        return "/ship(1).png";
    }
  }

  // Preload all ship images once.
  private preloadShipImages() {
    const colors = ["white", "green", "blue", "yellow"];
    colors.forEach((c) => {
      const src = this.getShipImageSrc(c);
      const img = new Image();
      img.src = src;
      this.shipImagesCache[c] = img;
    });
  }

  public highlightSelectedColor(selectedColor: string) {
    const circles = this.layer.find("Circle");

    circles.forEach((circle) => {
      if (circle.getAttr("name") === "shipColor") {
        const color = (circle as any).fill();
        if (color === selectedColor) {
          (circle as any).stroke("gold");
          (circle as any).strokeWidth(4);
        } else {
          (circle as any).stroke("black");
          (circle as any).strokeWidth(2);
        }
      }
    });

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
      fill: "#D2B48C", // A tan color, like old paper.
      cornerRadius: 0, // No corner radius for a full-screen background
    });
    this.layer.add(background);

    // --- Here we make all the things you see on the screen ---

    // This is the title at the top of the screen.
    const title = new Konva.Text({
      x: 0,
      y: 20,
      width: this.stage.width(),
      text: "PERSONALIZE YOUR ADVENTURE",
      fontSize: 30,
      fontFamily: "Calibri",
      fill: "black",
      align: "center",
    });
    this.layer.add(title);

    // This is the label that says "CAPTAIN'S NAME".
    const captainNameLabel = new Konva.Text({
      x: 50,
      y: 80,
      text: "CAPTAIN'S NAME",
      fontSize: 20,
      fontFamily: "Calibri",
      fill: "black",
    });
    this.layer.add(captainNameLabel);

    // This is the box where you can type your name.
    const nameInputRect = new Konva.Rect({
      x: 50,
      y: 110,
      width: 300,
      height: 40,
      fill: "white",
      stroke: "black",
      strokeWidth: 2,
      cornerRadius: 5,
      name: "nameInputRect", // We give the box a name so we can find it later.
    });
    this.layer.add(nameInputRect);

    // This is the text that will show what the player is typing.
    this.nameInputText = new Konva.Text({
      x: 60,
      y: 120,
      text: this.model.getPlayerName(),
      fontSize: 18,
      fontFamily: "Calibri",
      fill: "black",
    });
    this.layer.add(this.nameInputText);

    // This is the little blinking line that shows where the player is typing.
    this.nameInputCursor = new Konva.Line({
      points: [60, 115, 60, 145],
      stroke: "black",
      strokeWidth: 1,
      visible: false, // We make it invisible at first.
    });
    this.layer.add(this.nameInputCursor);

    // We tell the little blinking line to start blinking.
    this.startCursorAnimation();

    // This is the label that says "SHIP COLOR".
    const shipColorLabel = new Konva.Text({
      x: 450,
      y: 80,
      text: "SHIP COLOR",
      fontSize: 20,
      fontFamily: "Calibri",
      fill: "black",
    });
    this.layer.add(shipColorLabel);

    // This is where we will show the picture of the ship.
    // We create a placeholder image node immediately so updates always have a target.
    this.shipImage = new Konva.Image({
      x: 450,
      y: 110,
      width: 150,
      height: 150,
      name: "shipImage",
    } as any);
    this.layer.add(this.shipImage);
    // Preload ship images to avoid click-time loading delays, then set initial image.
    this.preloadShipImages();
    this.updateShipImage(this.model.getShipColor() || "white");

    // These are the little circles of color you can pick for your ship.
    const shipColors = ["white", "green", "blue", "yellow"];
    shipColors.forEach((color, index) => {
      const colorCircles = new Konva.Circle({
        x: 470 + index * 40,
        y: 280,
        radius: 15,
        fill: color,
        // If this is the color you picked, we draw a gold border around it.
        stroke: color === this.model.getShipColor() ? "gold" : "black",
        strokeWidth: color === this.model.getShipColor() ? 4 : 2,
        name: "shipColor",
      });
      this.layer.add(colorCircles);
    });

    // This is the label that says "CHOOSE YOUR CHARCTER".
    const avatarLabel = new Konva.Text({
      x: 0,
      y: 330,
      width: this.stage.width(),
      text: "CHOOSE YOUR CHARCTER",
      fontSize: 20,
      fontFamily: "Calibri",
      fill: "black",
      align: "center",
    });
    this.layer.add(avatarLabel);

    // This is the box for the male avatar.
    Konva.Image.fromURL("/boypirate.png", (maleAvatar) => {
      (maleAvatar as any).setAttrs({
        x: this.stage.width() / 2 - 120,
        y: 360,
        width: 100,
        height: 100,
        name: "avatar",
        avatarType: "male",
      });
      this.layer.add(maleAvatar);
      this.layer.batchDraw();
    });

    // This is the word "Male" under the box.
    const maleText = new Konva.Text({
      x: this.stage.width() / 2 - 90,
      y: 470,
      text: "Male",
    });
    this.layer.add(maleText);

    // This is the box for the female avatar.
    Konva.Image.fromURL("/girlpirate.png", (femaleAvatar) => {
      (femaleAvatar as any).setAttrs({
        x: this.stage.width() / 2 + 20,
        y: 360,
        width: 100,
        height: 100,
        name: "avatar",
        avatarType: "female",
      });
      this.layer.add(femaleAvatar);
      this.layer.batchDraw();
    });

    // This is the word "Female" under the box.
    const femaleText = new Konva.Text({
      x: this.stage.width() / 2 + 50,
      y: 470,
      text: "Female",
    });
    this.layer.add(femaleText);

    // This is the big button at the bottom to start the game.
    const startButton = new Konva.Label({
      x: this.stage.width() / 2 - 75, // Center the button
      y: 540,
    });

    // We give the button a brown background and a shadow to make it look cool.
    startButton.add(
      new Konva.Tag({
        fill: "#8B4513",
        lineJoin: "round",
        shadowColor: "black",
        shadowBlur: 10,
        shadowOffset: { x: 10, y: 10 },
        shadowOpacity: 0.5,
        cornerRadius: 10,
      })
    );

    // This is the text on the button.
    startButton.add(
      new Konva.Text({
        text: "START GAME",
        fontFamily: "Calibri",
        fontSize: 24,
        padding: 15,
        fill: "white",
      })
    );
    this.layer.add(startButton);

    // The screen doesn't do anything when you click the button.
    // It waits for the Controller to tell it what to do.
  }

  // This function is like a little helper that takes care of the player typing their name.
  private handleNameInput(e: KeyboardEvent) {
    // If the player presses the backspace key...
    if (e.key === "Backspace") {
      // ...we get the text that is currently in the name box.
      const currentText = this.nameInputText.text();
      // We take away the last letter.
      this.nameInputText.text(currentText.slice(0, -1));
    } else if (e.key.length === 1) {
      // If the player presses any other key that is just one letter...
      // ...we add that letter to the end of the name.
      this.nameInputText.text(this.nameInputText.text() + e.key);
    }


    /**
     * This tells the screen what to do when you click the start button.
     * @param handler This is the function the Controller gives us to run.
     */
    private _startGameHandler?: () => void;
    public StartGame(handler: () => void) {
        // Store the handler for use in the click event
        this._startGameHandler = handler;
    }
  }

  /**
   * This tells the screen what to do when you click on an avatar box.
   * @param handler This is the function the Controller gives us to run.
   */
  public AvatarSelection(handler: (avatar: string) => void) {
    // We find all the Images on the screen (avatars are loaded as Images, not Rectangles!)
    this.layer.find("Image").forEach((image) => {
      // If the image is an avatar...
      if (image.getAttr("name") === "avatar") {
        // ...we tell it to run the Controller's function when it's clicked.
        image.on("click", () => {
          handler(image.getAttr("avatarType"));
        });
    }


}
