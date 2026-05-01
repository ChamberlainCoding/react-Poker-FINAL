const express = require("express")
const cors = require("cors")
const http = require("http")
const { Server } = require("socket.io")
const { execFile } = require("child_process")

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000"
  }
})

app.use(cors())
app.use(express.json())

let gameState = null

const suits = ["♠","♥","♦","♣"]
const values = ["2","3","4","5","6","7","8","9","10","J","Q","K","A"]

function createDeck(){
  let deck = []
  for(let suit of suits){
    for(let value of values){
      deck.push({value, suit, img: value+suit})
    }
  }
  return deck.sort(()=>Math.random()-0.5)
}

// SOCKET
io.on("connection", (socket) => {
  console.log("Joueur connecté")

  socket.on("startGame", (mode) => {
    const deck = createDeck()

    gameState = {
      mode,
      player: [deck.pop(), deck.pop()],
      enemy: [deck.pop(), deck.pop()],
      table: [deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop()],
      round: 0,
      pot: 0,
      playerCurrency: 100,
      enemyCurrency: 100,
      lastAction: null
    }

    // Envoi état initial à React
    socket.emit("gameStarted", {
      status: "preflop",
      state: {
        table: Array(5).fill({ img: "🂠" }),
        your_cards: gameState.player,
        opponent_cards: ["🂠", "🂠"],
        round: gameState.round,
        pot: gameState.pot,
        your_currency: gameState.playerCurrency,
        opponent_currency: gameState.enemyCurrency
      }
    })
  })

  socket.on("check", () => {
    console.log("Check clicked - gameState:", gameState)
    if (!gameState) return

    // FLOP
    if (gameState.round === 0) {
      gameState.round = 1

      socket.emit("update", {
        status: "flop",
        state: {
          table: [
            ...gameState.table.slice(0, 3),
            ...Array(2).fill({ img: "🂠" })
          ],
          your_cards: gameState.player,
          opponent_cards: ["🂠", "🂠"]
        }
      })
      return
    }

    // TURN
    if (gameState.round === 1) {
      gameState.round = 2

      socket.emit("update", {
        status: "turn",
        state: {
          table: [
            ...gameState.table.slice(0, 4),
            { img: "🂠" }
          ],
          your_cards: gameState.player,
          opponent_cards: ["🂠", "🂠"]
        }
      })
      return
    }

    // RIVER
    if (gameState.round === 2) {
      gameState.round = 3

      socket.emit("update", {
        status: "river",
        state: {
          table: gameState.table,
          your_cards: gameState.player,
          opponent_cards: ["🂠", "🂠"]
        }
      })
      return
    }

    // SHOWDOWN (seulement ici Python est utile)
    if (gameState.round === 3) {
      gameState.round = 4

      execFile(
        "python",
        ["python/python_bridge.py", JSON.stringify(gameState)],
        (error, stdout, stderr) => {

          if (error) {
            console.error("Python error:", error)
            return
          }

          if (stderr) {
            console.error("Python stderr:", stderr)
          }

          console.log("RAW PYTHON:", stdout)

          let result = {}
          try {
            result = JSON.parse(stdout)
          } catch {
            console.error("Erreur parsing Python")
          }

          console.log("PARSED:", result)

          const winner =
            result?.state?.winner ||   // cas normal moteur complet
            result?.winner ||          // cas simplifié bridge
            "Égalité"
          
          const reason = result?.reason || "Main la plus forte"

          console.log("Winner Python:", winner)

          socket.emit("update", {
            status: "showdown",
            state: {
              table: gameState.table,
              player1_cards: gameState.enemy,
              player2_cards: gameState.player,
              winner: winner,
              reason: reason
            }
          })

          gameState = null
        }
      )
    }
  })

  socket.on("bet", (amount) => {
    if (!gameState) return

    amount = Number(amount) || 0

    if (amount <= 0 || amount > gameState.playerCurrency) return

    gameState.playerCurrency -= amount
    gameState.pot += amount
    gameState.currentBet = amount
    gameState.lastAction = "bet"

    let botAction = Math.random() < 0.5 ? "call" : "fold"

    if (botAction === "call") {
      gameState.enemyCurrency -= amount
      gameState.pot += amount
    }

    if (botAction === "fold") {
      socket.emit("update", {
        status: "fold",
        state: {
          table: gameState.table,
          winner: "Joueur",
          reason: "L'adversaire s'est couché",
          pot: gameState.pot
        }
      })

      gameState = null
      return
    }

    socket.emit("update", {
      status: "bet_placed",
      state: {
        table: gameState.table,
        your_cards: gameState.player,
        opponent_cards: ["🂠", "🂠"],
        pot: gameState.pot,
        your_currency: gameState.playerCurrency,
        opponent_currency: gameState.enemyCurrency
      }
    })
  })

  socket.on("call", () => {
    if (!gameState) return

    const amount = gameState.currentBet

    if (amount <= 0) return

    gameState.playerCurrency -= amount
    gameState.pot += amount

    socket.emit("update", {
      status: "call",
      state: {
        table: gameState.table,
        your_cards: gameState.player,
        opponent_cards: ["🂠", "🂠"],
        pot: gameState.pot,
        your_currency: gameState.playerCurrency,
        opponent_currency: gameState.enemyCurrency
      }
    })
  })

  socket.on("raise", (amount) => {
    if (!gameState) return

    amount = Number(amount) || 0

    if (amount <= gameState.currentBet) return

    const diff = amount - gameState.currentBet

    if (diff > gameState.playerCurrency) return

    gameState.playerCurrency -= diff
    gameState.pot += diff
    gameState.currentBet = amount
    gameState.lastAction = "raise"

    gameState.enemyCurrency -= amount
    gameState.pot += amount

    socket.emit("update", {
      status: "raise",
      state: {
        table: gameState.table,
        your_cards: gameState.player,
        opponent_cards: ["🂠", "🂠"],
        pot: gameState.pot,
        your_currency: gameState.playerCurrency,
        opponent_currency: gameState.enemyCurrency
      }
    })
  })

  socket.on("allin", () => {
    if (!gameState) return

    const amount = gameState.playerCurrency

    gameState.pot += amount
    gameState.playerCurrency = 0
    gameState.currentBet = amount

    // bot call auto
    gameState.enemyCurrency -= amount
    gameState.pot += amount

    socket.emit("update", {
      status: "allin",
      state: {
        table: gameState.table,
        your_cards: gameState.player,
        opponent_cards: ["🂠", "🂠"],
        pot: gameState.pot,
        your_currency: 0,
        opponent_currency: gameState.enemyCurrency
      }
    })
  })

  socket.on("fold", () => {
    if (!gameState) return

    socket.emit("update", {
      status: "player_folded",
      state: {
        table: [],
        player1_cards: [],
        player2_cards: [],
        winner: "Adversaire",
        reason: "Le joueur s'est couché"
      }
    })

    gameState = null
  })
})

server.listen(4001, () => {
  console.log("Serveur fonctionnel sur le port 4001")
})