
import { useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../store'
import { socket } from './socket'

export function NetworkManager() {
    const [players, setPlayers] = useState({})

    useEffect(() => {
        socket.connect()

        socket.on('connect', () => {
            console.log('Connected to server')
        })

        socket.on('players', (currentPlayers) => {
            setPlayers(currentPlayers)
        })

        socket.on('playerJoined', (player) => {
            setPlayers((prev) => ({ ...prev, [player.id]: player }))
        })

        socket.on('playerMoved', (data) => {
            setPlayers((prev) => {
                if (!prev[data.id]) return prev
                return {
                    ...prev,
                    [data.id]: { ...prev[data.id], position: data.position, rotation: data.rotation },
                }
            })
        })

        socket.on('playerLeft', (id) => {
            setPlayers((prev) => {
                const newPlayers = { ...prev }
                delete newPlayers[id]
                return newPlayers
            })
        })

        return () => {
            socket.disconnect()
            socket.off('connect')
            socket.off('players')
            socket.off('playerJoined')
            socket.off('playerMoved')
            socket.off('playerLeft')
        }
    }, [])

    return (
        <>
            {Object.values(players).map((player) => {
                if (player.id === socket.id) return null // Don't render self
                return (
                    <mesh key={player.id} position={[player.position.x, player.position.y, player.position.z]}>
                        <capsuleGeometry args={[0.5, 1.8]} />
                        <meshStandardMaterial color="red" />
                    </mesh>
                )
            })}
        </>
    )
}
