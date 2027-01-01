const questions = [
  {
    question: "Wie viele Bits hat ein Byte?",
    answers: ["4 Bits", "8 Bits", "16 Bits"],
    correct: 1,
    explanation: "Ein Byte besteht aus 8 Bits."
  },
  {
    question: "Welche Ziffern verwendet das Binärsystem?",
    answers: ["0 und 1", "0 bis 7", "1 bis 9"],
    correct: 0,
    explanation: "Im Binärsystem gibt es nur die Ziffern 0 und 1."
  },
  {
    question: "Was ist ein Algorithmus?",
    answers: ["Ein Bauteil im Computer", "Eine Folge von Anweisungen", "Eine Programmiersprache"],
    correct: 1,
    explanation: "Ein Algorithmus ist eine eindeutige Folge von Schritten zur Lösung einer Aufgabe."
  },
  { question: "Welche Dezimalzahl entspricht 1010₂?", answers: ["8", "10", "12"], correct: 1, explanation: "1010₂ = 8 + 2 = 10." },
  { question: "Wann gibt ein UND-Gatter 1 aus?", answers: ["Wenn beide Eingänge 1 sind", "Wenn mindestens ein Eingang 1 ist", "Wenn beide Eingänge verschieden sind"], correct: 0, explanation: "Bei UND müssen beide Eingänge 1 sein." },
  { question: "Was macht DNS?", answers: ["Es sortiert Tabellen", "Es übersetzt Namen in IP-Adressen", "Es verdoppelt Daten"], correct: 1, explanation: "DNS ordnet Namen unter anderem IP-Adressen zu." },
  { question: "Knobelaufgabe: Wie viele verschiedene Werte kann ein Byte darstellen?", answers: ["8", "255", "256"], correct: 2, explanation: "Acht Bits ermöglichen 2⁸ = 256 verschiedene Kombinationen." },
  { question: "Knobelaufgabe: Welche SQL-Klausel filtert Zeilen?", answers: ["WHERE", "ORDER BY", "SELECT"], correct: 0, explanation: "WHERE schränkt die ausgewählten Zeilen ein; ORDER BY sortiert." },
  { question: "Was gibt len(range(2, 10, 2)) in Python zurück?", answers: ["4", "5", "8"], correct: 0, explanation: "range(2, 10, 2) liefert 2, 4, 6, 8 – die 10 gehört nicht dazu." },
  { question: "Profi: Wie viele nutzbare Host-Adressen hat ein /26-Netz?", answers: ["26", "62", "64"], correct: 1, explanation: "32 − 26 = 6 Host-Bits: 2⁶ = 64 Adressen, minus Netz- und Broadcast-Adresse." },
  { question: "Profi: Welche Eigenschaft hat eine gute kryptografische Hashfunktion?", answers: ["Man kann aus dem Hash den Text zurückrechnen", "Eine kleine Änderung der Eingabe ergibt einen ganz anderen Hash", "Längere Texte ergeben längere Hashes"], correct: 1, explanation: "Das ist der Lawineneffekt. Hashes haben eine feste Länge und sind nicht umkehrbar gedacht." },
  { question: "Profi: Warum kann ein einzelnes Neuron XOR nicht berechnen?", answers: ["Es kann nur addieren, nicht vergleichen", "XOR braucht negative Eingaben", "Die beiden Klassen lassen sich nicht durch eine einzige Gerade trennen"], correct: 2, explanation: "Ein einzelnes Neuron trennt linear; XOR braucht mindestens eine zusätzliche Schicht." }
];

const quizPanel = document.querySelector("#quiz-panel");
const quizFinish = document.querySelector("#quiz-finish");
const quizCounter = document.querySelector("#quiz-counter");
const quizScore = document.querySelector("#quiz-score");
const quizProgress = document.querySelector("#quiz-progress");
const quizQuestion = document.querySelector("#quiz-question");
const quizAnswers = document.querySelector("#quiz-answers");
const quizFeedback = document.querySelector("#quiz-feedback");
const quizNext = document.querySelector("#quiz-next");
const quizRetry = document.querySelector("#quiz-retry");
let questionIndex = 0;
let score = 0;
let answered = false;
let answers = Array(questions.length).fill(null);

function renderTabs() {
  const tabs = document.querySelector("#quiz-tabs");
  tabs.replaceChildren();
  questions.forEach((question, index) => {
    const button = createTaskTab({ topic: "quiz", index, active: index === questionIndex, kind: "Frage" });
    button.addEventListener("click", () => {
      questionIndex = index;
      renderQuestion();
      tabs.children[index].focus();
    });
    tabs.append(button);
  });
}

function renderQuestion() {
  const current = questions[questionIndex];
  answered = answers[questionIndex] !== null;
  quizCounter.textContent = `Frage ${questionIndex + 1} von ${questions.length}`;
  quizScore.textContent = `Punkte: ${score} · ★ ${StarProgress.count("quiz")} / ${questions.length}`;
  quizProgress.style.width = `${answers.filter((answer) => answer !== null).length / questions.length * 100}%`;
  quizQuestion.textContent = current.question;
  quizFeedback.textContent = "";
  quizNext.disabled = !answered;
  quizRetry.hidden = !answered || answers[questionIndex] === current.correct;
  quizNext.textContent = questionIndex === questions.length - 1 ? "Ergebnis" : "Weiter";
  quizAnswers.replaceChildren();

  current.answers.forEach((answer, answerIndex) => {
    const button = document.createElement("button");
    button.className = "answer-button";
    button.type = "button";
    button.textContent = answer;
    if (answered) {
      button.disabled = true;
      if (answerIndex === current.correct) button.classList.add("correct");
      if (answerIndex === answers[questionIndex] && answerIndex !== current.correct) button.classList.add("incorrect");
    }
    button.addEventListener("click", () => chooseAnswer(answerIndex));
    quizAnswers.append(button);
  });
  if (answered) quizFeedback.textContent = `${answers[questionIndex] === current.correct ? "Richtig!" : "Noch nicht ganz."} ${current.explanation}`;
  renderTabs();
}

function chooseAnswer(answerIndex) {
  if (answered) return;
  answered = true;
  answers[questionIndex] = answerIndex;
  const current = questions[questionIndex];
  const answerButtons = [...quizAnswers.querySelectorAll(".answer-button")];
  answerButtons.forEach((button, index) => {
    button.disabled = true;
    if (index === current.correct) button.classList.add("correct");
    if (index === answerIndex && index !== current.correct) button.classList.add("incorrect");
  });

  if (answerIndex === current.correct) {
    score += 1;
    StarProgress.award("quiz", questionIndex);
    quizFeedback.textContent = `Richtig! ${current.explanation}`;
  } else {
    quizFeedback.textContent = `Noch nicht ganz. ${current.explanation}`;
    quizRetry.hidden = false;
  }

  quizScore.textContent = `Punkte: ${score} · ★ ${StarProgress.count("quiz")} / ${questions.length}`;
  quizProgress.style.width = `${answers.filter((answer) => answer !== null).length / questions.length * 100}%`;
  renderTabs();
  quizNext.disabled = false;
}

function finishQuiz() {
  quizPanel.hidden = true;
  quizFinish.hidden = false;
  quizProgress.style.width = "100%";
  document.querySelector("#quiz-finish-title").textContent = `${score} von ${questions.length} Punkten`;
  document.querySelector("#quiz-finish-copy").textContent =
    score === questions.length ? "Stark – du hast alle Fragen richtig beantwortet!" :
    score === 0 ? "Ein guter Start. Schau dir die Apps an und probier es nochmal." :
    "Gut gemacht! Mit jeder Runde bleibt mehr hängen.";
}

quizNext.addEventListener("click", () => {
  if (questionIndex === questions.length - 1) {
    finishQuiz();
    return;
  }

  questionIndex += 1;
  renderQuestion();
});

quizRetry.addEventListener("click", () => {
  answers[questionIndex] = null;
  renderQuestion();
});

document.querySelector("#quiz-restart").addEventListener("click", () => {
  questionIndex = 0;
  score = 0;
  answers = Array(questions.length).fill(null);
  quizPanel.hidden = false;
  quizFinish.hidden = true;
  renderQuestion();
});

renderQuestion();
