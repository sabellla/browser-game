import { Graph } from "../../components/Graph/Graph";

export class BattleScreen {
	private root: HTMLDivElement;
	private graphRoot: HTMLDivElement;
	private graph: Graph | null = null;

	constructor(private host: HTMLElement) {
		this.root = document.createElement("div");
		Object.assign(this.root.style, {
			position: "absolute",
			left: "0px",
			top: "0px",
			width: "800px",
			height: "600px",
			background:
				"linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 70px, rgba(0,0,0,0.85) 70px, rgba(0,0,0,0.85) 100%)",
			display: "flex",
			flexDirection: "column",
			alignItems: "flex-start",
			justifyContent: "flex-start",
			gap: "12px",
			zIndex: "1000",
			paddingTop: "85px",
			boxSizing: "border-box",
			overflow: "hidden",
			fontFamily: "'Pirata One', cursive",
		} as CSSStyleDeclaration);

		const bgHolder = document.createElement("div");
		Object.assign(bgHolder.style, {
			position: "absolute",
			left: "0px",
			top: "70px",
			width: "800px",
			height: "530px",
			background: "url('/graph-battle-background-placeholder.png') center/cover no-repeat",
			zIndex: "-1",
			opacity: "0.95",
		} as CSSStyleDeclaration);
		this.root.appendChild(bgHolder);

		const title = document.createElement("div");
		title.textContent = "⚔️ Battle — Graph Mode";
		Object.assign(title.style, {
			color: "#fff",
			fontWeight: "700",
			fontSize: "20px",
			letterSpacing: "0.5px",
		} as CSSStyleDeclaration);
		this.root.appendChild(title);

		this.graphRoot = document.createElement("div");
		Object.assign(this.graphRoot.style, {
			position: "absolute",
			top: "105px",
			right: "32px",
			width: "320px",
			background: "transparent",
			padding: "8px",
			borderRadius: "8px",
			pointerEvents: "auto",
		} as CSSStyleDeclaration);
		this.root.appendChild(this.graphRoot);
	}

	show() {
		if (!this.root.isConnected) this.host.appendChild(this.root);
		if (!this.graph) {
			this.graph = new Graph(this.graphRoot, {
				width: 320,
				height: 240,
			});
		}
	}

	destroy() {
		if (this.graph) {
			this.graph.destroy();
			this.graph = null;
		}
		if (this.root.parentElement) this.root.parentElement.removeChild(this.root);
	}
}
