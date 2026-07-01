import { useRef, useState, useMemo, useCallback, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { cities, latLngToVector3, isDaytime } from '../../data/cities';
import type { CityData } from '../../data/cities';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface InteractiveGlobeProps {
  onCityClick: (city: CityData) => void;
  is24Hour: boolean;
  selectedCity: CityData | null;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const GLOBE_RADIUS = 2;
const CITY_DOT_BASE = 0.028;
const CITY_DOT_HOVER = 0.045;
const DAY_COLOR = new THREE.Color('#50e3c2');
const NIGHT_COLOR = new THREE.Color('#0070f3');
const WIREFRAME_COLOR = new THREE.Color('rgba(255,255,255)');
const GLOBE_BASE = new THREE.Color('#0a0e27');
const ATMO_COLOR = new THREE.Color('#1a6fff');

// ---------------------------------------------------------------------------
// Atmosphere shader material
// ---------------------------------------------------------------------------

const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform vec3 glowColor;
  void main() {
    float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 4.0);
    gl_FragColor = vec4(glowColor, intensity * 0.55);
  }
`;

// ---------------------------------------------------------------------------
// CityMarker — individual interactive marker
// ---------------------------------------------------------------------------

interface CityMarkerProps {
  city: CityData;
  position: [number, number, number];
  color: THREE.Color;
  isSelected: boolean;
  onClick: (city: CityData) => void;
}

function CityMarker({ city, position, color, isSelected, onClick }: CityMarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  // Smooth scale animation
  const targetScale = useRef(1);
  const currentScale = useRef(1);

  useEffect(() => {
    targetScale.current = hovered ? CITY_DOT_HOVER / CITY_DOT_BASE : 1;
  }, [hovered]);

  useFrame((_state, delta) => {
    // Smooth interpolation for hover scale
    currentScale.current = THREE.MathUtils.lerp(
      currentScale.current,
      targetScale.current,
      1 - Math.pow(0.001, delta)
    );
    if (meshRef.current) {
      const s = currentScale.current;
      meshRef.current.scale.setScalar(s);
    }
    if (glowRef.current) {
      const s = currentScale.current;
      glowRef.current.scale.setScalar(s);
    }

    // Pulsing ring for selected city
    if (ringRef.current && isSelected) {
      const t = _state.clock.getElapsedTime();
      const pulse = 1 + Math.sin(t * 3) * 0.3;
      ringRef.current.scale.setScalar(pulse);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.4 + Math.sin(t * 3) * 0.3;
    }
  });

  const handlePointerOver = useCallback(
    (e: THREE.Event) => {
      (e as any).stopPropagation();
      setHovered(true);
      document.body.style.cursor = 'pointer';
    },
    []
  );

  const handlePointerOut = useCallback(() => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  }, []);

  const handleClick = useCallback(
    (e: THREE.Event) => {
      (e as any).stopPropagation();
      onClick(city);
    },
    [city, onClick]
  );

  const dotGeometry = useMemo(() => new THREE.SphereGeometry(CITY_DOT_BASE, 12, 12), []);

  return (
    <group position={position}>
      {/* Inner dot */}
      <mesh
        ref={meshRef}
        geometry={dotGeometry}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Glow sphere around dot */}
      <mesh ref={glowRef} geometry={dotGeometry} scale={2.2}>
        <meshBasicMaterial color={color} transparent opacity={0.15} depthWrite={false} />
      </mesh>

      {/* Selected ring */}
      {isSelected && (
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.055, 0.075, 32]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Hover label */}
      {hovered && (
        <Html
          center
          distanceFactor={6}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(3, 7, 18, 0.88)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(80, 227, 194, 0.25)',
              borderRadius: '8px',
              padding: '6px 12px',
              color: '#e2e8f0',
              fontSize: '12px',
              fontFamily:
                "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              fontWeight: 500,
              whiteSpace: 'nowrap',
              transform: 'translateY(-28px)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
              letterSpacing: '0.02em',
            }}
          >
            {city.name}
            <span
              style={{
                color: '#64748b',
                marginLeft: '6px',
                fontSize: '10px',
                fontWeight: 400,
              }}
            >
              {city.countryCode}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

// ---------------------------------------------------------------------------
// GlobeWireframe — the wireframe sphere
// ---------------------------------------------------------------------------

function GlobeWireframe() {
  const geometry = useMemo(() => new THREE.SphereGeometry(GLOBE_RADIUS, 48, 48), []);

  return (
    <group>
      {/* Solid dark base */}
      <mesh geometry={geometry}>
        <meshBasicMaterial color={GLOBE_BASE} transparent opacity={0.92} />
      </mesh>
      {/* Wireframe overlay */}
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color={WIREFRAME_COLOR}
          wireframe
          transparent
          opacity={0.06}
        />
      </mesh>
      {/* Subtle inner glow */}
      <mesh geometry={geometry} scale={0.998}>
        <meshBasicMaterial color="#0f1b3d" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Atmosphere — subtle edge glow
// ---------------------------------------------------------------------------

function Atmosphere() {
  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        uniforms: {
          glowColor: { value: ATMO_COLOR },
        },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  return (
    <mesh scale={1.18}>
      <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
      <primitive object={shaderMaterial} attach="material" />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// GlobeScene — orchestrates globe + cities + rotation
// ---------------------------------------------------------------------------

interface GlobeSceneProps {
  onCityClick: (city: CityData) => void;
  selectedCity: CityData | null;
}

function GlobeScene({ onCityClick, selectedCity }: GlobeSceneProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const controlsRef = useRef<any>(null!);
  const { gl } = useThree();

  // Auto-rotation
  const isInteracting = useRef(false);
  const interactionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useFrame((_state, delta) => {
    if (!isInteracting.current && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  const handleInteractionStart = useCallback(() => {
    isInteracting.current = true;
    if (interactionTimeout.current) {
      clearTimeout(interactionTimeout.current);
    }
  }, []);

  const handleInteractionEnd = useCallback(() => {
    if (interactionTimeout.current) {
      clearTimeout(interactionTimeout.current);
    }
    interactionTimeout.current = setTimeout(() => {
      isInteracting.current = false;
    }, 2000);
  }, []);

  // Attach interaction listeners to the canvas
  useEffect(() => {
    const domElement = gl.domElement;
    domElement.addEventListener('pointerdown', handleInteractionStart);
    domElement.addEventListener('pointerup', handleInteractionEnd);
    domElement.addEventListener('wheel', handleInteractionStart);
    domElement.addEventListener('wheel', handleInteractionEnd);
    return () => {
      domElement.removeEventListener('pointerdown', handleInteractionStart);
      domElement.removeEventListener('pointerup', handleInteractionEnd);
      domElement.removeEventListener('wheel', handleInteractionStart);
      domElement.removeEventListener('wheel', handleInteractionEnd);
      if (interactionTimeout.current) {
        clearTimeout(interactionTimeout.current);
      }
    };
  }, [gl, handleInteractionStart, handleInteractionEnd]);

  // Pre-compute city positions and day/night colors
  const cityData = useMemo(
    () =>
      cities.map((city) => ({
        city,
        position: latLngToVector3(city.lat, city.lng, GLOBE_RADIUS * 1.005),
        color: isDaytime(city.timezone) ? DAY_COLOR : NIGHT_COLOR,
      })),
    []
  );

  return (
    <>
      {/* Lighting — minimal for a mostly emissive scene */}
      <ambientLight intensity={0.15} />
      <pointLight position={[10, 10, 10]} intensity={0.3} color="#4488ff" />

      {/* Controls */}
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={3.2}
        maxDistance={7}
        rotateSpeed={0.5}
      />

      {/* Globe group — auto-rotates */}
      <group ref={groupRef}>
        <GlobeWireframe />
        <Atmosphere />

        {/* City markers */}
        {cityData.map(({ city, position, color }) => (
          <CityMarker
            key={city.id}
            city={city}
            position={position}
            color={color}
            isSelected={selectedCity?.id === city.id}
            onClick={onCityClick}
          />
        ))}
      </group>
    </>
  );
}

// ---------------------------------------------------------------------------
// InteractiveGlobe — default export, wraps Canvas
// ---------------------------------------------------------------------------

export default function InteractiveGlobe({
  onCityClick,
  is24Hour,
  selectedCity,
}: InteractiveGlobeProps) {
  return (
    <div
      style={{
        width: '100%',
        height: '550px',
        position: 'relative',
        background: '#030712',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    >
      {/* Subtle radial vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 50%, rgba(3,7,18,0.7) 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 100 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => {
          gl.setClearColor('#030712');
          gl.toneMapping = THREE.NoToneMapping;
        }}
      >
        <GlobeScene onCityClick={onCityClick} selectedCity={selectedCity} />
      </Canvas>
    </div>
  );
}
