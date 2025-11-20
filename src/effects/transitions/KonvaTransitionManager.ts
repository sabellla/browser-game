import Konva from "konva";

export type KonvaTransitionName = "waveCurtain";

export interface KonvaTransitionOptions {
	durationMs?: number;
}

/**
 * KonvaTransitionManager renders transition overlays on top of the Konva stage.
 * The current implementation exposes a single wave curtain effect that covers the
 * playfield (excluding the HUD) and then drops to reveal the battle scene.
 */
export class KonvaTransitionManager {
	private layer: Konva.Layer;
	private clipGroup: Konva.Group;
	private layerCanvas: HTMLCanvasElement;
	private running = false;
	private width: number;
	private height: number;

	private ocean = "#0077BE";
	private deep = "#003D5C";
	private coverPhaseEnd = 0.6;
	private holdPhaseEnd = 0.78;

	constructor(stage: Konva.Stage, private safeTop: number = 0) {
		this.width = stage.width();
		this.height = stage.height();

		this.layer = new Konva.Layer({ listening: false });
		this.clipGroup = new Konva.Group({
			clip: { x: 0, y: safeTop, width: this.width, height: this.height - safeTop },
		});
		this.layer.add(this.clipGroup);
		stage.add(this.layer);

		this.layerCanvas = this.layer.getCanvas()._canvas;
		this.layerCanvas.style.position = "absolute";
		this.layerCanvas.style.pointerEvents = "none";
		this.layerCanvas.style.zIndex = "1500";
	}

	async play(
		_name: KonvaTransitionName,
		onMidpoint: () => void | Promise<void>,
		opts: KonvaTransitionOptions = {}
	): Promise<void> {
		if (this.running) return;
		this.running = true;

		const duration = Math.max(400, Math.min(4000, opts.durationMs ?? 1200));
		const start = performance.now();
		let midCalled = false;

		this.layerCanvas.style.zIndex = "2000";

		return new Promise<void>((resolve) => {
			const tick = async () => {
				const elapsed = performance.now() - start;
				const t = Math.min(1, elapsed / duration);

				if (!midCalled && t >= this.coverPhaseEnd) {
					midCalled = true;
					try {
						await onMidpoint();
					} catch {}
					this.layer.moveToTop();
					this.layerCanvas.style.zIndex = "3000";
				}

				if (midCalled) this.layer.moveToTop();

				this.drawWaveCurtain(t);

				if (t < 1) {
					this.layer.batchDraw();
					requestAnimationFrame(tick);
				} else {
					this.clipGroup.destroyChildren();
					this.layer.batchDraw();
					this.layerCanvas.style.zIndex = "1500";
					this.running = false;
					resolve();
				}
			};

			requestAnimationFrame(tick);
		});
	}

	private drawWaveCurtain(t: number) {
		this.clipGroup.destroyChildren();
		if (t < 0.05) return;

		const cols = 24;
		const colW = Math.ceil(this.width / cols);
		const availableHeight = this.height - this.safeTop;
		const marginTop = 60;
		const marginBottom = 120;
		const amplitude = 90;
		const waveTime = t * Math.PI * 4;

		if (t <= this.coverPhaseEnd) {
			const coverRaw = Math.min(1, t / this.coverPhaseEnd);
			const coverProgress = this.easeInOutQuad(coverRaw);
			const dynamicAmp = amplitude * (0.35 + coverRaw * 0.65);
			const dynamicSecondaryAmp = dynamicAmp * 0.45;

			for (let c = 0; c < cols; c++) {
				const x = c * colW;
				const phase = (c / cols) * Math.PI * 2;
				const primaryWave = Math.sin(phase + waveTime) * dynamicAmp;
				const secondaryWave = Math.sin(phase * 2 + waveTime * 0.7) * dynamicSecondaryAmp;
				const topLift = Math.min(0, primaryWave);
				const topY = this.safeTop - marginTop + topLift;
				const bottomPadding = marginBottom + dynamicAmp + secondaryWave + Math.max(0, primaryWave);
				const height = Math.max(
					availableHeight * coverProgress + bottomPadding - topLift,
					availableHeight * coverProgress + marginBottom
				);

				this.clipGroup.add(
					new Konva.Rect({
						x,
						y: topY,
						width: colW + 1,
						height,
						fill: c % 2 === 0 ? this.ocean : this.deep,
					})
				);
			}
			return;
		}

		if (t <= this.holdPhaseEnd) {
			const coverTime = t - this.coverPhaseEnd;
			const holdSpan = Math.max(0.0001, this.holdPhaseEnd - this.coverPhaseEnd);
			const holdRaw = Math.min(1, coverTime / holdSpan);
			const steadyAmp = amplitude * 0.9;
			const secondaryAmp = amplitude * 0.4;

			for (let c = 0; c < cols; c++) {
				const x = c * colW;
				const phase = (c / cols) * Math.PI * 2;
				const breathing = Math.sin(waveTime * 0.6 + phase * 0.75) * 12 * (1 - holdRaw * 0.4);
				const primaryWave = Math.sin(phase + waveTime * 0.5) * steadyAmp + breathing;
				const secondaryWave = Math.sin(phase * 2 + waveTime * 0.6) * secondaryAmp;
				const topLift = Math.min(0, primaryWave);
				const topY = this.safeTop - marginTop + topLift;
				const height = availableHeight + marginBottom + amplitude + secondaryWave - topLift;

				this.clipGroup.add(
					new Konva.Rect({
						x,
						y: topY,
						width: colW + 1,
						height,
						fill: c % 2 === 0 ? this.ocean : this.deep,
					})
				);
			}
			return;
		}

		const dropRaw = (t - this.holdPhaseEnd) / (1 - this.holdPhaseEnd);
		const easedDrop = this.easeInOutQuad(dropRaw);
		const dropProgress = Math.pow(easedDrop, 0.85);
		const dropDistance = (availableHeight + marginTop + marginBottom) * dropProgress;

		for (let c = 0; c < cols; c++) {
			const x = c * colW;
			const phase = (c / cols) * Math.PI * 2;
			const waveDamp = 1 - dropRaw * 0.35;
			const primaryWave = Math.sin(phase + waveTime) * amplitude * waveDamp;
			const secondaryWave = Math.sin(phase * 2 + waveTime * 0.8) * amplitude * 0.4;
			const topLift = Math.min(0, primaryWave);
			const topY = this.safeTop - marginTop + topLift + dropDistance;
			const height = availableHeight + marginBottom + amplitude + secondaryWave - topLift;

			this.clipGroup.add(
				new Konva.Rect({
					x,
					y: topY,
					width: colW + 1,
					height,
					fill: c % 2 === 0 ? this.ocean : this.deep,
				})
			);
		}
	}

	private easeInOutQuad(t: number) {
		return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
	}
}
