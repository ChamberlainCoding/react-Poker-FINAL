import { useState } from "react";
import "../styles/css/ToursPokerBar.css";

function ToursPokerBar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="container">
      <div className="handRank-SideBar-Tours">
        <h1
          className="handRank-SideBar-BigTitle"
          onClick={() => setOpen(!open)}
        >
          Tours De Mise {open ? "▲" : "▼"}
        </h1>

        <div className={`dropdown ${open ? "open" : ""}`}>
          
          {/* Introduction */}
          <div className="help-section">
            <h3 className="handRank-SideBar-Tours-Title">Introduction</h3>
            <p className="handRank-SideBar-Tours-Description">
              Dans une partie de poker, chaque main est divisée en 4 tours de mise : Pré-Flop, Flop, Turn et River.
            </p>
          </div>

          {/* Pre-Flop */}
          <div className="Tours-section">
            <h3 className="handRank-SideBar-Tours-Title">1. Pré-Flop</h3>
            <p className="handRank-SideBar-Tours-Description">
              Chaque joueur reçoit deux cartes fermées. Décidez si vous voulez suivre, relancer ou passer.
            </p>
          </div>

          {/* Flop */}
          <div className="Tours-section">
            <h3 className="handRank-SideBar-Tours-Title">2. Flop</h3>
            <p className="handRank-SideBar-Tours-Description">
              Le croupier révèle trois cartes communes. 
              Nouveau tour d’enchères pour améliorer votre main ou faire coucher vos adversaires.
              Ici, c'est le seciton le plus improtante!
            </p>
          </div>

          {/* Turn */}
          <div className="Tours-section">
            <h3 className="handRank-SideBar-Tours-Title">3. Turn</h3>
            <p className="handRank-SideBar-Tours-Description">
              La quatrième carte commune est révélée. Nouveau tour d’enchères, souvent plus stratégique car il reste peu de cartes à venir.
            </p>
          </div>

          {/* River */}
          <div className="help-section">
            <h3 className="handRank-SideBar-Tours-Title">4. River</h3>
            <p className="handRank-SideBar-Tours-Description">
              La cinquième et dernière carte commune est révélée. Dernier tour d’enchères avant le showdown pour déterminer le gagnant.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ToursPokerBar;