import React, { useRef, useState, useMemo, useCallback, useEffect, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, useTexture } from '@react-three/drei';
import { cities, latLngToVector3, isDaytime } from '../../data/cities';
import type { CityData } from '../../data/cities';
import { useTheme } from '../../hooks/useTheme';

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

const GLOBE_COLORS = {
  light: {
    day: new THREE.Color('#50e3c2'),
    night: new THREE.Color('#4c8eff'),
    wireframe: new THREE.Color('#ffffff'),
    base: new THREE.Color('#17224d'),
    atmo: new THREE.Color('#38bdf8'),
    innerGlow: new THREE.Color('#1c2a5e'),
  },
  dark: {
    day: new THREE.Color('#50e3c2'),
    night: new THREE.Color('#0070f3'),
    wireframe: new THREE.Color('#ffffff'),
    base: new THREE.Color('#0a0e27'),
    atmo: new THREE.Color('#1a6fff'),
    innerGlow: new THREE.Color('#0f1b3d'),
  },
};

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
  const htmlRef = useRef<HTMLDivElement>(null!);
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

    // Smooth popup hiding based on sphere curvature
    if (htmlRef.current && meshRef.current) {
      const worldPos = new THREE.Vector3();
      meshRef.current.getWorldPosition(worldPos);
      const camPos = _state.camera.position;
      const dot = worldPos.normalize().dot(camPos.clone().normalize());
      
      // If dot is greater than -0.1, it is safely on the front side of the globe
      const visible = dot > -0.15;
      
      htmlRef.current.style.opacity = visible ? '1' : '0';
      htmlRef.current.style.pointerEvents = visible ? 'auto' : 'none';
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
      {(hovered || isSelected) && (
        <Html
          center
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <div
            ref={htmlRef}
            style={{
              transition: 'opacity 0.25s ease-in-out',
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
// Atmosphere — subtle edge glow
// ---------------------------------------------------------------------------

function Atmosphere({ theme }: { theme: 'light' | 'dark' }) {
  const colors = GLOBE_COLORS[theme];
  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        uniforms: {
          glowColor: { value: colors.atmo },
        },
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  // Update uniform when theme changes
  useEffect(() => {
    shaderMaterial.uniforms.glowColor.value = colors.atmo;
  }, [theme, colors.atmo, shaderMaterial]);

  return (
    <mesh scale={1.18}>
      <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
      <primitive object={shaderMaterial} attach="material" />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// GlobeSatellite — realistic satellite mode
// ---------------------------------------------------------------------------

function GlobeSatellite() {
  const [colorMap, bumpMap, waterMap, cloudsMap, nightMap] = useTexture([
    '/textures/earth-blue-marble.jpg',
    '/textures/earth-topology.png',
    '/textures/earth-water.png',
    '/textures/earth-clouds.png',
    '/textures/earth-night.jpg',
  ]);

  const geometry = useMemo(() => new THREE.SphereGeometry(GLOBE_RADIUS, 128, 128), []);
  const cloudsGeometry = useMemo(() => new THREE.SphereGeometry(GLOBE_RADIUS * 1.008, 128, 128), []);
  const cloudsRef = useRef<THREE.Mesh>(null!);

  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.015;
    }
  });

  const onBeforeCompile = useCallback((shader: any) => {
    // Custom shader injection for day/night blending and water roughness
    
    // 1. Invert water map for roughness (water is white in texture, but we want it smooth/low-roughness)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      float roughnessFactor = roughness;
      #ifdef USE_ROUGHNESSMAP
        vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
        // texelRoughness is ~1 for water, ~0 for land
        // We want water to be smooth (0.1) and land to be rough (0.9)
        roughnessFactor = mix(0.9, 0.1, texelRoughness.g);
      #endif
      `
    );

    // 2. Day/Night blending using emissive map
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #ifdef USE_EMISSIVEMAP
        vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
        // The main directional light is at 10, 10, 10 (defined in InteractiveGlobe)
        vec3 sunDir = normalize(vec3(10.0, 10.0, 10.0)); 
        // We must transform it into view space for dot product with vNormal
        sunDir = normalize((viewMatrix * vec4(sunDir, 0.0)).xyz);
        
        float sunLight = dot(vNormal, sunDir);
        
        // Night mix: 1.0 when sunLight < -0.1 (fully dark), 0.0 when sunLight > 0.1 (fully lit)
        float nightMix = smoothstep(0.1, -0.2, sunLight);
        
        // Blend emissive (city lights) only on the dark side, boosted for visibility
        totalEmissiveRadiance = emissiveColor.rgb * nightMix * 2.5;

        // Give a slight sunset/sunrise atmospheric tint along the terminator
        float terminator = smoothstep(-0.2, 0.2, sunLight) * smoothstep(0.2, -0.2, sunLight);
        totalEmissiveRadiance += vec3(0.8, 0.3, 0.1) * terminator * 0.5;
      #endif
      `
    );
  }, []);

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          map={colorMap}
          bumpMap={bumpMap}
          bumpScale={0.015}
          roughnessMap={waterMap}
          roughness={0.7}
          metalness={0.15}
          emissiveMap={nightMap}
          emissive={new THREE.Color(0xffffff)}
          emissiveIntensity={1.0}
          onBeforeCompile={onBeforeCompile}
        />
      </mesh>
      <mesh ref={cloudsRef} geometry={cloudsGeometry}>
        <meshStandardMaterial
          map={cloudsMap}
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// GlobeScene — orchestrates globe + cities + rotation
// ---------------------------------------------------------------------------

interface GlobeSceneProps {
  onCityClick: (city: CityData) => void;
  selectedCity: CityData | null;
}

function GlobeScene({ onCityClick, selectedCity, theme }: GlobeSceneProps & { theme: 'light' | 'dark' }) {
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

  // Update clear color on theme change
  // (Removed to keep canvas transparent for UniverseBackground)
  useEffect(() => {
    // No-op
  }, [theme, gl]);

  // Pre-compute city positions and day/night colors
  const colors = GLOBE_COLORS[theme];
  const cityData = useMemo(() => {
    // Level-of-detail: Only show top 300 cities by default to prevent visual clutter
    // and maintain 60fps performance with the expanded 3000+ city database.
    const topCities = cities.slice(0, 300);
    const visibleCities = [...topCities];

    // Always ensure the selected city is visible on the globe
    if (selectedCity && !topCities.some(c => c.id === selectedCity.id)) {
      visibleCities.push(selectedCity);
    }

    return visibleCities.map((city) => ({
      city,
      position: latLngToVector3(city.lat, city.lng, GLOBE_RADIUS * 1.005),
      color: isDaytime(city.timezone) ? colors.day : colors.night,
    }));
  }, [colors, selectedCity]);

  return (
    <>
      {/* Lighting for Satellite */}
      <ambientLight intensity={0.02} />
      <hemisphereLight args={['#ffffff', '#444444', 0.1]} />
      <directionalLight
        position={[10, 10, 10]}
        intensity={2.5}
        color="#ffffff"
        castShadow
      />

      {/* Controls */}
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.5}
        maxDistance={12}
        rotateSpeed={0.5}
      />

      {/* Globe group — auto-rotates */}
      <group ref={groupRef}>
        <Suspense fallback={null}>
          <GlobeSatellite />
        </Suspense>
        <Atmosphere theme={theme} />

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
  const { theme } = useTheme();

  // Determine optimal camera distance based on viewport aspect ratio
  // This ensures the globe is fully visible with 5-10% padding on both desktop (wide) and mobile (tall) displays.
  const initialZ = useMemo(() => {
    if (typeof window === 'undefined') return 6.5;
    
    // The container height is defined in HomePage.tsx as: h-[75vh] min-h-[600px] with pt-24 (96px) and pb-8 (32px).
    const canvasWidth = window.innerWidth;
    const canvasHeight = Math.max(600, window.innerHeight * 0.75) - 128; 
    const aspect = canvasWidth / canvasHeight;
    
    // Base distance of 6.5 provides ~10% vertical padding for the globe (radius 2 + atmosphere).
    // If portrait mode, we scale the Z distance inversely to the aspect ratio to prevent horizontal clipping.
    return Math.min(aspect < 1 ? 6.5 / aspect : 6.5, 12);
  }, []);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: 'transparent',
      }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, initialZ], fov: 45, near: 0.1, far: 100 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NoToneMapping;
        }}
      >
        <GlobeScene onCityClick={onCityClick} selectedCity={selectedCity} theme={theme} />
      </Canvas>
    </div>
  );
}
