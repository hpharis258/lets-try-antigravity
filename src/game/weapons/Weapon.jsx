import { useRef, useState, forwardRef, useImperativeHandle } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useGameStore } from '../store'
import * as THREE from 'three'

export const Weapon = forwardRef(({ position }, ref) => {
    const meshRef = useRef()
    const [recoil, setRecoil] = useState(0)
    const { ammo, decreaseAmmo } = useGameStore()
    const { scene } = useGLTF('/models/gun_of_leila_from_d_the_vampire_hunter_-_blood_l/scene.gltf')

    useImperativeHandle(ref, () => ({
        shoot: () => {
            if (ammo > 0) {
                decreaseAmmo()
                setRecoil(1)
                console.log('Bang!')
            }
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
            <group ref={meshRef} position={[0.3, -0.4, -0.5]} rotation={[0, Math.PI, 0]} scale={0.05}>
                <primitive object={scene} />
            </group>
        </group>
    )
})
