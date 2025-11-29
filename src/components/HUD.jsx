import { useGameStore } from '../game/store'

export function HUD() {
    const { health, ammo, maxAmmo } = useGameStore()

    return (
        <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            color: 'white',
            fontFamily: 'monospace',
            fontSize: '24px',
            pointerEvents: 'none',
            userSelect: 'none'
        }}>
            <div>HEALTH: {health}</div>
            <div>AMMO: {ammo} / {maxAmmo}</div>
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50vw',
                transform: 'translate(-50%, -50vh)',
                color: 'lime'
            }}>+</div>
        </div>
    )
}
