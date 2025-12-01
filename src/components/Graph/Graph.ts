import {
  Chart,
  ChartConfiguration,
  ChartData,
  ScatterDataPoint,
  registerables,
  ScriptableScaleContext,
} from "chart.js";

Chart.register(...registerables);

export interface GraphOptions {
  width?: number;
  height?: number;
  equation?: string;
  slope?: number;
  intercept?: number;
  victoryThreshold?: number;
  onMatch?: () => void;
  onUpdate?: (slope: number, intercept: number, xShift: number) => void;
  /** legacy flags kept for compatibility; no-op */
  defaultEquation?: string;
  showInput?: boolean;
  // Visual customization: allow callers to adjust overlay and line opacity
  overlayOpacity?: number; // background overlay alpha (0.0 - 1.0)
  lineAlpha?: number; // alpha for plotted lines (0.0 - 1.0)
  canvasOpacity?: number; // overall canvas element opacity
}

interface GraphState {
  slope: number;
  intercept: number;
  xShift: number; // horizontal shift applied when moving line with A/D
  matched: boolean;
}

export class Graph {
  private readonly container: HTMLElement;
  private readonly options: GraphOptions;
  private readonly targetLabel: HTMLSpanElement;
  private readonly canvas: HTMLCanvasElement;
  private chart: Chart | null = null;
  private targetSlope: number;
  private targetIntercept: number;
  private targetPoints: ScatterDataPoint[];
  private state: GraphState;
  private readonly keyHandler = (event: KeyboardEvent) =>
    this.handleKeyDown(event);
  private displayEquation: string;

  constructor(container: HTMLElement, options: GraphOptions = {}) {
    this.container = container;
    this.options = options;

    const providedEquation = options.equation ?? options.defaultEquation;
    const parsed = providedEquation
      ? this.parseEquation(providedEquation)
      : null;
    const initialSlope = options.slope ?? parsed?.slope ?? this.randomSlope();
    const initialIntercept =
      options.intercept ?? parsed?.intercept ?? this.randomIntercept();

    this.targetSlope = initialSlope;
    this.targetIntercept = initialIntercept;
    this.state = {
      slope: 1,
      intercept: 0,
      xShift: 0,
      matched: false,
    };
    this.displayEquation =
      providedEquation ??
      this.formatEquation(this.targetSlope, this.targetIntercept);

    const { label, canvas } = this.setupUI();
    this.targetLabel = label;
    this.canvas = canvas;

    this.targetPoints = this.generateLinePoints(
      this.targetSlope,
      this.targetIntercept
    );
    this.chart = new Chart(this.canvas, this.buildConfig());
    this.updateDisplays();

    window.addEventListener("keydown", this.keyHandler);
  }

  destroy(): void {
    window.removeEventListener("keydown", this.keyHandler);
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
    this.container.innerHTML = "";
  }

  private setupUI() {
    this.container.innerHTML = "";
    this.container.style.display = "flex";
    this.container.style.flexDirection = "column";
    this.container.style.alignItems = "flex-end";
    this.container.style.gap = "8px";

    const label = document.createElement("span");
    label.style.fontSize = "18px";
    label.style.fontWeight = "600";
    label.style.color = "#ffd700";
    label.style.textShadow = "1px 1px 2px rgba(0,0,0,0.6)";
    label.style.wordBreak = "keep-all";
    this.container.appendChild(label);

    const canvas = document.createElement("canvas");
    const width = this.options.width ?? 320;
    const height = this.options.height ?? width;
    const size = Math.min(width, height);
    canvas.width = size;
    canvas.height = size;
    canvas.style.border = "2px solid #ffd700";
    canvas.style.borderRadius = "8px";
    // Reduce background opacity so underlying game (boats) remains visible
    const overlay = Number.isFinite(this.options.overlayOpacity)
      ? this.options.overlayOpacity!
      : 0.12;
    canvas.style.background = `rgba(0, 0, 0, ${overlay})`;
    // Slight overall transparency to help blend the graph over the scene
    const canvasOp = Number.isFinite(this.options.canvasOpacity)
      ? this.options.canvasOpacity!
      : 0.95;
    canvas.style.opacity = String(canvasOp);
    canvas.style.boxShadow = "0 4px 12px rgba(0,0,0,0.4)";
    this.container.appendChild(canvas);

    return { label, canvas };
  }

  private buildConfig(): ChartConfiguration {
    const playerPoints = this.generateLinePoints(
      this.state.slope,
      this.state.intercept
    );
    const data: ChartData<"scatter"> = {
      datasets: [
        {
          label: "Target",
          data: this.targetPoints,
          showLine: true,
          // Slight transparency so boats beneath are more visible
          borderColor: `rgba(255, 215, 0, ${this.options.lineAlpha ?? 0.9})`,
          borderWidth: 2,
          pointRadius: 0,
        },
        {
          label: "Player",
          data: playerPoints,
          showLine: true,
          // Make player line red so it stands out (alpha controlled by options)
          borderColor: `rgba(255,80,80, ${this.options.lineAlpha ?? 0.9})`,
          borderWidth: 2,
          pointRadius: 0,
        },
      ],
    };

    return {
      type: "scatter",
      data,
      options: {
        responsive: false,
        animation: false,
        scales: {
          x: {
            type: "linear",
            min: -5,
            max: 5,
            grid: {
              color: (ctx: ScriptableScaleContext) =>
                this.isOriginTick(ctx) ? "#ffd700" : "rgba(255,255,255,0.2)",
              lineWidth: (ctx: ScriptableScaleContext) =>
                this.isOriginTick(ctx) ? 2 : 1,
            },
            border: {
              display: false,
            },
            ticks: {
              stepSize: 1,
              color: "#ffffff",
            },
          },
          y: {
            type: "linear",
            min: -5,
            max: 5,
            grid: {
              color: (ctx: ScriptableScaleContext) =>
                this.isOriginTick(ctx) ? "#ffd700" : "rgba(255,255,255,0.2)",
              lineWidth: (ctx: ScriptableScaleContext) =>
                this.isOriginTick(ctx) ? 2 : 1,
            },
            border: {
              display: false,
            },
            ticks: {
              stepSize: 1,
              color: "#ffffff",
            },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
      },
    };
  }

  private generateLinePoints(
    slope: number,
    intercept: number
  ): ScatterDataPoint[] {
    const points: ScatterDataPoint[] = [];
    for (let x = -5; x <= 5; x += 0.25) {
      // apply horizontal shift (xShift) by evaluating y at (x - xShift)
      const xShift = this.state?.xShift ?? 0;
      const y = slope * (x - xShift) + intercept;
      if (y < -5 || y > 5) continue;
      points.push({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
    }
    return points;
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (this.state.matched) return;

    let handled = false;
    switch (event.key) {
      // WASD: move the line on x/y axes
      case "w":
      case "W":
        this.adjustIntercept(0.1);
        handled = true;
        break;
      case "s":
      case "S":
        this.adjustIntercept(-0.1);
        handled = true;
        break;
      case "a":
      case "A":
        this.adjustXShift(-0.1);
        handled = true;
        break;
      case "d":
      case "D":
        this.adjustXShift(0.1);
        handled = true;
        break;
      // Arrow keys: slope and fine intercept adjustments
      case "ArrowUp":
        this.adjustIntercept(0.1);
        handled = true;
        break;
      case "ArrowDown":
        this.adjustIntercept(-0.1);
        handled = true;
        break;
      case "ArrowLeft":
        this.adjustSlope(-0.1);
        handled = true;
        break;
      case "ArrowRight":
        this.adjustSlope(0.1);
        handled = true;
        break;
    }

    if (!handled) return;

    event.preventDefault();
    this.updatePlayerDataset();
    // notify consumer (e.g., cannon) of updated slope/intercept/xShift
    try {
      this.options.onUpdate?.(
        this.state.slope,
        this.state.intercept,
        this.state.xShift
      );
    } catch {}
    this.checkMatch();
    this.updateDisplays();
  }

  private adjustSlope(delta: number) {
    const next = this.state.slope + delta;
    this.state.slope = Number(Math.min(4, Math.max(-4, next)).toFixed(2));
  }

  private adjustIntercept(delta: number) {
    const next = this.state.intercept + delta;
    this.state.intercept = Number(Math.min(4, Math.max(-4, next)).toFixed(2));
  }

  private adjustXShift(delta: number) {
    const next = this.state.xShift + delta;
    this.state.xShift = Number(Math.min(4, Math.max(-4, next)).toFixed(2));
  }

  private updatePlayerDataset() {
    if (!this.chart) return;
    const playerDataset = this.chart.data.datasets[1];
    playerDataset.data = this.generateLinePoints(
      this.state.slope,
      this.state.intercept
    );
    this.chart.update();
  }

  private checkMatch() {
    // When the player shifts the line horizontally (xShift), the visual
    // intercept at x=0 becomes `intercept - slope * xShift` because we
    // evaluate y = slope * (x - xShift) + intercept.
    const playerEffectiveIntercept =
      this.state.intercept - this.state.slope * (this.state.xShift ?? 0);

    const slopeDiff = Math.abs(this.state.slope - this.targetSlope);
    const interceptDiff = Math.abs(
      playerEffectiveIntercept - this.targetIntercept
    );
    const threshold = this.options.victoryThreshold ?? 0.1;

    if (slopeDiff <= threshold && interceptDiff <= threshold) {
      this.state.matched = true;
      this.targetLabel.textContent = `Matched ${this.displayEquation}!`;
      this.targetLabel.style.color = "#4cff4c";
      this.options.onMatch?.();
    }
  }

  private updateDisplays() {
    if (this.state.matched) return;
    this.targetLabel.textContent = `Match ${this.displayEquation}`;
    this.targetLabel.style.color = "#ffd700";
  }

  private formatEquation(slope: number, intercept: number): string {
    if (Math.abs(slope) < 0.01) {
      return `y = ${intercept.toFixed(2)}`;
    }

    let result = "y = ";
    if (slope === 1) {
      result += "x";
    } else if (slope === -1) {
      result += "-x";
    } else {
      result += `${slope.toFixed(2)}x`;
    }

    if (Math.abs(intercept) >= 0.01) {
      result += ` ${intercept > 0 ? "+" : "-"} ${Math.abs(intercept).toFixed(
        2
      )}`;
    }

    return result;
  }

  private randomSlope(): number {
    const options = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
    return options[Math.floor(Math.random() * options.length)];
  }

  private randomIntercept(): number {
    const options = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    return options[Math.floor(Math.random() * options.length)];
  }

  public setTarget(slope: number, intercept: number, equation?: string): void {
    this.targetSlope = slope;
    this.targetIntercept = intercept;
    this.options.equation = equation;
    this.state.matched = false;
    this.targetPoints = this.generateLinePoints(
      this.targetSlope,
      this.targetIntercept
    );

    this.displayEquation =
      equation ?? this.formatEquation(this.targetSlope, this.targetIntercept);

    if (this.chart) {
      this.chart.data.datasets[0].data = this.targetPoints;
    }

    this.updatePlayerDataset();
    this.updateDisplays();
  }

  /**
   * Public accessor to check whether the current player line is considered matched
   * to the target. Useful for external callers (like the BattleScreen) to decide
   * whether the player's submission should fire or the enemy should retaliate.
   */
  public isMatched(): boolean {
    return this.state.matched;
  }

  /**
   * Evaluate whether the current player line is close enough to the target
   * according to the configured `victoryThreshold` without mutating state.
   * Returns true when the player's current slope/intercept are within threshold.
   */
  public evaluateMatch(thresholdOverride?: number): boolean {
    const playerEffectiveIntercept =
      this.state.intercept - this.state.slope * (this.state.xShift ?? 0);
    const slopeDiff = Math.abs(this.state.slope - this.targetSlope);
    const interceptDiff = Math.abs(
      playerEffectiveIntercept - this.targetIntercept
    );
    const threshold = Number.isFinite(thresholdOverride)
      ? thresholdOverride!
      : this.options.victoryThreshold ?? 0.1;

    return slopeDiff <= threshold && interceptDiff <= threshold;
  }

  /**
   * Pick a new random target and apply it to the graph. Resets matched state
   * so player can begin working on the new question.
   */
  public setRandomTarget(): void {
    const s = this.randomSlope();
    const i = this.randomIntercept();
    this.setTarget(s, i, this.formatEquation(s, i));
  }

  private parseEquation(
    equation: string
  ): { slope: number; intercept: number } | null {
    const cleaned = equation.replace(/\s+/g, "").toLowerCase();
    if (!cleaned.startsWith("y=")) return null;

    const expression = cleaned.slice(2);
    if (!expression.includes("x")) {
      const intercept = Number.parseFloat(expression);
      return Number.isFinite(intercept) ? { slope: 0, intercept } : null;
    }

    const xIndex = expression.indexOf("x");
    const slopePart = expression.slice(0, xIndex);
    const remainder = expression.slice(xIndex + 1);

    let slope: number;
    if (slopePart === "" || slopePart === "+") {
      slope = 1;
    } else if (slopePart === "-") {
      slope = -1;
    } else {
      slope = Number.parseFloat(slopePart);
    }

    let intercept = 0;
    if (remainder.startsWith("+")) {
      intercept = Number.parseFloat(remainder.slice(1));
    } else if (remainder.startsWith("-")) {
      intercept = -Number.parseFloat(remainder.slice(1));
    }

    if (!Number.isFinite(slope) || !Number.isFinite(intercept)) {
      return null;
    }

    return { slope, intercept };
  }

  private isOriginTick(ctx: ScriptableScaleContext): boolean {
    const tickValue = (ctx.tick as { value?: number } | undefined)?.value;
    return typeof tickValue === "number" && Math.abs(tickValue) < 1e-6;
  }
}
