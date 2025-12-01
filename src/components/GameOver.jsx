import { socket } from '../game/network/socket'

export function GameOver() {
    const handleRespawn = () => {
        socket.emit('requestRespawn')
    }

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(100, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            fontFamily: 'monospace',
            zIndex: 100
        }}>
            <h1 style={{ fontSize: '4rem', color: 'red', textShadow: '2px 2px black' }}>YOU DIED</h1>

            <button
                onClick={handleRespawn}
                style={{
                    padding: '15px 30px',
                    fontSize: '24px',
                    fontFamily: 'monospace',
                    cursor: 'pointer',
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    marginTop: '20px'
                }}
            >
                RESPAWN
            </button>
        </div>
    )
}
