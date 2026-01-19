export class NarrationScreen {
    private container: HTMLElement;
    private element: HTMLElement;
    private onContinue: () => void;

    constructor(container: HTMLCanvasElement, options: { onContinue: () => void }) {
        this.container = container;
        this.onContinue = options.onContinue;

        this.element = document.createElement("div");
        this.element.className = "narration-screen";
        this.element.innerHTML = `
            <div class="narration-content">
                <p>You have defeated the enemy and landed at the island!</p>
                <p>Now, you must race to the peak and capture the enemy's flag.</p>
                <p>At their, base, you may just find the treasure...</p>
                <button class="continue-btn">Continue</button>
            </div>
        `;
    }

    mount() {
        this.container.appendChild(this.element);
        this.element.querySelector(".continue-btn")?.addEventListener("click", () => {
            this.onContinue();
            this.destroy();
        });
    }

    destroy() {
        this.element.remove();
    }
}
