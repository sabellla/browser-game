import { Graph } from "../../components/Graph/Graph";

export class BattleScreen {
  private root: HTMLDivElement;
  private graphRoot: HTMLDivElement;
  private graph: Graph | null = null;
  private playerFireCallback: (() => void) | null = null;
  private enemyFireCallback: (() => void) | null = null;
  private deckRoot: HTMLDivElement | null = null;
  private enemyTarget: { x: number; y: number } | null = null;
  private controlsDialog: HTMLDivElement | null = null;

  constructor(
    private host: HTMLElement,
    hooks?: { onPlayerFire?: () => void; onEnemyFire?: () => void }
  ) {
    this.playerFireCallback = hooks?.onPlayerFire ?? null;
    this.enemyFireCallback = hooks?.onEnemyFire ?? null;
    this.root = document.createElement("div");
    Object.assign(this.root.style, {
      position: "absolute",
      left: "0px",
      top: "0px",
      width: "800px",
      height: "600px",
      // Keep the main container transparent so the scene (boats/ocean) shows through
      background: "transparent",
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

    // remove the dark background holder; keep scene visible
    // (if you want a decorative bg image here later, re-add with low opacity)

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
      // move higher and a little more right so it sits above the pirate ship
      top: "60px",
      right: "24px",
      width: "360px",
      height: "280px",
      background: "transparent",
      padding: "6px",
      borderRadius: "8px",
      pointerEvents: "auto",
    } as CSSStyleDeclaration);

    // create a full-screen deck view (we'll place the graph on top-right)
    this.deckRoot = document.createElement("div");
    // Full-screen DOM overlay should be visually transparent and non-interactive
    // so Konva's deck overlay and cannon (drawn on canvas) remain visible.
    Object.assign(this.deckRoot.style, {
      position: "absolute",
      left: "0",
      top: "0",
      width: "100%",
      height: "100%",
      background: "transparent",
      borderRadius: "0px",
      pointerEvents: "none",
      zIndex: "1100",
      boxSizing: "border-box",
    } as CSSStyleDeclaration);

    // Note: don't add a DOM pirate image here — the Konva view already renders the enemy ship.
    // We'll rely on the Konva `FirstGameView` to draw ships and use a Konva deck overlay instead.

    this.root.appendChild(this.deckRoot);

    // append the graph after deck so it sits above the deck view
    this.root.appendChild(this.graphRoot);

    // Create a small "deck view" overlay near the bottom-right to represent the player's deck
    this.deckRoot = document.createElement("div");
    Object.assign(this.deckRoot.style, {
      position: "absolute",
      right: "80px",
      bottom: "40px",
      width: "220px",
      height: "120px",
      background: "rgba(0,0,0,0.12)",
      borderRadius: "10px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "auto",
      zIndex: "1100",
      padding: "6px",
      boxSizing: "border-box",
      border: "2px solid rgba(255,215,0,0.25)",
    } as CSSStyleDeclaration);

    // Simple player deck representation
    const playerDeck = document.createElement("div");
    Object.assign(playerDeck.style, {
      width: "160px",
      height: "72px",
      background: "linear-gradient(#6fbf73, #3a7f4a)",
      borderRadius: "6px",
      boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.15)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "auto",
    } as CSSStyleDeclaration);

    // Add a shoot button inside the deck UI
    const shootBtn = document.createElement("button");
    shootBtn.innerText = "Shoot";
    Object.assign(shootBtn.style, {
      padding: "8px 14px",
      borderRadius: "8px",
      border: "none",
      background: "#37b24d",
      color: "white",
      fontWeight: "700",
      cursor: "pointer",
    } as CSSStyleDeclaration);
    shootBtn.addEventListener("click", () => {
      // Always check the answer before checking canShoot and firing
      try {
        const gameController = (window as any).firstGameController;
        const model = gameController?.model;
        if (this.graph && model) {
          const correct =
            this.graph.evaluateMatch?.() ?? this.graph.isMatched?.() ?? false;
          // Call checkAnswer to update canShoot
          model.checkAnswer(correct ? model.correctAnswer : "WRONG");
          if (correct && model.canShoot) {
            this.playerFire();
            model.canShoot = false;
            this.scheduleNextQuestion();
          } else if (!correct) {
            this.enemyFire();
          }
        } else if (model && model.canShoot) {
          model.checkAnswer(model.correctAnswer);
          this.playerFire();
          model.canShoot = false;
          this.scheduleNextQuestion();
        }
      } catch {
        const gameController = (window as any).firstGameController;
        const model = gameController?.model;
        if (model && model.canShoot) {
          model.checkAnswer(model.correctAnswer);
          this.playerFire();
          model.canShoot = false;
          this.scheduleNextQuestion();
        }
      }
    });

    playerDeck.appendChild(shootBtn);
    this.deckRoot.appendChild(playerDeck);
    this.root.appendChild(this.deckRoot);
  }

  show() {
    if (!this.root.isConnected) this.host.appendChild(this.root);
    if (!this.graph) {
      this.graph = new Graph(this.graphRoot, {
        width: 360,
        height: 280,
        // make the canvas background fully transparent so the ocean/boats show
        overlayOpacity: 0.0,
        // slightly transparent plotted lines — visible but not heavy
        lineAlpha: 0.7,
        // full canvas opacity
        canvasOpacity: 1.0,
        onMatch: () => {
          // Match detected — Graph updates its own label. Do NOT auto-fire.
          // The player must press the Shoot button to resolve (fire).
          // Optionally we could flash a UI hint here; keep it minimal for now.
        },
        onUpdate: (slope, intercept, xShift) => {
          // broadcast graph updates so the controller/view can update cannon aim
          try {
            window.dispatchEvent(
              new CustomEvent("graph:update", {
                detail: { slope, intercept, xShift },
              })
            );
          } catch {}
        },
      });
      // show controls help when graph first appears
      this.showControlsDialog();
    }
  }

  /**
   * Schedule the next question (random target) after a short delay.
   * This gives time for the cannon animation to play before swapping questions.
   */
  private scheduleNextQuestion(delayMs = 900) {
    setTimeout(() => {
      try {
        this.graph?.setRandomTarget?.();
      } catch {}
    }, delayMs);
  }

  private showControlsDialog() {
    if (this.controlsDialog) return;
    const overlay = document.createElement("div");
    Object.assign(overlay.style, {
      position: "absolute",
      right: "24px",
      top: "360px",
      width: "320px",
      background: "rgba(17,17,17,0.92)",
      color: "#fff",
      padding: "12px",
      borderRadius: "8px",
      zIndex: "1300",
      pointerEvents: "auto",
      fontFamily: "Pirata One, serif",
      boxShadow: "0 6px 18px rgba(0,0,0,0.5)",
    } as CSSStyleDeclaration);

    const title = document.createElement("div");
    title.textContent = "How to Aim & Fire";
    Object.assign(title.style, {
      fontWeight: "700",
      marginBottom: "8px",
    } as CSSStyleDeclaration);
    overlay.appendChild(title);

    const list = document.createElement("ul");
    Object.assign(list.style, {
      paddingLeft: "18px",
      margin: "0",
    } as CSSStyleDeclaration);

    const li1 = document.createElement("li");
    li1.textContent = "W / S — change the line's intercept (move it up/down).";
    list.appendChild(li1);

    const li2 = document.createElement("li");
    li2.textContent = "A / D — shift the line left/right across the graph.";
    list.appendChild(li2);

    const li3 = document.createElement("li");
    li3.textContent = "← / → — adjust the slope (angle) of the line.";
    list.appendChild(li3);

    overlay.appendChild(list);

    const btn = document.createElement("button");
    btn.textContent = "Got it";
    Object.assign(btn.style, {
      marginTop: "10px",
      padding: "6px 10px",
      borderRadius: "6px",
      border: "none",
      background: "#37b24d",
      color: "white",
      fontWeight: "700",
      cursor: "pointer",
    } as CSSStyleDeclaration);
    btn.addEventListener("click", () => this.hideControlsDialog());
    overlay.appendChild(btn);

    this.root.appendChild(overlay);
    this.controlsDialog = overlay;

    // Auto-dismiss after a short delay so it doesn't block play
    setTimeout(() => this.hideControlsDialog(), 6000);
  }

  private hideControlsDialog() {
    if (!this.controlsDialog) return;
    try {
      if (this.controlsDialog.parentElement)
        this.controlsDialog.parentElement.removeChild(this.controlsDialog);
    } catch {}
    this.controlsDialog = null;
  }

  destroy() {
    if (this.graph) {
      this.graph.destroy();
      this.graph = null;
    }
    if (this.root.parentElement) this.root.parentElement.removeChild(this.root);
  }

  /** Animate a cannon fire from the player deck to the enemy area and notify controller */
  public playerFire() {
    // Delegates animation to the controller/view for Konva-based cannon
    this.playerFireCallback?.();
  }

  /** Animate a cannon fire from the enemy towards the player and notify controller */
  public enemyFire() {
    this.enemyFireCallback?.();
  }

  private animateCannon(who: "player" | "enemy"): Promise<void> {
    return new Promise((resolve) => {
      const start = document.createElement("div");
      Object.assign(start.style, {
        position: "absolute",
        width: "12px",
        height: "12px",
        borderRadius: "50%",
        background: "#222",
        zIndex: "1200",
        transition: "transform 650ms linear, opacity 200ms",
        pointerEvents: "none",
      } as CSSStyleDeclaration);

      // compute approximate start/target positions relative to root
      const rootRect = this.root.getBoundingClientRect();
      let sx = rootRect.width - 160; // near deck
      let sy = rootRect.height - 120;
      // default target: approximate enemy position (left side)
      let tx = rootRect.width * 0.18; // left side (enemy)
      let ty = rootRect.height * 0.45;

      if (who === "enemy") {
        // enemy fires left-to-right towards player
        sx = rootRect.width * 0.18;
        sy = rootRect.height * 0.45;
        tx = rootRect.width - 140;
        ty = rootRect.height - 100;
      }

      // position start
      start.style.left = `${sx}px`;
      start.style.top = `${sy}px`;
      // If an enemy target coordinate has been set (from the game model), aim there.
      if (this.enemyTarget) {
        tx = this.enemyTarget.x; // model-space X (stage pixels)
        ty = this.enemyTarget.y; // model-space Y
        // The model coordinates are already stage coordinates relative to the Konva stage.
        // The root element aligns with the stage, so we can use them directly.
      }
      this.root.appendChild(start);

      // force layout then translate
      requestAnimationFrame(() => {
        const dx = tx - sx;
        const dy = ty - sy;
        start.style.transform = `translate(${dx}px, ${dy}px)`;
      });

      // on transition end
      const finish = () => {
        start.removeEventListener("transitionend", finish);
        // small explosion effect
        const fx = document.createElement("div");
        Object.assign(fx.style, {
          position: "absolute",
          left: `${tx - 12}px`,
          top: `${ty - 12}px`,
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,200,80,0.9), rgba(255,120,40,0.6))",
          zIndex: "1220",
          pointerEvents: "none",
          opacity: "0",
          transition: "opacity 220ms ease-out",
        } as CSSStyleDeclaration);
        this.root.appendChild(fx);
        requestAnimationFrame(() => (fx.style.opacity = "1"));
        setTimeout(() => {
          fx.style.opacity = "0";
          setTimeout(() => fx.remove(), 220);
        }, 160);

        start.remove();
        resolve();
      };

      start.addEventListener("transitionend", finish);
      // safety: resolve after 900ms in case transitionend doesn't fire
      setTimeout(() => {
        if (start.parentElement) start.remove();
        resolve();
      }, 900);
    });
  }

  public setEnemyTarget(x: number, y: number) {
    this.enemyTarget = { x, y };
  }
}
