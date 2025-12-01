import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
    cors: {
        origin: '*',
    },
})

// Serve static files from dist
const distPath = join(__dirname, '../dist')
app.use(express.static(distPath))

const players = {}
const bots = {}
const BOT_COUNT = 3
const BOT_SPEED = 0.1

// Initialize bots
for (let i = 0; i < BOT_COUNT; i++) {
    const id = `bot_${i}`
    bots[id] = {
        id,
        position: { x: Math.random() * 20 - 10, y: 1, z: Math.random() * 20 - 10 },
        rotation: { x: 0, y: 0, z: 0 },
        health: 100,
    }
}

// Game loop for bots
setInterval(() => {
    const playerIds = Object.keys(players)

    if (playerIds.length > 0) {
        Object.values(bots).forEach(bot => {
            // Find nearest player
            let nearestPlayer = null
            let minDist = Infinity

            playerIds.forEach(pid => {
                const p = players[pid]
                const dx = p.position.x - bot.position.x
                const dz = p.position.z - bot.position.z
                const dist = Math.sqrt(dx * dx + dz * dz)
                if (dist < minDist) {
                    minDist = dist
                    nearestPlayer = p
                }
            })

            if (nearestPlayer && minDist > 1) { // Stop if too close
                const dx = nearestPlayer.position.x - bot.position.x
                const dz = nearestPlayer.position.z - bot.position.z
                const angle = Math.atan2(dx, dz) // Correct angle for rotation?

                bot.position.x += Math.sin(angle) * BOT_SPEED
                bot.position.z += Math.cos(angle) * BOT_SPEED
                bot.rotation.y = angle
            }
        })

        io.emit('bots', bots)
    }
}, 50) // 20Hz

io.on('connection', (socket) => {
    console.log('Player connected:', socket.id)

    // Initialize player
    players[socket.id] = {
        id: socket.id,
        position: { x: 0, y: 5, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        health: 100,
    }

    // Send current players and bots to new player
    socket.emit('players', players)
    socket.emit('bots', bots)

    // Broadcast new player to others
    socket.broadcast.emit('playerJoined', players[socket.id])

    socket.on('move', (data) => {
        if (players[socket.id]) {
            players[socket.id].position = data.position
            players[socket.id].rotation = data.rotation
            socket.broadcast.emit('playerMoved', { id: socket.id, ...data })
        }
    })

    socket.on('shoot', ({ targetId, damage }) => {
        // Check bots
        if (bots[targetId]) {
            bots[targetId].health -= damage
            console.log(`Bot ${targetId} hit! Health: ${bots[targetId].health}`)

            if (bots[targetId].health <= 0) {
                delete bots[targetId]
                io.emit('botDied', targetId)

                // Respawn after 5 seconds
                setTimeout(() => {
                    const newId = `bot_${Date.now()}`
                    bots[newId] = {
                        id: newId,
                        position: { x: Math.random() * 20 - 10, y: 1, z: Math.random() * 20 - 10 },
                        rotation: { x: 0, y: 0, z: 0 },
                        health: 100,
                    }
                    io.emit('botSpawned', bots[newId])
                }, 5000)
            }
            io.emit('bots', bots)
        }

        // Check players
        if (players[targetId]) {
            players[targetId].health -= damage
            console.log(`Player ${targetId} hit! Health: ${players[targetId].health}`)

            // Notify player they were hit (could update HUD)
            io.to(targetId).emit('damageTaken', players[targetId].health)

            if (players[targetId].health <= 0) {
                // Handle player death
                players[targetId].health = 0
                io.to(targetId).emit('playerDied')
                io.emit('playerMoved', players[targetId]) // Update health for others
            }
        }
    })

    socket.on('requestRespawn', () => {
        if (players[socket.id]) {
            players[socket.id].health = 100
            players[socket.id].position = { x: 0, y: 5, z: 0 }
            io.emit('playerMoved', players[socket.id])
            socket.emit('playerRespawned', players[socket.id])
        }
    })

    socket.on('disconnect', () => {
        console.log('Player disconnected:', socket.id)
        delete players[socket.id]
        io.emit('playerLeft', socket.id)
    })
})

const PORT = process.env.PORT || 3000
httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
