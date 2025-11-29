import { RigidBody } from '@react-three/rapier'
import { useGLTF } from '@react-three/drei'

export function Map() {
    const house = useGLTF('/models/abandoned_house/scene.gltf')
    const car = useGLTF('/models/old_rusty_car/scene.gltf')
    const barrels = useGLTF('/models/acid_barrel_pack/scene.gltf')

    return (
        <group>
            {/* Floor */}
            <RigidBody type="fixed" colliders="cuboid" friction={2}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                    <planeGeometry args={[100, 100]} />
                    <meshStandardMaterial color="#333" />
                </mesh>
            </RigidBody>

            {/* Building 1 (House) */}
            <RigidBody type="fixed" colliders="trimesh">
                <primitive object={house.scene} position={[-10, 0, -10]} scale={0.5} />
            </RigidBody>

            {/* Building 2 (Placeholder box for now, maybe duplicate house?) */}
            <RigidBody type="fixed" colliders="cuboid">
                <mesh position={[15, 8, -15]} castShadow receiveShadow>
                    <boxGeometry args={[12, 16, 12]} />
                    <meshStandardMaterial color="#666" />
                </mesh>
            </RigidBody>

            {/* Wall */}
            <RigidBody type="fixed" colliders="cuboid">
                <mesh position={[0, 2, -20]} castShadow receiveShadow>
                    <boxGeometry args={[20, 4, 1]} />
                    <meshStandardMaterial color="#444" />
                </mesh>
            </RigidBody>

            {/* Car */}
            <RigidBody type="fixed" colliders="hull" position={[5, 0, 5]} rotation={[0, Math.PI / 4, 0]}>
                <primitive object={car.scene} scale={0.01} />
            </RigidBody>

            {/* Barrels */}
            <RigidBody position={[-5, 0.5, 5]} colliders="hull">
                <primitive object={barrels.scene} scale={0.5} />
            </RigidBody>

        </group>
    )
}
