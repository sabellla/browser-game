import Konva from "konva";

export class HowtoplayView {
  private stage: Konva.Stage; // top level container
  private layer: Konva.Layer; // your canvas
  private currentSlide: number = 0;
  private slides: Konva.Group[] = [];

  constructor(container: HTMLDivElement, width: number, height: number) {
    // Create Konva stage
    this.stage = new Konva.Stage({
      container: container,
      width: width,
      height: height,
    });

    this.layer = new Konva.Layer();
    this.stage.add(this.layer);

    this.createInstructionSlides();
    this.showSlide(0);
  }

  private createInstructionSlides(): void {
    // Slide 1: Welcome
    const slide1 = this.createWelcomeSlide();
    this.slides.push(slide1);

    // Slide 2: Objective
    const slide2 = this.createObjectiveSlide();
    this.slides.push(slide2);

    // Slide 3: Controls
    const slide3 = this.createControlsSlide();
    this.slides.push(slide3);

    // Add all slides to layer (hidden initially)
    this.slides.forEach((slide, index) => {
      slide.visible(index === 0);
      this.layer.add(slide);
    });
  }

  private createWelcomeSlide(): Konva.Group {
    const group = new Konva.Group();

    // Ocean background
    const background = new Konva.Rect({
      x: 0,
      y: 0,
      width: this.stage.width(),
      height: this.stage.height(),
      fill: "#0b3d91",
    });
    group.add(background);

    // Title with pirate theme
    const title = new Konva.Text({
      x: 0,
      y: 80,
      width: this.stage.width(),
      text: "⚓ AHOY, Students! ⚓",
      fontSize: 48,
      fontFamily: "Pirata One, Arial", // from google fonts
      fill: "#FFD700",
      align: "center",
      shadowColor: "#000",
      shadowBlur: 10,
      shadowOffset: { x: 3, y: 3 },
    });
    group.add(title);

    // Subtitle
    const subtitle = new Konva.Text({
      x: 0,
      y: 150,
      width: this.stage.width(),
      text: "Welcome to Pirates of the Linear Seas",
      fontSize: 24,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      align: "center",
    });
    group.add(subtitle);

    // Pirate ship (simple representation)
    const ship = this.createSimpleShip(this.stage.width() / 2 - 60, 260);
    group.add(ship);

    // Treasure chest in background (bottom right corner)
    const chest = this.createTreasureChest(this.stage.width() - 130, 480);
    group.add(chest);

    // Instructions text
    const instructions = new Konva.Text({
      x: 50,
      y: 380,
      width: this.stage.width() - 100,
      text: "Prepare for naval combat!\nUse your graphing skills to aim your cannons and sink enemy ships!",
      fontSize: 18,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      align: "center",
      lineHeight: 1.5,
    });
    group.add(instructions);

    return group;
  }

  private createObjectiveSlide(): Konva.Group {
    const group = new Konva.Group();

    // Ocean background
    const background = new Konva.Rect({
      x: 0,
      y: 0,
      width: this.stage.width(),
      height: this.stage.height(),
      fill: "#0b3d91",
    });
    group.add(background);

    // Title
    const title = new Konva.Text({
      x: 0,
      y: 60,
      width: this.stage.width(),
      text: "⚔️ CANNON BATTLE ⚔️",
      fontSize: 40,
      fontFamily: "Pirata One, Arial",
      fill: "#FFD700",
      align: "center",
      shadowColor: "#000",
      shadowBlur: 8,
    });
    group.add(title);

    // Player ship (left side)
    const playerShip = this.createSimpleShip(100, 150);
    group.add(playerShip);

    // Enemy ship (right side, darker and mirrored)
    const enemyShip = this.createEnemyShip(580, 150);
    group.add(enemyShip);

    // VS text between ships
    const vsText = new Konva.Text({
      x: this.stage.width() / 2 - 30,
      y: 165,
      text: "VS",
      fontSize: 36,
      fontFamily: "Pirata One, Arial",
      fill: "#FF0000",
      stroke: "#FFD700",
      strokeWidth: 2,
    });
    group.add(vsText);

    // Mission description
    const mission = new Konva.Text({
      x: 60,
      y: 280,
      width: this.stage.width() - 120,
      text:
        "🏴‍☠️ Engage in battle against enemy pirate ships!\n\n" +
        "📊 Solve graphing problems to aim your cannons\n\n" +
        "💥 Hit the enemy ship to sink it\n\n" +
        "⚠️ Watch out! The enemy will fire back at you!",
      fontSize: 17,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      lineHeight: 1.6,
    });
    group.add(mission);

    return group;
  }

  private createControlsSlide(): Konva.Group {
    const group = new Konva.Group();

    // Ocean background
    const background = new Konva.Rect({
      x: 0,
      y: 0,
      width: this.stage.width(),
      height: this.stage.height(),
      fill: "#0b3d91",
    });
    group.add(background);

    // Title
    const title = new Konva.Text({
      x: 0,
      y: 60,
      width: this.stage.width(),
      text: "💣 HOW TO PLAY 💣",
      fontSize: 40,
      fontFamily: "Pirata One, Arial",
      fill: "#FFD700",
      align: "center",
      shadowColor: "#000",
      shadowBlur: 8,
    });
    group.add(title);

    // Compass
    const compass = this.createCompass(this.stage.width() / 2, 180);
    group.add(compass);

    // Controls description
    const controls = new Konva.Text({
      x: 60,
      y: 260,
      width: this.stage.width() - 120,
      text:
        "📈 GRAPHING: Plot points or interpret lines correctly\n\n" +
        "🎯 AIMING: Correct answer = accurate cannon shot\n\n" +
        "❌ MISTAKES: Wrong answer leaves you vulnerable\n\n" +
        "🔥 STRATEGY: Attack and defend wisely\n\n" +
        "💡 TIP: Double-check your graphs before firing!",
      fontSize: 16,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      lineHeight: 1.5,
    });
    group.add(controls);

    return group;
  }

  // Helper method to create a simple pirate ship
  private createSimpleShip(x: number, y: number): Konva.Group {
    const shipGroup = new Konva.Group({ x, y });

    // Hull
    const hull = new Konva.Path({
      data: "M 0 40 L 20 0 L 100 0 L 120 40 L 100 50 L 20 50 Z",
      fill: "#8B4513",
      stroke: "#654321",
      strokeWidth: 2,
    });
    shipGroup.add(hull);

    // Mast
    const mast = new Konva.Rect({
      x: 55,
      y: -60,
      width: 4,
      height: 60,
      fill: "#654321",
    });
    shipGroup.add(mast);

    // Sail
    const sail = new Konva.Path({
      data: "M 59 -50 L 90 -30 L 59 -10 Z",
      fill: "#FFFFFF",
      stroke: "#CCCCCC",
      strokeWidth: 1,
    });
    shipGroup.add(sail);

    // Flag
    const flag = new Konva.Rect({
      x: 55,
      y: -70,
      width: 20,
      height: 12,
      fill: "#FF0000",
    });
    shipGroup.add(flag);

    // Animate the ship (gentle rocking)
    const anim = new Konva.Animation((frame) => {
      if (frame) {
        const rotation = Math.sin(frame.time / 1000) * 2;
        shipGroup.rotation(rotation);
      }
    }, this.layer);
    anim.start();

    return shipGroup;
  }

  // Helper method to create an enemy pirate ship (darker, menacing)
  private createEnemyShip(x: number, y: number): Konva.Group {
    const shipGroup = new Konva.Group({ x, y });

    // Hull (darker wood)
    const hull = new Konva.Path({
      data: "M 0 40 L 20 0 L 100 0 L 120 40 L 100 50 L 20 50 Z",
      fill: "#2C1810", // Much darker brown
      stroke: "#1A0F08",
      strokeWidth: 2,
    });
    shipGroup.add(hull);

    // Mast
    const mast = new Konva.Rect({
      x: 55,
      y: -60,
      width: 4,
      height: 60,
      fill: "#1A0F08",
    });
    shipGroup.add(mast);

    // Sail (tattered, darker)
    const sail = new Konva.Path({
      data: "M 59 -50 L 90 -30 L 59 -10 Z",
      fill: "#404040", // Dark gray sail
      stroke: "#202020",
      strokeWidth: 1,
    });
    shipGroup.add(sail);

    // Skull and crossbones flag
    const flag = new Konva.Rect({
      x: 55,
      y: -70,
      width: 20,
      height: 12,
      fill: "#000000", // Black flag
    });
    shipGroup.add(flag);

    // Skull on flag (simple circle)
    const skull = new Konva.Circle({
      x: 65,
      y: -64,
      radius: 3,
      fill: "#FFFFFF",
    });
    shipGroup.add(skull);

    // Crossbones (X shape)
    const crossbones1 = new Konva.Line({
      points: [62, -62, 68, -66],
      stroke: "#FFFFFF",
      strokeWidth: 1,
    });
    shipGroup.add(crossbones1);

    const crossbones2 = new Konva.Line({
      points: [68, -62, 62, -66],
      stroke: "#FFFFFF",
      strokeWidth: 1,
    });
    shipGroup.add(crossbones2);

    // Cannons visible (menacing detail)
    const cannon1 = new Konva.Rect({
      x: 20,
      y: 30,
      width: 15,
      height: 3,
      fill: "#333333",
    });
    shipGroup.add(cannon1);

    const cannon2 = new Konva.Rect({
      x: 85,
      y: 30,
      width: 15,
      height: 3,
      fill: "#333333",
    });
    shipGroup.add(cannon2);

    // Animate the ship (slightly different timing for variety)
    const anim = new Konva.Animation((frame) => {
      if (frame) {
        const rotation = Math.sin(frame.time / 1200) * 2;
        shipGroup.rotation(rotation);
      }
    }, this.layer);
    anim.start();

    return shipGroup;
  }

  // Helper method to create a treasure chest
  private createTreasureChest(x: number, y: number): Konva.Group {
    const chestGroup = new Konva.Group({ x, y });

    // Chest body
    const body = new Konva.Rect({
      x: 0,
      y: 20,
      width: 80,
      height: 50,
      fill: "#8B4513",
      stroke: "#654321",
      strokeWidth: 2,
    });
    chestGroup.add(body);

    // Chest lid
    const lid = new Konva.Rect({
      x: 0,
      y: 0,
      width: 80,
      height: 25,
      fill: "#A0522D",
      stroke: "#654321",
      strokeWidth: 2,
      cornerRadius: [5, 5, 0, 0],
    });
    chestGroup.add(lid);

    // Lock
    const lock = new Konva.Circle({
      x: 40,
      y: 45,
      radius: 6,
      fill: "#FFD700",
      stroke: "#FFA500",
      strokeWidth: 2,
    });
    chestGroup.add(lock);

    // Sparkle effect
    const sparkle = new Konva.Star({
      x: 40,
      y: 10,
      numPoints: 4,
      innerRadius: 2,
      outerRadius: 8,
      fill: "#FFD700",
      opacity: 0,
    });
    chestGroup.add(sparkle);

    // Animate sparkle
    const anim = new Konva.Animation((frame) => {
      if (frame) {
        const opacity = (Math.sin(frame.time / 500) + 1) / 2;
        sparkle.opacity(opacity);
      }
    }, this.layer);
    anim.start();

    return chestGroup;
  }

  // Helper method to create a compass
  private createCompass(x: number, y: number): Konva.Group {
    const compassGroup = new Konva.Group({ x, y });

    // Compass background
    const background = new Konva.Circle({
      x: 0,
      y: 0,
      radius: 60,
      fill: "#F5DEB3",
      stroke: "#8B4513",
      strokeWidth: 3,
    });
    compassGroup.add(background);

    // Cardinal directions
    const directions = [
      { text: "N", angle: 0 },
      { text: "E", angle: 90 },
      { text: "S", angle: 180 },
      { text: "W", angle: 270 },
    ];

    directions.forEach((dir) => {
      const angle = ((dir.angle - 90) * Math.PI) / 180;
      const textX = Math.cos(angle) * 40;
      const textY = Math.sin(angle) * 40;

      const text = new Konva.Text({
        x: textX - 8,
        y: textY - 10,
        text: dir.text,
        fontSize: 20,
        fontFamily: "Arial",
        fontStyle: "bold",
        fill: dir.text === "N" ? "#FF0000" : "#000000",
      });
      compassGroup.add(text);
    });

    // Compass needle - north arrow (pointing up)
    const northArrow = new Konva.Path({
      data: "M 0 -35 L 5 -20 L -5 -20 Z",
      fill: "#FF0000",
      stroke: "#8B0000",
      strokeWidth: 1,
    });
    compassGroup.add(northArrow);

    // Compass needle - south part (pointing down)
    const southArrow = new Konva.Path({
      data: "M 0 35 L 5 20 L -5 20 Z",
      fill: "#CCCCCC",
      stroke: "#666666",
      strokeWidth: 1,
    });
    compassGroup.add(southArrow);

    // Center dot
    const center = new Konva.Circle({
      x: 0,
      y: 0,
      radius: 5,
      fill: "#FFD700",
      stroke: "#8B4513",
      strokeWidth: 2,
    });
    compassGroup.add(center);

    return compassGroup;
  }

  private showSlide(index: number): void {
    this.slides.forEach((slide, i) => {
      slide.visible(i === index);
    });
    this.currentSlide = index;
    this.layer.batchDraw();
  }

  public nextSlide(): boolean {
    if (this.currentSlide < this.slides.length - 1) {
      this.showSlide(this.currentSlide + 1);
      return true;
    }
    return false; // No more slides
  }

  public previousSlide(): void {
    if (this.currentSlide > 0) {
      this.showSlide(this.currentSlide - 1);
    }
  }

  public getCurrentSlide(): number {
    return this.currentSlide;
  }

  public getTotalSlides(): number {
    return this.slides.length;
  }

  public destroy(): void {
    this.stage.destroy();
  }
}
