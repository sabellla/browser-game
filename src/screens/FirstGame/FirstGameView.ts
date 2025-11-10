export class FirstGameView {
	private canvas: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D;

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
		this.ctx = canvas.getContext('2d')!;
	}

	clear() {
		const ctx = this.canvas.getContext("2d");
		if (ctx) {
		  ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
		}
	  }
	  

	draw() {
		// Clear and draw a simple placeholder screen
		this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
		this.ctx.fillStyle = '#0b3d91';
		this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

		this.ctx.fillStyle = '#fff';
		this.ctx.font = 'bold 40px Arial';
		this.ctx.textAlign = 'center';
		this.ctx.fillText('First Game Screen', this.canvas.width / 2, this.canvas.height / 2);

		this.ctx.font = '18px Arial';
		this.ctx.fillText('TODO: implement gameplay', this.canvas.width / 2, this.canvas.height / 2 + 40);
	}

	showFeedback(state: 'none' | 'correct' | 'incorrect') {
		if (state === 'correct') {
			this.ctx.fillStyle = '#4dff88';
			this.ctx.fillText('✅ Correct!', this.canvas.width / 2, this.canvas.height / 2 + 80);
		} else if (state === 'incorrect') {
			this.ctx.fillStyle = '#ff4d4d';
			this.ctx.fillText('❌ Try again!', this.canvas.width / 2, this.canvas.height / 2 + 80);
		}
	}
}

