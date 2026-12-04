import { ContactShadows, OrbitControls } from "@react-three/drei";

import { Carousel } from "./Carousel";

import { useFrame } from "@react-three/fiber";
import { Depth, LayerMaterial, Noise } from "lamina";
import { useRef } from "react";
import * as THREE from "three";

const BG_SPEED = 0.3;

const Background = () => {
    const ref = useRef<THREE.Mesh>(null!);

    useFrame((_state, delta) => {
        const r = ref.current.rotation;
        r.x = r.y = r.z += delta * BG_SPEED;
    });

    return (
        <mesh scale={100} ref={ref}>
            <sphereGeometry args={[1, 64, 64]} />
            <LayerMaterial side={THREE.BackSide}>
                <Depth
                    colorA="#ff847c"
                    colorB="#2c373c"
                    alpha={1}
                    mode="normal"
                    near={130}
                    far={200}
                    origin={[100, 100, -100]}
                />
            </LayerMaterial>
        </mesh>
    );
};

export const Experience = () => {
    return (
        <>
            {/* Sin zoom ni paneo: así la rueda del mouse sigue haciendo scroll en la página */}
            <OrbitControls
                enableZoom={false}
                enablePan={false}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={Math.PI / 2.1}
            />

            <ambientLight intensity={0.9} />
            <directionalLight position={[0, 20, 20]} intensity={1} />

            <Carousel />
            <ContactShadows scale={30} opacity={0.32} />

            <Background />
        </>
    );
};