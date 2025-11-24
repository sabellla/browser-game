import { LinearSystem } from "./questions";
import { questionPopUp } from "./questionPopUp";

// Track used questions to avoid duplicates
let usedQuestionIds: Set<string> = new Set();
let availableQuestions: LinearSystem[] = [...questionPopUp];

export function getQuestionForIsland(_island: { id: string; x: number; y: number; equation: string; }): LinearSystem {
    // If all questions have been used, reset the pool
    if (availableQuestions.length === 0) {
        resetQuestionPool();
    }
    
    // Get random index from available questions
    const randomIndex = Math.floor(Math.random() * availableQuestions.length);
    const selectedQuestion = availableQuestions[randomIndex];
    
    // Mark question as used and remove from available pool
    usedQuestionIds.add(selectedQuestion.id);
    availableQuestions.splice(randomIndex, 1);
    
    return selectedQuestion;
}

// Reset the question pool when all questions have been used
function resetQuestionPool(): void {
    usedQuestionIds.clear();
    availableQuestions = [...questionPopUp];
}

// Optional: Function to manually reset the pool if needed
export function resetQuestions(): void {
    resetQuestionPool();
}