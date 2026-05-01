import BackHomeButton from "../components/BackHomeButton";
import smallGroup from "../styles/reglesGroupSmall.png";
import BigGroup from "../styles/reglesGroupLarge.png";
import objectif from "../styles/reglesObjectif.png";

import titreObjectif from "../styles/regles-Objectif.png";
import titreTours from "../styles/regles-Tours.png";
import titreJoueurs from "../styles/regles-Joueurs.png";
import titreDistribution from "../styles/regles-Distribution.png";
import titreAction from "../styles/regles-Action.png";

import { useState, useEffect } from "react";
import pokerSymbolsBg from "../styles/pokerSymbolsBg.png";

import '../styles/main.css';

/* =========================
   COMPOSANT RULES
   Affiche les règles et sections interactives du poker
========================= */
function Rules() {
  /* =========================
     ÉTAT DES CARTES
     Permet d'ouvrir/fermer les sections
  ========================= */
  const [openCard, setOpenCard] = useState(null);
  const toggleCard = (card) => { setOpenCard(openCard === card ? null : card); };

  const couleur = [
    { shadow: "0 0 2rem rgb(0, 204, 255)" },
    { shadow: "0 0 2rem rgb(248, 78, 78)" }
  ];
  const [currentCouleur, setCurrentCouleur] = useState(0);

  /* =========================
     EFFET INITIAL
     Scroll en haut + animation des couleurs
  ========================= */
  useEffect(() => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
      const interval = setInterval(() => {
      setCurrentCouleur((prev) => (prev + 1) % couleur.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <BackHomeButton />

      {/* ===== SECTION TITRE ===== Présentation générale des règles */}
      <div className="regles-section-Titre">
        <h1 className="page-Title">Règles Clés du Texas Hold'em</h1>
        <p className="placement-intro">
          Ici, vous découvrirez toutes les règles essentielles, 
          les stratégies de base et les astuces pour lire vos adversaires.  
          Que vous soyez débutant ou joueur confirmé, chaque main compte : apprenez, pratiquez et devenez un maître du jeu.  
          Prêt à relever le défi ? C’est parti !
        </p>
      </div>

      <div className="transition-black-Blue">
        <img src={pokerSymbolsBg} className="transition-Img" />
      </div>

      <div className="placement-container">

        {/* ===== OBJECTIF ===== Explique le but du jeu */}
        <div className="card-box" style={{ boxShadow: couleur[currentCouleur].shadow }}>
          <img src={titreObjectif} className="titleImage" alt="Image disant: Objectif du jeu" onClick={() => toggleCard("objectif")} />

          <div className={`card-content ${openCard === "objectif" ? "open" : ""}`}>
            <div>
              <div className="regles-objectif-container">
                <p>
                  L’objectif principal du Texas Hold’em est de remporter le pot, c’est-à-dire tous les jetons misés par les joueurs durant une main. 

                  <strong> Pour un débutant :</strong> Ne cherchez pas à gagner chaque main, concentrez-vous sur les bonnes décisions et les mains fortes.
                </p>
                <p>
                  Chaque joueur reçoit deux cartes privées, appelées « cartes fermées », visibles uniquement par lui. 
                  <strong> Pour un débutant :</strong> Analysez leur force avant de miser et ne vous précipitez pas sur les mains faibles.
                </p>
                <p>
                  Le poker n’est pas seulement un jeu de cartes : c’est aussi un jeu de stratégie et de psychologie. 
                  <strong> Pour un débutant :</strong> Observez vos adversaires, notez leurs habitudes et essayez de prévoir leurs actions.
                </p>
                <p>
                  Savoir quand miser, suivre, relancer ou se coucher est essentiel pour maximiser vos gains et limiter vos pertes. 
                  <strong> Pour un débutant :</strong> Si vous n’êtes pas sûr de votre main, il vaut mieux se coucher et attendre une meilleure opportunité.
                </p>
              </div>
              <img src={objectif} className="regles-objectif-Images" alt="Image affichant paire d'As et jetons de poker"/>
            </div>
          </div>
        </div>

        {/* ===== JOUEURS ===== Nombre de joueurs et impact sur le jeu */}
        <div className="card-box" style={{ boxShadow: couleur[currentCouleur].shadow }}>
          <img src={titreJoueurs} className="titleImage" alt="Image disant: Nombre de joueurs" onClick={() => toggleCard("players")} />

          <div className={`card-content ${openCard === "players" ? "open" : ""}`}>
            <div>
              {/* ===== TAILLE TABLE ===== */}
              <div className="regles-player-top-container">
                <p>
                  Une table de Texas Hold’em peut accueillir entre 2 et 10 joueurs. 
                  <strong> Pour un débutant :</strong> Plus il y a de joueurs, plus il est probable que quelqu’un ait une main forte. 
                  Adaptez votre jeu et soyez patient si la table est grande.
                </p>
              </div>

              {/* ===== PETIT GROUPE ===== */}
              <div className="regles-player-flex-1">
                <p className="regles-player-Text">
                  Dans les parties avec peu de joueurs (2 à 5 joueurs), appelées « short-handed », le jeu est plus rapide et agressif. 
                  <strong> Pour un débutant :</strong> Vous devez participer à plus de mains et parfois bluffer pour gagner des pots, mais restez prudent et ne forcez pas les coups.
                </p>
                <img src={smallGroup} className="regles-Images" alt="Image montrant peu de joueurs lors d'une partie"/>
              </div>

              {/* ===== GRAND GROUPE ===== */}
              <div className="regles-player-flex-2">
                <img src={BigGroup} className="regles-Images" alt="Image montrant beaucoup de joueurs lors d'une partie"/>
                <p className="regles-player-Text">
                  À l’inverse, les tables plus complètes (6 à 10 joueurs) sont plus stratégiques et lentes. 
                  <strong> Pour un débutant :</strong> Attendez les bonnes mains avant de miser et observez les habitudes des adversaires. La patience est la clé pour ne pas perdre rapidement vos jetons.
                </p>
              </div>

              {/* ===== À RETENIR ===== */}
              <div className="regles-player-bottom-container">
                <p>
                  Comprendre le nombre de joueurs à la table aide à choisir quelles mains jouer, quand être agressif, et quand se coucher. 
                  Adaptez toujours votre stratégie selon la taille de la table et le style de vos adversaires.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ===== DISTRIBUTION ===== Cartes privées et communes */}
        <div className="card-box" style={{ boxShadow: couleur[currentCouleur].shadow }}>
          <img src={titreDistribution} className="titleImage" alt="Image disant: Distribution des cartes" onClick={() => toggleCard("distribution")} />

        <div className={`card-content ${openCard === "distribution" ? "open" : ""}`}>
          <div>
            {/* ===== CARTES PRIVÉES ===== */}
            <div className="regles-dist-Container-Prives">
              <h3 className="regles-dist-subTitle-Black">Cartes Privées</h3>
              <p>
                Au début de chaque main, chaque joueur reçoit deux cartes fermées,appelées «cartes privées» ou «hole cards».
                <br></br>
                <br></br>
                <strong>Pour un débutant :</strong> Gardez ces cartes secrètes et évaluez leur force. Des cartes assorties ou consécutives sont plus faciles à transformer en mains fortes. Jouez prudemment et ne misez pas trop si vos cartes sont faibles.
              </p>
            </div>

            {/* ===== CARTES COMMUNES ===== */}
            <div className="regles-dist-Container-Communes">
              <h3 className="regles-dist-subTitle-Red">Cartes Communes</h3>
              <p>
                Cinq cartes communes sont révélées progressivement au centre de la table. Tous les joueurs peuvent les utiliser pour former la meilleure combinaison possible de cinq cartes.
              </p>
              <p>
                <strong>Pour un débutant :</strong> À chaque nouvelle carte (Flop, Turn, River), regardez comment vos cartes privées peuvent se combiner avec les cartes communes.                 Concentrez-vous sur les paires, doubles paires, suites ou couleurs. Ne vous laissez pas emporter par de grosses mises si votre main n’est pas solide.
              </p>
            </div>
          </div>
        </div>
        </div>

        {/* ===== TOURS ===== Étapes d'une main (Pré-Flop à River) */}
        <div className="card-box" style={{ boxShadow: couleur[currentCouleur].shadow }}>
          <img src={titreTours} className="titleImage" alt="Image disant: Tours de mise" onClick={() => toggleCard("tours")} />

          <div className={`card-content ${openCard === "tours" ? "open" : ""}`}>
            <div>
              <div className="regles-tours-Container-Pre">
                <h3 className="regles-tours-subTitle">1. Pré-Flop</h3>
                <br />
                <p className="regles-tours-Text">
                  Chaque joueur reçoit ses deux cartes fermées. 
                  <strong>Pour un débutant :</strong> Évaluez vos cartes et jouez prudemment. Ne jouez que les mains fortes au départ (comme une paire élevée, des cartes assorties ou consécutives). 
                  Vous pouvez suivre (call) ou relancer (raise) si vous avez une main solide, ou vous coucher (fold) si vos cartes sont faibles.
                </p>
              </div>

              <div className="regles-tours-Container-Flop">
                <h3 className="regles-tours-subTitle">2. Flop</h3>
                <br />
                <p className="regles-tours-Text">
                  Trois cartes communes sont révélées au centre. 
                  <strong>Pour un débutant :</strong> Regardez si vos cartes privées se combinent avec le flop pour former une main forte (paire, double paire, suite, couleur). 
                  Vous pouvez miser (bet) pour tester vos adversaires ou suivre (call) pour voir la prochaine carte si votre main n’est pas encore complète.
                </p>
              </div>

              <div className="regles-tours-Container-Turn">
                <h3 className="regles-tours-subTitle">3. Turn</h3>
                <br />
                <p className="regles-tours-Text">
                  La quatrième carte commune est révélée. 
                  <strong>Pour un débutant :</strong> Analysez si votre main s’est améliorée. Si vous avez une main forte, vous pouvez miser davantage (bet/raise). 
                  Si votre main est faible, soyez prudent et considérez de vous coucher (fold). Observez les mises des autres joueurs pour détecter des signes de force ou de bluff.
                </p>
              </div>

              <div className="regles-tours-Container-River">
                <h3 className="regles-tours-subTitle">4. River</h3>
                <br />
                <p className="regles-tours-Text">
                  La cinquième et dernière carte commune est dévoilée. 
                  <strong>Pour un débutant :</strong> C’est votre dernière chance de miser ou de bluffer. Comparez votre main finale avec ce que vous pensez que vos adversaires pourraient avoir. 
                  Ne misez pas trop si votre main est faible. Si vous avez une bonne main, misez pour maximiser vos gains avant le showdown.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ===== ACTIONS ===== Explication des actions possibles */}
        <div className="card-box" style={{ boxShadow: couleur[currentCouleur].shadow }}>
          <img src={titreAction} className="titleImage" alt="Image disant: Actions essentielles" onClick={() => toggleCard("actions")} />

          <div className={`card-content ${openCard === "actions" ? "open" : ""}`}>
            <div className="regles-actions-bg">

              <div className="regles-actions-flex">
                <h3 className="regles-actions-All-In">All-In</h3>
                <p className="regles-actions-All-In-Text">
                  Miser tous vos jetons. Un geste audacieux qui peut tout changer.
                </p>
              </div>

              <div className="regles-actions-flex">
                <h3 className="regles-actions-Check">Check</h3>
                <p className="regles-actions-Check-Text">
                  Ne pas miser et passer votre tour, tout en restant dans la main.
                </p>
              </div>

              <div className="regles-actions-flex">
                <h3 className="regles-actions-Bet">Miser (Bet)</h3>
                <p className="regles-actions-Bet-Text">
                  Placer vos jetons pour affirmer votre force ou tester vos adversaires.
                </p>
              </div>

              <div className="regles-actions-flex">
                <h3 className="regles-actions-Call">Suivre (Call)</h3>
                <p className="regles-actions-Call-Text">
                  Égaler la mise en cours pour rester dans la main.
                </p>
              </div>

              <div className="regles-actions-flex">
                <h3 className="regles-actions-Raise">Relancer (Raise)</h3>
                <p className="regles-actions-Raise-Text">
                  Augmenter la mise pour mettre la pression et prendre l’avantage.
                </p>
              </div>

              <div className="regles-actions-flex">
                <h3 className="regles-actions-Fold">Se coucher (Fold)</h3>
                <p className="regles-actions-Fold-Text">
                  Abandonner la main lorsqu’elle est trop faible. Savoir se coucher est stratégique.
                </p>
              </div>

            </div>
          </div>
        </div>


      </div>
      <div className="transition-black-Blue">
        <img src={pokerSymbolsBg} className="transition-Img" />
      </div>

      {/* ===== STYLES DE POKER ===== Présentation des variantes */}
<div className="tied-wrapper" style={{ boxShadow: couleur[currentCouleur].shadow, marginTop: "2rem" }}>
  <h1 className="page-Title">Les différents styles de Poker</h1>
  <p className="placement-intro">
    Il existe plusieurs variantes et styles de poker. Chaque style a ses règles, sa stratégie et son rythme de jeu. Découvrez les principales variantes ci-dessous :
  </p>

  <div className="tied-hands-flex" style={{ display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center" }}>

    {/* Texas Hold'em */}
    <div className="tied-hand-card tied-hand-bg-grey">
      <h3 className="tied-card-title">Texas Hold'em</h3>
      <p className="tied-card-description">
        La variante la plus populaire : chaque joueur reçoit 2 cartes fermées et combine avec 5 cartes communes.
      </p>
      <p className="tied-card-description"><strong>Comment jouer :</strong> Utilisez vos deux cartes avec celles sur la table pour former la meilleure main possible.</p>
      <p className="tied-card-description"><strong>Comment gagner :</strong> Remporter le pot en ayant la meilleure main ou en bluffant vos adversaires.</p>
    </div>

    {/* Omaha */}
    <div className="tied-hand-card tied-hand-bg-white">
      <h3 className="tied-card-title">Omaha</h3>
      <p className="tied-card-description">
        Chaque joueur reçoit 4 cartes fermées et doit en utiliser exactement 2 avec 3 cartes communes.
      </p>
      <p className="tied-card-description"><strong>Comment jouer :</strong> Choisissez 2 de vos cartes et combinez-les avec 3 cartes communes.</p>
      <p className="tied-card-description"><strong>Comment gagner :</strong> Construire la meilleure combinaison de 5 cartes possible.</p>
    </div>

    {/* Seven Card Stud */}
    <div className="tied-hand-card tied-hand-bg-grey">
      <h3 className="tied-card-title">Seven Card Stud</h3>
      <p className="tied-card-description">
        Pas de cartes communes. Chaque joueur reçoit 7 cartes dont certaines visibles.
      </p>
      <p className="tied-card-description"><strong>Comment jouer :</strong> Analysez vos cartes visibles et vos cartes fermées pour prendre vos décisions.</p>
      <p className="tied-card-description"><strong>Comment gagner :</strong> Former la meilleure main de 5 cartes parmi vos 7 cartes.</p>
    </div>

    {/* Razz */}
    <div className="tied-hand-card tied-hand-bg-white">
      <h3 className="tied-card-title">Razz</h3>
      <p className="tied-card-description">
        Le but est d’obtenir la main la plus faible possible. Bluff et observation sont essentiels.
      </p>
      <p className="tied-card-description"><strong>Comment jouer :</strong> Cherchez à construire la main la plus faible et observez les cartes visibles des adversaires.</p>
      <p className="tied-card-description"><strong>Comment gagner :</strong> Avoir la main la plus faible à la fin du showdown.</p>
    </div>

    {/* High-Low Split */}
    <div className="tied-hand-card tied-hand-bg-grey">
      <h3 className="tied-card-title">High-Low Split</h3>
      <p className="tied-card-description">
        Le pot peut être partagé entre la meilleure main haute et la meilleure main basse.
      </p>
      <p className="tied-card-description"><strong>Comment jouer :</strong> Jouez pour la main haute et/ou basse selon vos cartes.</p>
      <p className="tied-card-description"><strong>Comment gagner :</strong> Remporter le pot en ayant la meilleure main haute, basse, ou les deux.</p>
    </div>

    {/* Mixed Games */}
    <div className="tied-hand-card tied-hand-bg-white">
      <h3 className="tied-card-title">Mixed Games</h3>
      <p className="tied-card-description">
        Combine plusieurs variantes dans une seule session. Idéal pour joueurs expérimentés.
      </p>
      <p className="tied-card-description"><strong>Comment jouer :</strong> Adaptez vos stratégies selon la variante en cours.</p>
      <p className="tied-card-description"><strong>Comment gagner :</strong> Maîtriser chaque variante et utiliser la stratégie appropriée pour maximiser vos gains.</p>
    </div>

  </div>
</div>

    </div>
  );
}

export default Rules;