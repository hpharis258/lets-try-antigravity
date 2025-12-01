import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../store'

export function Bots() {
    const bots = useGameStore((state) => state.bots)

    return (
        <>
            {Object.values(bots).map((bot) => (
                <Bot key={bot.id} bot={bot} />
            ))}
        </>
    )
}

function Bot({ bot }) {
    const ref = useRef()

    useFrame(() => {
        if (ref.current) {
            // Interpolate position for smoothness if needed, but direct update for now
            ref.current.position.set(bot.position.x, bot.position.y, bot.position.z)
            ref.current.rotation.set(0, bot.rotation.y, 0)
        }
    })

    return (
        <mesh ref={ref} castShadow userData={{ id: bot.id, type: 'bot' }}>
            <capsuleGeometry args={[0.5, 1.8]} />
            <meshStandardMaterial color="red" />
        </mesh>
    )
}
