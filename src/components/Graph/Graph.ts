//This imported javascript chart helps us lay the foundation for our graphing 
//component of the second game of the project, which we will overlay into the gameplay.

import { Chart } from 'chart.js/auto';

export type Point = { x: number; y: number };

export type GraphMode = 'create' | 'plotting' | 'interpreting';

export class Graph {
    private container: HTMLElement;
    private chart: Chart | null = null;
    private equationInput: HTMLInputElement | null = null;
    private points: Point[] = [];
    private m: number = 1; // slope
    private b: number = 0; // intercept
    private mode: GraphMode = 'create';
    private clickedPoints: Point[] = [];
    private onModeChange?: (mode: GraphMode) => void;

    constructor(container: HTMLElement, options: {
        showInput?: boolean;
        defaultEquation?: string;
        width?: number;
        height?: number;
        mode?: GraphMode;
        onModeChange?: (mode: GraphMode) => void;
    } = {}) {
        this.container = container;
        this.mode = options.mode || 'create';
        this.onModeChange = options.onModeChange;
        this.setupUI(options);
    }

    setMode(mode: GraphMode): void {
        this.mode = mode;
        this.clickedPoints = [];
        // Ensure any prior mousemove tracking is removed when switching modes
        if (this.chart && this.chart.canvas) {
            try {
                this.chart.canvas.removeEventListener('mousemove', this.handleMouseMove);
            } catch (e) {
                // ignore
            }
        }
        
        // Remove any existing message
        const existingMessage = this.container.querySelector('.mode-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        if (mode === 'plotting') {
            this.generateRandomEquation();
            // Create message element for plotting mode
            const message = document.createElement('div');
            message.className = 'mode-message';
            message.style.marginTop = '10px';
            message.style.padding = '10px';
            message.style.backgroundColor = '#e8f5e9';
            message.style.borderRadius = '5px';
            message.textContent = `Find two points on the line: y = ${this.m}x + ${this.b}`;
            this.container.appendChild(message);
            // Clear the graph
            this.points = [];
            this.updateChart();
        } else if (mode === 'interpreting') {
            this.generateRandomEquation();
            // Generate and show the points for the line
            this.generatePoints();
            this.updateChart();
            // Create message element for interpreting mode
            const message = document.createElement('div');
            message.className = 'mode-message';
            message.style.marginTop = '10px';
            message.style.padding = '10px';
            message.style.backgroundColor = '#e8f5e9';
            message.style.borderRadius = '5px';
            message.textContent = 'What is the equation of this line? Enter the slope and y-intercept below.';
            this.container.appendChild(message);
        }
        
        if (this.onModeChange) {
            this.onModeChange(mode);
        }
    }

    // Generate random whole number slope and y-intercept
    private generateRandomEquation(): void {

        this.m = Math.floor(Math.random() * 5) - 2; // -2 to 2
        if (this.m === 0) this.m = 1; // No horizontal lines (unhelpful!)
        this.b = Math.floor(Math.random() * 7) - 3; // -3 to 3
        
   
    }

    private cursorPoint: Point | null = null;

    private handleCanvasClick(event: MouseEvent): void {
        if (this.mode === 'create') return;
        if (!this.chart) return;

        const canvas = this.chart.canvas;
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        // Convert pixel coordinates to graph coordinates
        const xScale = this.chart.scales.x;
        const yScale = this.chart.scales.y;
        
        const xValue = xScale.getValueForPixel(x);
        const yValue = yScale.getValueForPixel(y);
        
        if (xValue === undefined || yValue === undefined) return;
        
        const point = {
            x: Math.round(xValue), // Whole numbers only
            y: Math.round(yValue)
        };

        if (point.x < -10 || point.x > 10 || point.y < -10 || point.y > 10) return;

        this.clickedPoints.push(point);
        
        if (this.mode === 'plotting' && this.clickedPoints.length === 1) {
            // After first point, start tracking mouse movement
            canvas.addEventListener('mousemove', this.handleMouseMove);
        } else if (this.mode === 'plotting' && this.clickedPoints.length === 2) {
            // After second point, stop tracking mouse
            canvas.removeEventListener('mousemove', this.handleMouseMove);
            this.cursorPoint = null;
            this.checkPlottedPoints();
        }
        
        this.updateChart();
    }

    private handleMouseMove = (event: MouseEvent) => {
        if (this.mode !== 'plotting' || this.clickedPoints.length !== 1 || !this.chart) return;

        const canvas = this.chart.canvas;
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        const xScale = this.chart.scales.x;
        const yScale = this.chart.scales.y;
        
        const xValue = xScale.getValueForPixel(x);
        const yValue = yScale.getValueForPixel(y);
        
        if (xValue === undefined || yValue === undefined) return;
        
        this.cursorPoint = {
            x: Math.round(xValue),
            y: Math.round(yValue)
        };
        
        this.updateChart();
    }

    private setupUI(options: {
        showInput?: boolean;
        defaultEquation?: string;
        width?: number;
        height?: number;
        mode?: GraphMode;
    }): void {
        const {
            showInput = true,
            defaultEquation = 'y = x',
            width = 400,
            height = 300,
        } = options;

        // Mode selection buttons
        const modeContainer = document.createElement('div');
        modeContainer.style.marginBottom = '10px';

        const createModeButton = document.createElement('button');
        createModeButton.textContent = 'Create';
        createModeButton.onclick = () => this.setMode('create');
        
        const plottingModeButton = document.createElement('button');
        plottingModeButton.textContent = 'Plotting';
        plottingModeButton.onclick = () => this.setMode('plotting');
        
        const interpretingModeButton = document.createElement('button');
        interpretingModeButton.textContent = 'Interpreting';
        interpretingModeButton.onclick = () => this.setMode('interpreting');

        [createModeButton, plottingModeButton, interpretingModeButton].forEach(btn => {
            btn.style.marginRight = '10px';
            btn.style.padding = '5px 10px';
            modeContainer.appendChild(btn);
        });

        this.container.appendChild(modeContainer);

        // Optional input (only shown in create mode)
        if (showInput) {
            const inputContainer = document.createElement('div');
            inputContainer.style.marginBottom = '10px';
            inputContainer.className = 'equation-input';

            const label = document.createElement('label');
            label.textContent = 'Equation (y = mx + b): ';
            label.style.marginRight = '8px';

            this.equationInput = document.createElement('input');
            this.equationInput.type = 'text';
            this.equationInput.value = defaultEquation;
            this.equationInput.style.width = '160px';

            inputContainer.appendChild(label);
            inputContainer.appendChild(this.equationInput);
            this.container.appendChild(inputContainer);

            this.equationInput.addEventListener('input', () => {
                if (this.mode === 'create') {
                    this.setEquation(this.equationInput!.value);
                }
            });

            // Create submit button for interpreting mode
            const submitButton = document.createElement('button');
            submitButton.textContent = 'Submit Line';
            submitButton.style.marginLeft = '8px';
            submitButton.style.padding = '4px 12px';
            inputContainer.appendChild(submitButton);

            // Handle submit button click in interpreting mode
            submitButton.onclick = () => {
                if (this.mode === 'interpreting' && this.equationInput) {
                    const equation = this.equationInput.value;
                    const parsed = this.parseLinearEquation(equation);
                    if (parsed) {
                        this.submitInterpretation(parsed.m, parsed.b);
                    }
                }
            };

            // Show/hide input based on mode and update placeholder
            const updateInputVisibility = (mode: GraphMode) => {
                inputContainer.style.display = mode === 'create' || mode === 'interpreting' ? 'block' : 'none';
                if (this.equationInput) {
                    if (mode === 'interpreting') {
                        this.equationInput.placeholder = 'Enter equation (e.g., y = 2x + 1)';
                        submitButton.style.display = 'inline-block';
                        // Clear any previous input
                        this.equationInput.value = '';
                    } else {
                        this.equationInput.placeholder = '';
                        submitButton.style.display = 'none';
                    }
                }
            };
            updateInputVisibility(this.mode);
            this.onModeChange = (mode) => updateInputVisibility(mode);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        this.container.appendChild(canvas);

        this.initializeChart(canvas);

        // Set initial equation
        this.setEquation(defaultEquation);
    }

    private initializeChart(canvas: HTMLCanvasElement): void {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.addEventListener('click', (e) => this.handleCanvasClick(e));

        this.chart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [
                    // axis indicator lines (thin, behind)
                    {
                        label: 'x-axis-indicator',
                        data: [{ x: -10, y: 0 }, { x: 10, y: 0 }],
                        showLine: true,
                        borderColor: '#000000',
                        borderWidth: 1,
                        pointRadius: 0,
                        order: 1
                    },
                    {
                        label: 'y-axis-indicator',
                        data: [{ x: 0, y: -10 }, { x: 0, y: 10 }],
                        showLine: true,
                        borderColor: '#000000',
                        borderWidth: 1,
                        pointRadius: 0,
                        order: 1
                    },
                    // equation (plotted on top)
                    {
                        label: 'Equation',
                        data: [],
                        showLine: true,
                        borderColor: 'rgb(75, 192, 192)',
                        backgroundColor: 'rgba(75, 192, 192, 0.5)',
                        pointRadius: 2,
                        order: 3
                    }
                ]
            },
            options: {
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        min: -5,
                        max: 5,
                        ticks: {
                            stepSize: 1,
                            maxTicksLimit: 11, // Show all ticks from -5 to 5
                        },
                        title: { display: true, text: 'x' }
                    },
                    y: {
                        type: 'linear',
                        position: 'left',
                        min: -5,
                        max: 5,
                        ticks: {
                            stepSize: 1,
                            maxTicksLimit: 11, // Show all ticks from -5 to 5
                        },
                        title: { display: true, text: 'y' }
                    }
                },
                responsive: false,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    // Parse linear equation strings like "y = 2x + 1", "y = x", "y=-3x+4"
    private parseLinearEquation(input: string): { m: number; b: number } | null {
        if (!input) return null;
        
        // Normalize inputs, i.e. remove spaces and make lowercase
        const equation = input.toLowerCase().replace(/\s+/g, '');
        
        // Validate basic format "y=..."
        if (!equation.startsWith('y=')) {
            return null;
        }
        
        // Get right-hand side of equation
        const rhs = equation.slice(2);
        
        // Case 1: Just a number (y = 5)
        if (!rhs.includes('x')) {
            const b = parseFloat(rhs);
            return isNaN(b) ? null : { m: 0, b };
        }
        
        // Case 2: Just x (y = x or y = -x)
        if (rhs === 'x') return { m: 1, b: 0 };
        if (rhs === '-x') return { m: -1, b: 0 };
        
        // Case 3: mx or mx+b
        // Split at x to get slope and intercept parts
        const [slopePart, interceptPart] = rhs.split('x');
        
        // Parse slope
        let m: number;
        if (slopePart === '' || slopePart === '+') {
            m = 1;
        } else if (slopePart === '-') {
            m = -1;
        } else {
            m = parseFloat(slopePart);
            if (isNaN(m)) return null;
        }
        
        // Parse intercept if it exists
        let b = 0;
        if (interceptPart) {
            b = parseFloat(interceptPart);
            if (isNaN(b)) return null;
        }
        
        return { m, b };
    }

    setEquation(equation: string): void {
        const parsed = this.parseLinearEquation(equation);
        if (!parsed) {
            // invalid equation, don't change state but log
            // Optionally, could show a validation UI; we avoid touching other files
            // Keep previous equation if parse fails
            return;
        }
        this.m = parsed.m;
        this.b = parsed.b;
        this.generatePoints();
        this.updateChart();
    }

    private generatePoints(): void {
        const pts: Point[] = [];
        for (let x = -10; x <= 10.0001; x += 0.5) {
            const y = this.m * x + this.b;
            pts.push({ x: Number(x.toFixed(4)), y: Number(y.toFixed(4)) });
        }
        this.points = pts;
    }

    private updateChart(): void {
        if (!this.chart) return;
        
        // Find and update the equation dataset
        const eq = this.chart.data.datasets!.find(d => (d.label === 'Equation'));
        if (eq) {
            // Show the line for 'create' and 'interpreting' modes
            eq.data = (this.mode === 'create' || this.mode === 'interpreting') ? this.points : [];
        }

        // Find or create clicked points dataset
        let clickedPointsDataset = this.chart.data.datasets!.find(d => d.label === 'ClickedPoints');
        if (!clickedPointsDataset && this.mode !== 'create') {
            clickedPointsDataset = {
                label: 'ClickedPoints',
                data: [],
                showLine: this.mode === 'plotting' && this.clickedPoints.length === 2, // Show line in plotting mode when 2 points exist
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.5)',
                pointRadius: 6,
                order: 2
            };
            this.chart.data.datasets!.push(clickedPointsDataset);
        }
        
        if (clickedPointsDataset) {
            if (this.mode === 'plotting' && this.clickedPoints.length === 1 && this.cursorPoint) {
                // show the line from the first clicked point to the cursor-follow point
                clickedPointsDataset.data = [...this.clickedPoints, this.cursorPoint] as any;
                (clickedPointsDataset as any).showLine = true;
            } else {
                clickedPointsDataset.data = this.clickedPoints as any;
                (clickedPointsDataset as any).showLine = this.mode === 'plotting' && this.clickedPoints.length === 2;
            }
        }

        this.chart.update();
    }

    submitInterpretation(slope: number, intercept: number): void {
        if (this.mode !== 'interpreting') return;

        const slopeMatches = Math.abs(slope - this.m) < 0.1;
        const interceptMatches = Math.abs(intercept - this.b) < 0.1;

        // Create feedback element
        const feedback = document.createElement('div');
        feedback.style.marginTop = '10px';
        feedback.style.padding = '10px';
        feedback.style.borderRadius = '5px';
        
        if (slopeMatches && interceptMatches) {
            feedback.style.backgroundColor = '#dff0d8';
            feedback.style.color = '#3c763d';
            feedback.textContent = 'Correct! The equation is y = ' + this.m + 'x + ' + this.b;
        } else {
            feedback.style.backgroundColor = '#f2dede';
            feedback.style.color = '#a94442';
            feedback.textContent = 'Try again! That\'s not the correct equation.';
        }

        // Remove any existing feedback
        const existingFeedback = this.container.querySelector('.feedback');
        if (existingFeedback) {
            existingFeedback.remove();
        }

        feedback.className = 'feedback';
        this.container.appendChild(feedback);
    }

    private checkPlottedPoints(): void {
        if (this.clickedPoints.length !== 2) return;

        // Calculate slope from clicked points
        const p1 = this.clickedPoints[0];
        const p2 = this.clickedPoints[1];
        const calculatedSlope = (p2.y - p1.y) / (p2.x - p1.x);
        
        // Calculate y-intercept using point-slope form
        const calculatedIntercept = p1.y - calculatedSlope * p1.x;

        // Check if the calculated values match the target equation
        const slopeMatches = Math.abs(calculatedSlope - this.m) < 0.1;
        const interceptMatches = Math.abs(calculatedIntercept - this.b) < 0.1;

        // Create feedback element
        const feedback = document.createElement('div');
        feedback.style.marginTop = '10px';
        feedback.style.padding = '10px';
        feedback.style.borderRadius = '5px';
        
        if (slopeMatches && interceptMatches) {
            feedback.style.backgroundColor = '#dff0d8';
            feedback.style.color = '#3c763d';
            feedback.textContent = 'Correct! Your points match the equation y = ' + this.m + 'x + ' + this.b;
        } else {
            feedback.style.backgroundColor = '#f2dede';
            feedback.style.color = '#a94442';
            feedback.textContent = 'Try again! Your points don\'t match the equation.';
        }

        // Remove any existing feedback
        const existingFeedback = this.container.querySelector('.feedback');
        if (existingFeedback) {
            existingFeedback.remove();
        }

        feedback.className = 'feedback';
        this.container.appendChild(feedback);

        // Reset clicked points after feedback
        setTimeout(() => {
            this.clickedPoints = [];
            this.updateChart();
        }, 2000);
    }

    destroy(): void {
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
        // Remove children added to container
        while (this.container.firstChild) this.container.removeChild(this.container.firstChild);
    }
}
