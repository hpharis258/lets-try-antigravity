import { Canvas } from '@react-three/fiber'
import { Sky, PointerLockControls, KeyboardControls } from '@react-three/drei'
import { Physics, RigidBody } from '@react-three/rapier'
import { Player } from './game/player/Player'
import { HUD } from './components/HUD'
import { Menu } from './components/Menu'
import { GameOver } from './components/GameOver'
import { NetworkManager } from './game/network/NetworkManager'
import { Map } from './game/world/Map'
import { Bots } from './game/world/Bots'

const keyboardMap = [
  { name: 'forward', keys: ['ArrowUp', 'w', 'W'] },
  { name: 'backward', keys: ['ArrowDown', 's', 'S'] },
  { name: 'left', keys: ['ArrowLeft', 'a', 'A'] },
  { name: 'right', keys: ['ArrowRight', 'd', 'D'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'reload', keys: ['r', 'R'] },
  { name: 'sprint', keys: ['Shift'] },
]

import { useState, useEffect } from 'react'
import { useGameStore } from './game/store'

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isDead = useGameStore((state) => state.isDead)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <KeyboardControls map={keyboardMap}>
      <Canvas shadows camera={{ fov: 45 }}>
        <Sky sunPosition={[100, 20, 100]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} castShadow />

        <Physics gravity={[0, -9.81, 0]}>
          <Map />
          <Bots />
          <Player />
        </Physics>

        {!isMenuOpen && !isDead && <PointerLockControls />}
        <NetworkManager />
      </Canvas>
      <HUD />
      {isMenuOpen && <Menu onClose={() => setIsMenuOpen(false)} />}
      {isDead && <GameOver />}
    </KeyboardControls>
  )
}

export default App
