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

io.on('connection', (socket) => {
    console.log('Player connected:', socket.id)

    // Initialize player
    players[socket.id] = {
        id: socket.id,
        position: { x: 0, y: 5, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
    }

    // Send current players to new player
    socket.emit('players', players)

    // Broadcast new player to others
    socket.broadcast.emit('playerJoined', players[socket.id])

    socket.on('move', (data) => {
        if (players[socket.id]) {
            players[socket.id].position = data.position
            players[socket.id].rotation = data.rotation
            socket.broadcast.emit('playerMoved', { id: socket.id, ...data })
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
