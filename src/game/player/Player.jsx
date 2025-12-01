import { useRef, useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, useRapier, CapsuleCollider } from '@react-three/rapier'
import { useKeyboardControls } from '@react-three/drei'
import * as THREE from 'three'
import { Weapon } from '../weapons/Weapon'
import { socket } from '../network/socket'
import { useGameStore } from '../store'

const SPEED = 5
const SPRINT_SPEED = 10
const JUMP_FORCE = 4

export function Player() {
    const body = useRef()
    const weaponRef = useRef()
    const weaponGroupRef = useRef()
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
                    weaponRef.current?.reload()
                }
            }
        )
    }, [reload, subscribeKeys])

    // Subscribe to jump key
    useEffect(() => {
        return subscribeKeys(
            (state) => state.jump,
            (value) => {
                if (value && body.current) {
                    const translation = body.current.translation()
                    // Start ray from the center of the capsule
                    // Center is at translation.y (approx 0.9 when standing)
                    const rayOrigin = { x: translation.x, y: translation.y, z: translation.z }
                    const rayDir = { x: 0, y: -1, z: 0 }
                    const ray = new rapier.Ray(rayOrigin, rayDir)

                    // Cast ray downwards, length 1.1 (should hit ground at 0.9)
                    // We exclude our own body
                    const hit = world.castRay(ray, 1.5, true, null, null, body.current)

                    // Debug logs
                    console.log('Jump pressed')
                    console.log('Ray origin:', rayOrigin)
                    console.log('Hit:', hit)

                    // Ground check
                    // If standing on ground, distance should be approx 0.9 (half height)
                    // Allow some margin, so < 1.0 or 1.1
                    const grounded = hit && hit.timeOfImpact < 1.2

                    if (grounded) {
                        console.log('Jumping! TOI:', hit.timeOfImpact)
                        const velocity = body.current.linvel()
                        body.current.setLinvel({ x: velocity.x, y: JUMP_FORCE, z: velocity.z }, true)
                    } else {
                        console.log('Not grounded. Hit:', hit)
                    }
                }
            }
        )
    }, [subscribeKeys, world, rapier])

    useFrame((state, delta) => {
        if (!body.current) return

        const { forward, backward, left, right, sprint } = getKeys()

        const velocity = body.current.linvel()

        // Camera direction
        const frontVector = new THREE.Vector3(0, 0, 0)
        const sideVector = new THREE.Vector3(0, 0, 0)
        const direction = new THREE.Vector3(0, 0, 0)

        frontVector.set(0, 0, Number(backward) - Number(forward))
        sideVector.set(Number(left) - Number(right), 0, 0)

        const currentSpeed = sprint ? SPRINT_SPEED : SPEED

        direction
            .subVectors(frontVector, sideVector)
            .normalize()
            .multiplyScalar(currentSpeed)
            .applyEuler(camera.rotation)

        // Apply velocity
        body.current.setLinvel({ x: direction.x, y: velocity.y, z: direction.z }, true)

        // Sync camera to player with smoothing to reduce jitter
        // We target the eye position (y + 0.6 roughly, top of capsule is y+0.9)
        const translation = body.current.translation()
        const targetPos = new THREE.Vector3(translation.x, translation.y + 0.6, translation.z)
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

        // Sync weapon group to camera
        if (weaponGroupRef.current) {
            weaponGroupRef.current.position.copy(camera.position)
            weaponGroupRef.current.rotation.copy(camera.rotation)
        }
    })

    return (
        <>
            <RigidBody
                ref={body}
                colliders={false}
                lockRotations
                position={[0, 5, 0]}
                friction={0}
            >
                {/* CapsuleCollider args: [halfHeight, radius] */}
                {/* Height 1.8, Radius 0.5 -> halfHeight = (1.8 - 1.0) / 2 = 0.4 */}
                <CapsuleCollider args={[0.4, 0.5]} />
                {/* Hide local player mesh so it doesn't block camera */}
                {/* <mesh castShadow>
                    <capsuleGeometry args={[0.5, 1.8]} />
                    <meshStandardMaterial color="mediumpurple" />
                </mesh> */}
            </RigidBody>

            <group ref={weaponGroupRef}>
                <Weapon ref={weaponRef} />
            </group>
        </>
    )
}
