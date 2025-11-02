import { PlayerModel } from './PlayerModel';
import { PlayerView } from './PlayerView';

/**
 * The Controller in the MVC pattern. It handles user input and updates the Model and View.
 * The Controller connects the Model and the View.
 * It listens for events from the View (e.g., button clicks) and updates the Model.
 * When the Model changes, the Controller tells the View to re-render.
 */
export class PlayerController {
    private model: PlayerModel;
    private view: PlayerView;

    /**
     * @param model The Model instance.
     * @param view The View instance.
     */
    constructor(model: PlayerModel, view: PlayerView) {
        this.model = model;
        this.view = view;

        // Bind the view's event handlers to the controller's methods.
        this.view.bindShipColorSelection(this.handleShipColorSelection);
        this.view.bindAvatarSelection(this.handleAvatarSelection);
        this.view.bindSkinToneSelection(this.handleSkinToneSelection);
        this.view.bindStartGame(this.handleStartGame);
    }

    /**
     * Initializes the controller.
     */
    public init() {
        // Initial render of the view
        this.view.render();
    }

    // --- Event Handlers ---

    /**
     * Handles the selection of a ship color.
     * This method is passed to the view and is called when a color swatch is clicked.
     * @param color The color that was selected.
     */
    private handleShipColorSelection = (color: string) => {
        // Update the model with the new ship color.
        this.model.setShipColor(color);

        // Tell the view to re-render to show the new selection.
        this.view.render();
    };

    /**
     * Handles the selection of an avatar.
     * @param avatar The avatar type that was selected.
     */
    private handleAvatarSelection = (avatar: string) => {
        this.model.setAvatar(avatar);
        this.view.render();
    };

    /**
     * Handles the selection of a skin tone.
     * @param color The color that was selected.
     */
    private handleSkinToneSelection = (color: string) => {
        this.model.setSkinTone(color);
        this.view.render();
    };

    /**
     * Handles the click of the "Start Game" button.
     * This method is passed to the view and is called when the button is clicked.
     */
    private handleStartGame = () => {
        // Here you would typically navigate to the next screen or start the game.
        console.log('Starting game with the following settings:');
        console.log('Player Name:', this.model.getPlayerName());
        console.log('Ship Color:', this.model.getShipColor());
        console.log('Avatar:', this.model.getAvatar());

        alert('Check the console for the game settings!');
    };
}
