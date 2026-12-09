import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  GALAXIES_CATALOG,
  buildGalaxySystemBodies,
} from '../../data/galaxiesData.js';

const MODEL_CONFIG = {
  cluster: {
    url: '/models/cumuloestrelas.glb',
    instances: [
      { pos: [0, 0, -20], span: 780, rot: [0.2, 0.4, 0.1] },
      { pos: [260, 140, -140], span: 720, rot: [0.7, 1.2, -0.3] },
      { pos: [-270, -130, -120], span: 740, rot: [-0.4, 2.1, 0.5] },
      { pos: [190, 220, 180], span: 700, rot: [1.1, 0.8, 0.2] },
      { pos: [-210, -200, 170], span: 760, rot: [-0.8, 1.7, -0.4] },
      { pos: [340, -150, 120], span: 680, rot: [0.5, 2.7, 0.3] },
      { pos: [-350, 170, 90], span: 710, rot: [1.4, 0.3, -0.6] },
      { pos: [0, 290, -260], span: 760, rot: [0.3, 1.9, 0.4] },
      { pos: [0, -280, -250], span: 750, rot: [-0.6, 0.6, -0.2] },
    ],
  },
  galaxy: {
    url: '/models/galaxia.glb',
    baseScale: 1,
  },
  earth: {
    url: '/models/tierra.glb',
    scale: 1,
  },
  mars: {
    url: '/models/mars.glb',
    scale: 1,
  },
  jupiter: {
    url: '/models/jupiter.glb',
    scale: 1,
  },
  saturn: {
    url: '/models/saturn_planet.glb',
    scale: 1,
  },
};

function resolvePlanetModelKey(body) {
  const id = String(body?.id || '').toLowerCase();
  const name = String(body?.name || '').toLowerCase();
  const type = String(body?.type || body?.body_type || '').toLowerCase();

  if (id === 'earth' || name.includes('tierra') || name.includes('earth')) return 'earth';
  if (id === 'mars' || name.includes('marte') || name.includes('mars')) return 'mars';
  if (id === 'jupiter' || name.includes('júpiter') || name.includes('jupiter')) return 'jupiter';
  if (id === 'saturn' || name.includes('saturno') || name.includes('saturn')) return 'saturn';

  if (type.includes('gigante gaseoso') && !body?.hasRings) return 'jupiter';
  if (body?.hasRings) return 'saturn';

  return null;
}

function createSoftStarTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.22, 'rgba(255, 255, 255, 0.9)');
  gradient.addColorStop(0.55, 'rgba(186, 230, 253, 0.32)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createNebulaPuffTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  grad.addColorStop(0, 'rgba(129, 140, 248, 0.28)');
  grad.addColorStop(0.45, 'rgba(56, 189, 248, 0.14)');
  grad.addColorStop(0.78, 'rgba(168, 85, 247, 0.05)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createPlanetTexture(body) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const baseColor = body?.color || '#60a5fa';
  const id = String(body?.id || '').toLowerCase();
  const type = String(body?.type || body?.body_type || '').toLowerCase();

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const latGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  latGrad.addColorStop(0, 'rgba(226, 232, 240, 0.22)');
  latGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
  latGrad.addColorStop(1, 'rgba(15, 23, 42, 0.28)');
  ctx.fillStyle = latGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (
    id === 'jupiter' ||
    id === 'saturn' ||
    id === 'uranus' ||
    id === 'neptune' ||
    type.includes('gigante') ||
    type.includes('planeta') ||
    type.includes('exoplaneta')
  ) {
    const bands = 22;
    for (let i = 0; i < bands; i += 1) {
      const y = (i / bands) * canvas.height;
      const h = canvas.height / bands;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(2, 6, 23, 0.2)';
      ctx.fillRect(0, y, canvas.width, h * 0.68);
    }
  }

  if (id === 'earth') {
    ctx.fillStyle = '#0f3b82';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#2e7d32';
    for (let i = 0; i < 28; i += 1) {
      const cx = (i * 137) % canvas.width;
      const cy = 60 + ((i * 89) % (canvas.height - 120));
      const rx = 38 + (i % 6) * 26;
      const ry = 22 + (i % 4) * 16;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (i * 0.45) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
    for (let i = 0; i < 20; i += 1) {
      const cx = (i * 193) % canvas.width;
      const cy = 50 + ((i * 67) % (canvas.height - 100));
      ctx.beginPath();
      ctx.ellipse(cx, cy, 65 + (i % 4) * 20, 10 + (i % 3) * 5, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.fillRect(0, 0, canvas.width, 28);
    ctx.fillRect(0, canvas.height - 28, canvas.width, 28);
  }

  const seed = Array.from(String(body?.name || id || 'x')).reduce(
    (acc, ch) => acc + ch.charCodeAt(0),
    17
  );
  for (let i = 0; i < 42; i += 1) {
    const x = ((seed * 31 + i * 97) % (canvas.width - 30)) + 15;
    const y = ((seed * 17 + i * 61) % (canvas.height - 30)) + 15;
    const r = 6 + ((seed + i * 11) % 24);

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 255, 255, 0.09)' : 'rgba(2, 6, 23, 0.22)';
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function createBlackHoleAbsorption(horizonRadius = 1.4, galaxyId = '', starSprite) {
  const group = new THREE.Group();

  const clickHitGeo = new THREE.SphereGeometry(horizonRadius * 3.4, 20, 20);
  const clickHitMat = new THREE.MeshBasicMaterial({ visible: false });
  const clickHitMesh = new THREE.Mesh(clickHitGeo, clickHitMat);
  clickHitMesh.userData = { galaxyId };
  group.add(clickHitMesh);

  const particleCount = 260;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);
  const radii = new Float32Array(particleCount);
  const angles = new Float32Array(particleCount);
  const yOffsets = new Float32Array(particleCount);

  const starBright = new THREE.Color('#fffbeb');
  const lightCyan = new THREE.Color('#7dd3fc');
  const hotAmber = new THREE.Color('#fb923c');

  for (let i = 0; i < particleCount; i += 1) {
    const r = horizonRadius * (1.2 + Math.random() * 8.0);
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 1.8;

    radii[i] = r;
    angles[i] = angle;
    yOffsets[i] = y;

    const i3 = i * 3;
    particlePositions[i3] = Math.cos(angle) * r;
    particlePositions[i3 + 1] = y;
    particlePositions[i3 + 2] = Math.sin(angle) * r;

    const pick = i % 3 === 0 ? starBright : i % 3 === 1 ? lightCyan : hotAmber;
    particleColors[i3] = pick.r;
    particleColors[i3 + 1] = pick.g;
    particleColors[i3 + 2] = pick.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.55,
    map: starSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  group.add(new THREE.Points(particleGeo, particleMat));

  function update(dt = 1) {
    const posAttr = particleGeo.getAttribute('position');
    for (let i = 0; i < particleCount; i += 1) {
      let r = radii[i];
      let angle = angles[i];
      let y = yOffsets[i];

      const pull = (0.04 + 0.32 / Math.max(r, horizonRadius * 1.1)) * dt;
      r -= pull;
      angle += (0.022 + 0.13 / Math.max(r, horizonRadius)) * dt;
      y *= Math.pow(0.992, dt);

      if (r <= horizonRadius * 0.95) {
        r = horizonRadius * (7.0 + Math.random() * 2.8);
        angle = Math.random() * Math.PI * 2;
        y = (Math.random() - 0.5) * 2.0;
      }

      radii[i] = r;
      angles[i] = angle;
      yOffsets[i] = y;

      const i3 = i * 3;
      posAttr.array[i3] = Math.cos(angle) * r;
      posAttr.array[i3 + 1] = y;
      posAttr.array[i3 + 2] = Math.sin(angle) * r;
    }
    posAttr.needsUpdate = true;
  }

  return { group, update };
}

export default function GalaxyScene({ bodies = [], onSelectBody }) {
  const containerRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);

  const [activeGalaxyId, setActiveGalaxyId] = useState('milky-way');
  const [viewMode, setViewMode] = useState('system'); // 'universe' | 'system'

  const currentGalaxy = useMemo(
    () => GALAXIES_CATALOG.find((g) => g.id === activeGalaxyId) || GALAXIES_CATALOG[0],
    [activeGalaxyId]
  );

  const activeBodies = useMemo(() => {
    if (currentGalaxy.isHomeSystem) return bodies;
    return buildGalaxySystemBodies(currentGalaxy);
  }, [bodies, currentGalaxy]);

  function handleFocusClusterCenter() {
    if (!cameraRef.current || !controlsRef.current) return;
    controlsRef.current.target.set(0, 0, -20);
    cameraRef.current.position.set(0, 90, 320);
    controlsRef.current.update();
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const starSprite = createSoftStarTexture();
    const nebulaSprite = createNebulaPuffTexture();
    const gltfLoader = new GLTFLoader();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#02040a');

    const isUniverse = viewMode === 'universe';
    const camera = new THREE.PerspectiveCamera(
      55,
      width / height,
      0.1,
      isUniverse ? 12000 : 1200
    );
    camera.position.set(0, 18, 34);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxDistance = isUniverse ? 4500 : 420;
    controls.minDistance = 2.0;
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight('#cbd5e1', 0.8);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight('#fffbeb', 3.5, 280, 0.55);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#93c5fd', 1.0);
    rimLight.position.set(24, 18, 20);
    scene.add(rimLight);

    const starCount = isUniverse ? 14000 : 3400;
    const maxStarRadius = isUniverse ? 3200 : 380;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const cWhite = new THREE.Color('#f8fafc');
    const cBlue = new THREE.Color('#93c5fd');
    const cWarm = new THREE.Color('#fde68a');

    for (let i = 0; i < starCount; i += 1) {
      const i3 = i * 3;
      const radius = 25 + Math.random() * maxStarRadius;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i3 + 1] = radius * Math.cos(phi);
      starPositions[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const pick = i % 5 === 0 ? cBlue : i % 7 === 0 ? cWarm : cWhite;
      starColors[i3] = pick.r;
      starColors[i3 + 1] = pick.g;
      starColors[i3 + 2] = pick.b;
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMaterial = new THREE.PointsMaterial({
      size: isUniverse ? 4.2 : 1.35,
      map: starSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const backgroundStars = new THREE.Points(starGeometry, starMaterial);
    scene.add(backgroundStars);

    const nebulaGroup = new THREE.Group();
    nebulaGroup.visible = isUniverse;
    if (isUniverse) {
      for (let i = 0; i < 48; i += 1) {
        const spriteMat = new THREE.SpriteMaterial({
          map: nebulaSprite,
          color: i % 3 === 0 ? '#6366f1' : i % 3 === 1 ? '#38bdf8' : '#c084fc',
          transparent: true,
          opacity: 0.25,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        const angle = (i / 48) * Math.PI * 2 + (i % 5) * 0.4;
        const dist = 120 + (i % 6) * 260;
        sprite.position.set(
          Math.cos(angle) * dist,
          (((i * 37) % 11) - 5) * 140,
          Math.sin(angle) * dist
        );
        const span = 420 + (i % 4) * 220;
        sprite.scale.set(span, span, 1);
        nebulaGroup.add(sprite);
      }
    }
    scene.add(nebulaGroup);

    const clusterGroup = new THREE.Group();
    clusterGroup.visible = isUniverse;
    scene.add(clusterGroup);

    if (isUniverse && MODEL_CONFIG.cluster.url) {
      gltfLoader.load(
        MODEL_CONFIG.cluster.url,
        (gltf) => {
          if (disposed) return;
          const box = new THREE.Box3().setFromObject(gltf.scene);
          const size = new THREE.Vector3();
          box.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z) || 1;

          MODEL_CONFIG.cluster.instances.forEach((inst) => {
            const clone = gltf.scene.clone(true);
            clone.scale.setScalar(inst.span / maxDim);
            clone.position.set(...inst.pos);
            clone.rotation.set(...inst.rot);
            clone.traverse((child) => {
              if (child.isMesh && child.material) {
                child.material = Array.isArray(child.material)
                  ? child.material.map((m) => m.clone())
                  : child.material.clone();
              }
            });
            clusterGroup.add(clone);
          });
        },
        undefined,
        () => {}
      );
    }

    const galaxyGroup = new THREE.Group();
    const galaxyMeshes = [];
    const galaxyUpdaters = [];
    const galaxyGlbHolders = [];

    GALAXIES_CATALOG.forEach((galaxy) => {
      const singleGalaxyGroup = new THREE.Group();
      singleGalaxyGroup.position.set(...galaxy.position);
      singleGalaxyGroup.userData = { galaxyId: galaxy.id };

      const glbHolder = new THREE.Group();
      glbHolder.scale.setScalar(MODEL_CONFIG.galaxy.baseScale * (galaxy.sizeFactor || 1));
      singleGalaxyGroup.add(glbHolder);

      const absorption = createBlackHoleAbsorption(
        1.6 * (galaxy.sizeFactor || 1),
        galaxy.id,
        starSprite
      );
      singleGalaxyGroup.add(absorption.group);

      absorption.group.traverse((child) => {
        if (child.isMesh) {
          galaxyMeshes.push(child);
        }
      });

      galaxyGroup.add(singleGalaxyGroup);
      galaxyUpdaters.push({ group: singleGalaxyGroup, update: absorption.update });
      galaxyGlbHolders.push({ galaxyId: galaxy.id, holder: glbHolder });
    });

    galaxyGroup.visible = isUniverse;
    scene.add(galaxyGroup);

    if (isUniverse && MODEL_CONFIG.galaxy.url) {
      gltfLoader.load(
        MODEL_CONFIG.galaxy.url,
        (gltf) => {
          if (disposed) return;
          const baseBox = new THREE.Box3().setFromObject(gltf.scene);
          const baseSize = new THREE.Vector3();
          baseBox.getSize(baseSize);
          const baseMax = Math.max(baseSize.x, baseSize.y, baseSize.z) || 1;
          const normalizedScale = 22 / baseMax;

          galaxyGlbHolders.forEach(({ galaxyId, holder }) => {
            const clone = gltf.scene.clone(true);
            clone.scale.setScalar(normalizedScale);
            clone.traverse((child) => {
              child.userData = { ...child.userData, galaxyId };
              if (child.isMesh) {
                if (child.material) {
                  child.material = Array.isArray(child.material)
                    ? child.material.map((m) => m.clone())
                    : child.material.clone();
                }
                galaxyMeshes.push(child);
              }
            });
            holder.add(clone);
          });
        },
        undefined,
        () => {}
      );
    }

    const systemGroup = new THREE.Group();
    const clickableBodies = [];
    const animatedItems = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    systemGroup.visible = !isUniverse;
    scene.add(systemGroup);

    activeBodies.forEach((body, index) => {
      const isSun = String(body?.id).endsWith('sun') || String(body?.id) === 'sun';
      const radius = Number(body?.radius) > 0 ? Number(body.radius) : 0.7;
      const distance = isSun ? 0 : Math.max(2, Number(body?.distance) || 8 + index * 2.2);
      const speed = isSun ? 0 : Number(body?.speed) || 0.006;
      const angle0 = index * goldenAngle;

      const texture = createPlanetTexture(body);
      const geometry = new THREE.SphereGeometry(radius, 56, 56);
      const material = isSun
        ? new THREE.MeshBasicMaterial({ map: texture, color: '#fde047' })
        : new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.65,
            metalness: 0.06,
          });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { body };
      clickableBodies.push(mesh);

      const atmoGeo = new THREE.SphereGeometry(radius * (isSun ? 1.16 : 1.045), 36, 36);
      const atmoMat = new THREE.MeshBasicMaterial({
        color: body?.color || '#38bdf8',
        transparent: true,
        opacity: isSun ? 0.24 : 0.12,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      mesh.add(new THREE.Mesh(atmoGeo, atmoMat));

      const modelKey = isSun ? null : resolvePlanetModelKey(body);
      const modelCfg = modelKey ? MODEL_CONFIG[modelKey] : null;
      if (modelCfg?.url) {
        gltfLoader.load(
          modelCfg.url,
          (gltf) => {
            if (disposed) return;
            const modelScene = gltf.scene;
            const box = new THREE.Box3().setFromObject(modelScene);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const autoScale = ((radius * 2) / maxDim) * (modelCfg.scale || 1);

            modelScene.scale.setScalar(autoScale);
            modelScene.traverse((child) => {
              child.userData = { ...child.userData, body };
              if (child.isMesh) {
                clickableBodies.push(child);
              }
            });

            mesh.material.transparent = true;
            mesh.material.opacity = 0;
            mesh.add(modelScene);
          },
          undefined,
          () => {}
        );
      }

      if (isSun) {
        mesh.position.set(0, 0, 0);
        systemGroup.add(mesh);
        animatedItems.push({ mesh, isSun: true, speed: 0.002 });
        return;
      }

      const orbitPoints = [];
      const segments = 128;
      for (let s = 0; s <= segments; s += 1) {
        const theta = (s / segments) * Math.PI * 2;
        orbitPoints.push(
          new THREE.Vector3(Math.cos(theta) * distance, 0, Math.sin(theta) * distance)
        );
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      const orbitMat = new THREE.LineBasicMaterial({
        color: body?.isCustom ? '#c084fc' : '#475569',
        transparent: true,
        opacity: body?.isCustom ? 0.75 : 0.42,
      });
      systemGroup.add(new THREE.Line(orbitGeo, orbitMat));

      const pivot = new THREE.Group();
      pivot.rotation.y = angle0;
      mesh.position.set(distance, 0, 0);
      pivot.add(mesh);

      if ((String(body?.id) === 'saturn' || body?.hasRings) && modelKey !== 'saturn') {
        const ringGeo = new THREE.RingGeometry(radius * 1.35, radius * 2.15, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: body?.color || '#eab308',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.62,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2.4;
        mesh.add(ringMesh);
      }

      let moonPivot = null;
      if (body?.moon) {
        moonPivot = new THREE.Group();
        const moonGeo = new THREE.SphereGeometry(Number(body.moon.radius) || 0.22, 32, 32);
        const moonMat = new THREE.MeshStandardMaterial({
          color: body.moon.color || '#e5e7eb',
          roughness: 0.85,
        });
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.position.set(Number(body.moon.distance) || 1.4, 0, 0);
        moonMesh.userData = { body: body.moon };
        clickableBodies.push(moonMesh);
        moonPivot.add(moonMesh);
        mesh.add(moonPivot);
      }

      systemGroup.add(pivot);
      animatedItems.push({
        pivot,
        mesh,
        moonPivot,
        speed,
        moonSpeed: Number(body?.moon?.speed) || 0.04,
      });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    function handlePointerDown(event) {
      downPos = { x: event.clientX, y: event.clientY };
    }

    function handlePointerUp(event) {
      const dx = event.clientX - downPos.x;
      const dy = event.clientY - downPos.y;
      if (Math.hypot(dx, dy) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      if (viewMode === 'universe') {
        const hits = raycaster.intersectObjects(galaxyMeshes, false);
        if (hits.length > 0) {
          const pickedGalaxyId = hits[0].object.userData?.galaxyId;
          if (pickedGalaxyId) {
            setActiveGalaxyId(pickedGalaxyId);
            setViewMode('system');
            controls.target.set(0, 0, 0);
            camera.position.set(0, 18, 34);
          }
        }
        return;
      }

      const hits = raycaster.intersectObjects(clickableBodies, false);
      if (hits.length > 0 && hits[0].object.userData?.body) {
        onSelectBody?.(hits[0].object.userData.body);
      }
    }

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    function handleResize() {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener('resize', handleResize);

    let frameId;
    let lastTime = performance.now();

    function animate(now) {
      frameId = window.requestAnimationFrame(animate);
      const dt = Math.min(2.5, Math.max(0.25, (now - lastTime) / 16.666));
      lastTime = now;

      backgroundStars.rotation.y += 0.00015 * dt;

      if (isUniverse) {
        backgroundStars.position.lerp(camera.position, 0.08);

        // Al alejar la cámara, escalamos el cúmulo para que mantenga presencia amplia en pantalla
        const camDist = camera.position.distanceTo(controls.target);
        const zoomBoost = THREE.MathUtils.clamp(camDist / 260, 1, 6.5);
        clusterGroup.scale.setScalar(zoomBoost);

        clusterGroup.children.forEach((instGroup, idx) => {
          instGroup.rotation.y += (0.0002 + idx * 0.00005) * dt;
        });
        galaxyUpdaters.forEach((item, idx) => {
          item.group.rotation.y += (0.0008 + idx * 0.00012) * dt;
          item.update(dt);
        });
      } else {
        animatedItems.forEach((item) => {
          if (item.isSun) {
            item.mesh.rotation.y += item.speed * dt;
          } else {
            if (item.pivot) item.pivot.rotation.y += item.speed * dt;
            if (item.mesh) item.mesh.rotation.y += 0.008 * dt;
            if (item.moonPivot) item.moonPivot.rotation.y += item.moonSpeed * dt;
          }
        });
      }

      controls.update();
      renderer.render(scene, camera);
    }

    frameId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      cameraRef.current = null;
      controlsRef.current = null;

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      starSprite.dispose();
      nebulaSprite.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [activeBodies, onSelectBody, viewMode]);

  return (
    <div style={{ position: 'relative', width: '100%', height: 'calc(100vh - 56px)' }}>
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 10,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignItems: 'center',
          background: 'rgba(9, 14, 28, 0.82)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          borderRadius: '12px',
          padding: '8px 12px',
          backdropFilter: 'blur(8px)',
        }}
      >
        <strong>
          {viewMode === 'universe' ? 'Cúmulo Estelar y 21 Galaxias' : currentGalaxy.name}
        </strong>

        <select
          aria-label="Seleccionar galaxia"
          value={activeGalaxyId}
          onChange={(e) => {
            setActiveGalaxyId(e.target.value);
            setViewMode('system');
          }}
          style={{ padding: '0.35rem 0.55rem', fontSize: '0.85rem' }}
        >
          {GALAXIES_CATALOG.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        {viewMode === 'system' ? (
          <button type="button" onClick={() => setViewMode('universe')}>
            Ver las 21 galaxias
          </button>
        ) : (
          <>
            <button type="button" onClick={handleFocusClusterCenter}>
              Centrar cúmulo
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveGalaxyId('milky-way');
                setViewMode('system');
              }}
            >
              Entrar en Vía Láctea
            </button>
          </>
        )}
      </div>

      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}