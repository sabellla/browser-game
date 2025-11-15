// keeps track of ship position 
export class OverworldModel {
    // Stores the current x and y position of the player's ship
    private shipPosition: { x: number; y: number };
    // How wide the sea is (ship can't go beyond this)
    private readonly seaWidth: number;
    // How tall the sea is (ship can't go beyond this)
    private readonly seaHeight: number;
    // Island collision areas (matching the islands in the view)
    private islands: Array<{ x: number; y: number; width: number; height: number; id: string }> = [];
    
    constructor() {
        // When the game starts, put the ship at position (100,100)
        this.shipPosition = { x: 100, y: 100 }; // Starting position
        // Set up how big the sea area is
        this.seaWidth = 800;
        this.seaHeight = 600;
        
        // Initialize island collision areas (matching exact positions from overworldview.ts)
        // Note: For rotated islands with offsets, the collision area accounts for the centering
        this.islands = [
            { x: 500, y: 200, width: 200, height: 200, id: 'island1' },  // First island - upper right (no offset)
            { x: 25, y: 325, width: 150, height: 150, id: 'island2' },   // Second island - lower left (x=100-75, y=400-75)
            { x: 220, y: 60, width: 120, height: 120, id: 'island3' },   // Third island - upper left (x=280-60, y=120-60)
            { x: 400, y: 380, width: 200, height: 200, id: 'island4' },  // Fourth island - lower right (x=450-50, y=430-50)
            { x: 335, y: 235, width: 130, height: 130, id: 'island5' }   // Fifth island - center (x=400-65, y=300-65)
        ];
    }

    /**
     * Moves the ship in the specified direction
     * Makes sure the ship doesn't go outside the sea boundaries
     * @param direction - Which way to move ('up', 'down', 'left', or 'right')
     */
    public moveShip(direction: 'up' | 'down' | 'left' | 'right'): void {
        // How many pixels the ship moves each time
        const MOVE_DISTANCE = 10;
        
        // Ship size must match the view 
        const SHIP_WIDTH = 40;
        const SHIP_HEIGHT = 40;
        switch (direction) {
            case 'up':
                // Move up, but don't go above the top of the sea (y=0)
                this.shipPosition.y = Math.max(0, this.shipPosition.y - MOVE_DISTANCE);
                break;
            case 'down':
                // Move down, but don't go below the bottom of the seaa
                this.shipPosition.y = Math.min(this.seaHeight - SHIP_HEIGHT, this.shipPosition.y + MOVE_DISTANCE);
                break;
            case 'left':
                // Move left, but don't go past the left edge of the sea (x=0)
                this.shipPosition.x = Math.max(0, this.shipPosition.x - MOVE_DISTANCE);
                break;
            case 'right':
                // Move right, but don't go past the right edge of the sea (right edge)
                this.shipPosition.x = Math.min(this.seaWidth - SHIP_WIDTH, this.shipPosition.x + MOVE_DISTANCE);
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

    /**
     * Checks if the ship is colliding with any island
     * @returns The ID of the colliding island, or null if no collision
     */
    public checkIslandCollision(): string | null {
        const SHIP_WIDTH = 40;
        const SHIP_HEIGHT = 40;
        
        for (const island of this.islands) {
            // Check if ship rectangle overlaps with island rectangle
            if (this.shipPosition.x < island.x + island.width &&
                this.shipPosition.x + SHIP_WIDTH > island.x &&
                this.shipPosition.y < island.y + island.height &&
                this.shipPosition.y + SHIP_HEIGHT > island.y) {
                return island.id;
            }
        }
        return null;
    }
}
