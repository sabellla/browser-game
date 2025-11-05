import Konva from "konva";

export class HowtoplayView {
  private stage: Konva.Stage;
  private layer: Konva.Layer;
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
    // Slide 1: Welcome to Island
    const slide1 = this.createWelcomeSlide();
    this.slides.push(slide1);

    // Slide 2: Island Objective
    const slide2 = this.createObjectiveSlide();
    this.slides.push(slide2);

    // Slide 3: How to Play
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
    const island = this.createIsland(this.stage.width() / 2, 260);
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

  private createObjectiveSlide(): Konva.Group {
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
    const map = this.createMap(this.stage.width() / 2 - 50, 150);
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

  private createControlsSlide(): Konva.Group {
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
    const questionMark = this.createQuestionMark(this.stage.width() / 2, 180);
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
  private createIsland(x: number, y: number): Konva.Group {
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
  private createMap(x: number, y: number): Konva.Group {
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
  private createQuestionMark(x: number, y: number): Konva.Group {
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
