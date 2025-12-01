import { useRef, useState, forwardRef, useImperativeHandle } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useGameStore } from '../store'
import { socket } from '../network/socket'
import * as THREE from 'three'

export const Weapon = forwardRef(({ position }, ref) => {
    const meshRef = useRef()
    const [recoil, setRecoil] = useState(0)
    const { ammo, decreaseAmmo, soundVolume } = useGameStore()
    const { scene } = useGLTF('/models/gun_of_leila_from_d_the_vampire_hunter_-_blood_l/scene.gltf')
    const { camera, scene: gameScene } = useThree()

    const playShootSound = () => {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        const oscillator = audioCtx.createOscillator()
        const gainNode = audioCtx.createGain()

        oscillator.type = 'square'
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5)

        gainNode.gain.setValueAtTime(0.5 * soundVolume, audioCtx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5)

        oscillator.connect(gainNode)
        gainNode.connect(audioCtx.destination)

        oscillator.start()
        oscillator.stop(audioCtx.currentTime + 0.5)
    }

    const playReloadSound = () => {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        const oscillator = audioCtx.createOscillator()
        const gainNode = audioCtx.createGain()

        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(400, audioCtx.currentTime)
        oscillator.frequency.linearRampToValueAtTime(600, audioCtx.currentTime + 0.2)
        oscillator.frequency.linearRampToValueAtTime(400, audioCtx.currentTime + 0.4)

        gainNode.gain.setValueAtTime(0.3 * soundVolume, audioCtx.currentTime)
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4)

        oscillator.connect(gainNode)
        gainNode.connect(audioCtx.destination)

        oscillator.start()
        oscillator.stop(audioCtx.currentTime + 0.4)
    }

    useImperativeHandle(ref, () => ({
        shoot: () => {
            if (ammo > 0) {
                decreaseAmmo()
                setRecoil(1)
                playShootSound()

                // Raycasting logic
                const raycaster = new THREE.Raycaster()
                raycaster.setFromCamera(new THREE.Vector2(0, 0), camera)

                const intersects = raycaster.intersectObjects(gameScene.children, true)

                for (const intersect of intersects) {
                    // Check if we hit a bot or player
                    // Traverse up to find the mesh with userData
                    let obj = intersect.object
                    while (obj) {
                        if (obj.userData && (obj.userData.type === 'bot' || obj.userData.type === 'player')) {
                            console.log('Hit target:', obj.userData.id)
                            socket.emit('shoot', { targetId: obj.userData.id, damage: 25 })
                            break
                        }
                        obj = obj.parent
                    }
                    // Stop at first hit
                    if (obj && obj.userData && (obj.userData.type === 'bot' || obj.userData.type === 'player')) break
                }
            }
        },
        reload: () => {
            playReloadSound()
        }
    }))

    // Simple recoil animation
    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, 0, delta * 10)
            if (recoil > 0) {
                meshRef.current.position.z = 0.2 // Kick back
                setRecoil(0)
            }
        }
    })

    // Expose shoot method? Or handle input here?
    // Better to handle input in Player or parent and call shoot, 
    // but for now let's just listen to click in Player and trigger this.

    return (
        <group position={position}>
            <group ref={meshRef} position={[0.5, -0.5, -0.8]} rotation={[0, Math.PI, 0]} scale={0.1}>
                <primitive object={scene} />
            </group>
        </group>
    )
})
