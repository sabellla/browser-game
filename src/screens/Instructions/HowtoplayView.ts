import Konva from "konva";

export class HowtoplayView {
  private stage: Konva.Stage; // top level container
  private layer: Konva.Layer; // your canvas
  private currentSlide: number = 0;
  private slides: Konva.Group[] = [];
  private gameType: "first" | "second";

  constructor(
    container: HTMLDivElement,
    width: number,
    height: number,
    gameType: "first" | "second" = "first"
  ) {
    this.gameType = gameType;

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
    if (this.gameType === "first") {
      this.createFirstGameSlides();
    } else {
      this.createSecondGameSlides();
    }

    // Add all slides to layer (hidden initially)
    this.slides.forEach((slide, index) => {
      slide.visible(index === 0);
      this.layer.add(slide);
    });
  }

  private createFirstGameSlides(): void {
    // Slide 1: Welcome
    const slide1 = this.createWelcomeSlide();
    this.slides.push(slide1);

    // Slide 2: Objective
    const slide2 = this.createObjectiveSlide();
    this.slides.push(slide2);

    // Slide 3: Controls
    const slide3 = this.createControlsSlide();
    this.slides.push(slide3);
  }

  private createSecondGameSlides(): void {
    // Slide 1: Welcome to Island
    const slide1 = this.createIslandWelcomeSlide();
    this.slides.push(slide1);

    // Slide 2: Island Objective
    const slide2 = this.createIslandObjectiveSlide();
    this.slides.push(slide2);

    // Slide 3: How to Play Island
    const slide3 = this.createIslandControlsSlide();
    this.slides.push(slide3);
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

    // Treasure chest
    const chest = this.createTreasureChest(this.stage.width() / 2 - 40, 150);
    group.add(chest);

    // Mission description
    const mission = new Konva.Text({
      x: 60,
      y: 250,
      width: this.stage.width() - 120,
      text:
        "🏴‍☠️ Engage in battle against an enemy pirate ship!\n\n" +
        "📊 Solve graphing problems to aim your cannons\n\n" +
        "💥 Hit the enemy ship 4 times to sink it\n\n" +
        "🛡️ Each ship has 3 conditions (shields/positions)\n\n" +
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

  // =============== SECOND GAME (ISLAND) SLIDES ===============

  private createIslandWelcomeSlide(): Konva.Group {
    const group = new Konva.Group();

    // Ocean/Island background
    const background = new Konva.Rect({
      x: 0,
      y: 0,
      width: this.stage.width(),
      height: this.stage.height(),
      fill: "#1a4d2e", // Darker green for island theme
    });
    group.add(background);

    // Title with island theme
    const title = new Konva.Text({
      x: 0,
      y: 80,
      width: this.stage.width(),
      text: "🏝️ Welcome to Land Students! 🏝️",
      fontSize: 48,
      fontFamily: "Pirata One, Arial",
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
      text: "You've reached the mysterious Treasure Islands!",
      fontSize: 24,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      align: "center",
    });
    group.add(subtitle);

    // Island/Palm tree visual
    const island = this.createIslandVisual(this.stage.width() / 2, 260);
    group.add(island);

    // Instructions text
    const instructions = new Konva.Text({
      x: 50,
      y: 380,
      width: this.stage.width() - 100,
      text: "Answer questions correctly to collect map pieces!\nFind all the pieces to locate the hidden treasure found on one of the islands.",
      fontSize: 18,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      align: "center",
      lineHeight: 1.5,
    });
    group.add(instructions);

    return group;
  }

  private createIslandObjectiveSlide(): Konva.Group {
    const group = new Konva.Group();

    // Background
    const background = new Konva.Rect({
      x: 0,
      y: 0,
      width: this.stage.width(),
      height: this.stage.height(),
      fill: "#1a4d2e",
    });
    group.add(background);

    // Title
    const title = new Konva.Text({
      x: 0,
      y: 60,
      width: this.stage.width(),
      text: "🗺️ YOUR QUEST 🗺️",
      fontSize: 40,
      fontFamily: "Pirata One, Arial",
      fill: "#FFD700",
      align: "center",
      shadowColor: "#000",
      shadowBlur: 8,
    });
    group.add(title);

    // Map visual
    const map = this.createMapVisual(this.stage.width() / 2 - 50, 150);
    group.add(map);

    // Mission description
    const mission = new Konva.Text({
      x: 60,
      y: 250,
      width: this.stage.width() - 120,
      text:
        "🏝️ Explore the islands and answer questions\n\n" +
        "🧩 Each correct answer allows you to travel further up the island\n\n" +
        "🗺️ At the summit either collect maps to reveal the next island to explore or you've found treasure!\n\n" +
        "❌ Wrong answers mean you get knocked down a position\n\n" +
        "💎 Complete the map to find the final island with the treasure!",
      fontSize: 17,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      lineHeight: 1.6,
    });
    group.add(mission);

    return group;
  }

  private createIslandControlsSlide(): Konva.Group {
    const group = new Konva.Group();

    // Background
    const background = new Konva.Rect({
      x: 0,
      y: 0,
      width: this.stage.width(),
      height: this.stage.height(),
      fill: "#1a4d2e",
    });
    group.add(background);

    // Title
    const title = new Konva.Text({
      x: 0,
      y: 60,
      width: this.stage.width(),
      text: "🎯 HOW TO PLAY 🎯",
      fontSize: 40,
      fontFamily: "Pirata One, Arial",
      fill: "#FFD700",
      align: "center",
      shadowColor: "#000",
      shadowBlur: 8,
    });
    group.add(title);

    // Question mark visual
    const questionMark = this.createQuestionMarkVisual(
      this.stage.width() / 2,
      180
    );
    group.add(questionMark);

    // Controls description
    const controls = new Konva.Text({
      x: 60,
      y: 260,
      width: this.stage.width() - 120,
      text:
        "📝 READ: Each question carefully\n\n" +
        "💭 THINK: About the correct answer\n\n" +
        "✍️ ANSWER: type your response\n\n" +
        "✅ SUBMIT: Check if you're correct\n\n" +
        "💡 TIP: Take your time and think it through!",
      fontSize: 16,
      fontFamily: "Arial",
      fill: "#FFFFFF",
      lineHeight: 1.5,
    });
    group.add(controls);

    return group;
  }

  // Helper method to create an island with palm tree
  private createIslandVisual(x: number, y: number): Konva.Group {
    const islandGroup = new Konva.Group({ x, y });

    // Island base (circular mound)
    const islandBase = new Konva.Ellipse({
      x: 0,
      y: 20,
      radiusX: 80,
      radiusY: 30,
      fill: "#8B7355",
      stroke: "#654321",
      strokeWidth: 2,
    });
    islandGroup.add(islandBase);

    // Palm tree trunk
    const trunk = new Konva.Rect({
      x: -5,
      y: -40,
      width: 10,
      height: 60,
      fill: "#8B4513",
      cornerRadius: 2,
    });
    islandGroup.add(trunk);

    // Palm leaves (simple representation)
    for (let i = 0; i < 5; i++) {
      const angle = ((i * 72 - 90) * Math.PI) / 180;
      const leaf = new Konva.Line({
        points: [0, -40, Math.cos(angle) * 30, -40 + Math.sin(angle) * 30],
        stroke: "#228B22",
        strokeWidth: 5,
        lineCap: "round",
      });
      islandGroup.add(leaf);
    }

    return islandGroup;
  }

  // Helper method to create a treasure map
  private createMapVisual(x: number, y: number): Konva.Group {
    const mapGroup = new Konva.Group({ x, y });

    // Map paper
    const paper = new Konva.Rect({
      x: 0,
      y: 0,
      width: 100,
      height: 80,
      fill: "#F4E4C1",
      stroke: "#8B7355",
      strokeWidth: 2,
      cornerRadius: 3,
    });
    mapGroup.add(paper);

    // X marks the spot
    const xMark1 = new Konva.Line({
      points: [40, 30, 60, 50],
      stroke: "#FF0000",
      strokeWidth: 4,
    });
    mapGroup.add(xMark1);

    const xMark2 = new Konva.Line({
      points: [60, 30, 40, 50],
      stroke: "#FF0000",
      strokeWidth: 4,
    });
    mapGroup.add(xMark2);

    // Sparkle effect
    const sparkle = new Konva.Star({
      x: 50,
      y: 10,
      numPoints: 4,
      innerRadius: 2,
      outerRadius: 6,
      fill: "#FFD700",
      opacity: 0,
    });
    mapGroup.add(sparkle);

    // Animate sparkle
    const anim = new Konva.Animation((frame) => {
      if (frame) {
        const opacity = (Math.sin(frame.time / 500) + 1) / 2;
        sparkle.opacity(opacity);
      }
    }, this.layer);
    anim.start();

    return mapGroup;
  }

  // Helper method to create a question mark symbol
  private createQuestionMarkVisual(x: number, y: number): Konva.Group {
    const qGroup = new Konva.Group({ x, y });

    // Circle background
    const circle = new Konva.Circle({
      x: 0,
      y: 0,
      radius: 50,
      fill: "#4169E1",
      stroke: "#FFD700",
      strokeWidth: 3,
    });
    qGroup.add(circle);

    // Question mark
    const questionMark = new Konva.Text({
      x: -15,
      y: -25,
      text: "?",
      fontSize: 60,
      fontFamily: "Arial",
      fontStyle: "bold",
      fill: "#FFFFFF",
    });
    qGroup.add(questionMark);

    return qGroup;
  }

  // =============== END SECOND GAME SLIDES ===============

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
