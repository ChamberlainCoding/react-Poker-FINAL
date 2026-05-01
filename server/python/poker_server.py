import socketio
from aiohttp import web
from bridge_fixed import PythonBridge

# ----------------------------------------------------------
# Configuration du serveur Socket.IO
# ----------------------------------------------------------

# Serveur Socket.IO asynchrone autorisant toutes les origines (CORS ouvert pour le développement)
sio = socketio.AsyncServer(
    cors_allowed_origins="*",
    async_mode="aiohttp"
)

# Application web aiohttp servant de support au serveur Socket.IO
app = web.Application()
sio.attach(app)

# Instance unique du pont vers le moteur de jeu Python
bridge = PythonBridge()

# Dictionnaire des sessions actives : associe chaque connexion Socket.IO à sa partie
sessions = {}


# ----------------------------------------------------------
# Événement : connexion d'un client
# ----------------------------------------------------------

@sio.event
async def connect(sid, environ):
    """Appelé automatiquement lors de la connexion d'un nouveau client.
    Crée une session, charge ou démarre une partie, et envoie l'état initial."""
    print(f"Client connecté : {sid}")

    # Utilise l'identifiant de session Socket.IO comme identifiant de partie unique
    game_id = str(sid)
    sessions[sid] = {
        "game_id": game_id,
        "playerIndex": 1,  # L'humain est toujours le joueur à l'index 1
        "mode": "bot"
    }

    bridge.loadGame(game_id, mode="bot")
    state = bridge.getInitialState(playerIndex=1)
    print(f"connect -> envoi de l'état initial à {sid}: {state}")
    await sio.emit("game_state", state, to=sid)


# ----------------------------------------------------------
# Événement : action du joueur
# ----------------------------------------------------------

@sio.event
async def action(sid, data):
    """Reçoit l'action du joueur (check, bet, call, raise, fold, allin), la traite via le bridge,
    et retourne le nouvel état de jeu au client."""
    print(f"action -> reçu de {sid}: {data}")

    session = sessions.get(sid)
    if not session:
        print("action -> aucune session trouvée")
        return

    game_id = session["game_id"]
    playerIndex = session["playerIndex"]

    # Délègue le traitement de l'action au bridge
    result = bridge.performAction(
        playerIndex,
        data.get("type"),
        data.get("amount", 0)
    )

    # Gestion des erreurs : renvoie un événement d'erreur au client
    if "error" in result:
        print(f"action -> erreur : {result['error']}")
        await sio.emit("error", result["error"], to=sid)
        return

    print(f"action -> envoi de l'état mis à jour à {sid}: {result}")
    await sio.emit("game_state", result, to=sid)


# ----------------------------------------------------------
# Événement : nouvelle manche
# ----------------------------------------------------------

@sio.event
async def new_round(sid):
    """Démarre une nouvelle manche en conservant les soldes des joueurs.
    Appelé par le front-end via le bouton 'Nouvelle manche'."""
    session = sessions.get(sid)
    if not session:
        return

    result = bridge.newRound()
    await sio.emit("game_state", result, to=sid)


# ----------------------------------------------------------
# Événement : nouvelle partie
# ----------------------------------------------------------

@sio.event
async def new_game(sid):
    """Démarre une toute nouvelle partie en réinitialisant les soldes à 100 jetons.
    Appelé par le front-end via le bouton 'Nouvelle partie'."""
    session = sessions.get(sid)
    if not session:
        return

    result = bridge.newGame()
    await sio.emit("game_state", result, to=sid)


# ----------------------------------------------------------
# Événement : déconnexion d'un client
# ----------------------------------------------------------

@sio.event
async def disconnect(sid):
    """Nettoie la session du client lors de sa déconnexion pour libérer la mémoire."""
    print(f"Client déconnecté : {sid}")
    if sid in sessions:
        del sessions[sid]


# ----------------------------------------------------------
# Point d'entrée — Démarrage du serveur
# ----------------------------------------------------------

if __name__ == "__main__":
    # Démarre le serveur sur toutes les interfaces réseau, port 5000
    web.run_app(app, host="0.0.0.0", port=5000)