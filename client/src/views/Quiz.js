import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/css/quiz.css";

/* =========================
   BANQUE DE QUESTIONS
   Contient toutes les questions classées par catégorie
========================= */
const questionBank = {
  combinaisons: [
    { question: "Laquelle de ces mains est la meilleure ?", options: ["Paire", "Quinte Flush Royale", "Brelan"], correct: 1 },
    { question: "Laquelle de ces mains bat un brelan ?", options: ["Double paire", "Carte haute", "Full"], correct: 2 },
    { question: "Combien de cartes ayant le même symbole équivaut une couleur ?", options: ["4", "5", "6"], correct: 1 },
    { question: "Laquelle de ces combinaisons est équivalente à une full ?", options: ["2 paires", "Brelan + paire", "Suite"], correct: 1 },
    { question: "Laquelle de ces mains est la pire possible ?", options: ["Carte haute", "Paire", "Suite"], correct: 0 },
    { question: "Laquelle de ces combinaisons est équivalente à une quinte ?", options: ["5 cartes consécutives", "5 mêmes couleurs", "3 cartes identiques"], correct: 0 },
    { question: "Laquelle de ces combinaisons est équivalente à une couleur ?", options: ["Même valeur", "Même couleur", "Suite"], correct: 1 },
    { question: "Laquelle de ces combinaisons est équivalente à un carré ?", options: ["4 cartes identiques", "2 paires", "3 cartes"], correct: 0 },
    { question: "Laquelle de ces mains est la plus forte ?", options: ["Flush", "Full", "Suite"], correct: 1 },
    { question: "Laquelle de ces combinaisons ayant le même symbole est équivalente à une quinte flush royale ?", options: ["10 à As", "5 à 9", "2 à 6"], correct: 0 },
    { question: "Une main est composée de combien de cartes ?", options: ["5", "2", "7"], correct: 0 },
    { question: "Laquelle de ces combinaisons est équivalente à une double paire ?", options: ["2x2 cartes", "3 cartes", "5 cartes"], correct: 0 },
    { question: "Laquelle de ces combinaisons est équivalente à un brelan ?", options: ["3 cartes identiques", "2 cartes", "4 cartes"], correct: 0 },
    { question: "Laquelle de ces combinaisons est équivalente à une carte haute ?", options: ["Aucune combinaison", "Suite", "Flush"], correct: 0 },
    { question: "Laquelle de ces combinaisons bat une paire ?", options: ["Carte haute", "Brelan", "Rien"], correct: 1 },
  ],
  actions: [
    { question: "Lorsque l'adversaire relance, on peut: ", options: ["Check", "Suivre", "Miser"], correct: 1 },
    { question: "Lorsque votre main est terrible, vous devriez :", options: ["Relancer", "Se coucher", "Suivre"], correct: 1 },
    { question: "Quelle action sert à copier la mise de l'adversaire", options: ["All-In", "Passer", "Suivre"], correct: 2 },
    { question: "Après quelle action peut on miser ?", options: ["Check", "All-In", "Fold"], correct: 0 },
    { question: "Check ?", options: ["Passer sans miser", "Quitter", "Relancer"], correct: 0 },
    { question: "All-in ?", options: ["Tout miser", "Passer", "Quitter"], correct: 0 },
    { question: "Quand peut-on check ?", options: ["Si personne n'a misé", "Toujours", "Jamais"], correct: 0 },
    { question: "Call après raise ?", options: ["Suivre", "Quitter", "Check"], correct: 0 },
    { question: "Fold fait quoi ?", options: ["Abandonner la main", "Gagner", "Relancer"], correct: 0 },
    { question: "Raise augmente ?", options: ["La mise", "Les cartes", "Le pot direct"], correct: 0 },
    { question: "Check garde ?", options: ["La position", "Les jetons", "Les cartes"], correct: 1 },
    { question: "All-in risque ?", options: ["Tout perdre", "Rien", "Gagner sûr"], correct: 0 },
    { question: "Call coûte ?", options: ["Même mise", "0", "Double"], correct: 0 },
    { question: "Fold coûte ?", options: ["Ce que tu as mis", "Rien", "Tout"], correct: 0 },
    { question: "Raise force ?", options: ["Les autres à suivre", "Fin du jeu", "Distribution"], correct: 0 },
  ],
  regles: [
    { question: "Combien de cartes privées un joueur reçoit-il ?", options: ["2", "3", "5"], correct: 0 },
    { question: "Combien il y a t-il de cartes communes ?", options: ["5", "3", "2"], correct: 0 },
    { question: "Flop =", options: ["3 cartes", "1 carte", "2 cartes"], correct: 0 },
    { question: "Turn =", options: ["4ème carte", "3ème", "5ème"], correct: 0 },
    { question: "River =", options: ["5ème carte", "1ère", "2ème"], correct: 0 },
    { question: "But du poker ?", options: ["Gagner jetons", "Avoir cartes", "Bluffer seulement"], correct: 0 },
    { question: "Main gagnante ?", options: ["La meilleure combinaison", "La plus rapide", "La plus grande carte"], correct: 0 },
    { question: "Blindes ?", options: ["Mises obligatoires", "Bonus", "Cartes"], correct: 0 },
    { question: "Dealer tourne ?", options: ["Oui", "Non", "Jamais"], correct: 0 },
    { question: "Nombre joueurs ?", options: ["2-10", "1-2", "20"], correct: 0 },
    { question: "Main visible ?", options: ["Non", "Oui", "Parfois"], correct: 0 },
    { question: "Cartes brûlées ?", options: ["Oui", "Non", "Toujours visibles"], correct: 0 },
    { question: "Ordre ?", options: ["Fixe", "Aléatoire", "Libre"], correct: 0 },
    { question: "But du bluff ?", options: ["Faire folder", "Montrer", "Perdre"], correct: 0 },
    { question: "Pot ?", options: ["Total des mises", "Cartes", "Jetons perso"], correct: 0 },
  ]
};

/* =========================
   UTILITAIRE
   Mélange les questions et en sélectionne 5 aléatoires
========================= */
const getRandomQuestions = (category) => {
  const shuffled = [...questionBank[category]].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 5);
};

/* =========================
   COMPOSANT PRINCIPAL QUIZ
   Gère la logique du quiz (score, progression, feedback)
========================= */
function Quiz() {
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState(0);
  const [finished, setFinished] = useState(false);
  const [category, setCategory] = useState(null);
  const [questions, setQuestions] = useState([]);

  /* =========================
     STATES
     Gestion des données dynamiques du quiz
  ========================= */
  const [feedback, setFeedback] = useState(null);

  const navigate = useNavigate();

  /* =========================
     GESTION DES RÉPONSES
     Vérifie si la réponse est correcte et affiche le feedback
  ========================= */
  const handleAnswer = (index) => {
    // Ignore clicks while feedback is showing
    if (feedback !== null) return;

    const isCorrect = index === questions[question].correct;
    setFeedback({ chosen: index, correct: questions[question].correct, wasCorrect: isCorrect });

    if (isCorrect) {
      setScore((s) => s + 1);
    }

    // Wait 1.4 s then advance
    setTimeout(() => {
      setFeedback(null);
      if (question + 1 < questions.length) {
        setQuestion((q) => q + 1);
      } else {
        setFinished(true);
      }
    }, 1400);
  };

  /* =========================
     RESTART
     Relance un nouveau quiz avec nouvelles questions
  ========================= */
  const restart = () => {
    setScore(0);
    setQuestion(0);
    setFinished(false);
    setFeedback(null);
    setQuestions(getRandomQuestions(category));
  };

  /* =========================
     NAVIGATION
     Retour à la page d'accueil
  ========================= */
  const goHome = () => navigate("/");

  /* =========================
     STYLE DES BOUTONS
     Applique les classes CSS selon bonne/mauvaise réponse
  ========================= */
  const getButtonClass = (index) => {
    if (feedback === null) return "";
    if (index === feedback.correct) return "btn-correct";
    if (index === feedback.chosen && !feedback.wasCorrect) return "btn-wrong";
    return "btn-dimmed";
  };

  /* =========================
     MESSAGE ERREUR
     Affiche la bonne réponse si mauvaise sélection
  ========================= */
  const getWrongMessage = (index) => {
    if (
      feedback !== null &&
      !feedback.wasCorrect &&
      index === feedback.chosen
    ) {
      return (
        <div className="wrong-tooltip">
          Incorrect, la bonne réponse est :{" "}
          <strong>{questions[question].options[feedback.correct]}</strong>
        </div>
      );
    }
    return null;
  };

  /* =========================
     ÉCRAN DE SÉLECTION DE CATÉGORIE
  ========================= */
  if (!category) {
    return (
      <div className="quiz-page-wrapper">
        <div className="container">
          <h1>Choisis une catégorie</h1>
          <button onClick={() => { setCategory("combinaisons"); setQuestions(getRandomQuestions("combinaisons")); }}>
            Combinaisons
          </button>
          <button onClick={() => { setCategory("actions"); setQuestions(getRandomQuestions("actions")); }}>
            Actions
          </button>
          <button onClick={() => { setCategory("regles"); setQuestions(getRandomQuestions("regles")); }}>
            Règles
          </button>
        </div>
      </div>
    );
  }

  /* =========================
     ÉCRAN PRINCIPAL DU QUIZ
  ========================= */
  return (
    <div className="quiz-page-wrapper">
      <div className="container">
        <h1>Quiz Poker</h1>

        <div className="quiz-box">
          {!finished ? (
            <>
              {/* Progress indicator */}
              <p className="quiz-progress">
                Question {question + 1} / {questions.length}
              </p>

              <p>{questions[question].question}</p>

              {/* Feedback banner (shown above buttons) */}
              {feedback !== null && (
                <div className={`feedback-banner ${feedback.wasCorrect ? "feedback-correct" : "feedback-wrong"}`}>
                  {feedback.wasCorrect ? "Bonne réponse !" : "Mauvaise réponse !"}
                </div>
              )}

              {/* Answer buttons */}
              <div className="quiz-options">
                {questions[question].options.map((option, index) => (
                  <div key={index} className="quiz-option-wrapper">
                    <button
                      className={getButtonClass(index)}
                      onClick={() => handleAnswer(index)}
                      disabled={feedback !== null}
                    >
                      {option}
                    </button>
                    {/* Wrong-answer tooltip slides out below the clicked button */}
                    {getWrongMessage(index)}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2>Quiz terminé !</h2>
              <p>
                Votre score : {score} / {questions.length}
              </p>
              <button onClick={restart}>Recommencer</button>
              <button onClick={goHome}>Retour à l'accueil</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Quiz;