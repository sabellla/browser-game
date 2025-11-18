import { describe, it, expect, beforeEach, type Mock, vi } from 'vitest';
import { FirstGameController } from '../screens/FirstGame/FirstGameController';

vi.mock("konva", () => {
  class MockStage {
    constructor() {}
    add = vi.fn();
    draw = vi.fn();
  }

  class MockLayer {
    constructor() {}
    add = vi.fn();
    batchDraw = vi.fn();
    draw = vi.fn();
  }

  class MockGroup {
    constructor() {}
    add = vi.fn();
  }

  class MockRect {
    constructor() {}
  }

  class MockText {
    constructor() {}
  }

  return {
    Stage: MockStage,
    Layer: MockLayer,
    Group: MockGroup,
    Rect: MockRect,
    Text: MockText,
  };
});
const drawMock = vi.fn();

vi.mock("../../screens/FirstGame/FirstGameView", () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      draw: drawMock,
      clear: vi.fn(),
      render: vi.fn(),
    })),
  };
});

import { FirstGameView } from "../screens/FirstGame/FirstGameView";

describe("FirstGameController", () => {
  let canvas: HTMLCanvasElement;

  beforeEach(() => {
    vi.clearAllMocks();
    canvas = document.createElement("canvas");
  });

  it("should create a FirstGameView with the provided canvas", () => {
    const controller = new FirstGameController(canvas);

    expect(FirstGameView).toHaveBeenCalledTimes(1);
    expect(FirstGameView).toHaveBeenCalledWith(canvas, expect.anything());
  });

  it("should call draw() when start() is called", () => {
    const controller = new FirstGameController(canvas);

    controller.start();

    expect(drawMock).toHaveBeenCalled();
  });
});