import { Component, memo, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Html, Lightformer, PresentationControls } from '@react-three/drei';
import * as THREE from 'three';

import { HeroSceneFallback } from './HeroSceneFallback';

interface JarProps {
  color?: string;
  reducedMotion: boolean;
  scale?: number;
}

function Jar({ color = '#b8ec61', reducedMotion, scale = 1 }: JarProps) {
  const mesh = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!mesh.current) return;
    if (reducedMotion) {
      mesh.current.rotation.y = 0;
      return;
    }
    mesh.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.42) * 0.16;
  });

  return (
    <group ref={mesh} scale={scale} position={[0, 0.04, 0]}>
      {/* Main matte-clearcoat tub */}
      <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.82, 2.15, 72, 1, false]} />
        <meshPhysicalMaterial
          color="#171a16"
          metalness={0.46}
          roughness={0.26}
          clearcoat={0.85}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Shoulder collar ring */}
      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.87, 0.89, 0.07, 72]} />
        <meshStandardMaterial color="#1f241c" metalness={0.65} roughness={0.28} />
      </mesh>

      {/* Brushed metallic lid */}
      <mesh position={[0, 1.09, 0]} castShadow>
        <cylinderGeometry args={[0.9, 0.9, 0.25, 72]} />
        <meshStandardMaterial color="#272d23" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Top lid bevel accent */}
      <mesh position={[0, 1.22, 0]}>
        <cylinderGeometry args={[0.84, 0.9, 0.03, 72]} />
        <meshStandardMaterial color="#30382b" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Front label backing */}
      <mesh position={[0, -0.04, 0.832]}>
        <planeGeometry args={[1.38, 1.08]} />
        <meshStandardMaterial color={color} roughness={0.38} metalness={0.1} />
      </mesh>

      {/* Crisp typography decal */}
      <Html position={[0, -0.04, 0.846]} transform occlude distanceFactor={1.5} style={{ pointerEvents: 'none' }}>
        <div className="jar-label">
          <b>FORGE</b>
          <span>PERFORMANCE</span>
          <strong>
            WHEY
            <br />
            ISOLATE
          </strong>
          <small>PURE • LEAN • POWERFUL</small>
        </div>
      </Html>

      {/* Recessed base foot */}
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[0.8, 0.82, 0.08, 72]} />
        <meshStandardMaterial color="#0b0d0a" metalness={0.5} roughness={0.45} />
      </mesh>
    </group>
  );
}

class SceneErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function useHeroViewportPreferences() {
  const [prefs, setPrefs] = useState(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, reducedMotion: false };
    }
    return {
      isMobile: window.matchMedia('(max-width: 767px)').matches,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setPrefs({
        isMobile: mobileMq.matches,
        reducedMotion: motionMq.matches,
      });
    };
    mobileMq.addEventListener('change', update);
    motionMq.addEventListener('change', update);
    return () => {
      mobileMq.removeEventListener('change', update);
      motionMq.removeEventListener('change', update);
    };
  }, []);

  return prefs;
}

function HeroSceneInner() {
  const { isMobile, reducedMotion } = useHeroViewportPreferences();
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return <HeroSceneFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<HeroSceneFallback />}>
      <Canvas
        camera={{
          position: [0, 0.16, isMobile ? 6.1 : 5.75],
          fov: isMobile ? 34 : 33,
        }}
        dpr={isMobile ? [1, 1.3] : [1, 1.65]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          const handleLost = (event: Event) => {
            event.preventDefault();
            setContextLost(true);
          };
          gl.domElement.addEventListener('webglcontextlost', handleLost, false);
        }}
      >
        <ambientLight intensity={0.9} />
        <spotLight position={[4, 6, 5]} intensity={85} angle={0.42} penumbra={1} color="#d9ff9c" />
        <pointLight position={[-4, 1.5, 2.5]} intensity={30} color="#6e9c40" />
        <directionalLight position={[0, -3, 3]} intensity={0.65} color="#a9b59d" />

        <PresentationControls
          global={false}
          cursor
          rotation={[0, -0.12, 0]}
          polar={[-0.18, 0.18]}
          azimuth={[-0.55, 0.55]}
          config={{ mass: 2, tension: 180 }}
        >
          <Float
            speed={reducedMotion || isMobile ? 0 : 1.25}
            rotationIntensity={reducedMotion || isMobile ? 0 : 0.1}
            floatIntensity={reducedMotion ? 0 : isMobile ? 0.14 : 0.24}
          >
            <Jar reducedMotion={reducedMotion} scale={isMobile ? 0.88 : 0.94} />
          </Float>
        </PresentationControls>

        <ContactShadows position={[0, -1.62, 0]} opacity={0.42} scale={4.6} blur={2.6} />

        {/* Self-contained procedural studio reflection rig (zero external HDR fetch) */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.4} color="#f5ffe0" position={[3, 4, 4]} scale={[6, 4, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.4} color="#c7f36b" position={[-4, 2, 2]} scale={[4, 5, 1]} target={[0, 0, 0]} />
          <Lightformer form="ring" intensity={1.1} color="#d4dfd0" position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 8, 1]} />
          <Lightformer form="rect" intensity={0.9} color="#8fa37d" position={[0, -3, -4]} scale={[8, 3, 1]} target={[0, 0, 0]} />
        </Environment>
      </Canvas>
    </SceneErrorBoundary>
  );
}

const HeroScene = memo(HeroSceneInner);
export default HeroScene;
