import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Eye, EyeOff, Pause, Play, Radio, RefreshCw, RotateCcw, Upload } from 'lucide-react'

const REGION_META = {
  frontal: {
    name: 'Frontal Lobe',
    channels: ['Fp1', 'Fp2', 'F3', 'F4', 'F7', 'F8', 'Fz'],
    colors: { anatomy: '#3b82f6', ad: '#eab308', ftd: '#f97316', cn: '#64748b' },
    notes: {
      anatomy: 'Executive control, planning, working memory, and decision-making.',
      ad: 'Elevated theta/alpha ratio and reduced relative alpha compared with CN.',
      ftd: 'Key locus for executive/behavioral disruption; prefrontal alpha/theta ratios help separate FTD from CN.',
      cn: 'Calm lower-amplitude baseline relative to dominant posterior eyes-closed alpha.',
    },
  },
  central: {
    name: 'Central (Sensorimotor) Cortex',
    channels: ['C3', 'C4', 'Cz'],
    colors: { anatomy: '#10b981', ad: '#94a3b8', ftd: '#94a3b8', cn: '#475569' },
    notes: {
      anatomy: 'Precentral motor and postcentral somatosensory strip between frontal and parietal lobes.',
      ad: 'Reflects diffuse slowing trends, though typically lower regional contrast than posterior lobes.',
      ftd: 'Overlaps heavily with AD and CN resting PSD profiles.',
      cn: 'Stable baseline sensorimotor rhythm organization.',
    },
  },
  temporal: {
    name: 'Temporal Lobe',
    channels: ['T3', 'T4', 'T5', 'T6'],
    colors: { anatomy: '#f59e0b', ad: '#f97316', ftd: '#dc2626', cn: '#64748b' },
    notes: {
      anatomy: 'Auditory processing, language networks, and medial temporal memory pathways.',
      ad: 'Early memory-network disruption paired with elevated lateral theta slowing.',
      ftd: 'Major frontotemporal focus; overlapping slowing with AD makes AD-vs-FTD the hardest boundary in ds004504.',
      cn: 'Preserved temporal spectral organization and inter-regional coupling.',
    },
  },
  parietal: {
    name: 'Parietal Lobe',
    channels: ['P3', 'P4', 'Pz'],
    colors: { anatomy: '#8b5cf6', ad: '#ea580c', ftd: '#60a5fa', cn: '#2dd4bf' },
    notes: {
      anatomy: 'Spatial attention, sensory integration, and posterior default-mode hub.',
      ad: 'Pronounced alpha attenuation and elevated slow-wave activity alongside occipital regions.',
      ftd: 'Moderate posterior spectral shift; less distinct on its own than fronto-temporal leads.',
      cn: 'Strong continuity of eyes-closed resting alpha extending forward from occipital cortex.',
    },
  },
  occipital: {
    name: 'Occipital Lobe',
    channels: ['O1', 'O2'],
    colors: { anatomy: '#ec4899', ad: '#dc2626', ftd: '#38bdf8', cn: '#14b8a6' },
    notes: {
      anatomy: 'Primary visual cortex and main generator of eyes-closed resting alpha (8–13 Hz).',
      ad: 'Strongest slowing contrast: marked loss of fast alpha/beta power and elevated theta/delta activity.',
      ftd: 'Lower alpha-to-beta power than healthy controls; frequently hard to separate from AD on PSD alone.',
      cn: 'Strongest posterior alpha dominance (classic healthy eyes-closed resting signature).',
    },
  },
  cerebellum: {
    name: 'Cerebellum',
    channels: [],
    colors: { anatomy: '#a8a29e', ad: '#52525b', ftd: '#52525b', cn: '#52525b' },
    notes: {
      anatomy: 'Motor coordination and timing (reference structure outside 10–20 scalp EEG coverage).',
      ad: 'Structural reference only; ds004504 models classify cortical 10–20 scalp EEG recordings.',
      ftd: 'Structural reference only; ds004504 models classify cortical 10–20 scalp EEG recordings.',
      cn: 'Structural reference only; ds004504 models classify cortical 10–20 scalp EEG recordings.',
    },
  },
  brainstem: {
    name: 'Brainstem (Pons & Medulla)',
    channels: [],
    colors: { anatomy: '#cbd5e1', ad: '#475569', ftd: '#475569', cn: '#475569' },
    notes: {
      anatomy: 'Subcortical relay and arousal nuclei (not directly recorded by scalp EEG).',
      ad: 'Cholinergic/arousal networks influence cortical rhythms indirectly; not directly measured on scalp.',
      ftd: 'Subcortical anatomical reference outside 10–20 electrode coverage.',
      cn: 'Maintains resting wakeful cortical arousal tone.',
    },
  },
}

const VIEW_MODES = [
  { id: 'anatomy', label: 'Lobe Anatomy' },
  { id: 'ad', label: 'AD Pattern' },
  { id: 'ftd', label: 'FTD Pattern' },
  { id: 'cn', label: 'CN Baseline' },
]

const MODE_LEGENDS = {
  anatomy: {
    title: '5 Mapped EEG Lobes',
    items: [
      { color: '#3b82f6', label: 'Frontal' },
      { color: '#10b981', label: 'Central' },
      { color: '#f59e0b', label: 'Temporal' },
      { color: '#8b5cf6', label: 'Parietal' },
      { color: '#ec4899', label: 'Occipital' },
    ],
  },
  ad: {
    title: 'Conceptual AD Slowing (vs. CN)',
    items: [
      { color: '#dc2626', label: 'Highest (Occ/Par)' },
      { color: '#f97316', label: 'Elevated (Temp)' },
      { color: '#eab308', label: 'Moderate (Front)' },
      { color: '#94a3b8', label: 'Reference' },
    ],
  },
  ftd: {
    title: 'Conceptual FTD Pattern (vs. CN)',
    items: [
      { color: '#dc2626', label: 'Temporal focus' },
      { color: '#f97316', label: 'Frontal focus' },
      { color: '#38bdf8', label: 'Posterior alpha drop' },
      { color: '#94a3b8', label: 'Overlap zone' },
    ],
  },
  cn: {
    title: 'Healthy Eyes-Closed Alpha',
    items: [
      { color: '#14b8a6', label: 'Strongest alpha (Occ)' },
      { color: '#2dd4bf', label: 'High alpha (Par)' },
      { color: '#64748b', label: 'Lower baseline' },
    ],
  },
}

// +Z = Anterior (Front), +Y = Superior (Top), +X = Patient Left (odd 10–20 electrodes)
const EEG_NODES = [
  { id: 'Fp1', dir: [0.34, 0.28, 0.90], region: 'frontal', label: 'Left Frontopolar' },
  { id: 'Fp2', dir: [-0.34, 0.28, 0.90], region: 'frontal', label: 'Right Frontopolar' },
  { id: 'F7', dir: [0.80, 0.18, 0.56], region: 'frontal', label: 'Left Lateral Frontal' },
  { id: 'F8', dir: [-0.80, 0.18, 0.56], region: 'frontal', label: 'Right Lateral Frontal' },
  { id: 'F3', dir: [0.54, 0.62, 0.56], region: 'frontal', label: 'Left Mid-Frontal' },
  { id: 'F4', dir: [-0.54, 0.62, 0.56], region: 'frontal', label: 'Right Mid-Frontal' },
  { id: 'Fz', dir: [0.0, 0.78, 0.62], region: 'frontal', label: 'Midline Frontal' },
  { id: 'T3', dir: [0.97, 0.04, 0.0], region: 'temporal', label: 'Left Mid-Temporal' },
  { id: 'T4', dir: [-0.97, 0.04, 0.0], region: 'temporal', label: 'Right Mid-Temporal' },
  { id: 'C3', dir: [0.68, 0.73, 0.0], region: 'central', label: 'Left Central' },
  { id: 'C4', dir: [-0.68, 0.73, 0.0], region: 'central', label: 'Right Central' },
  { id: 'Cz', dir: [0.0, 1.0, 0.0], region: 'central', label: 'Midline Central (Vertex)' },
  { id: 'T5', dir: [0.82, 0.10, -0.56], region: 'temporal', label: 'Left Posterior Temporal' },
  { id: 'T6', dir: [-0.82, 0.10, -0.56], region: 'temporal', label: 'Right Posterior Temporal' },
  { id: 'P3', dir: [0.54, 0.64, -0.54], region: 'parietal', label: 'Left Parietal' },
  { id: 'P4', dir: [-0.54, 0.64, -0.54], region: 'parietal', label: 'Right Parietal' },
  { id: 'Pz', dir: [0.0, 0.78, -0.62], region: 'parietal', label: 'Midline Parietal' },
  { id: 'O1', dir: [0.35, 0.24, -0.90], region: 'occipital', label: 'Left Occipital' },
  { id: 'O2', dir: [-0.35, 0.24, -0.90], region: 'occipital', label: 'Right Occipital' },
]

const ANATOMY_BASE = new THREE.Color('#e2dcd8')
const PATTERN_BASE = new THREE.Color('#d1d5db')
const _tmpColor = new THREE.Color()

const CORTEX_WORDS = /\b(gyrus|gyri|sulcus|sulci|lobe|pole|cortex|precuneus|cuneus|lingual|fusiform|insula|opercul|parahippocamp|cingulate|orbital)\b/i
const HIDE_WORDS =
  /\b(nerve|nerves|cranial|vagus|trigeminal|oculomotor|trochlear|abducens|facial|vestibulocochlear|glossopharyngeal|accessory|hypoglossal|olfactory|optic|chiasm|spinal|cord|plexus|root|roots|artery|arteries|vein|veins|sinus|sinuses|vessel|vessels|carotid|basilar|jugular|vertebral|choroid|ventricle|ventricles|aqueduct|cistern|dura|mening|arachnoid|pia|skull|bone|tract|tracts|fasciculus|lemniscus|radiation|commissure|fornix|callosum|capsule|striatum|caudate|putamen|pallidus|pallidum|thalamus|hypothalamus|amygdala|hippocampus|subthalamic|substantia|accumbens|nucleus|nuclei|pituitary|pineal|ganglion|ganglia|septum)\b/i

function getRegionHex(regionId, mode) {
  return REGION_META[regionId]?.colors[mode] || '#94a3b8'
}

function readNodeMetadata(mesh) {
  const parentData = mesh.parent?.userData || {}
  const selfData = mesh.userData || {}
  const label = selfData.bx_label || parentData.bx_label || mesh.name || mesh.parent?.name || ''
  const sideRaw = String(selfData.bx_side || parentData.bx_side || '').toLowerCase()
  const regionExtra = String(selfData.bx_region || parentData.bx_region || '').toLowerCase()

  // Subsystem key varies slightly across brainproject exports, so scan string values safely
  const allExtraStrings = Object.entries({ ...parentData, ...selfData })
    .filter(([k, v]) => typeof v === 'string' && !k.includes('source'))
    .map(([k, v]) => `${k}:${v}`.toLowerCase())
    .join(' ')

  return { label: String(label), sideRaw, regionExtra, allExtraStrings }
}

function detectLobeFromText(text, regionExtra = '') {
  const combined = `${text} ${regionExtra}`.toLowerCase()
  if (/cerebell|floccul|vermis|tonsilla/.test(combined)) return 'cerebellum'
  if (/brainstem|brain stem|pons|medulla|midbrain|mesencephal|peduncle/.test(combined)) return 'brainstem'
  // Check sensorimotor strip BEFORE frontal/parietal so pre/postcentral map to Central (C3/C4/Cz)
  if (/precentral|postcentral|paracentral|central sulcus|rolandic/.test(combined)) return 'central'
  if (regionExtra.includes('occipit') || /occipit|calcarine|cuneus|lingual/.test(combined)) return 'occipital'
  if (regionExtra.includes('tempor') || /temporal|heschl|fusiform|parahippocamp|entorhinal/.test(combined)) return 'temporal'
  if (regionExtra.includes('pariet') || /parietal|precuneus|supramarginal|angular/.test(combined)) return 'parietal'
  if (regionExtra.includes('front') || /frontal|orbital|rectus|broca|fronto|cingul|insula|olfactory|subcallos/.test(combined)) return 'frontal'
  return null
}

function classifyMeshKind(meta) {
  const { label, regionExtra, allExtraStrings } = meta
  const lower = `${label} ${regionExtra}`.toLowerCase()

  // 1) Explicit subsystem/extras check (covers itayinbarr/brainproject layers)
  if (/(cranial_nerves|arteries|veins|sinuses|vessels|tracts|ventricles|subcortical|nuclei|dura|meninges|skull)/.test(allExtraStrings)) {
    return { category: 'extra', namedRegion: null }
  }
  if (/subsystem:cerebellum|bx_region:cerebellum/.test(allExtraStrings) || /cerebell|vermis|floccul/.test(lower)) {
    return { category: 'cerebellum', namedRegion: 'cerebellum' }
  }
  if (/subsystem:brainstem|bx_region:brainstem/.test(allExtraStrings) || /brainstem|brain stem|pons|medulla|midbrain|mesencephal/.test(lower)) {
    return { category: 'brainstem', namedRegion: 'brainstem' }
  }

  // 2) Keep real cortical gyri/sulci even if names include words like "olfactory sulcus" or "parahippocampal gyrus"
  if (CORTEX_WORDS.test(label) && !/(nerve|artery|vein|sinus|tract|ventricle)/.test(label.toLowerCase())) {
    return { category: 'cortex', namedRegion: detectLobeFromText(label, regionExtra) }
  }

  // 3) Hide dangling nerves, vessels, deep tracts, ventricles, bone, and subcortical parts by default
  if (HIDE_WORDS.test(lower)) {
    return { category: 'extra', namedRegion: null }
  }

  // 4) Fallback for named lobes or single-mesh whole-brain GLBs
  const lobe = detectLobeFromText(label, regionExtra)
  if (lobe === 'cerebellum' || lobe === 'brainstem') return { category: lobe, namedRegion: lobe }
  return { category: 'cortex', namedRegion: lobe }
}

function prettifyLabel(rawLabel, sideRaw) {
  const clean = (rawLabel || '')
    .replace(/[_.-]+/g, ' ')
    .replace(/\b(L|R)\b/g, (m) => (m === 'L' ? 'Left' : 'Right'))
    .replace(/\s+/g, ' ')
    .trim()
  if (!clean) return ''
  if (/^(left|right)\b/i.test(clean)) return clean
  if (sideRaw === 'left') return `Left ${clean}`
  if (sideRaw === 'right') return `Right ${clean}`
  return clean
}

// Smooth Gaussian weights for single-mesh GLBs (zero sawtooth edges)
function computeRegionWeights(nx, ny, nz) {
  const g = (dx, dy, dz, sx, sy, sz) =>
    Math.exp(-((dx * dx) / (2 * sx * sx) + (dy * dy) / (2 * sy * sy) + (dz * dz) / (2 * sz * sz)))

  const w = {
    frontal: g(0, 0.25, 0.65, 1.35, 0.72, 0.42),
    central: g(0, 0.74, 0.04, 1.25, 0.46, 0.23),
    parietal: g(0, 0.56, -0.45, 1.25, 0.50, 0.30),
    occipital: g(0, 0.05, -0.84, 1.15, 0.52, 0.26),
    temporal: g(Math.max(0, Math.abs(nx) - 0.55), -0.18, 0.0, 0.42, 0.34, 0.46) * (Math.abs(nx) > 0.3 ? 1.15 : 0.05),
    cerebellum: g(0, -0.56, -0.50, 0.78, 0.30, 0.32),
    brainstem: g(0, -0.78, -0.16, 0.26, 0.32, 0.22),
  }

  let best = 'frontal'
  let maxW = -1
  let sum = 0
  Object.entries(w).forEach(([k, v]) => {
    sum += v
    if (v > maxW) {
      maxW = v
      best = k
    }
  })
  return { weights: w, dominant: best, total: sum || 1 }
}

function paintMeshes(records, mode, highlightRegionId, highlightMeshUuid) {
  const isAnatomy = mode === 'anatomy'
  const baseTissue = isAnatomy ? ANATOMY_BASE : PATTERN_BASE
  const tintStrength = isAnatomy ? 0.62 : 0.86

  records.forEach((rec) => {
    if (rec.category === 'extra') return

    if (rec.namedRegion) {
      const regHex = getRegionHex(rec.namedRegion, mode)
      const isExactMesh = highlightMeshUuid && highlightMeshUuid === rec.mesh.uuid
      const isSameRegion = highlightRegionId && rec.namedRegion === highlightRegionId

      _tmpColor.copy(baseTissue).lerp(new THREE.Color(regHex), tintStrength)
      if (isExactMesh) {
        _tmpColor.lerp(new THREE.Color('#ffffff'), 0.22)
        rec.mesh.material.emissive.set(regHex)
        rec.mesh.material.emissiveIntensity = 0.38
      } else if (isSameRegion) {
        rec.mesh.material.emissive.set(regHex)
        rec.mesh.material.emissiveIntensity = 0.22
      } else if (highlightRegionId) {
        _tmpColor.multiplyScalar(0.58)
        rec.mesh.material.emissive.set('#000000')
        rec.mesh.material.emissiveIntensity = 0
      } else {
        rec.mesh.material.emissive.set('#000000')
        rec.mesh.material.emissiveIntensity = 0
      }
      rec.mesh.material.color.copy(_tmpColor)
      return
    }

    // Unnamed / combined mesh: smooth per-vertex cortical blending
    const regionPalette = {}
    Object.keys(REGION_META).forEach((k) => {
      regionPalette[k] = new THREE.Color(getRegionHex(k, mode))
    })

    const colors = rec.colorAttr.array
    for (let i = 0; i < rec.domRegions.length; i++) {
      const dom = rec.domRegions[i]
      const blend = rec.weightTuples[i]

      let r = 0
      let g = 0
      let b = 0
      for (let j = 0; j < blend.length; j += 2) {
        const c = regionPalette[blend[j]]
        const weight = blend[j + 1]
        r += c.r * weight
        g += c.g * weight
        b += c.b * weight
      }

      const mix =
        highlightRegionId && dom === highlightRegionId
          ? 0.94
          : highlightRegionId
            ? tintStrength * 0.42
            : tintStrength
      const ao = rec.aoFactors[i]

      const off = i * 3
      colors[off] = (baseTissue.r * (1 - mix) + r * mix) * ao
      colors[off + 1] = (baseTissue.g * (1 - mix) + g * mix) * ao
      colors[off + 2] = (baseTissue.b * (1 - mix) + b * mix) * ao
    }
    rec.colorAttr.needsUpdate = true
    rec.mesh.material.color.set('#ffffff')
    rec.mesh.material.emissive.set('#000000')
    rec.mesh.material.emissiveIntensity = 0
  })
}

export default function Brain3DViewer() {
  const mountRef = useRef(null)
  const cameraRef = useRef(null)
  const controlsRef = useRef(null)
  const brainRootRef = useRef(null)
  const modelHolderRef = useRef(null)
  const electrodesGroupRef = useRef(null)
  const meshRecordsRef = useRef([])
  const electrodeMeshesRef = useRef([])
  const bboxRef = useRef({ hx: 1.25, hy: 1.1, hz: 1.5, cx: 0, cy: 0, cz: 0 })
  const loadControlRef = useRef(null)
  const modeRef = useRef('anatomy')
  const showElectrodesRef = useRef(true)
  const showExtrasRef = useRef(false)
  const pinnedRef = useRef(null)
  const hoveredRef = useRef(null)

  const [mode, setMode] = useState('anatomy')
  const [autoRotate, setAutoRotate] = useState(true)
  const [showElectrodes, setShowElectrodes] = useState(true)
  const [showExtras, setShowExtras] = useState(false)
  const [yawSteps, setYawSteps] = useState(0)
  const [tooltip, setTooltip] = useState(null)
  const [pinned, setPinned] = useState(null)
  const [activeRegionId, setActiveRegionId] = useState(null)
  const [loadState, setLoadState] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [modelStats, setModelStats] = useState({ core: 0, hidden: 0, named: false })

  const syncElectrodeColors = (currentMode, activeData) => {
    electrodeMeshesRef.current.forEach(({ marker, ring }) => {
      const regHex = getRegionHex(marker.userData.regionId, currentMode)
      const isLit =
        (activeData?.kind === 'electrode' && activeData.electrodeId === marker.userData.electrodeId) ||
        (pinnedRef.current?.kind === 'electrode' && pinnedRef.current.electrodeId === marker.userData.electrodeId)
      marker.scale.setScalar(isLit ? 1.55 : 1.0)
      marker.material.emissive.set(isLit ? '#facc15' : regHex)
      marker.material.emissiveIntensity = isLit ? 1.0 : 0.75
      ring.material.color.set(isLit ? '#facc15' : regHex)
      ring.material.opacity = isLit ? 0.95 : 0.75
    })
  }

  useEffect(() => {
    modeRef.current = mode
    if (meshRecordsRef.current.length) {
      const active = hoveredRef.current || pinnedRef.current
      paintMeshes(meshRecordsRef.current, mode, active?.regionId || null, active?.meshUuid || null)
      syncElectrodeColors(mode, active)
    }
  }, [mode])

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate
  }, [autoRotate])

  useEffect(() => {
    showElectrodesRef.current = showElectrodes
    if (electrodesGroupRef.current) electrodesGroupRef.current.visible = showElectrodes
  }, [showElectrodes])

  useEffect(() => {
    showExtrasRef.current = showExtras
    meshRecordsRef.current.forEach((rec) => {
      if (rec.category === 'extra') rec.mesh.visible = showExtras
    })
  }, [showExtras])

  useEffect(() => {
    pinnedRef.current = pinned
    if (meshRecordsRef.current.length) {
      const active = hoveredRef.current || pinned
      paintMeshes(meshRecordsRef.current, modeRef.current, active?.regionId || null, active?.meshUuid || null)
      syncElectrodeColors(modeRef.current, active)
    }
  }, [pinned])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setLoadState('error')
      setLoadError('WebGL is unavailable in this browser.')
      return
    }

    const width = container.clientWidth || 640
    const height = container.clientHeight || 440
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.02
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    // Soft studio IBL tuned down so lobe/heatmap colors stay rich (not washed-out beige)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    roomEnv.dispose()
    pmrem.dispose()

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 100)
    camera.position.set(3.9, 1.25, 3.6)
    cameraRef.current = camera

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = 2.0
    controls.maxDistance = 9.0
    controls.autoRotate = true
    controls.autoRotateSpeed = 0.65
    controlsRef.current = controls

    scene.add(new THREE.HemisphereLight('#f8fafc', '#0f172a', 0.48))

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.25)
    keyLight.position.set(4, 6, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#bae6fd', 0.55)
    rimLight.position.set(-5, 2, -4)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight('#cbd5e1', 0.32)
    fillLight.position.set(0, -4, 3)
    scene.add(fillLight)

    const brainRoot = new THREE.Group()
    const modelHolder = new THREE.Group()
    const electrodesGroup = new THREE.Group()
    electrodesGroup.visible = showElectrodesRef.current
    brainRoot.add(modelHolder)
    brainRoot.add(electrodesGroup)
    scene.add(brainRoot)

    brainRootRef.current = brainRoot
    modelHolderRef.current = modelHolder
    electrodesGroupRef.current = electrodesGroup

    const gltfLoader = new GLTFLoader()
    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath('/draco/')
    gltfLoader.setDRACOLoader(dracoLoader)

    const electrodeGeo = new THREE.SphereGeometry(0.042, 18, 18)
    const electrodeRingGeo = new THREE.RingGeometry(0.056, 0.082, 24)
    let pickableCore = []
    let pickableElectrodes = []

    const clearPreviousModel = () => {
      meshRecordsRef.current.forEach((r) => {
        r.mesh.geometry?.dispose()
        r.mesh.material?.dispose()
      })
      meshRecordsRef.current = []
      pickableCore = []
      modelHolder.clear()

      electrodeMeshesRef.current.forEach(({ marker, ring }) => {
        marker.material?.dispose()
        ring.material?.dispose()
      })
      electrodeMeshesRef.current = []
      pickableElectrodes = []
      electrodesGroup.clear()
    }

    const rebuildElectrodes = (cortexMeshes, cortexBox) => {
      electrodeMeshesRef.current.forEach(({ marker, ring }) => {
        marker.material?.dispose()
        ring.material?.dispose()
      })
      electrodeMeshesRef.current = []
      pickableElectrodes = []
      electrodesGroup.clear()

      const targets = cortexMeshes.length ? cortexMeshes : pickableCore
      const center = cortexBox.getCenter(new THREE.Vector3())
      const size = cortexBox.getSize(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z) || 3.0
      const ray = new THREE.Raycaster()

      const castPoint = (origin, target) => {
        const inward = target.clone().sub(origin).normalize()
        ray.set(origin, inward)
        const hits = ray.intersectObjects(targets, false)
        return hits[0] || null
      }

      EEG_NODES.forEach((node) => {
        const dir = new THREE.Vector3(node.dir[0], node.dir[1], node.dir[2]).normalize()
        const origin = center.clone().addScaledVector(dir, maxDim * 2.2)

        let pos
        let normal

        // Midline electrodes (Fz, Cz, Pz): bridge slightly left/right so pins sit atop the fissure rim
        if (node.dir[0] === 0) {
          const hitL = castPoint(origin.clone().add(new THREE.Vector3(0.09, 0, 0)), center)
          const hitR = castPoint(origin.clone().add(new THREE.Vector3(-0.09, 0, 0)), center)
          if (hitL && hitR) {
            pos = hitL.point.clone().add(hitR.point).multiplyScalar(0.5)
            normal = dir.clone()
            pos.addScaledVector(normal, 0.032)
          }
        }

        if (!pos) {
          const hit = castPoint(origin, center)
          if (hit) {
            pos = hit.point.clone()
            normal = hit.face?.normal
              ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize()
              : dir.clone()
            pos.addScaledVector(normal, 0.025)
          } else {
            pos = new THREE.Vector3(
              center.x + dir.x * size.x * 0.52,
              center.y + dir.y * size.y * 0.52,
              center.z + dir.z * size.z * 0.52,
            )
            normal = dir.clone()
          }
        }

        const regHex = getRegionHex(node.region, modeRef.current)
        const pinMat = new THREE.MeshStandardMaterial({
          color: '#f8fafc',
          emissive: regHex,
          emissiveIntensity: 0.75,
          roughness: 0.22,
          metalness: 0.55,
        })
        const ringMat = new THREE.MeshBasicMaterial({
          color: regHex,
          transparent: true,
          opacity: 0.75,
          side: THREE.DoubleSide,
        })

        const marker = new THREE.Mesh(electrodeGeo, pinMat)
        marker.position.copy(pos)
        marker.userData = {
          kind: 'electrode',
          electrodeId: node.id,
          regionId: node.region,
          name: `${node.id} — ${node.label}`,
        }
        electrodesGroup.add(marker)

        const ring = new THREE.Mesh(electrodeRingGeo, ringMat)
        ring.position.copy(pos)
        ring.lookAt(pos.clone().add(normal))
        electrodesGroup.add(ring)

        electrodeMeshesRef.current.push({ marker, ring })
        pickableElectrodes.push(marker)
      })
    }

    const indexAndPaintModel = (loadedScene, extraYaw = 0) => {
      clearPreviousModel()

      const wrapper = new THREE.Group()
      wrapper.add(loadedScene)
      modelHolder.add(wrapper)
      wrapper.updateMatrixWorld(true)

      // Pass 1: classify every mesh using glTF extras (before overwriting userData)
      const candidates = []
      wrapper.traverse((child) => {
        if (!child.isMesh || !child.geometry) return
        const meta = readNodeMetadata(child)
        const { category, namedRegion } = classifyMeshKind(meta)
        const box = new THREE.Box3().setFromObject(child)
        const size = box.getSize(new THREE.Vector3())
        candidates.push({
          child,
          meta,
          category,
          namedRegion,
          box,
          volume: size.x * size.y * size.z,
        })
      })

      // Fall back to whole-scene if every mesh got flagged extra (e.g. generic single-mesh GLB)
      let coreCandidates = candidates.filter((c) => c.category !== 'extra')
      if (coreCandidates.length === 0) {
        candidates.forEach((c) => {
          c.category = 'cortex'
        })
        coreCandidates = candidates
      }

      // Spatial outlier guard: build seed box from largest cortical meshes so stray untagged nerves never shrink framing
      const cortexOnlySeeds = coreCandidates
        .filter((c) => c.category === 'cortex')
        .sort((a, b) => b.volume - a.volume)
      const seedSlice = cortexOnlySeeds.length ? cortexOnlySeeds.slice(0, Math.max(1, Math.ceil(cortexOnlySeeds.length * 0.6))) : coreCandidates
      const seedBox = new THREE.Box3()
      seedSlice.forEach((c) => seedBox.union(c.box))
      const seedSize = seedBox.getSize(new THREE.Vector3())
      const seedCenter = seedBox.getCenter(new THREE.Vector3())
      const minAllowedY = seedBox.min.y - seedSize.y * 0.55

      candidates.forEach((c) => {
        if (c.category === 'extra') return
        const cCenter = c.box.getCenter(new THREE.Vector3())
        if (
          coreCandidates.length > 5 &&
          (c.box.min.y < minAllowedY || cCenter.distanceTo(seedCenter) > seedSize.length() * 1.15)
        ) {
          c.category = 'extra'
          c.namedRegion = null
        }
      })

      const finalCore = candidates.filter((c) => c.category !== 'extra')
      const coreBoxPre = new THREE.Box3()
      finalCore.forEach((c) => coreBoxPre.union(c.box))
      const coreSizePre = coreBoxPre.getSize(new THREE.Vector3())

      // Auto-orient longest horizontal axis along +Z (Anterior–Posterior)
      const autoYaw = coreSizePre.x > coreSizePre.z * 1.08 ? Math.PI / 2 : 0
      wrapper.rotation.y = autoYaw + extraYaw
      wrapper.updateMatrixWorld(true)

      const coreBoxRot = new THREE.Box3()
      finalCore.forEach((c) => coreBoxRot.union(new THREE.Box3().setFromObject(c.child)))
      const coreSizeRot = coreBoxRot.getSize(new THREE.Vector3())
      const coreCenterRot = coreBoxRot.getCenter(new THREE.Vector3())
      const maxDim = Math.max(coreSizeRot.x, coreSizeRot.y, coreSizeRot.z) || 1
      const scale = 3.15 / maxDim

      wrapper.scale.setScalar(scale)
      wrapper.position.set(
        -coreCenterRot.x * scale,
        -coreCenterRot.y * scale,
        -coreCenterRot.z * scale,
      )
      wrapper.updateMatrixWorld(true)

      // Compute scaled Cortex bounding box strictly for 19 EEG raycasting & lobe fallback mapping
      const cortexBox = new THREE.Box3()
      finalCore
        .filter((c) => c.category === 'cortex')
        .forEach((c) => cortexBox.union(new THREE.Box3().setFromObject(c.child)))
      if (cortexBox.isEmpty()) {
        finalCore.forEach((c) => cortexBox.union(new THREE.Box3().setFromObject(c.child)))
      }
      const cSize = cortexBox.getSize(new THREE.Vector3())
      const cCenter = cortexBox.getCenter(new THREE.Vector3())
      bboxRef.current = {
        hx: cSize.x / 2 || 1.2,
        hy: cSize.y / 2 || 1.1,
        hz: cSize.z / 2 || 1.5,
        cx: cCenter.x,
        cy: cCenter.y,
        cz: cCenter.z,
      }

      const records = []
      const cortexMeshes = []
      const vTmp = new THREE.Vector3()
      let namedCount = 0
      let hiddenCount = 0

      candidates.forEach(({ child, meta, category, namedRegion }) => {
        const geo = child.geometry.clone()
        if (!geo.attributes.normal) geo.computeVertexNormals()
        child.geometry = geo

        if (category === 'extra') {
          hiddenCount++
          child.visible = showExtrasRef.current
          child.material = new THREE.MeshStandardMaterial({
            color: '#94a3b8',
            transparent: true,
            opacity: 0.35,
            roughness: 0.6,
          })
          records.push({ mesh: child, category: 'extra', namedRegion: null })
          return
        }

        if (namedRegion) namedCount++

        const posAttr = geo.attributes.position
        const vCount = posAttr.count
        let colorAttr = null
        let domRegions = null
        let weightTuples = null
        let aoFactors = null

        if (!namedRegion) {
          colorAttr = new THREE.BufferAttribute(new Float32Array(vCount * 3), 3)
          domRegions = new Array(vCount)
          weightTuples = new Array(vCount)
          aoFactors = new Float32Array(vCount)

          const radii = new Float32Array(vCount)
          let rMin = Infinity
          let rMax = -Infinity
          const { hx, hy, hz, cx, cy, cz } = bboxRef.current
          for (let i = 0; i < vCount; i++) {
            vTmp.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld)
            const rn = Math.hypot((vTmp.x - cx) / hx, (vTmp.y - cy) / hy, (vTmp.z - cz) / hz)
            radii[i] = rn
            if (rn < rMin) rMin = rn
            if (rn > rMax) rMax = rn
          }
          const rSpan = Math.max(rMax - rMin, 1e-4)

          for (let i = 0; i < vCount; i++) {
            vTmp.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld)
            const nx = (vTmp.x - cx) / hx
            const ny = (vTmp.y - cy) / hy
            const nz = (vTmp.z - cz) / hz
            const { weights, dominant, total } = computeRegionWeights(nx, ny, nz)
            domRegions[i] = dominant
            const tuple = []
            Object.entries(weights).forEach(([k, val]) => {
              if (val > 0.001) tuple.push(k, val / total)
            })
            weightTuples[i] = tuple
            const t = Math.min(1, Math.max(0, (radii[i] - rMin) / rSpan))
            aoFactors[i] = 0.65 + 0.38 * Math.pow(t, 0.65)
          }
          geo.setAttribute('color', colorAttr)
        }

        const mat = new THREE.MeshPhysicalMaterial({
          vertexColors: !namedRegion,
          color: namedRegion ? getRegionHex(namedRegion, modeRef.current) : '#ffffff',
          roughness: category === 'brainstem' ? 0.56 : 0.48,
          metalness: 0.02,
          clearcoat: 0.16,
          clearcoatRoughness: 0.42,
          envMapIntensity: 0.62,
        })
        child.material = mat
        child.visible = true
        child.userData = {
          kind: 'brain',
          namedRegion,
          meshLabel: prettifyLabel(meta.label, meta.sideRaw),
        }

        records.push({
          mesh: child,
          category,
          namedRegion,
          colorAttr,
          domRegions,
          weightTuples,
          aoFactors,
        })
        pickableCore.push(child)
        if (category === 'cortex') cortexMeshes.push(child)
      })

      meshRecordsRef.current = records
      paintMeshes(records, modeRef.current, null, null)
      rebuildElectrodes(cortexMeshes, cortexBox)
      setModelStats({ core: pickableCore.length, hidden: hiddenCount, named: namedCount >= 3 })
      setLoadState('ready')
      setLoadError('')
    }

    const loadFromUrl = (url, extraYaw = 0) => {
      setLoadState('loading')
      setLoadError('')
      gltfLoader.load(
        url,
        (gltf) => {
          brainRoot.userData.rawScene = gltf.scene
          indexAndPaintModel(gltf.scene.clone(true), extraYaw)
        },
        undefined,
        () => {
          setLoadState('missing')
        },
      )
    }

    loadControlRef.current = {
      loadUrl: loadFromUrl,
      reorient: (nextYawSteps) => {
        if (!brainRoot.userData.rawScene) return
        indexAndPaintModel(brainRoot.userData.rawScene.clone(true), (nextYawSteps * Math.PI) / 2)
      },
    }

    loadFromUrl('/models/brain.glb', 0)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downPos = { x: 0, y: 0 }

    const resolveHitInfo = (hit) => {
      const mesh = hit.object
      if (mesh.userData.kind === 'electrode') return mesh.userData
      if (mesh.userData.namedRegion) {
        const regId = mesh.userData.namedRegion
        return {
          kind: 'region',
          regionId: regId,
          meshUuid: mesh.uuid,
          name: mesh.userData.meshLabel || REGION_META[regId].name,
        }
      }

      const localPt = brainRoot.worldToLocal(hit.point.clone())
      const { hx, hy, hz, cx, cy, cz } = bboxRef.current
      const { dominant } = computeRegionWeights(
        (localPt.x - cx) / hx,
        (localPt.y - cy) / hy,
        (localPt.z - cz) / hz,
      )
      const isMid = dominant === 'brainstem' || Math.abs(localPt.x - cx) < 0.08
      const hemi = isMid ? '' : localPt.x > cx ? 'Left ' : 'Right '
      return {
        kind: 'region',
        regionId: dominant,
        meshUuid: null,
        name: `${hemi}${REGION_META[dominant].name}`,
      }
    }

    const intersectAt = (event) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const targets = showElectrodesRef.current
        ? [...pickableElectrodes, ...pickableCore]
        : pickableCore
      if (!targets.length) return { hit: null, rect }
      const hits = raycaster.intersectObjects(targets, false)
      return { hit: hits[0] || null, rect }
    }

    const handlePointerMove = (event) => {
      const { hit, rect } = intersectAt(event)
      if (!hit) {
        hoveredRef.current = null
        renderer.domElement.style.cursor = 'grab'
        setTooltip(null)
        setActiveRegionId(pinnedRef.current?.regionId || null)
        syncElectrodeColors(modeRef.current, pinnedRef.current)
        if (meshRecordsRef.current.length) {
          paintMeshes(
            meshRecordsRef.current,
            modeRef.current,
            pinnedRef.current?.regionId || null,
            pinnedRef.current?.meshUuid || null,
          )
        }
        return
      }

      const data = resolveHitInfo(hit)
      hoveredRef.current = data
      renderer.domElement.style.cursor = 'pointer'
      const x = Math.min(Math.max(12, event.clientX - rect.left + 14), rect.width - 240)
      const y = Math.min(Math.max(12, event.clientY - rect.top - 10), rect.height - 96)
      setTooltip({ ...data, x, y })
      setActiveRegionId(data.regionId)
      syncElectrodeColors(modeRef.current, data)
      if (meshRecordsRef.current.length) {
        paintMeshes(meshRecordsRef.current, modeRef.current, data.regionId, data.meshUuid)
      }
    }

    const handlePointerLeave = () => {
      hoveredRef.current = null
      setTooltip(null)
      setActiveRegionId(pinnedRef.current?.regionId || null)
      syncElectrodeColors(modeRef.current, pinnedRef.current)
      if (meshRecordsRef.current.length) {
        paintMeshes(
          meshRecordsRef.current,
          modeRef.current,
          pinnedRef.current?.regionId || null,
          pinnedRef.current?.meshUuid || null,
        )
      }
    }

    const handlePointerDown = (event) => {
      downPos = { x: event.clientX, y: event.clientY }
    }

    const handlePointerUp = (event) => {
      if (Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y) > 5) return
      const { hit } = intersectAt(event)
      const next = hit ? resolveHitInfo(hit) : null
      pinnedRef.current = next
      setPinned(next)
      setActiveRegionId(next?.regionId || null)
      syncElectrodeColors(modeRef.current, hoveredRef.current || next)
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    renderer.domElement.addEventListener('pointerup', handlePointerUp)

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      if (!w || !h) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave)
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      renderer.domElement.removeEventListener('pointerup', handlePointerUp)
      clearPreviousModel()
      electrodeGeo.dispose()
      electrodeRingGeo.dispose()
      envTarget.dispose()
      dracoLoader.dispose()
      controls.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement)
    }
  }, [])

  const handleLocalFile = (event) => {
    const file = event.target.files?.[0]
    if (!file || !loadControlRef.current) return
    loadControlRef.current.loadUrl(URL.createObjectURL(file), (yawSteps * Math.PI) / 2)
  }

  const rotateOrientation = () => {
    const next = (yawSteps + 1) % 4
    setYawSteps(next)
    loadControlRef.current?.reorient(next)
  }

  const resetView = () => {
    if (!cameraRef.current || !controlsRef.current) return
    cameraRef.current.position.set(3.9, 1.25, 3.6)
    controlsRef.current.target.set(0, 0, 0)
    controlsRef.current.update()
    setPinned(null)
    pinnedRef.current = null
    setActiveRegionId(null)
  }

  const displayRegionKey = activeRegionId || 'occipital'
  const infoMeta = REGION_META[displayRegionKey]
  const legend = MODE_LEGENDS[mode]

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Interactive 3D Cortical Brain Explorer
          </h2>
          <p className="text-xs text-slate-500">
            Conceptual reference overlay mapped to ds004504&apos;s 5 EEG lobes &amp; 19 10–20 channels — educational aid, not a patient MRI or voxel source map.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {VIEW_MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  mode === m.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowElectrodes((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              showElectrodes
                ? 'border-sky-300 bg-sky-50 text-sky-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            19 EEG
          </button>

          {modelStats.hidden > 0 && (
            <button
              onClick={() => setShowExtras((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                showExtras
                  ? 'border-amber-300 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
              title="Toggle cranial nerves, vessels, and deep internal structures"
            >
              {showExtras ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              Nerves
            </button>
          )}

          {loadState === 'ready' && (
            <button
              onClick={rotateOrientation}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              title="Rotate model 90° if front/back is misaligned"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Align 90°
            </button>
          )}

          <button
            onClick={() => setAutoRotate((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoRotate ? 'Pause' : 'Spin'}
          </button>

          <button
            onClick={resetView}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

        </div>
      </div>

      <div className="grid lg:grid-cols-3">
        <div className="relative h-[420px] bg-[radial-gradient(ellipse_at_center,_#1e293b_0%,_#090f1d_78%)] lg:col-span-2 lg:h-[460px]">
          <div ref={mountRef} className="h-full w-full" />

          {loadState === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 text-sm text-slate-200 backdrop-blur-sm">
              Loading anatomical brain mesh…
            </div>
          )}

          {(loadState === 'missing' || loadState === 'error') && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-slate-200">
              <p className="text-sm font-semibold">
                {loadState === 'error' ? loadError : 'Place brain.glb at frontend/public/models/brain.glb'}
              </p>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400">
                <Upload className="h-4 w-4" />
                Choose brain.glb from your PC
                <input type="file" accept=".glb,.gltf" onChange={handleLocalFile} className="hidden" />
              </label>
            </div>
          )}

          {tooltip && (
            <div
              className="pointer-events-none absolute z-10 max-w-[240px] rounded-lg border border-white/15 bg-slate-950/90 px-3 py-2 text-xs text-white shadow-xl backdrop-blur"
              style={{ left: tooltip.x, top: tooltip.y }}
            >
              <div className="flex items-center gap-2 font-semibold">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: getRegionHex(tooltip.regionId, mode) }}
                />
                <span>{tooltip.name}</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-300">
                {REGION_META[tooltip.regionId]?.name}
              </p>
            </div>
          )}

          {loadState === 'ready' && (
            <>
              <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-white/10 bg-slate-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-300 backdrop-blur">
                {modelStats.core} cortical structures
                {modelStats.hidden > 0 ? ` · ${modelStats.hidden} hidden` : ''} · Front (+Z)
              </div>

              {/* Compact Pattern Legend */}
              <div className="pointer-events-none absolute right-3 bottom-3 max-w-[215px] rounded-lg border border-white/10 bg-slate-950/75 px-3 py-2 text-[10px] text-slate-200 backdrop-blur">
                <p className="mb-1.5 font-semibold uppercase tracking-wide text-slate-300">
                  {legend.title}
                </p>
                <div className="space-y-1">
                  {legend.items.map((it) => (
                    <div key={it.label} className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: it.color }}
                      />
                      <span>{it.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/10 bg-slate-950/70 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur">
            Drag 360° · Scroll to zoom · Hover or click any part
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-line bg-surface-muted p-5 lg:border-t-0 lg:border-l">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {pinned ? 'Pinned Selection' : activeRegionId ? 'Hovered Region' : 'Region Spotlight'}
              </span>
              {pinned && (
                <button
                  onClick={() => {
                    setPinned(null)
                    pinnedRef.current = null
                    setActiveRegionId(null)
                  }}
                  className="text-[11px] font-semibold text-cn hover:underline"
                >
                  Clear pin
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{ backgroundColor: getRegionHex(displayRegionKey, mode) }}
                />
                <h3 className="text-sm font-bold text-slate-900">
                  {pinned ? pinned.name : infoMeta.name}
                </h3>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {infoMeta.notes[mode]}
              </p>

              {infoMeta.channels.length > 0 && (
                <div className="mt-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Mapped 10–20 Channels
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {infoMeta.channels.map((ch) => (
                      <span
                        key={ch}
                        className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Click a Region to Inspect
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(REGION_META).map(([regId, meta]) => {
                const isSelected = activeRegionId === regId
                return (
                  <button
                    key={regId}
                    onClick={() => {
                      const next = { kind: 'region', regionId: regId, meshUuid: null, name: meta.name }
                      pinnedRef.current = next
                      setPinned(next)
                      setActiveRegionId(regId)
                    }}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: getRegionHex(regId, mode) }}
                    />
                    <span className="truncate">{meta.name.split(' ')[0]}</span>
                  </button>
                )
              })}
            </div>

            <p className="pt-1 text-[10px] leading-snug text-slate-400">
              3D brain geometry © Z-Anatomy / BodyParts3D (DBCLS), via itayinbarr/brainproject (CC BY-SA 4.0).
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}