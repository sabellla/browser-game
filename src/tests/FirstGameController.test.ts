// @vitest-environment jsdom
import { describe, it, expect, beforeEach, type Mock, vi } from 'vitest';
import { FirstGameController } from '../screens/FirstGame/FirstGameController';


vi.mock('../screens/FirstGame/FirstGameView', () => {
  return {
    FirstGameView: vi.fn().mockImplementation(function (this: any) {
      this.draw = vi.fn();
      this.setPlayerShipColor = vi.fn();
    }),
  };
});
  
  import { FirstGameView } from '../screens/FirstGame/FirstGameView';
  
  describe('FirstGameController', () => {
    let mockCanvas: any;
    let controller: FirstGameController;
    let mockDraw: Mock;
  
    beforeEach(() => {
      mockCanvas = mockCanvas = { 
        getContext: vi.fn(() => ({ 
            fillRect: vi.fn(),
            clearRect: vi.fn() })) };
  
      vi.clearAllMocks(); // between tests clear
  
      controller = new FirstGameController(mockCanvas);
  
      const mockInstance = (FirstGameView as Mock).mock.results[0].value;
      mockDraw = mockInstance.draw;
    });
  
    it('should create a FirstGameView with the provided canvas', () => {
      expect(FirstGameView).toHaveBeenCalledTimes(1);
      expect(FirstGameView).toHaveBeenCalledWith(mockCanvas);
    });
  
    it('should call draw() when start() is called', () => {
      controller.start();
      expect(mockDraw).toHaveBeenCalledTimes(1);
    });
    
    it('should exist', () => {
      expect(FirstGameController).toBeDefined();
    });
  });