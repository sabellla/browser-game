
/**
 * The Model in the MVC pattern. It represents the application's data and business logic.
 * The Model is not concerned with how the data is displayed. It simply holds the state.
 * When the data changes, the Model can notify its observers (typically the View, via the Controller).
 */
export class PlayerModel {
    private playerName: string;
    private shipColor: string;
    private avatar: string; // Could be an enum or a more complex object

    constructor() {
        // Initialize with default values
        this.playerName = '';
        this.shipColor = 'black'; // Default ship color
        this.avatar = 'pirate'; // Default avatar
    }

    // --- Getters and Setters for the properties ---

    public setPlayerName(name: string) {
        this.playerName = name;
    }

    public getPlayerName(): string {
        return this.playerName;
    }

    public setShipColor(color: string) {
        this.shipColor = color;
    }

    public getShipColor(): string {
        return this.shipColor;
    }

    public setAvatar(avatar: string) {
        this.avatar = avatar;
    }

    public getAvatar(): string {
        return this.avatar;
    }
}
