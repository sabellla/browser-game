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
  card.style.background = "yellow";
  card.style.padding = "20px";
  card.style.borderRadius = "8px";
  card.style.width = "400px";
  root.appendChild(card);

  let currentQuestion: LinearSystem;
  let currentOnNext: (res: string) => void;

  function mount(question: LinearSystem, onNext: (res: string) => void) {
    currentQuestion = question;
    currentOnNext = onNext;
    card.innerHTML = "";

    const prompt = document.createElement("pre");
    prompt.textContent = question.prompt.trim();
    prompt.style.whiteSpace = "pre-wrap";
    prompt.style.fontSize = "18px";
    card.appendChild(prompt);

    //feedback popup
    const feedback = document.createElement("div"); 
    feedback.style.marginTop = "12px"; 
    feedback.style.fontWeight = "bold"; 
    card.appendChild(feedback);


    question.options.forEach(opt => {
      const btn = document.createElement("button");
      btn.textContent = `${opt.id}) ${opt.text}`;
      btn.style.display = "block";
      btn.style.marginTop = "8px";
      btn.onclick = () => {
        const result = opt.id === question.correctOption;
        const isCorrect = result;
        feedback.textContent = isCorrect ? "✅ Correct!" : "❌ Incorrect!"; 
        feedback.style.color = isCorrect ? "green" : "red";
        if (isCorrect) { //if user gives correct answer, proceed to island after 1 second
            setTimeout(() => { 
                currentOnNext("success"); 
                unmount(); 
            }, 1000);
        } else {
            //show retry button
            retryBtn.style.display = "block"; 
        }
      };
      card.appendChild(btn);
    });

    //exit button in case user does not want to go to this island
    const exitBtn = document.createElement("button"); 
    exitBtn.textContent = "Exit"; 
    exitBtn.style.marginTop = "16px"; 
    exitBtn.style.background = "#ccc"; 
    exitBtn.onclick = () => { 
        onNext("exit"); 
        unmount(); 
    }; 
    card.appendChild(exitBtn);

    //retry button to clear feedback and try question again
    const retryBtn = document.createElement("button"); 
    retryBtn.textContent = "Retry"; 
    retryBtn.style.display = "none"; 
    retryBtn.style.marginTop = "12px"; 
    retryBtn.style.background = "#f9c0c0"; 
    retryBtn.onclick = () => { 
        feedback.textContent = ""; 
        retryBtn.style.display = "none"; 
    }; 
    card.appendChild(retryBtn);

    document.body.appendChild(root);
  }

  function unmount() {
    if (root.parentNode) root.parentNode.removeChild(root);
  }

  return { mount, unmount };
}
