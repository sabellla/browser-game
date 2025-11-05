import { SecondGameView } from "./SecondGameView";

export class SecondGameController {
  private view: SecondGameView;

  constructor(private canvas: HTMLCanvasElement) {
    this.view = new SecondGameView(canvas);
  }

  start() {
    this.view.draw();
  }

  dispose() {
    this.view.clear?.();
  }
}
