import { LinearSystem } from "./questions";
import { questionPopUp } from "./questionPopUp";

export function getQuestionForIsland(_island: { id: string; x: number; y: number; equation: string; }): LinearSystem {
    return questionPopUp[
      Math.floor(Math.random() * questionPopUp.length)   //randomly selects a question from questionPopUp array
    ];
  }