import * as THREE from 'three'
import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Image, MeshReflectorMaterial, Text, useCursor } from '@react-three/drei'
import { easing } from 'maath'
import getUuid from 'uuid-by-string'

const TAU = Math.PI * 2
const FRAME_ASPECT = 850 / 530
const FRAME_HEIGHT = 1.18
const FRAME_WIDTH = FRAME_HEIGHT * FRAME_ASPECT
const FRAME_DEPTH = 0.05
const CAROUSEL_RADIUS = 7.15
const DEFAULT_CAMERA = new THREE.Vector3(0, 1.7, 11.8)
const DEFAULT_LOOK = new THREE.Vector3(0, 1.15, 0)

function formatValue(value) {
  if (Array.isArray(value)) {
    return value.length ? value.join(', ') : 'N/A'
  }

  if (value === null || value === undefined || value === '') {
    return 'N/A'
  }

  return value
}

export default function App({ images }) {
  const [hoveredId, setHoveredId] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const highlightedImage = images.find((image) => image.id === hoveredId)
  const heroImage = selectedImage ?? highlightedImage ?? images[0]
  const isPaused = hoveredId !== null || selectedImage !== null
  const modalFacts = selectedImage
    ? [
        { label: 'Project ID', value: formatValue(selectedImage.projectId) },
        { label: 'Sector', value: formatValue(selectedImage.sector) },
        { label: 'MahaRERA', value: formatValue(selectedImage.maharera) },
        { label: 'Completion', value: formatValue(selectedImage.completionDate) },
        { label: 'Category', value: formatValue(selectedImage.category) },
        { label: 'Total Flats', value: formatValue(selectedImage.totalFlats) },
      ]
    : []

  useEffect(() => {
    if (!selectedImage) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedImage(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedImage])

  return (
    <div className="app-shell">
      <div className="gallery-overlay">
        <section className="gallery-hud">
          <p className="gallery-kicker">CIDCO Project Showcase</p>
          <h1 className="gallery-title">Circular Project Gallery</h1>
          <p className="gallery-copy">
            {heroImage
              ? `${heroImage.title}${heroImage.subtitle ? `, ${heroImage.subtitle}` : ''}`
              : 'Explore the project collection through a rotating circular gallery.'}
          </p>
          <p className="gallery-tip">Hover over a project frame to pause the carousel. Click any frame to open a larger preview.</p>
        </section>

        {selectedImage ? (
          <div className="gallery-modal-backdrop" onClick={() => setSelectedImage(null)}>
            <section className="gallery-modal" onClick={(event) => event.stopPropagation()}>
              <div className="gallery-modal-head">
                <div className="gallery-modal-heading">
                  <p className="gallery-modal-kicker">{selectedImage.subtitle ?? 'CIDCO Project'}</p>
                  <h2 className="gallery-modal-title">{selectedImage.title}</h2>
                  <div className="gallery-modal-chip-row">
                    <span className="gallery-modal-chip">Project #{formatValue(selectedImage.projectId)}</span>
                    <span className="gallery-modal-chip">{formatValue(selectedImage.category)}</span>
                    {selectedImage.annualIncome ? <span className="gallery-modal-chip">{selectedImage.annualIncome}</span> : null}
                  </div>
                </div>
                <button type="button" className="gallery-modal-close" onClick={() => setSelectedImage(null)} aria-label="Close preview">
                  Close
                </button>
              </div>

              <div className="gallery-modal-media">
                <img className="gallery-modal-image" src={selectedImage.url} alt={selectedImage.title} />
              </div>

              <div className="gallery-modal-body">
                <div className="gallery-modal-primary">
                  <div className="gallery-modal-facts">
                    {modalFacts.map((fact) => (
                      <article key={fact.label} className="gallery-fact-card">
                        <p className="gallery-fact-label">{fact.label}</p>
                        <p className="gallery-fact-value">{fact.value}</p>
                      </article>
                    ))}
                  </div>

                  {selectedImage.completionStatus ? (
                    <div className="gallery-modal-status">
                      <p className="gallery-modal-panel-label">Project Status</p>
                      <p>{selectedImage.completionStatus}</p>
                    </div>
                  ) : null}
                </div>

                {selectedImage.units?.length ? (
                  <div className="gallery-modal-section">
                    <div className="gallery-modal-section-head">
                      <p className="gallery-modal-panel-label">Unit Details</p>
                      <p className="gallery-modal-section-copy">Configuration data from the project record</p>
                    </div>

                    <div className="gallery-modal-units">
                      {selectedImage.units.map((unit) => (
                        <article key={`${selectedImage.id}-${unit.type}-${unit.reraCarpetArea}`} className="gallery-unit-card">
                          <h3 className="gallery-unit-title">{unit.type}</h3>
                          <p>RERA Carpet Area: {formatValue(unit.reraCarpetArea)}</p>
                          <p>Carpet Area: {formatValue(unit.carpetAreaSqft)} sq ft</p>
                          <p>Total Flats: {formatValue(unit.totalFlats)}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </section>
          </div>
        ) : null}
      </div>

      <Canvas dpr={[1, 1.5]} camera={{ fov: 50, position: DEFAULT_CAMERA.toArray() }}>
        <color attach="background" args={['#071019']} />
        <fog attach="fog" args={['#071019', 11, 28]} />
        <ambientLight intensity={0.7} />
        <spotLight position={[0, 10, 10]} angle={0.35} penumbra={0.65} intensity={48} distance={38} color="#fff1db" />
        <spotLight position={[-8, 6, 2]} angle={0.38} penumbra={0.7} intensity={18} distance={28} color="#8ab4ff" />
        <spotLight position={[8, 6, 2]} angle={0.38} penumbra={0.7} intensity={18} distance={28} color="#ffbe8d" />

        <SceneCamera />

        <group position={[0, -0.4, 0]}>
          <FloatingRing paused={isPaused} />
          <CircularFrames
            images={images}
            paused={isPaused}
            hoveredId={hoveredId}
            selectedId={selectedImage?.id ?? null}
            onHoverChange={setHoveredId}
            onSelect={setSelectedImage}
          />
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[90, 90]} />
            <MeshReflectorMaterial
              blur={[300, 120]}
              resolution={2048}
              mixBlur={1.1}
              mixStrength={70}
              roughness={1}
              depthScale={1.2}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.45}
              color="#05080d"
              metalness={0.32}
            />
          </mesh>
        </group>

        <Environment preset="city" />
      </Canvas>
    </div>
  )
}

function SceneCamera() {
  useFrame((state, dt) => {
    easing.damp3(state.camera.position, DEFAULT_CAMERA, 0.25, dt)
    state.camera.lookAt(DEFAULT_LOOK.x, DEFAULT_LOOK.y, DEFAULT_LOOK.z)
  })

  return null
}

function FloatingRing({ paused }) {
  const ring = useRef()

  useFrame((state, dt) => {
    if (paused) {
      return
    }

    easing.damp(ring.current.rotation, 'y', state.clock.elapsedTime * 0.12, 0.18, dt)
  })

  return (
    <group ref={ring} position={[0, 0.03, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[CAROUSEL_RADIUS, 0.05, 16, 160]} />
        <meshStandardMaterial color="#182635" emissive="#0d1622" roughness={0.68} metalness={0.42} />
      </mesh>
    
    </group>
  )
}

function CircularFrames({ images, paused, hoveredId, selectedId, onHoverChange, onSelect }) {
  const group = useRef()
  const step = images.length > 0 ? TAU / images.length : 0

  useFrame((state, dt) => {
    if (paused) {
      return
    }

    easing.damp(group.current.rotation, 'y', -state.clock.elapsedTime * 0.16, 0.22, dt)
  })

  return (
    <group ref={group}>
      {images.map((image, index) => (
        <Frame
          key={image.id ?? image.url}
          {...image}
          angle={step * index}
          isActive={image.id === hoveredId || image.id === selectedId}
          onHoverChange={onHoverChange}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}

function Frame({ id, title, subtitle, url, angle, isActive, onHoverChange, onSelect, ...projectData }) {
  const group = useRef()
  const frame = useRef()
  const [hovered, setHovered] = useState(false)
  const name = id ?? getUuid(url)
  const label = title ?? name.split('-').join(' ')
  const position = [Math.sin(angle) * CAROUSEL_RADIUS, 0.78, Math.cos(angle) * CAROUSEL_RADIUS]

  useCursor(hovered)

  useFrame((state, dt) => {
    const scale = isActive ? 1.1 : hovered ? 1.04 : 1

    easing.damp3(group.current.scale, [scale, scale, scale], 0.16, dt)

    if (hovered) {
      const hue = (state.clock.elapsedTime * 0.2 + angle / TAU) % 1
      frame.current.material.color.setHSL(hue, 0.9, 0.68)
      return
    }

    easing.dampC(frame.current.material.color, isActive ? '#ffd18b' : '#ffffff', 0.14, dt)
  })

  return (
    <group ref={group} position={position} rotation={[0, angle, 0]}>
      <mesh raycast={() => null} position={[0, FRAME_HEIGHT / 2, -0.22]}>
        <planeGeometry args={[FRAME_WIDTH + 0.5, FRAME_HEIGHT + 0.56]} />
        <meshStandardMaterial color="#121c27" roughness={0.96} metalness={0.06} />
      </mesh>

      <mesh
        name={name}
        position={[0, FRAME_HEIGHT / 2, 0]}
        scale={[FRAME_WIDTH, FRAME_HEIGHT, FRAME_DEPTH]}
        onClick={(event) => {
          event.stopPropagation()
          onSelect({ ...projectData, id: name, title: label, subtitle, url })
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
          onHoverChange(name)
        }}
        onPointerOut={() => {
          setHovered(false)
          onHoverChange((currentId) => (currentId === name ? null : currentId))
        }}>
        <boxGeometry />
        <meshStandardMaterial color="#151515" metalness={0.48} roughness={0.5} envMapIntensity={2} />
        <mesh ref={frame} raycast={() => null} position={[0, 0, 0.16]} scale={[0.96, 0.96, 0.76]}>
          <boxGeometry />
          <meshBasicMaterial toneMapped={false} fog={false} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
      </mesh>

      <Image
        raycast={() => null}
        renderOrder={2}
        position={[0, FRAME_HEIGHT / 2, FRAME_DEPTH / 2 + 0.05]}
        scale={[FRAME_WIDTH * 0.9, FRAME_HEIGHT * 0.9, 1]}
        url={url}
        transparent
      />

      <Text position={[0, -0.14, 0]} maxWidth={FRAME_WIDTH * 0.95} anchorX="center" anchorY="top" fontSize={0.09} color="#f4f7fb">
        {label}
      </Text>
      {subtitle ? (
        <Text position={[0, -0.34, 0]} fontSize={0.058} color="#8fa2b8">
          {subtitle}
        </Text>
      ) : null}
    </group>
  )
}
