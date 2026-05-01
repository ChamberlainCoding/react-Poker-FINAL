import { useState, useEffect } from "react";
import BackHomeButton from "../components/BackHomeButton"; 
import pokerSymbolsBg from "../styles/pokerSymbolsBg.png";

import RoyalFlush from "../styles/placement-Royal.png";
import StraightFlush from "../styles/placement-StraightFlush.png";
import Quads from "../styles/placement-Quads.png";
import FullHouse from "../styles/placement-FullHouse.png";
import FLush from "../styles/placement-Flush.png";
import Straight from "../styles/placement-Straight.png";
import Threes from "../styles/placement-Threes.png";
import TwoPair from "../styles/placement-TwoPair.png";
import OnePair from "../styles/placement-Pair.png";
import HighCard from "../styles/placement-Highcard.png";

import RoyalFlushTitle from "../styles/placement-RoyaleFlush-title.png";
import StraightFlushTitle from "../styles/placement-StraightFlush-title.png";
import QuadsTitle from "../styles/placement-Quads-title.png";
import FullHouseTitle from "../styles/placement-FullHouse-title.png";
import FlushTitle from "../styles/placement-Flush-title.png";
import StarightTitle from "../styles/placement-Straight-title.png";
import ThreesTitle from "../styles/placement-Threes-title.png";
import TwoPairTitle from "../styles/placement-TwoPair-title.png";
import PairTitle from "../styles/placement-Pair-title.png";
import HighCardTitle from "../styles/placement-HichCard-title.png";

import '../styles/main.css';

/* =========================
   PAGE CLASSEMENT DES MAINS
   Affiche toutes les combinaisons de poker
========================= */
function HandRanks() {
  const couleur = [
    { shadow: "0 0 2rem rgb(255, 0, 0)" },
    { shadow: "0 0 2rem rgb(0, 223, 37)" }
  ];

  const [currentCouleur, setCurrentCouleur] = useState(0);
  const [openIndex, setOpenIndex] = useState(null);

  /* =========================
     EFFET INITIAL
     Scroll + animation couleur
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

  /* =========================
     DONNÉES DES MAINS
     Liste des combinaisons avec descriptions
  ========================= */
  const hands = [
    { name: "#1 Quinte Flush Royale", titleImage: RoyalFlushTitle, description: "La quinte flush royale est la meilleure main possible au poker...", probability: "1 sur 649 740 mains (0,000154%)", image: RoyalFlush, beats: "Aucune main ne peut la battre." },
    { name: "#2 Quinte Flush", titleImage: StraightFlushTitle, description: "Une quinte flush est composée de cinq cartes consécutives de la même couleur...", probability: "1 sur 72 193 mains (0,00139%)", image: StraightFlush, beats: "Battue par : Quinte Flush Royale." },
    { name: "#3 Carré", titleImage: QuadsTitle, description: "Le carré consiste en quatre cartes de la même valeur...", probability: "1 sur 4 165 mains (0,024%)", image: Quads, beats: "Battu par : Quinte Flush, Quinte Flush Royale." },
    { name: "#4 Full House", titleImage: FullHouseTitle, description: "Un full house est une combinaison d’un brelan et d’une paire...", probability: "1 sur 694 mains (0,144%)", image: FullHouse, beats: "Battu par : Carré, Quinte Flush, Quinte Flush Royale." },
    { name: "#5 Couleur", titleImage: FlushTitle, description: "Une couleur est formée lorsque les cinq cartes sont de la même couleur...", probability: "1 sur 508 mains (0,197%)", image: FLush, beats: "Battu par : Full House, Carré..." },
    { name: "#6 Quinte", titleImage: StarightTitle, description: "Une quinte est composée de cinq cartes consécutives...", probability: "1 sur 255 mains (0,392%)", image: Straight, beats: "Battu par : Couleur, Full House..." },
    { name: "#7 Brelan", titleImage: ThreesTitle, description: "Le brelan est formé par trois cartes de même valeur...", probability: "1 sur 47 mains (2,11%)", image: Threes, beats: "Battu par : Quinte, Couleur..." },
    { name: "#8 Double Paire", titleImage: TwoPairTitle, description: "Une double paire est composée de deux paires différentes...", probability: "1 sur 21 mains (4,75%)", image: TwoPair, beats: "Battu par : Brelan, Quinte..." },
    { name: "#9 Paire", titleImage: PairTitle, description: "Une paire consiste en deux cartes de même valeur...", probability: "1 sur 2,36 mains (42,3%)", image: OnePair, beats: "Battu par : Double Paire..." },
    { name: "#10 Carte Haute", titleImage: HighCardTitle, description: "La carte haute signifie qu’aucune combinaison n’est formée...", probability: "1 sur 1 mains (100%)", image: HighCard, beats: "Battu par : toutes les autres mains." }
  ];

  return (
    <div className="container">
      <BackHomeButton />

      <div className="regles-section-Titre">
        <h1 className="page-Title">Valeur des Mains</h1>
        <p className="placement-intro">
          Au poker, tout commence par la connaissance des mains.  
          De la simple carte haute à la mythique quinte flush royale, chaque combinaison a sa valeur et son importance.  
          Apprenez à les reconnaître, comprenez leurs probabilités et prenez l’avantage à chaque partie.
        </p>
      </div>
      

      <div className="transition-black-Blue">
        <img src={pokerSymbolsBg} className="transition-Img" />
      </div>
      
      <div class="Acceuil-card">
        {/* ===== LISTE RAPIDE ===== Permet de naviguer vers une main */}
        <div className="hand-rank-list">
          {hands.map((hand, index) => (
            <div
              key={index}
              className="hand-rank-item"
              onClick={() =>
                document.getElementById(`hand-${index}`)?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {hand.name}
            </div>
          ))}
        </div>
        
        <div class="placement-ranking-contianer">

            <h1 class="hand-rank-desciption-important">
              Les Mains sont numérotées de #1 (Meilleur) à #10 (Pire)
            </h1>

            <h1 class="hand-rank-desciption">
              Découvrez le classement des mains de poker, du plus puissant en haut au moins fort en bas. 
              Chaque main a sa valeur, ses probabilités et sa stratégie.
            </h1>
            <h1 class="hand-rank-desciption">
              En cliquant sur une main, vous apprendrez comment l’analyser, quand miser, et comment elle se compare aux autres. 
              Comprendre ces différences vous aidera à prendre de meilleures décisions à la table et à maximiser vos chances de gagner. 
            </h1>


        </div>

      </div>

      <div className="transition-black-Blue">
        <img src={pokerSymbolsBg} className="transition-Img" />
      </div>
      {/* ===== DÉTAIL DES MAINS ===== Cartes interactives avec explications */}
      <div className="placement-container">
        <div className="hands-grid">
          {hands.map((hand, index) => (
            <div
              key={index}
              id={`hand-${index}`}
              className={`hand-card ${openIndex === index ? "active" : ""}`}
              style={{ boxShadow: couleur[currentCouleur].shadow }}
              onClick={() =>
                setOpenIndex(openIndex === index ? null : index)
              }
            >
              <img src={hand.titleImage} className="titleImage" alt="Image décrivant les noms de mains"/>
              <div className={`card-content ${openIndex === index ? "open" : ""}`}>
                <>
                  <h3 className="placement-Probability">Chance : {hand.probability}</h3>
                  <img src={hand.image} alt={hand.name} />
                  <p className="placement-Probability">{hand.description}</p>
                  <p className="placement-Probability">{hand.beats}</p>
                </>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== ÉGALITÉS ===== Règles pour départager les mains */}

      <div className="tied-hands-section">
        <div className="transition-black-Blue">
          <img src={pokerSymbolsBg} className="transition-Img" />
        </div>

        <h1 className="page-Title">Les Égalités</h1>
        <br></br>
        <p className="placement-intro">
          En cas d’égalité, le poker suit des règles précises pour départager les joueurs. 
          Chaque type de main a sa méthode spécifique de comparaison.
        </p>

        <div className="tied-wrapper" style={{ boxShadow: couleur[currentCouleur].shadow }}>
          <div className="tied-hands-flex" style={{ display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center" }}>

            <div className="tied-hand-card tied-hand-bg-grey">
              <h3 className="tied-card-title">Carte Haute vs Carte Haute</h3>
              <p className="tied-card-description">
                Comparez la carte la plus élevée de chaque joueur. Ensuite la deuxième, puis la troisième, etc. Si toutes les cartes sont identiques, le pot est partagé.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-white">
              <h3 className="tied-card-title">Paire vs Paire</h3>
              <p className="tied-card-description">
                Comparez les valeurs des paires. Si identiques, comparez les kickers. Si tout est égal, le pot est partagé.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-grey">
              <h3 className="tied-card-title">Double Paire vs Double Paire</h3>
              <p className="tied-card-description">
                Comparez la paire la plus haute, puis la deuxième paire. Ensuite le kicker si nécessaire.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-white">
              <h3 className="tied-card-title">Brelan vs Brelan</h3>
              <p className="tied-card-description">
                Comparez les trois cartes identiques. Si égalité, comparez les deux cartes restantes.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-grey">
              <h3 className="tied-card-title">Quinte vs Quinte</h3>
              <p className="tied-card-description">
                Comparez la carte la plus haute de la quinte. Si égalité, le pot est partagé.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-white">
              <h3 className="tied-card-title">Couleur vs Couleur</h3>
              <p className="tied-card-description">
                Comparez la carte la plus haute de la couleur, puis la suivante, et ainsi de suite.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-grey">
              <h3 className="tied-card-title">Full House vs Full House</h3>
              <p className="tied-card-description">
                Comparez d’abord le brelan, puis la paire si nécessaire.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-white">
              <h3 className="tied-card-title">Carré vs Carré</h3>
              <p className="tied-card-description">
                Comparez les quatre cartes identiques. Ensuite le kicker si nécessaire.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-grey">
              <h3 className="tied-card-title">Quinte Flush vs Quinte Flush</h3>
              <p className="tied-card-description">
                Comparez la carte la plus haute de la quinte flush. Si égalité, pot partagé.
              </p>
            </div>

            <div className="tied-hand-card tied-hand-bg-white">
              <h3 className="tied-card-title">Quinte Flush Royale vs Quinte Flush Royale</h3>
              <p className="tied-card-description">
                Les deux mains sont identiques. Le pot est partagé.
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default HandRanks;