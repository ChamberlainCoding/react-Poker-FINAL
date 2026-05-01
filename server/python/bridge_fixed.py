import random
from pymongo import MongoClient
from pokerNew_fixed import Game, Player, Card

# ----------------------------------------------------------
# Utilitaires de conversion des cartes
# ----------------------------------------------------------

# Correspondance des valeurs textuelles vers numériques (ex : "A" → 14)
VALUE_MAP = {"J": 11, "Q": 12, "K": 13, "A": 14}

# Correspondance inverse : valeur numérique → initiale (ex : 14 → "A")
REVERSE_VALUE_MAP = {11: "J", 12: "Q", 13: "K", 14: "A"}

# Correspondance des symboles Unicode vers les codes internes (ex : "♠" → "S")
SUIT_MAP = {
    "♠": "S",
    "♡": "H",
    "♣": "C",
    "♢": "D"
}

# Correspondance inverse : code interne → symbole Unicode
REVERSE_SUIT_MAP = {v: k for k, v in SUIT_MAP.items()}


def dictToCard(c):
    """Convertit un dictionnaire JSON (provenant de MongoDB) en objet Card utilisable par le moteur de jeu.
    Gère la conversion des valeurs textuelles (J/Q/K/A) et des symboles Unicode."""
    if not c:
        return None

    value = c.get("value")
    suit = c.get("suit")

    # Convertit les valeurs textuelles en numérique si nécessaire
    if isinstance(value, str):
        value = VALUE_MAP.get(value, value)

    # Convertit les symboles Unicode en codes internes si nécessaire
    if suit in SUIT_MAP:
        suit = SUIT_MAP[suit]

    img = f"{value}{suit}"

    card = Card(value, suit, img)
    print(f"dictToCard -> créé : {card.value}{card.suit}, img: {card.img}")
    return card


def cardToDict(card):
    """Convertit un objet Card en dictionnaire JSON sérialisable pour MongoDB et le front-end."""
    d = {
        "value": card.value,
        "suit": card.suit
    }
    print(f"cardToDict -> {d}")
    return d


def restoreDeck(deckData):
    """Reconstruit une liste d'objets Card à partir d'une liste de dictionnaires stockés en base de données."""
    restored = []
    for c in deckData:
        card = dictToCard(c)
        if card is not None:
            restored.append(card)

    print(f"restoreDeck -> {len(restored)} cartes restaurées")
    return restored


# ----------------------------------------------------------
# Classe PythonBridge — Pont entre le serveur Socket.IO et le moteur de jeu
# ----------------------------------------------------------

class PythonBridge:
    def __init__(self):
        # Connexion à la base de données MongoDB locale
        self.client = MongoClient(
            "mongodb://127.0.0.1:27017",
            serverSelectionTimeoutMS=5000
        )

        # Référence à la base de données et à la collection des parties
        self.db = self.client.poker
        self.games = self.db.games

        # Références à l'état interne de la partie en cours
        self.game = None
        self.players = []
        self.gameId = None

        # Mode de jeu : "bot" pour jouer contre l'ordinateur
        self.mode = "bot"
        # Index du joueur contrôlé par l'IA (0 = premier joueur = ordinateur)
        self.botIndex = 0

        # Mémorise la dernière action effectuée par le bot pour l'afficher au front-end
        self.lastBotAction = None

    # ----------------------------------------------------------
    # Chargement / création d'une partie
    # ----------------------------------------------------------

    def loadGame(self, gameId, mode="bot"):
        """Charge une partie existante depuis MongoDB ou crée une nouvelle partie si aucune n'est trouvée.
        Initialise les joueurs avec les noms français affichés dans l'interface."""
        print(f"loadGame -> gameId: {gameId}, mode: {mode}")
        self.gameId = gameId
        self.mode = mode

        # Création des joueurs : index 0 = Ordinateur, index 1 = Vous (humain)
        p1 = Player("Ordinateur")
        p2 = Player("Vous")

        self.players = [p1, p2]
        self.game = Game(self.players)

        game_doc = self.games.find_one({"_id": gameId})
        print(f"loadGame -> document trouvé : {bool(game_doc)}")

        if game_doc:
            # Restauration de l'état de la partie depuis la base de données
            self.game.round = game_doc.get("round", 0)
            self.game.currentTurn = game_doc.get("currentTurn", 0)

            self.players[0].playerDeck = restoreDeck(game_doc.get("p1", []))
            self.players[1].playerDeck = restoreDeck(game_doc.get("p2", []))
            self.game.table.tableDeck = restoreDeck(game_doc.get("table", []))
            self.game.deck.cardDeck = restoreDeck(game_doc.get("deck", []))

            print(f"loadGame -> cartes joueur 1 : {[c.value for c in self.players[0].playerDeck]}")
            print(f"loadGame -> cartes joueur 2 : {[c.value for c in self.players[1].playerDeck]}")
            print(f"loadGame -> cartes table : {[c.value for c in self.game.table.tableDeck]}")

        else:
            # Nouvelle partie : initialisation complète avec distribution des cartes
            self.game.startGameSession()
            self.game.currentTurn = 1
            print(f"NOUVELLE PARTIE -> ronde: {self.game.round}, pot: {self.game.pot.getCurrency()}")
            self.saveGame()
            print("loadGame -> nouvelle session démarrée")

    # ----------------------------------------------------------
    # Persistance de l'état
    # ----------------------------------------------------------

    def saveGame(self):
        """Sauvegarde l'état complet de la partie dans MongoDB (cartes, pot, ronde, tour actuel)."""
        print("saveGame -> sauvegarde en cours")
        self.games.update_one(
            {"_id": self.gameId},
            {
                "$set": {
                    "p1": [cardToDict(c) for c in self.players[0].playerDeck],
                    "p2": [cardToDict(c) for c in self.players[1].playerDeck],
                    "table": [cardToDict(c) for c in self.game.table.tableDeck],
                    "deck": [cardToDict(c) for c in self.game.deck.cardDeck],
                    "round": self.game.round,
                    "pot": self.game.pot.getCurrency(),
                    "currentTurn": self.game.currentTurn
                }
            },
            upsert=True  # Crée le document s'il n'existe pas encore
        )

    # ----------------------------------------------------------
    # Formatage de l'état pour le front-end
    # ----------------------------------------------------------

    def formatState(self, viewerIndex=0):
        """Génère le paquet de données JSON envoyé au client React après chaque action.
        Inclut les cartes, les jetons, la probabilité de victoire, les conseils et la dernière action du bot."""
        opponentIndex = 1 - viewerIndex
        winnerData = None

        # Au Showdown, inclut directement les données du gagnant
        if self.game.round >= 4:
            winnerData = self.game.getFinalState()

        win_probability = 0.0
        advice = ""
        # Calcule la probabilité de victoire uniquement pendant la partie (pas au Showdown)
        if not self.game.gameOver and self.game.round < 4:
            try:
                winData = self.game.estimateWinProbability(viewerIndex, simulations=500)
                win_probability = winData.get("equity", 0.0)
                advice = winData.get("Action", "")
            except Exception as e:
                print(f"Erreur estimateWinProbability : {e}")

        return {
            "your_cards": [cardToDict(c) for c in self.players[viewerIndex].playerDeck],
            "opponent_cards": [cardToDict(c) for c in self.players[opponentIndex].playerDeck],
            "table": [cardToDict(c) for c in self.game.table.tableDeck],
            "round": self.game.round,
            "pot": self.game.pot.getCurrency(),
            "currentTurn": self.game.currentTurn,
            "your_currency": self.players[viewerIndex].playerCurrency.getCurrency(),
            "opponent_currency": self.players[opponentIndex].playerCurrency.getCurrency(),
            "winner": winnerData["winner"] if winnerData else None,
            "reason": winnerData["reason"] if winnerData else None,
            "win_probability": win_probability,
            "advice": advice,
            # Dernière action du bot pour l'affichage dans le journal des actions
            "bot_action": self.lastBotAction,
        }

    # ----------------------------------------------------------
    # Traitement des actions du joueur humain
    # ----------------------------------------------------------

    def performAction(self, playerIndex, action, amount=0):
        """Traite l'action du joueur humain, exécute l'action du bot en réponse, et retourne le nouvel état.
        Gère tous les cas : jeu normal, fin de partie, All-In automatique, fold du bot."""
        print(f"performAction -> playerIndex: {playerIndex}, action: {action}, montant: {amount}")

        # Réinitialise le journal des actions du bot pour ce nouveau tour
        self.lastBotAction = None

        if self.game.round >= 4:
            self.game.gameOver = True

        if self.game.gameOver:
            self.saveGame()
            return self.formatState(playerIndex)

        if playerIndex != self.game.currentTurn:
            print("performAction -> ce n'est pas votre tour")
            return {"error": "Not your turn"}

        try:
            # Exécution de l'action choisie par le joueur
            if action == "check":
                self.game.check(playerIndex)

            elif action == "bet":
                self.game.bet(playerIndex, amount)

            elif action == "call":
                self.game.call(playerIndex)

            elif action == "raise":
                self.game.raise_bet(playerIndex, amount)

            elif action == "fold":
                # Fold du joueur : fin immédiate de la partie
                result = self.game.fold(playerIndex)
                self.game.gameOver = True
                self.saveGame()
                return {
                    "winner": result["winner"],
                    "reason": f"{result['foldedPlayer']} s'est couché",
                    "state": self.formatState(playerIndex)
                }

            elif action == "allin":
                self.game.all_in(playerIndex)

        except Exception as e:
            print(f"performAction -> exception : {e}")
            return {"error": str(e)}

        # ----------------------------------------------------------
        # Tour de l'"IA" : exécuté automatiquement après l'action du joueur
        # ----------------------------------------------------------
        if self.mode == "bot":
            print("performAction -> mode bot actif")

            while (
                not self.game.gameOver
                and self.game.currentTurn == self.botIndex
            ):
                print(f"performAction -> tour IA, currentTurn: {self.game.currentTurn}")
                prev_turn = self.game.currentTurn
                prev_round = self.game.round

                # Exécution et enregistrement de l'action du bot
                bot_action_taken = self._runBotAction(self.botIndex)
                self.lastBotAction = bot_action_taken
                print(f"performAction -> IA terminé, action: {bot_action_taken}, turn: {self.game.currentTurn}, gameOver: {self.game.gameOver}")

                # Si le bot s'est couché, termine la partie et déclare le joueur gagnant
                if self.game.playerFolded and not self.game.gameOver:
                    self.game.gameOver = True
                    self.saveGame()
                    winner_index = 1 - self.botIndex
                    return {
                        "winner": self.players[winner_index].playerName,
                        "reason": f"L'adversaire s'est couché",
                        "bot_action": self.lastBotAction,
                        "state": self.formatState(playerIndex)
                    }

                # Sécurité : évite une boucle infinie si l'IA ne change pas le tour
                if self.game.currentTurn == prev_turn and self.game.round == prev_round and not self.game.gameOver:
                    print("L'IA n'a pas changé le tour et la partie n'est pas terminée — arrêt de la boucle")
                    break

        self.saveGame()

        # Progression automatique vers le Showdown après un All-In
        if self.game.allInActive and not self.game.gameOver:
            print("PROGRESSION AUTO ALL-IN (après réponse de l'IA)")
            while self.game.round < 4 and not self.game.gameOver:
                self.game.progressRound()

        if self.game.gameOver:
            print("performAction -> partie terminée après l'action")
            final = self.getFinalState(playerIndex)
            final["bot_action"] = self.lastBotAction
            print(f"ÉTAT FINAL ENVOYÉ -> {final}")
            return final

        return self.formatState(playerIndex)

    def _runBotAction(self, botIndex):
        """Exécute l'action de l'IA et déduit l'action effectuée en comparant l'état avant/après.
        Retourne une chaîne descriptive de l'action (ex : 'raise (20)', 'check', 'fold')."""
        player = self.players[botIndex]
        prev_currency = player.playerCurrency.getCurrency()
        prev_pot = self.game.pot.getCurrency()
        prev_folded = self.game.playerFolded

        # Exécution de l'intelligence artificielle
        self.game.aiAction(botIndex)

        # Déduction de l'action par comparaison de l'état avant/après
        if self.game.playerFolded and not prev_folded:
            return "fold"

        curr_currency = player.playerCurrency.getCurrency()
        curr_pot = self.game.pot.getCurrency()
        spent = prev_currency - curr_currency  # Montant dépensé par le bot

        if spent == 0:
            return "check"
        elif spent > 0 and curr_currency == 0:
            return f"allin ({spent})"
        elif spent > 0:
            to_call = self.game.currentBet
            # Si le bot a dépensé plus que la mise à suivre, c'était une relance
            if spent > to_call:
                return f"raise ({spent})"
            else:
                return f"call ({spent})"
        return "unknown"

    # ----------------------------------------------------------
    # Gestion des nouvelles manches et parties
    # ----------------------------------------------------------

    def newRound(self):
        """Démarre la prochaine manche en conservant les soldes des joueurs.
        Attribue le pot restant si la manche précédente ne s'est pas terminée normalement."""
        self.lastBotAction = None

        # newWholeRound gère l'attribution du pot restant si nécessaire
        self.game.newWholeRound()

        self.game.currentTurn = 1
        self.saveGame()  # Persiste les soldes mis à jour
        return self.formatState(1)

    def newGame(self):
        """Démarre une nouvelle partie complète en réinitialisant les soldes à 100 jetons chacun."""
        self.lastBotAction = None
        self.game.startGameSession()
        self.game.currentTurn = 1
        self.saveGame()
        return self.formatState(1)

    # ----------------------------------------------------------
    # Accès à l'état initial et final
    # ----------------------------------------------------------

    def getInitialState(self, playerIndex=0):
        """Retourne l'état initial de la partie pour le joueur spécifié — utilisé à la connexion."""
        print(f"getInitialState -> playerIndex: {playerIndex}")
        return self.formatState(playerIndex)

    def getFinalState(self, playerIndex=0):
        """Retourne l'état final avec le gagnant, la raison et l'action du bot — utilisé au Showdown."""
        final = self.game.getFinalState()

        print(f"getFinalState -> gagnant: {final['winner']}, raison: {final['reason']}")

        return {
            "winner": final["winner"],
            "reason": final["reason"],
            "bot_action": self.lastBotAction,
            "state": self.formatState(playerIndex)
        }