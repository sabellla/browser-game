import { MenuView } from './MenuView';

export class MenuController {
    private view: MenuView;
    private onStartGame: () => void;
    private onHowTo: () => void;
    private canvas: HTMLCanvasElement;
    private handleClickBound: (e: MouseEvent) => void;

    constructor(canvas: HTMLCanvasElement, onStartGame: () => void, onHowTo: () => void) {
        this.canvas = canvas;
        this.view = new MenuView(canvas);
        this.onStartGame = onStartGame;
        this.onHowTo = onHowTo;

        // Add click event listener and keep reference for removal
        this.handleClickBound = this.handleClick.bind(this);
        this.canvas.addEventListener('click', this.handleClickBound);
    }

    start() {
        // Initial render
        this.view.draw();
    }

    dispose() {
        this.canvas.removeEventListener('click', this.handleClickBound);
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
