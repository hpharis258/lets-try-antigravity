import { useGameStore } from '../game/store'

export function Menu({ onClose }) {
    const { soundVolume, setSoundVolume } = useGameStore()

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            fontFamily: 'monospace',
            zIndex: 100
        }}>
            <h1>PAUSED</h1>

            <div style={{ margin: '20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <label style={{ marginBottom: '10px' }}>Sound Volume: {Math.round(soundVolume * 100)}%</label>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                    style={{ width: '200px', cursor: 'pointer' }}
                />
            </div>

            <button
                onClick={onClose}
                style={{
                    padding: '10px 20px',
                    fontSize: '18px',
                    fontFamily: 'monospace',
                    cursor: 'pointer',
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '4px'
                }}
            >
                RESUME
            </button>
            <p style={{ marginTop: '20px', fontSize: '14px', color: '#aaa' }}>Press 'Esc' to Resume</p>
        </div>
    )
}
