import { useState } from "react"
import axios from "axios"
import "../styles/css/HandRankBar.css";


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

function HandRankBar() {
    const [open, setOpen] = useState(false);

  return (
    <div className="container">
      <div className="handRank-SideBar-HandTitles">
        <h1 className="handRank-SideBar-BigTitle"
            onClick={() => setOpen(!open)}
        >Les Combinaisons {open ? "▲" : "▼"} </h1>

        <div className={`dropdown ${open ? "open" : ""}`}>
        {/* Royal Flush */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={RoyalFlush} className="handrank-SideBar-Images" alt="Visuel de combinaison Royal Flush" />
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#1 Quinte Royale</h3>
            <p className="handRank-SideBar-Description">A, K, Q, J, 10 de la même couleur</p>
          </div>
        </div>

        {/* Straight Flush */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={StraightFlush} className="handrank-SideBar-Images" alt="Visuel de combinaison Straight Flush"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#2 Quinte Flush</h3>
            <p className="handRank-SideBar-Description">Cinq cartes consécutives de la même couleur</p>
          </div>
        </div>

        {/* Carré */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={Quads} className="handrank-SideBar-Images" alt="Visuel de combinaison Carré"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#3 Carré</h3>
            <p className="handRank-SideBar-Description">Quatre cartes du même valeur</p>
          </div>
        </div>

        {/* Full House */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={FullHouse} className="handrank-SideBar-Images" alt="Visuel de combinaison Full House"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#4 Full House</h3>
            <p className="handRank-SideBar-Description">Un Brelan et un Pair combinees</p>
          </div>
        </div>

        {/* Flush */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={FLush} className="handrank-SideBar-Images" alt="Visuel de combinaison Flush"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#5 Couleur</h3>
            <p className="handRank-SideBar-Description">Cinq cartes de la même couleur</p>
          </div>
        </div>

        {/* Quinte */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={Straight} className="handrank-SideBar-Images" alt="Visuel de combinaison Quinte"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#6 Quinte</h3>
            <p className="handRank-SideBar-Description">Cinq cartes consécutives de valeur</p>
          </div>
        </div>

        {/* Brelan */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={Threes} className="handrank-SideBar-Images" alt="Visuel de combinaison Brelan"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#7 Brelan</h3>
            <p className="handRank-SideBar-Description">Trois cartes du même valeur </p>
          </div>
        </div>

        {/* Deux Paires */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={TwoPair} className="handrank-SideBar-Images" alt="Visuel de combinaison Deux Paires"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#8 Double Paire</h3>
            <p className="handRank-SideBar-Description">Deux paires de valeur différents</p>
          </div>
        </div>

        {/* Une Paire */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={OnePair} className="handrank-SideBar-Images" alt="Visuel de combinaison Une Paire"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#9 Paire</h3>
            <p className="handRank-SideBar-Description">Deux cartes du même valeur</p>
          </div>
        </div>

        {/* Carte Haute */}
        <div className="handRank-SideBar-Container">
          <div className="handrank-SideBar-ImageWrapper">
            <img src={HighCard} className="handrank-SideBar-Images" alt="Visuel de combinaison Carte Haute"/>
          </div>
          <div className="handRank-SideBar-Text">
            <h3 className="handRank-SideBar-Title">#10 Carte Haute</h3>
            <p className="handRank-SideBar-Description">La carte la plus haute quand aucune combinaison n'est faite</p>
          </div>
        </div>
        </div>
      </div>
      </div>
  )
}

export default HandRankBar