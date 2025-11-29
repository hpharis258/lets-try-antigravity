import { useRef, useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, useRapier } from '@react-three/rapier'
import { useKeyboardControls } from '@react-three/drei'
import * as THREE from 'three'
import { Weapon } from '../weapons/Weapon'
import { socket } from '../network/socket'
import { useGameStore } from '../store'

const SPEED = 5
const JUMP_FORCE = 4

export function Player() {
    const body = useRef()
    const weaponRef = useRef()
    const lastUpdate = useRef(0)
    const { camera } = useThree()
    const { rapier, world } = useRapier()
    const [subscribeKeys, getKeys] = useKeyboardControls()
    const { reload } = useGameStore()

    useEffect(() => {
        const onMouseDown = () => {
            weaponRef.current?.shoot()
        }
        document.addEventListener('mousedown', onMouseDown)
        return () => document.removeEventListener('mousedown', onMouseDown)
    }, [])

    // Subscribe to reload key
    useEffect(() => {
        return subscribeKeys(
            (state) => state.reload,
            (value) => {
                if (value) {
                    console.log('Reloading...')
                    reload()
                }
            }
        )
    }, [reload, subscribeKeys])

    useFrame((state, delta) => {
        if (!body.current) return

        const { forward, backward, left, right, jump } = getKeys()

        const velocity = body.current.linvel()

        // Camera direction
        const frontVector = new THREE.Vector3(0, 0, 0)
        const sideVector = new THREE.Vector3(0, 0, 0)
        const direction = new THREE.Vector3(0, 0, 0)

        frontVector.set(0, 0, Number(backward) - Number(forward))
        sideVector.set(Number(left) - Number(right), 0, 0)

        direction
            .subVectors(frontVector, sideVector)
            .normalize()
            .multiplyScalar(SPEED)
            .applyEuler(camera.rotation)

        // Apply velocity
        body.current.setLinvel({ x: direction.x, y: velocity.y, z: direction.z }, true)

        // Ground check using Raycast
        const translation = body.current.translation()
        const rayOrigin = { x: translation.x, y: translation.y, z: translation.z }
        const rayDir = { x: 0, y: -1, z: 0 }
        const ray = new rapier.Ray(rayOrigin, rayDir)
        const hit = world.castRay(ray, 1.5, true) // Length slightly more than half height + offset? 
        // Capsule is height 1.8 (total? or cylinder part?). R3F capsule args are [radius, length]. 
        // Total height = length + 2*radius = 1.8 + 1 = 2.8? 
        // Wait, args=[0.5, 1.8]. Radius 0.5. Length 1.8. Total height = 1.8 + 0.5*2 = 2.8.
        // Center is at middle. Distance to bottom = 1.4.
        // Let's check args again. <capsuleGeometry args={[0.5, 1.8]} />
        // Three.js CapsuleGeometry: radius, length. Length is the height of the cylinder part.
        // Total height = length + 2 * radius = 1.8 + 1 = 2.8.
        // Half height = 1.4.

        const grounded = hit && hit.toi < 1.45

        // Jump
        if (jump && grounded) {
            body.current.setLinvel({ x: velocity.x, y: JUMP_FORCE, z: velocity.z }, true)
        }

        // Sync camera to player with smoothing to reduce jitter
        // We target the eye position (y + 1.0 roughly)
        const targetPos = new THREE.Vector3(translation.x, translation.y + 1.0, translation.z)
        camera.position.lerp(targetPos, 0.2) // Smooth follow

        // Emit position to server (throttled)
        const time = state.clock.getElapsedTime()
        if (socket.connected && time - lastUpdate.current > 0.05) {
            lastUpdate.current = time
            socket.emit('move', {
                position: translation,
                rotation: { x: camera.rotation.x, y: camera.rotation.y, z: camera.rotation.z }
            })
        }

        // Sync weapon
        if (weaponRef.current) {
            // Weapon logic handled by wrapper
        }
    })

    return (
        <>
            <RigidBody
                ref={body}
                colliders="cuboid"
                lockRotations
                position={[0, 5, 0]}
                friction={0}
            >
                <mesh castShadow>
                    <capsuleGeometry args={[0.5, 1.8]} />
                    <meshStandardMaterial color="mediumpurple" />
                </mesh>
            </RigidBody>

            {/* Weapon attached to camera via Portal or just following? 
                Let's use a simple trick: render it inside the camera object? 
                No, we can't modify camera children easily.
                Let's just use a group that follows camera.
            */}
            <group ref={(g) => {
                if (g) {
                    // Subscribe to camera updates
                    const update = () => {
                        g.position.copy(camera.position)
                        g.rotation.copy(camera.rotation)
                    }
                    // We can't easily subscribe to camera updates like this.
                    // But we can update in useFrame.
                }
            }}>
                {/* We need to update this group in useFrame */}
            </group>
            <WeaponWrapper camera={camera} weaponRef={weaponRef} />
        </>
    )
}

function WeaponWrapper({ camera, weaponRef }) {
    const group = useRef()
    useFrame(() => {
        if (group.current) {
            group.current.position.copy(camera.position)
            group.current.rotation.copy(camera.rotation)
        }
    })
    return (
        <group ref={group}>
            <Weapon ref={weaponRef} />
        </group>
    )
}
