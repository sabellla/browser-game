import { PlayerModel } from "./PlayerModel";
import { PlayerView } from "./PlayerView";

/**
 * The Controller then tells the Model to save the new information.
 * And it tells the View to show the new thing you chose.
 */
export class PlayerController {
  private model: PlayerModel;
  private view: PlayerView;

  /**
   * three things the controller manages
   * @param model This is our box of information (PlayerModel).
   * @param view This is our screen (PlayerView).
   * @param onStartGameCallback This is a function that gets called when the player starts the game.
   */
  private onStartGameCallback?: () => void;

  constructor(
    model: PlayerModel,
    view: PlayerView,
    onStartGameCallback?: () => void
  ) {
    this.model = model;
    this.view = view;
    this.onStartGameCallback = onStartGameCallback;

    console.log('PlayerController initialized with callback:', !!onStartGameCallback);
    // these connect the view's events to the handler functions in the controller
    
    // connceccts color clicks 
    this.view.ShipColorSelection(this.handleShipColorSelection);

    // connects avatar clicks
    this.view.AvatarSelection(this.handleAvatarSelection);

    // connects start game button click
    this.view.StartGame(this.handleStartGame);
  }

  /**
   * This function gets everything to show eveyrthing
   */
  public init() {

    this.view.render();
  }

  // These are the functions that handle things you do on the screen

  /**
   * This function runs when you pick a ship color.
   * @param color This is the color you picked.
   */

  // runs when you pick a color 
  private handleShipColorSelection = (color: string) => {
    // saves it to the model
    this.model.setShipColor(color);
    // updates the ship image on the view
    this.view.updateShipImage(color);
    // adds gold border to selected color
    this.view.highlightSelectedColor(color);
  };

  /**
   * This function runs when you pick an avatar.
   * @param avatar This is the avatar you picked.
   */
  private handleAvatarSelection = (avatar: string) => {
    // saves the avatar that we clicked
    this.model.setAvatar(avatar);
    // tells the view to highlight the selected avatar / gold border
    this.view.highlightSelectedAvatar(avatar);
  };

  /**
   * This function runs when you click the "Start Game" button.
   */
  private handleStartGame = () => {
    console.log('Start Game button clicked!');
    // saves your typed name
    this.model.setPlayerName(this.view.getPlayerName());
    // for debugging log the saved name
    console.log('Player name saved:', this.model.getPlayerName());

    // calls the call back to navigate to the game screen
    //if statment to check if callback exists
    if (this.onStartGameCallback) {
      //debugging log
      console.log('Calling navigation callback...');
      this.onStartGameCallback();
    } else {
      console.log('No navigation callback provided!'); //debugging log
    }
  };
}
