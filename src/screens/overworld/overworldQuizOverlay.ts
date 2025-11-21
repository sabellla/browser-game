import type { LinearSystem } from "../overworld/overworldQuiz/questions";

export function createQuizOverlay() {
  const root = document.createElement("div");
  root.style.position = "absolute";
  root.style.inset = "0";
  root.style.background = "rgba(0,0,0,0.5)";
  root.style.display = "flex";
  root.style.alignItems = "center";
  root.style.justifyContent = "center";
  root.style.fontFamily = "serif";

  const card = document.createElement("div");
  card.style.background = "white";
  card.style.padding = "20px";
  card.style.borderRadius = "8px";
  card.style.width = "400px";
  root.appendChild(card);

  function mount(puzzle: LinearSystem, onNext: (res: string) => void) {
    card.innerHTML = "";

    const prompt = document.createElement("pre");
    prompt.textContent = puzzle.prompt.trim();
    prompt.style.whiteSpace = "pre-wrap";
    prompt.style.fontSize = "18px";
    card.appendChild(prompt);

    puzzle.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.textContent = `${opt.id}) ${opt.text}`;
      btn.style.display = "block";
      btn.style.marginTop = "8px";
      btn.onclick = () => {
        const result = opt.id === puzzle.correctOption ? "success" : "failure";
        onNext(result);
        unmount();
      };
      card.appendChild(btn);
    });

    document.body.appendChild(root);
  }

  function unmount() {
    if (root.parentNode) root.parentNode.removeChild(root);
  }

  return { mount, unmount };
}
