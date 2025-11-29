import { Canvas } from '@react-three/fiber'
import { Sky, PointerLockControls, KeyboardControls } from '@react-three/drei'
import { Physics, RigidBody } from '@react-three/rapier'
import { Player } from './game/player/Player'
import { HUD } from './components/HUD'
import { NetworkManager } from './game/network/NetworkManager'
import { Map } from './game/world/Map'

const keyboardMap = [
  { name: 'forward', keys: ['ArrowUp', 'w', 'W'] },
  { name: 'backward', keys: ['ArrowDown', 's', 'S'] },
  { name: 'left', keys: ['ArrowLeft', 'a', 'A'] },
  { name: 'right', keys: ['ArrowRight', 'd', 'D'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'reload', keys: ['r', 'R'] },
]

function App() {
  return (
    <KeyboardControls map={keyboardMap}>
      <Canvas shadows camera={{ fov: 45 }}>
        <Sky sunPosition={[100, 20, 100]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} castShadow />

        <Physics gravity={[0, -9.81, 0]}>
          <Map />
          <Player />
        </Physics>

        <PointerLockControls />
      </Canvas>
      <HUD />
      <NetworkManager />
    </KeyboardControls>
  )
}

export default App
