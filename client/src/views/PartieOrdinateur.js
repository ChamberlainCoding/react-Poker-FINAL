import React, { useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { io } from "socket.io-client";
import { useLocation } from "react-router-dom";

import AidePokerBar from "../components/AidePokerBar";
import HandRankBar from "../components/HandRankBar";
import ToursPokerBar from "../components/ToursPokerBar";

import '../styles/css/partie.css';

/* =========================
   Helpers (fonctions utilitaires)
========================= */

// Retourne l'image correspondant à une carte
const getCardImage = (card) => {
  // Si aucune carte, affiche dos de carte
  if (!card) return process.env.PUBLIC_URL + "/assets/cards/TCardBack.png";

  let value = card.value;
  const suit = card.suit;

  // Conversion des valeurs spéciales (J, Q, K, A)
  const valueMap = { 11: "J", 12: "Q", 13: "K", 14: "A" };
  if (valueMap[value] !== undefined) value = valueMap[value];

  // Construction du chemin de l'image
  return `${process.env.PUBLIC_URL}/assets/cards/${value}${suit}.png`;
};

// Retourne l'image du dos de carte
const getCardBack = () => `${process.env.PUBLIC_URL}/assets/cards/TCardBack.png`;

const getCardAlt = (card, revealed = false) => {
  if (!card || !revealed) return "Carte face cachée";

  const valueMap = {
    11: "Valet",
    12: "Dame",
    13: "Roi",
    14: "As",
  };

  const suitMap = {
    H: "cœur",
    D: "carreau",
    C: "trèfle",
    S: "pique",
  };

  const value = valueMap[card.value] || card.value;
  const suit = suitMap[card.suit] || card.suit;

  return `${value} de ${suit}`;
};

// Nombre de cartes visibles sur la table selon le round
const getVisibleCount = (round) => {
  if (round === 0) return 0; // Pré-flop
  if (round === 1) return 3; // Flop
  if (round === 2) return 4; // Turn
  return 5; // River et +
};

// Génère un délai pour décaler les animations (effet naturel)
const getDelay = (i, base = 0) => base + i * 60 + Math.random() * 40;

// Numéro de round devient nom affiché
const ROUND_NAMES = {
  0: "Pré-Flop",
  1: "Flop",
  2: "Turn",
  3: "River",
  4: "Showdown",
};

// Valeur de carte transformée affichage texte (pour explication du gagnant)
const CARD_VALUE_LABELS = {
  11: "J",
  12: "Q",
  13: "K",
  14: "A",
};

// Rend les raisons plus lisibles (remplace 11 avec J etc.)
const humanizeReason = (reason) => {
  if (!reason) return reason;
  return reason.replace(/\b(11|12|13|14)\b/g, (match) =>
    CARD_VALUE_LABELS[Number(match)] || match
  );
};

// Formate l'action du bot en texte lisible (français)
const formatBotAction = (action) => {
  if (!action) return null;

  if (action === "check") return "L'adversaire a checké";
  if (action === "fold") return "L'adversaire s'est couché";

  if (action.startsWith("call")) {
    const amount = action.match(/\d+/)?.[0];
    return amount
      ? `L'adversaire a suivi (${amount} jetons)`
      : "L'adversaire a suivi";
  }

  if (action.startsWith("raise")) {
    const amount = action.match(/\d+/)?.[0];
    return amount
      ? `L'adversaire a relancé (${amount} jetons)`
      : "L'adversaire a relancé";
  }

  if (action.startsWith("allin")) {
    const amount = action.match(/\d+/)?.[0];
    return amount
      ? `L'adversaire est All-In (${amount} jetons)`
      : "L'adversaire est All-In";
  }

  // Cas par défaut
  return `L'adversaire a joué : ${action}`;
};

// -------------------------------------------------------
// LOGIQUE DE DISPONIBILITÉ DES ACTIONS
//
// roundBetState suit ce qui s'est passé dans la ronde :
//   "none"  aucune mise
//   "bet"   une mise initiale
//   "raise" une relance
//   "allin" un all-in
//
// Règles :
//   Check   seulement si aucune mise
//   Bet     seulement si aucune mise
//   Call    seulement après bet ou raise
//   Raise   seulement après bet ou raise
//   All-In  toujours possible
//   Fold    toujours possible
// -------------------------------------------------------
const getAvailableActions = (gameState, roundBetState) => {
  if (!gameState) return [];

  const { currentTurn } = gameState;

  // Si ce n'est pas ton tour, action bloquée
  if (currentTurn !== 1) return [];

  const actions = [];

  if (roundBetState === "none") {
    actions.push("check", "bet");
  } else if (roundBetState === "bet" || roundBetState === "raise") {
    actions.push("call", "raise");
  }

  // Toujours disponibles
  actions.push("allin", "fold");

  return actions;
};

// Labels des boutons d'actions
const ACTION_LABELS = {
  check: "Checker",
  bet: "Miser",
  call: "Suivre",
  raise: "Relancer",
  allin: "Tout miser (All-In)",
  fold: "Se coucher",
};

// Texte explicatif des actions (aide joueur)
const ACTION_GUIDANCE = {
  call:   "Suivre : Égaler la mise actuelle",
  raise:  "Relancer : Augmenter la mise",
  allin:  "All-In : Tout miser",
  fold:   "Se coucher : Abandonner la main",
  check:  "Checker : Passer sans miser",
  bet:    "Miser : Ouvrir les enchères",
};

/* =========================
   Animated Card (carte animée qui vole)
========================= */

// Gère l'animation d'une carte qui part du deck vers sa position
const AnimatedCard = ({ card, delay, targetRef, deckRef, onDone }) => {
  const [moving, setMoving] = useState(false);
  const [targetPos, setTargetPos] = useState({ dx: 0, dy: 0 });

  // Rotation et décalage aléatoires pour un effet naturel
  const randomRotate = useRef((Math.random() - 0.5) * 10);
  const randomOffset = useRef({
    x: (Math.random() - 0.5) * 10,
    y: (Math.random() - 0.5) * 6
  });

  // Calcule la position cible (destination)
  useLayoutEffect(() => {
    if (targetRef?.current && deckRef?.current) {
      const t = targetRef.current.getBoundingClientRect();
      const d = deckRef.current.getBoundingClientRect();

      setTargetPos({
        dx: t.left - d.left,
        dy: t.top - d.top
      });
    }
  }, [targetRef, deckRef]);

  // Lance l'animation après un délai
  useEffect(() => {
    const t1 = setTimeout(() => setMoving(true), delay);

    // Appelle onDone quand l'animation est finie
    const t2 = setTimeout(() => onDone(), delay + 100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [delay, onDone]);

  if (!deckRef.current) return null;

  const deckRect = deckRef.current.getBoundingClientRect();

  return (
    <div style={{
      position: "fixed",
      top: deckRect.top,
      left: deckRect.left,
      width: "14.3vh",
      height: "20vh",

      // Translation + rotation pendant le mouvement
      transform: moving
        ? `translate(${targetPos.dx + randomOffset.current.x}px, ${targetPos.dy + randomOffset.current.y}px) rotate(${randomRotate.current}deg)`
        : "translate(0px, 0px) rotate(0deg)",

      transition: "transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1)",

      zIndex: 999,
      pointerEvents: "none",
    }}>
      <img src={getCardBack()} className="card" alt="Cartes en distribution" />
    </div>
  );
};

/* =========================
   Card with Flip (carte retournable)
========================= */

// Carte avec effet de retournement (face / dos)
const Card = ({ card, revealed }) => (
  <div className={`card-wrapper ${revealed ? "revealed" : ""}`}>
    <div className="card-inner">

      {/* Face avant */}
      <div className="card-face front">
        <img src={getCardImage(card)} className="card" alt={getCardAlt(card, revealed)} />
      </div>

      {/* Dos */}
      <div className="card-face back">
        <img src={getCardBack()} className="card" alt="Carte à face cachée" />
      </div>

    </div>
  </div>
);

/* =========================
   Bet Dropdown (menu de mise)
========================= */

// Menu pour choisir un montant de mise
const BetDropdown = ({ label, action, isYourTurn, yourCurrency, onSend, btnClass }) => {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(10);
  const ref = useRef(null);

  // Ferme le menu si clic en dehors
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Calcule un pourcentage du stack
  const pct = (p) => Math.max(1, Math.floor(yourCurrency * p));

  // Confirme la mise
  const handleConfirm = () => {
    onSend(action, amount);
    setOpen(false);
  };

  return (
    <div className="bet-dropdown-wrapper" ref={ref}>
      <button
        className={btnClass}
        disabled={!isYourTurn}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
      </button>

      {open && (
        <div className="bet-dropdown-panel">

          <div className="bet-dropdown-title">Montant à miser</div>

          {/* Boutons rapides */}
          <div className="bet-quick-btns">
            <button onClick={() => setAmount(pct(0.1))}>10%</button>
            <button onClick={() => setAmount(pct(0.2))}>20%</button>
            <button onClick={() => setAmount(pct(0.3))}>30%</button>
          </div>

          {/* Input manuel */}
          <div className="bet-input-row">
            <input
              type="number"
              value={amount}
              min={1}
              max={yourCurrency}
              onChange={(e) =>
                setAmount(Math.max(1, Math.min(yourCurrency, Number(e.target.value))))
              }
              className="bet-input-inline"
            />
            <span className="bet-input-unit">jetons</span>
          </div>

          <button className="bet-confirm-btn" onClick={handleConfirm}>
            Confirmer
          </button>
        </div>
      )}
    </div>
  );
};

/* =========================
   Winner Modal (fenêtre de fin)
========================= */

// Affiche le gagnant et propose de rejouer
const WinnerModal = ({ winner, reason, onNewRound, onNewGame }) => {
  const isPlayer = winner === "Vous";
  const isBot = winner === "Ordinateur";
  const isTie = winner === "Tie!";

  return (
    <div className="winner-modal-overlay">
      <div className={`winner-modal ${isTie ? "tie" : isPlayer ? "win" : "lose"}`}>

        <div className="winner-modal-title">
          {isPlayer ? "Victoire !" : isTie ? "Égalité !" : "Défaite!"}
        </div>

        <div className="winner-modal-name">{winner}</div>

        {/* Raison (ex: paire d'As, etc.) */}
        <div className="winner-modal-reason">
          {humanizeReason(reason)}
        </div>

        {/* Boutons */}
        <div className="winner-modal-actions">
          <button className="winner-btn-round" onClick={onNewRound}>
            Nouvelle manche
          </button>
          <button className="winner-btn-game" onClick={onNewGame}>
            Nouvelle partie
          </button>
        </div>

      </div>
    </div>
  );
};

/* =========================
   Main Component
========================= */

export default function BotPage() {
  // Socket + état principal du jeu
  const [socket, setSocket] = useState(null);
  const [gameState, setGameState] = useState(null);

  // États liés aux animations (distribution + révélation)
  const [dealt, setDealt] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // Références DOM pour calculer les positions (animations)
  const deckRef = useRef(null);
  const playerRefs = useRef([]);
  const enemyRefs = useRef([]);
  const tableRefs = useRef([]);
  const bottomRef = useRef(null);

  // Empêche le scroll multiple au chargement
  const hasScrolledRef = useRef(false);

  // Référence du conteneur principal
  const gameRef = useRef(null);
  const location = useLocation();

  // Cartes ayant terminé leur animation
  const [finished, setFinished] = useState({});
  const dealtRoundRef = useRef(null);

  // Marque une carte comme animée complètement
  const markDone = useCallback((key) => {
    setFinished((prev) => ({ ...prev, [key]: true }));
  }, []);

  // Résultat de la manche
  const [winner, setWinner] = useState(null);
  const [reason, setReason] = useState("");

  // Texte affiché pour l'action du bot
  const [botActionText, setBotActionText] = useState(null);
  
  // Dernière action brute de l'adversaire
  const [opponentAction, setOpponentAction] = useState(null);

  // État des mises dans la ronde actuelle
  // Permet de savoir quelles actions sont autorisées
  const [roundBetState, setRoundBetState] = useState("none");
  const prevRoundRef = useRef(null);

  // Réinitialise toute l'interface entre les manches/parties
  const resetUI = () => {
    setWinner(null);
    setReason("");
    setFinished({});
    setRevealed(false);
    setDealt(false);
    setBotActionText(null);
    setRoundBetState("none");
    dealtRoundRef.current = null;
    prevRoundRef.current = null;
    hasScrolledRef.current = false;
  };

  // Scroll automatique vers la table au chargement
  useEffect(() => {
    if (hasScrolledRef.current) return;

    setTimeout(() => {
      if (gameRef.current) {
        const y = gameRef.current.getBoundingClientRect().top + window.scrollY + 10;

        window.scrollTo({
          top: y,
          behavior: "smooth"
        });

        hasScrolledRef.current = true;
      }
    }, 200);
  }, []);

  // Scroll vers le bas quand la partie est terminée
  useEffect(() => {
    if (winner && bottomRef.current) {
      setTimeout(() => {
        bottomRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 300);
    }
  }, [winner]);

  /* =========================
     SOCKET (connexion serveur)
  ========================= */
  useEffect(() => {
    const sock = io("http://localhost:5000");
    setSocket(sock);

    // Réception de l'état du jeu depuis le serveur
    sock.on("game_state", (data) => {
      const state = (data.state && data.winner !== undefined && data.winner !== null)
        ? data.state
        : data;

      const incomingWinner = data.winner ?? state.winner ?? null;
      const incomingReason = data.reason ?? state.reason ?? "";
      const incomingBotAction = data.bot_action ?? state.bot_action ?? null;

      setGameState(state);

      // Traduction du gagnant en français
      if (incomingWinner !== undefined && incomingWinner !== null) {
        let displayWinner = incomingWinner;
        if (incomingWinner === "Player2") displayWinner = "Vous";
        else if (incomingWinner === "Player1") displayWinner = "Ordinateur";
        else if (incomingWinner === "Tie!" || incomingWinner === "Tie") displayWinner = "Égalité";
        setWinner(displayWinner);
        setReason(incomingReason);
      }

      // Mise à jour de l'action du bot
      if (incomingBotAction) {
        setBotActionText(formatBotAction(incomingBotAction));

        // Mise à jour du type de mise dans la ronde
        if (incomingBotAction.startsWith("allin")) {
          setRoundBetState("allin");
        } else if (incomingBotAction.startsWith("raise")) {
          setRoundBetState("raise");
        } else if (incomingBotAction.startsWith("bet") || incomingBotAction === "bet") {
          setRoundBetState("bet");
        }
      }

      // Reset des mises si on change de round (flop, turn, etc.)
      if (prevRoundRef.current !== null && prevRoundRef.current !== state.round) {
        setRoundBetState("none");
      }
      prevRoundRef.current = state.round;

      // Stocke la dernière action adverse brute
      if (state.opponent_last_action !== undefined) {
        setOpponentAction(state.opponent_last_action);
      }

      // Reset complet si nouvelle manche
      if (state.round === 0 && dealtRoundRef.current !== null && dealtRoundRef.current !== 0) {
        setFinished({});
        setRevealed(false);
        setDealt(false);
        dealtRoundRef.current = 0;
        setRoundBetState("none");
        setOpponentAction(null);
      }

      // Nettoyage des animations si aucune carte attendue
      setFinished((prev) => {
        const playerCount = (state.your_cards || []).length;
        const enemyCount = (state.opponent_cards || []).length;
        const tableCount = (state.table || []).length;
        const expectedKeys = playerCount + enemyCount + tableCount;
        const finishedCount = Object.keys(prev).length;
        if (finishedCount > 0 && expectedKeys === 0) return {};
        return prev;
      });

      // Déclenche la distribution initiale
      if (!dealt) {
        dealtRoundRef.current = state.round;
        setTimeout(() => setDealt(true), 500);
      }
    });

    return () => sock.disconnect();
  }, []);

  // Déclenche la révélation des cartes après distribution
  useEffect(() => {
    if (dealt) setTimeout(() => setRevealed(true), 1500);
  }, [dealt]);

  // Écran de chargement
  if (!gameState) return <div>Chargement...</div>;

  // Infos utiles dérivées de l'état
  const isYourTurn = gameState.currentTurn === 1;
  const visibleCount = getVisibleCount(gameState.round);
  const isShowdown = gameState.round >= 4;
  const availableActions = getAvailableActions(gameState, roundBetState);
  const roundName = ROUND_NAMES[gameState.round] ?? `Ronde ${gameState.round}`;

  // Envoi d'une action au serveur
  const sendAction = (type, amt = 0) => {
    if (!socket) return;
    setBotActionText(null);

    // Mise à jour locale du type de mise
    if (type === "allin") setRoundBetState("allin");
    else if (type === "raise") setRoundBetState("raise");
    else if (type === "bet") setRoundBetState("bet");

    socket.emit("action", { type, amount: amt });
  };

  // Vérifie si une action est cliquable
  const isActionAvailable = (action) =>
    isYourTurn && availableActions.includes(action);

  // Argent du joueur
  const yourCurrency = gameState.your_currency ?? 0;

  return (
    <div className="game" ref={gameRef}>

      {/* WINNER MODAL */}
      {winner && (
        <WinnerModal
          winner={winner}
          reason={reason}
          onNewRound={() => { resetUI(); socket.emit("new_round"); }}
          onNewGame={() => { resetUI(); socket.emit("new_game"); }}
        />
      )}

      {/* MENU / SIDEBARS */}
      <div className="top-bars">
        <AidePokerBar />
        <HandRankBar />
        <ToursPokerBar />
      </div>

      <div className="game-main">

        {/* LEFT PANEL */}
        <div className="left-panel">

          {/* Round name display */}
          <div className="round">{roundName}</div>

          {/* Guidance message */}
          <div className="action-guidance-header">
            {!isYourTurn ? (
              <span className="guidance-waiting">En attente de l'adversaire…</span>
            ) : availableActions.includes("call") ? (
              <span className="guidance-msg">Vous devez suivre, relancer, tout miser ou vous coucher.</span>
            ) : (
              <span className="guidance-msg">Vous pouvez checker, miser, tout miser ou vous coucher.</span>
            )}
          </div>

          {/* ACTIONS */}
          <div className="actions-panel">

            {/* Check */}
            <button
              className="partie-actions-Check"
              disabled={!isActionAvailable("check")}
              onClick={() => sendAction("check")}
            >
              Checker
            </button>

            {/* Bet with dropdown */}
            <BetDropdown
              label="Miser"
              action="bet"
              isYourTurn={isActionAvailable("bet")}
              yourCurrency={yourCurrency}
              onSend={sendAction}
              btnClass="partie-actions-Bet"
            />

            {/* Call */}
            <button
              className="partie-actions-Call"
              disabled={!isActionAvailable("call")}
              onClick={() => sendAction("call")}
            >
              Suivre {gameState.currentBet > 0 ? `(${gameState.currentBet})` : ""}
            </button>

            {/* Raise with dropdown */}
            <BetDropdown
              label="Relancer"
              action="raise"
              isYourTurn={isActionAvailable("raise")}
              yourCurrency={yourCurrency}
              onSend={sendAction}
              btnClass="partie-actions-Raise"
            />

            {/* All-In */}
            <button
              className="partie-actions-AllIn"
              disabled={!isYourTurn}
              onClick={() => sendAction("allin")}
            >
              All-In
            </button>

            {/* Fold */}
            <button
              className="partie-actions-Fold"
              disabled={!isYourTurn}
              onClick={() => sendAction("fold")}
            >
              Se coucher
            </button>
          </div>
        </div>

        {/* CENTER */}
        <div className="central-panel">

          {/* ENEMY */}
          <div className="row enemy-row">
            <h2>ADVERSAIRE</h2>
            <div className="currency-badge">{gameState.opponent_currency ?? 0} jetons</div>
            <div className="cards">
              {(gameState.opponent_cards || []).map((c, i) => {
                const key = `enemy-${i}`;
                return (
                  <div ref={(el) => (enemyRefs.current[i] = el)} key={key}>
                    {finished[key] ? (
                      <Card card={c} revealed={isShowdown && revealed} />
                    ) : (
                      <AnimatedCard
                        card={c}
                        delay={getDelay(i, 200)}
                        targetRef={{ current: enemyRefs.current[i] }}
                        deckRef={deckRef}
                        onDone={() => markDone(key)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* DECK */}
          <div className="deck" ref={deckRef}>
            {[...Array(10)].map((_, i) => (
              <img
                key={i}
                src={getCardBack()}
                className="deck-card"
                alt="Visuel paquet de cartes"
                style={{ transform: `translate(${i * 1.2}px, ${i * 1.2}px)` }}
              />
            ))}
          </div>

          {/* TABLE */}
          <div className="row table-row">
            <h2>TABLE</h2>
            <div className="cards">
              {(gameState.table || []).map((c, i) => {
                const key = `table-${i}`;
                const show = i < visibleCount;
                return (
                  <div ref={(el) => (tableRefs.current[i] = el)} key={key}>
                    {finished[key] ? (
                      <Card card={c} revealed={show && revealed} />
                    ) : (
                      <AnimatedCard
                        card={c}
                        delay={getDelay(i, 400)}
                        targetRef={{ current: tableRefs.current[i] }}
                        deckRef={deckRef}
                        onDone={() => markDone(key)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* PLAYER */}
          <div className="row player-row">
            <h2>VOUS</h2>
            <div className="currency-badge">{gameState.your_currency ?? 0} jetons</div>
            <div className="cards">
              {(gameState.your_cards || []).map((c, i) => {
                const key = `player-${i}`;
                return (
                  <div ref={(el) => (playerRefs.current[i] = el)} key={key}>
                    {finished[key] ? (
                      <Card card={c} revealed={revealed} />
                    ) : (
                      <AnimatedCard
                        card={c}
                        delay={getDelay(i, 0)}
                        targetRef={{ current: playerRefs.current[i] }}
                        deckRef={deckRef}
                        onDone={() => markDone(key)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scroll anchor for end-of-game */}
          <div ref={bottomRef} />
        </div>

        {/* RIGHT PANEL */}
        <div className="right-panel">

          {/* POT */}
          <div className="pot-display">
            <span className="pot-label">POT</span>
            <span className="pot-amount">{gameState.pot} jetons</span>
          </div>

          {/* Win probability advisor */}
          <div className="advisor">
            <h3>Conseil</h3>
            <div className="prob-bar">
              <div
                className="win"
                style={{ width: `${(gameState.win_probability || 0) * 100}%` }}
              />
            </div>
            <div className="prob-values">
              <span>Chances de gagner : {((gameState.win_probability || 0) * 100).toFixed(1)}%</span>
            </div>
            <div className="advice-text">{gameState.advice}</div>
          </div>

          {/* Bot action log + available options */}
          <div className="bot-action-log">
            <h3>Dernière action de l'adversaire</h3>
            <div className={`bot-action-text ${botActionText ? "visible" : "empty"}`}>
              {botActionText || "Aucune action"}
            </div>

            <h3 style={{ marginTop: "1.2rem" }}>Vos options disponibles</h3>
            {!isYourTurn ? (
              <div className="guide-waiting">En attente de l'adversaire…</div>
            ) : (
              <ul className="guide-list">
                {availableActions.map((action) => (
                  <li key={action}>
                    <strong>{ACTION_LABELS[action]}</strong> {ACTION_GUIDANCE[action]}
                    {action === "call" && gameState.currentBet > 0 && ` (${gameState.currentBet} jetons)`}
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}