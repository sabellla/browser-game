import type { Region } from "./regions";

export type Stage = "map" | "card" | "climbing";

export class SecondGameModel {
  stage: Stage = "map";
  currentRegion: Region | null = null;
  cam = { cx: 0, cy: 0, scale: 1 };
  lastCompletedRegionId: string | null = null;
  canReplayMiniGame = false;
  replayCount = 0;
  constructor() {

  }

  markMiniGameCompleted(regionId: string) {
    this.lastCompletedRegionId = regionId;
    this.canReplayMiniGame = true;
    this.replayCount++;
  }

  resetReplay() {
    this.canReplayMiniGame = false;
    this.replayCount = 0;
  }

}