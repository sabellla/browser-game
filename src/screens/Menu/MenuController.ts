import { MenuView } from './MenuView';

export class MenuController {
    private view: MenuView;
    private onStartGame: () => void;
    private onHowTo: () => void;

    constructor(canvas: HTMLCanvasElement, onStartGame: () => void, onHowTo: () => void) {
        this.view = new MenuView(canvas);
        this.onStartGame = onStartGame;
        this.onHowTo = onHowTo;

        // Add click event listener
        canvas.addEventListener('click', this.handleClick.bind(this));
    }

    start() {
        // Initial render
        this.view.draw();
    }

    private handleClick(event: MouseEvent) {
        // Get click coordinates relative to canvas
        const rect = (event.target as HTMLCanvasElement).getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        // Check which button was clicked
        if (this.view.isStartGameClicked(x, y)) {
            this.onStartGame();
        } else if (this.view.isHowToClicked(x, y)) {
            this.onHowTo();
        }
    }
}
