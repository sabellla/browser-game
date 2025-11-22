export class PlayerModel {
  // model stores these three things
  // these are the datas we want to store / keep track of
  private playerName: string;
  private shipColor: string;
  private avatar: string;

 // default values
  constructor() {
    this.playerName = "";

    this.shipColor = "";

    this.avatar = "pirate"; //default value doesnt matter
  }

  // this function saves whatever name you type in
  public setPlayerName(name: string) {
    this.playerName = name;
  }

  // This function returns the saved name so wwe can use it later
  public getPlayerName(): string {
    return this.playerName;
  }

  // This function saves the color you picked
  public setShipColor(color: string) {
    this.shipColor = color;
  }

  // This function returns the color you picked so we can use it later
  public getShipColor(): string {
    return this.shipColor;
  }

  // This function saves the avatar you picked
  public setAvatar(avatar: string) {
    this.avatar = avatar;
  }

  // This function returns the avatar you picked so we can use it later
  public getAvatar(): string {
    return this.avatar;
  }
}
