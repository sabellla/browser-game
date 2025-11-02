
// This is the PlayerModel. It's like a box where we keep all the information about the player.
// It doesn't know how things look on the screen. It just holds the information.
export class PlayerModel {
    // These are secret boxes inside our big PlayerModel box.
    // We use them to remember the player's name, ship color, avatar, and skin tone.
    private playerName: string;
    private shipColor: string;
    private avatar: string;
    private skinTone: string;


    // It sets up some starting values, like a default ship color and avatar.
    constructor() {

        this.playerName = '';

        this.shipColor = 'black';

        this.avatar = 'pirate';

        this.skinTone = '#FFDFC4';
    }

    // This function lets us put a new name into our playerName box.
    public setPlayerName(name: string) {
        this.playerName = name;
    }

    // This function lets us see what name is inside our playerName box.
    public getPlayerName(): string {
        return this.playerName;
    }

    // This function lets us put a new color into our shipColor box.
    public setShipColor(color: string) {
        this.shipColor = color;
    }

    // This function lets us see what color is inside our shipColor box.
    public getShipColor(): string {
        return this.shipColor;
    }

    // This function lets us put a new avatar into our avatar box.
    public setAvatar(avatar: string) {
        this.avatar = avatar;
    }

    // This function lets us see what avatar is inside our avatar box.
    public getAvatar(): string {
        return this.avatar;
    }

    // This function lets us put a new color into our skinTone box.
    public setSkinTone(color: string) {
        this.skinTone = color;
    }

    // This function lets us see what color is inside our skinTone box.
    public getSkinTone(): string {
        return this.skinTone;
    }
}
