// PlayerModel is like a box where we keep all the information, like the player's name and ship color.
import { PlayerModel } from './PlayerModel';
// PlayerView is what shows the game on the screen. It's like the TV screen for our game.
import { PlayerView } from './PlayerView';

/**
 * This is the PlayerController. 
 * It tells the Model (the box of information) and the View (the screen) what to do.
 * When you click a button on the screen, the View tells the Controller.
 * The Controller then tells the Model to save the new information.
 * And it tells the View to show the new thing you chose.
 */
export class PlayerController {
    // These are secret that only the PlayerController can open.
    // 'model' is our box of information.
    private model: PlayerModel;
    // 'view' is our screen.
    private view: PlayerView;

    /**
     * This is a special function that runs when we first create the PlayerController.
     * @param model This is our box of information (PlayerModel).
     * @param view This is our screen (PlayerView).
     */
    constructor(model: PlayerModel, view: PlayerView) {

        this.model = model;
        this.view = view;

        // We are telling the screen (View) what to do when you click on things.
        // When you pick a ship color, we tell it to run our 'handleShipColorSelection' function.
        this.view.ShipColorSelection(this.handleShipColorSelection);

        // When you pick an avatar, we tell it to run our 'handleAvatarSelection' function.
        this.view.AvatarSelection(this.handleAvatarSelection);

        // When you pick a skin tone, we tell it to run our 'handleSkinToneSelection' function.
        this.view.SkinToneSelection(this.handleSkinToneSelection);

        // When you click the "Start Game" button, we tell it to run our 'handleStartGame' function.
        this.view.StartGame(this.handleStartGame);
    }

    /**
     * This function gets everything to show/start
     */
    public init() {
        // We tell the screen to show everything for the first time.
        this.view.render();
    }

    // These are the functions that handle things you do on the screen 

    /**
     * This function runs when you pick a ship color.
     * @param color This is the color you picked.
     */
    private handleShipColorSelection = (color: string) => {
        // We tell our box of information (Model) to save the new ship color.
        this.model.setShipColor(color);

        // We tell the screen (View) to show the new color you picked.
        this.view.updateShipImage(color);
        this.view.highlightSelectedColor(color);
    };

    /**
     * This function runs when you pick an avatar.
     * @param avatar This is the avatar you picked.
     */
    private handleAvatarSelection = (avatar: string) => {
        // We tell our box of information (Model) to save the new avatar.
        this.model.setAvatar(avatar);
        // We tell the screen (View) to show the new avatar you picked.
        this.view.render();
    };

    /**
     * This function runs when you pick a skin tone.
     * @param color This is the color you picked for the skin.
     */
    private handleSkinToneSelection = (color: string) => {
        // We tell our box of information (Model) to save the new skin tone.
        this.model.setSkinTone(color);
        // We tell the screen (View) to show the new skin tone you picked.
        this.view.render();
    };

    /**
     * This function runs when you click the "Start Game" button.
     */
    private handleStartGame = () => {
        // We get the player's name from the screen (View) and save it in our box of information (Model).
        this.model.setPlayerName(this.view.getPlayerName());

        // This is where we would go to the next part of the game.
        // For now, we'll just print a message to the secret developer console.
        console.log('Starting game with the following settings:');
        console.log('Player Name:', this.model.getPlayerName());
        console.log('Ship Color:', this.model.getShipColor());
        console.log('Avatar:', this.model.getAvatar());

        // We'll also show a pop-up message.
        alert('Check the console for the game settings!');
    };
}
