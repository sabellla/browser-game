import { MenuView } from './MenuView';

export class MenuController {
  private view: MenuView;
  private onStartGame: () => void;
  private onHowTo: () => void;
  private onSecondGame!: () => void;                 // ✅ rename + definite assignment
  private canvas: HTMLCanvasElement;
  private handleClickBound: (e: MouseEvent) => void;

  constructor(
    canvas: HTMLCanvasElement,
    onStartGame: () => void,
    onHowTo: () => void,
    onSecondGame: () => void                          // ✅ accept the callback
  ) {
    this.canvas = canvas;
    this.view = new MenuView(canvas);
    this.onStartGame = onStartGame;
    this.onHowTo = onHowTo;
    this.onSecondGame = onSecondGame;                 // ✅ assign to fix TS2564
    this.handleClickBound = this.handleClick.bind(this);
    this.canvas.addEventListener('click', this.handleClickBound);
  }

  start() { this.view.draw(); }

  dispose() { this.canvas.removeEventListener('click', this.handleClickBound); }

  private handleClick(event: MouseEvent) {
    const rect = (event.target as HTMLCanvasElement).getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (this.view.isStartGameClicked(x, y)) {
      this.onStartGame();
    } else if (this.view.isHowToClicked(x, y)) {
      this.onHowTo();
    } else if (this.view.isSecondClicked(x, y)) {     // ✅ NEW
      this.onSecondGame();
    }
  }
}
