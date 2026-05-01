import { useState } from "react"
import axios from "axios"

import "../styles/css/AidePokerBar.css";

function AidePokerBar() {
const [open, setOpen] = useState(false);

  return (
    <div className="container">

      <div className="handRank-SideBar-Help">
        <h1 
        className="handRank-SideBar-BigTitle"
        onClick={() => setOpen(!open)}
        >
        Objectif du Jeu {open ? "▲" : "▼"}
        </h1>

        <div className={`dropdown ${open ? "open" : ""}`}>

        {/* OBJECTIF */}
        <div className="help-section">
          <h3 class="handRank-SideBar-Help-Title"> Objectif du jeu</h3>
          <p class="handRank-SideBar-Help-Description">
            Le but du poker est de gagner des jetons. Pour y arriver, tu peux :
          </p>
          <p class="handRank-SideBar-Help-Description">• Avoir la meilleure main à la fin de la partie</p>
          <p class="handRank-SideBar-Help-Description">• Faire abandonner les autres joueurs avant la fin</p>
          <p class="handRank-SideBar-Help-Description">
            Tu n’as donc pas toujours besoin d’avoir une bonne main pour gagner;
            la stratégie est aussi importante.
          </p>
        </div>


        {/* Stratégie de décision */}
        <div className="help-section">
          <h3 class="handRank-SideBar-Help-Title">Comment réfléchir</h3>
          <p class="handRank-SideBar-Help-Description">
            À chaque tour, pose-toi ces questions :
          </p>
          <p class="handRank-SideBar-Help-Description">• Est-ce que ma main est forte ? Si oui, continue! Si Non, Coucher!</p>
          <p class="handRank-SideBar-Help-Description">• Est-ce que les cartes sur la table aident les autres ? C'est possible il y a des combinaisons possible au moment ou dans le future!</p>
          <p class="handRank-SideBar-Help-Description">• Est-ce que mes adversaires misent beaucoup ? Possible qu'ils ont des cartes tres bonne!</p>
          <p class="handRank-SideBar-Help-Description">
            Le poker est un jeu de décision, pas seulement de chance.
          </p>
        </div>
      </div>
      </div>
      </div>
  )
}



export default AidePokerBar