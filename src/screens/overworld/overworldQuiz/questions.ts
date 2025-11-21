export type MultipleChoiceOption = {
    id: string;        // a, b, c, d
    text: string;      // (1, 1), (2, 3), etc.
  };

export type LinearSystem = {
    id: string;
    prompt: string;       // full prompt text including equations
    options: MultipleChoiceOption[];
    correctOption: string; // id of multiple choice option that is correct
};
