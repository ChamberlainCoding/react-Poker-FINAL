import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

import cowBoyIMG from "../styles/slideShowIMG-1.png";
import handIMG from "../styles/slideShowIMG-2.png";
import jamesBondIMG from "../styles/slideShowIMG-3.png";

import titreAcceuil from "../styles/acceuil-Titre.png";

import titreQuoiPoker from "../styles/acceuil-titre-1.png";
import titrePropros from "../styles/acceuil-titre-2.png";


import pokerSymbolsBg from "../styles/pokerSymbolsBg.png";

import '../styles/main.css';

/* =========================
   PAGE D'ACCUEIL
   Présentation du site et navigation principale
========================= */
function Home() {
  /* =========================
     SLIDES
     Messages + images du carrousel
  ========================= */
  const slides = [
  {
    text: "Le poker est un jeu de compétence qui se fait passer pour un jeu de hasard.",
    image: cowBoyIMG,
    shadow: "0 0 60px rgb(60, 198, 232)"  
  },
  {
    text: "Le poker ne consiste pas seulement à avoir les meilleures cartes.",
    image: handIMG,
    shadow: "0 0 60px rgb(248, 78, 78)"  
  },
  {
    text: "Si vous ne savez pas qui est le pigeon à la table… c'est probablement vous.",
    image: jamesBondIMG,
    shadow: "0 0 60px rgb(0, 255, 0)"   
  }

  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  /* =========================
     ANIMATION SLIDES
     Change automatiquement toutes les 8 secondes
  ========================= */
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    
    <div className="container">

      {/* ===== SECTION HERO ===== Image + citation principale */}
      <div class="section-1">
        <img src={slides[currentSlide].image} class="cowboyImage" style={{ boxShadow: slides[currentSlide].shadow }}/>
        <h1 class="section-1-Glow" style={{ boxShadow: slides[currentSlide].shadow }} >
            {slides[currentSlide].text}
        </h1>
      </div>


      <div className="transition-black-Blue">
        <img src={pokerSymbolsBg} className="transition-Img" />
      </div>

      <div class="Acceil-objectives-container">

        <div>
          <img src={titreQuoiPoker} className="titleImage-2" alt="Image disant: Qu'est ce que Poker Academie"/>

          <p className="Acceuil-card ">
          Poker Académie est une plateforme éducative interactive conçue pour aider 
          les débutants à apprendre le poker de manière simple, pratique et sans risque.

          Grâce à des explications claires, des exemples visuels, des quiz et des parties contre un entraîneur virtuel, 
          les utilisateurs peuvent comprendre les règles, maîtriser les combinaisons de cartes et améliorer leurs décisions stratégiques.
          Notre objectif est de rendre l’apprentissage du poker accessible, engageant et efficace pour tous.
          </p>

          <br>
          </br>

          <img src={titrePropros} className="titleImage-2" alt="Image disant: A Propos"/>
          
          {/* ===== PRÉSENTATION ===== Description du projet */}
          <p className="Acceuil-card">
          Poker Académie est une plateforme dédiée à l’apprentissage du poker, 
          conçue pour rendre ce jeu stratégique accessible à tous.

          Notre mission est de simplifier l’apprentissage du poker en offrant une expérience interactive, 
          claire et progressive. Grâce à des explications détaillées, des exercices pratiques et des simulations de jeu, 
          nous aidons les utilisateurs à développer leurs compétences et à prendre des décisions éclairées.

          Nous croyons que l’apprentissage passe par la pratique. 
          C’est pourquoi Poker Académie propose un environnement sans risque permettant de s’entraîner, 
          de faire des erreurs et de progresser à son propre rythme.

          Notre objectif est de devenir une référence pour toute personne souhaitant apprendre et maîtriser le poker, 
          du niveau débutant jusqu’à un niveau plus avancé.

          </p>
        </div>

      </div>

      <div class="transition-black-Blue">
        <img src={pokerSymbolsBg} class="transition-Img"/>
      </div>

    {/* ===== NAVIGATION ===== cartes interactives vers les pages */}
    <div class="section-2">
      <img src={titreAcceuil} className="titleImage-2" alt="Image disant : Ton aventure poker commence ici"/>
        <div className="home-grid">
          <div className="home-card">
            <div className="card-inner">
      
              <div className="card-front">
                <h2>Règles {'\u2660'}</h2>
                <p></p>
              </div>

              <div className="card-back">
                <p>Apprenez les règles complètes du Texas Hold'em.</p>
                <Link to="/regles">
                  <button>Commencer</button>
                </Link>
              </div>
            </div>
          </div>

          <div className="home-card">
            <div className="card-inner">
      
              <div className="card-front">
                <h2>Valeurs des mains {'\u2665'}</h2>
                <p></p>
              </div>

              <div className="card-back">
                <p>Découvrez les combinaisons gagnantes.</p>
                <Link to="/placements">
                  <button>Commencer</button>
                </Link>
              </div>
            </div>
          </div>

          <div className="home-card">
            <div className="card-inner">
      
              <div className="card-front card-outline-black">
                <h2>Quiz {'\u2666'}</h2>
                <p></p>
              </div>

              <div className="card-back">
                <p>Testez vos connaissances du poker.</p>
                <Link to="/quiz">
                  <button>Commencer</button>
                </Link>
              </div>
            </div>
          </div>

          <div className="home-card">
            <div className="card-inner">
      
              <div className="card-front">
                <h2>Partie {'\u2663'}</h2>
                <p></p>
              </div>

              <div className="card-back">
                <p>Prouvez vos compétences de poker.</p>
                <Link to="/bot">
                  <button>Jouer contre ordinateur</button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>      
    </div>
  );
}

export default Home;