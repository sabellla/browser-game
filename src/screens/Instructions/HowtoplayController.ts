import { HowtoplayView } from "./HowtoplayView";
import { HowtoplayModel } from "./HowtoplayModel";

export class HowtoplayController {
  private view: HowtoplayView;
  private model: HowtoplayModel;
  private container: HTMLDivElement;
  private nextButton: HTMLButtonElement | null = null;
  private prevButton: HTMLButtonElement | null = null;
  private startButton: HTMLButtonElement | null = null;

  constructor(
    container: HTMLDivElement,
    width: number,
    height: number,
    onComplete: () => void,
    gameType: "first" | "second" = "first" // Default to first game for backward compatibility
  ) {
    this.model = new HowtoplayModel();
    this.view = new HowtoplayView(container, width, height, gameType);
    this.container = container;

    this.setupNavigationButtons(onComplete);
    this.updateButtonStates();
  }

  private setupNavigationButtons(onComplete: () => void): void {
    // Create button container
    const buttonContainer = document.createElement("div");
    buttonContainer.style.cssText = `
			position: absolute;
			bottom: 20px;
			left: 50%;
			transform: translateX(-50%);
			display: flex;
			gap: 20px;
			z-index: 1000;
		`;

    // Previous button
    this.prevButton = this.createButton("⬅️ Previous", () => {
      this.view.previousSlide();
      this.updateButtonStates();
    });

    // Next button
    this.nextButton = this.createButton("Next ➡️", () => {
      this.view.nextSlide();
      this.updateButtonStates();
    });

    // Start game button (shown on last slide)
    this.startButton = this.createButton("🏴‍☠️ Start Adventure!", () => {
      this.model.markAsRead();
      onComplete();
    });
    this.startButton.style.display = "none";
    this.startButton.style.cssText += `
			background: linear-gradient(to bottom, #FFD700, #FFA500);
			font-size: 20px;
			padding: 15px 30px;
			font-weight: bold;
			animation: pulse 1.5s infinite;
		`;

    buttonContainer.appendChild(this.prevButton);
    buttonContainer.appendChild(this.nextButton);
    buttonContainer.appendChild(this.startButton);
    this.container.appendChild(buttonContainer);

    // Add CSS animation for start button
    const style = document.createElement("style");
    style.textContent = `
			@keyframes pulse {
				0%, 100% { transform: scale(1); }
				50% { transform: scale(1.05); }
			}
		`;
    document.head.appendChild(style);
  }

  private createButton(text: string, onClick: () => void): HTMLButtonElement {
    const button = document.createElement("button");
    button.textContent = text;
    button.style.cssText = `
			padding: 12px 24px;
			font-size: 16px;
			font-family: 'Pirata One', Arial, sans-serif;
			background-color: #8B4513;
			color: white;
			border: 3px solid #654321;
			border-radius: 8px;
			cursor: pointer;
			transition: all 0.3s ease;
			box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
		`;

    button.addEventListener("mouseenter", () => {
      button.style.backgroundColor = "#A0522D";
      button.style.transform = "translateY(-2px)";
      button.style.boxShadow = "0 6px 8px rgba(0, 0, 0, 0.4)";
    });

    button.addEventListener("mouseleave", () => {
      button.style.backgroundColor = "#8B4513";
      button.style.transform = "translateY(0)";
      button.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.3)";
    });

    button.addEventListener("click", onClick);

    return button;
  }

  private updateButtonStates(): void {
    const currentSlide = this.view.getCurrentSlide();
    const totalSlides = this.view.getTotalSlides();

    // Update previous button
    if (this.prevButton) {
      this.prevButton.disabled = currentSlide === 0;
      this.prevButton.style.opacity = currentSlide === 0 ? "0.5" : "1";
      this.prevButton.style.cursor =
        currentSlide === 0 ? "not-allowed" : "pointer";
    }

    // Update next/start buttons
    const isLastSlide = currentSlide === totalSlides - 1;

    if (this.nextButton) {
      this.nextButton.style.display = isLastSlide ? "none" : "block";
    }

    if (this.startButton) {
      this.startButton.style.display = isLastSlide ? "block" : "none";
    }
  }

  public destroy(): void {
    this.view.destroy();

    // Clean up buttons
    if (this.nextButton?.parentElement) {
      this.nextButton.parentElement.remove();
    }
  }
}
