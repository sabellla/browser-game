
// keeps track of ship position 
export class OverworldModel {
    // Stores the current x and y position of the player's ship
    private shipPosition: { x: number; y: number };
    // How wide the sea is (ship can't go beyond this)
    private readonly seaWidth: number;
    // How tall the sea is (ship can't go beyond this)
    private readonly seaHeight: number;

    
    constructor() {
        // When the game starts, put the ship at position (100,100)
        this.shipPosition = { x: 100, y: 100 }; // Starting position
        // Set up how big the sea area is
        this.seaWidth = 800;
        this.seaHeight = 600;
        

    }

    /**
     * Moves the ship in the specified direction
     * Makes sure the ship doesn't go outside the screen
     * @param direction - Which way to move ('up', 'down', 'left', or 'right')
     */
    public moveShip(direction: 'up' | 'down' | 'left' | 'right'): void {
        // How many pixels the ship moves each time
        const MOVE_DISTANCE = 10;
        
        // Ship size must match the view 
        const SHIP_WIDTH = 40;
        const SHIP_HEIGHT = 40;
        // The ship's offset to help it not go offscreen can be sued for x and y
        const SHIP_OFFSET= 20;
        switch (direction) {
            case 'up':
                // Move up, but don't go above the top of the sea (y=0)
                this.shipPosition.y = Math.max(SHIP_OFFSET, this.shipPosition.y - MOVE_DISTANCE);
                break;
            case 'down':
                // Move down, but don't go below the bottom of the seaa
                this.shipPosition.y = Math.min(this.seaHeight - SHIP_HEIGHT+ SHIP_OFFSET, this.shipPosition.y + MOVE_DISTANCE);
                break;
            case 'left':
                // Move left, but don't go past the left edge of the sea (x=0 + offset)
                this.shipPosition.x = Math.max(SHIP_OFFSET, this.shipPosition.x - MOVE_DISTANCE);
                break;
            case 'right':
                // Move right, but don't go past the right edge of the sea (right edge)
                this.shipPosition.x = Math.min(this.seaWidth - SHIP_WIDTH + SHIP_OFFSET, this.shipPosition.x + MOVE_DISTANCE);
                break;
        }
    }

    /**
     * Gets the current position of the ship
     * Returns a copy so other parts of the game can't accidentally change it
     * @returns The x and y coordinates of the ship
     */
    public getShipPosition(): { x: number; y: number } {
        return { ...this.shipPosition }; // Return a copy to prevent direct manipulation
    }

    /**
     * Gets the size of the sea area
     * Other parts of the game need this to know how big to draw the sea
     * @returns The width and height of the sea area
     */
    public getSeaDimensions(): { width: number; height: number } {
        return {
            width: this.seaWidth,
            height: this.seaHeight
        };
    }

    //sabella adding code to implement main game in overworld
    // Islands data 
    private islands = [
        { id: 'island1', x: 500, y: 200, equation: 'equation1'},  //placeholder  for now
        { id: 'island2', x: 100, y: 400, equation: 'equation2'},    //questions will be linked to each island
        { id: 'island3', x: 280, y: 120, equation: 'equation3'},    
        { id: 'island4', x: 450, y: 430, equation: 'equation4'},
        { id: 'island5', x: 400, y: 300, equation: 'equation5'},
    ];
    public getIsland(id: string) {
        return this.islands.find(i => i.id === id);
    }
    public getIslandPosition(id: string): { x: number; y: number } | null {
        const island = this.getIsland(id);
        return island ? { x: island.x, y: island.y } : null;
    }
    public moveShipToPosition(x: number, y: number): void {
        this.shipPosition.x = x;
        this.shipPosition.y = y;
    }

}
