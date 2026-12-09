import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GALAXIES_CATALOG, buildGalaxySystemBodies,} from '../../data/galaxiesData.js';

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

function createAccretionDiskTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cx = 256;
  const cy = 256;

  ctx.clearRect(0, 0, 512, 512);

  // Anillo radial con borde interior muy brillante y caída suave hacia fuera
  const grad = ctx.createRadialGradient(cx, cy, 78, cx, cy, 252);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.12, 'rgba(254, 240, 138, 0.95)');
  grad.addColorStop(0.32, 'rgba(251, 146, 60, 0.85)');
  grad.addColorStop(0.62, 'rgba(168, 85, 247, 0.38)');
  grad.addColorStop(0.88, 'rgba(56, 189, 248, 0.14)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 252, 0, Math.PI * 2);
  ctx.fill();

  // Estrías finas orbitales en el disco de acreción
  for (let i = 0; i < 42; i += 1) {
    const r = 95 + i * 3.5;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255, 251, 235, 0.14)' : 'rgba(15, 23, 42, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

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

  // Sombreado latitudinal suave para dar volumen atmosférico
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
    // Nubes finas
    ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
    for (let i = 0; i < 20; i += 1) {
      const cx = (i * 193) % canvas.width;
      const cy = 50 + ((i * 67) % (canvas.height - 100));
      ctx.beginPath();
      ctx.ellipse(cx, cy, 65 + (i % 4) * 20, 10 + (i % 3) * 5, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    // Casquetes polares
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

function createBlackHoleVisual(horizonRadius = 1.6, galaxyId = '', starSprite, diskTexture) {
  const group = new THREE.Group();

  // Horizonte de sucesos (esfera negra pura)
  const horizonGeo = new THREE.SphereGeometry(horizonRadius, 48, 48);
  const horizonMat = new THREE.MeshBasicMaterial({ color: '#000000' });
  const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
  horizonMesh.userData = { galaxyId };
  group.add(horizonMesh);

  // Halo de fotones / lente gravitacional suave alrededor del horizonte
  const photonHaloGeo = new THREE.SphereGeometry(horizonRadius * 1.14, 48, 48);
  const photonHaloMat = new THREE.MeshBasicMaterial({
    color: '#fbbf24',
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const photonHaloMesh = new THREE.Mesh(photonHaloGeo, photonHaloMat);
  photonHaloMesh.userData = { galaxyId };
  group.add(photonHaloMesh);

  // Disco de acreción con degradado radial suave y estrías
  const diskGeo = new THREE.PlaneGeometry(horizonRadius * 6.2, horizonRadius * 6.2);
  const diskMat = new THREE.MeshBasicMaterial({
    map: diskTexture,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const diskMesh = new THREE.Mesh(diskGeo, diskMat);
  diskMesh.rotation.x = Math.PI / 2.35;
  diskMesh.userData = { galaxyId };
  group.add(diskMesh);

  // Estrellas y haces de luz suaves cayendo en espiral y siendo absorbidas
  const particleCount = 360;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);
  const radii = new Float32Array(particleCount);
  const angles = new Float32Array(particleCount);
  const yOffsets = new Float32Array(particleCount);

  const starBright = new THREE.Color('#fffbeb');
  const lightCyan = new THREE.Color('#7dd3fc');
  const hotAmber = new THREE.Color('#fb923c');

  for (let i = 0; i < particleCount; i += 1) {
    const r = horizonRadius * (1.25 + Math.random() * 8.4);
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 2.0;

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
    size: 0.42,
    map: starSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  group.add(new THREE.Points(particleGeo, particleMat));

  function update(dt = 1) {
    diskMesh.rotation.z += 0.014 * dt;

    const posAttr = particleGeo.getAttribute('position');
    for (let i = 0; i < particleCount; i += 1) {
      let r = radii[i];
      let angle = angles[i];
      let y = yOffsets[i];

      const pull = (0.042 + 0.34 / Math.max(r, horizonRadius * 1.1)) * dt;
      r -= pull;
      angle += (0.022 + 0.13 / Math.max(r, horizonRadius)) * dt;
      y *= Math.pow(0.992, dt);

      if (r <= horizonRadius * 0.96) {
        r = horizonRadius * (7.2 + Math.random() * 3.0);
        angle = Math.random() * Math.PI * 2;
        y = (Math.random() - 0.5) * 2.2;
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

function buildSpiralGalaxyGroup(galaxy, starSprite, diskTexture) {
  const group = new THREE.Group();
  group.position.set(...galaxy.position);
  group.userData = { galaxyId: galaxy.id };

  const count = galaxy.isHomeSystem ? 2200 : 950;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const colorA = new THREE.Color(galaxy.colorA);
  const colorB = new THREE.Color(galaxy.colorB);
  const radius = galaxy.isHomeSystem ? 34 : 15;

  for (let i = 0; i < count; i += 1) {
    const r = Math.pow(Math.random(), 0.75) * radius;
    const armAngle = ((i % galaxy.arms) / galaxy.arms) * Math.PI * 2;
    const spinAngle = r * 0.28;
    const spread = (Math.random() - 0.5) * (0.45 + r * 0.03);
    const angle = armAngle + spinAngle + spread;

    const i3 = i * 3;
    positions[i3] = Math.cos(angle) * r;
    positions[i3 + 1] = (Math.random() - 0.5) * (galaxy.isHomeSystem ? 2.2 : 1.2);
    positions[i3 + 2] = Math.sin(angle) * r;

    const mixed = colorA.clone().lerp(colorB, Math.min(1, r / radius));
    colors[i3] = mixed.r;
    colors[i3 + 1] = mixed.g;
    colors[i3 + 2] = mixed.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: galaxy.isHomeSystem ? 0.68 : 0.48,
    map: starSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  group.add(new THREE.Points(geometry, material));

  const blackHole = createBlackHoleVisual(
    galaxy.isHomeSystem ? 2.1 : 1.55,
    galaxy.id,
    starSprite,
    diskTexture
  );
  group.add(blackHole.group);

  return { group, updateBlackHole: blackHole.update };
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

  function handleFocusMilkyWayBlackHole() {
    if (!cameraRef.current || !controlsRef.current) return;
    controlsRef.current.target.set(0, 0, 0);
    cameraRef.current.position.set(0, 4.2, 8.5);
    controlsRef.current.update();
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const starSprite = createSoftStarTexture();
    const diskTexture = createAccretionDiskTexture();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#02040a');

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 800);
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
    controls.maxDistance = 320;
    controls.minDistance = 2.2;
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight('#cbd5e1', 0.65);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight('#fffbeb', 3.4, 260, 0.55);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#93c5fd', 0.95);
    rimLight.position.set(24, 18, 20);
    scene.add(rimLight);

    // Estrellas suaves de fondo sin píxeles cuadrados
    const starCount = 3600;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const i3 = i * 3;
      const radius = 85 + Math.random() * 260;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i3 + 1] = radius * Math.cos(phi);
      starPositions[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
      color: '#f8fafc',
      size: 1.35,
      map: starSprite,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const backgroundStars = new THREE.Points(starGeometry, starMaterial);
    scene.add(backgroundStars);

    // Vista multigalaxia
    const galaxyGroup = new THREE.Group();
    const galaxyMeshes = [];
    const galaxyUpdaters = [];

    GALAXIES_CATALOG.forEach((galaxy) => {
      const built = buildSpiralGalaxyGroup(galaxy, starSprite, diskTexture);
      galaxyGroup.add(built.group);
      galaxyUpdaters.push({ group: built.group, update: built.updateBlackHole });
      built.group.traverse((child) => {
        if (child.isMesh) {
          galaxyMeshes.push(child);
        }
      });
    });
    galaxyGroup.visible = viewMode === 'universe';
    scene.add(galaxyGroup);

    // Vista interior del sistema
    const systemGroup = new THREE.Group();
    const clickableBodies = [];
    const animatedItems = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    systemGroup.visible = viewMode === 'system';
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

      // Halo atmosférico suave en planetas y sol
      const atmoGeo = new THREE.SphereGeometry(radius * (isSun ? 1.18 : 1.045), 36, 36);
      const atmoMat = new THREE.MeshBasicMaterial({
        color: body?.color || '#38bdf8',
        transparent: true,
        opacity: isSun ? 0.25 : 0.12,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      mesh.add(new THREE.Mesh(atmoGeo, atmoMat));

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

      if (String(body?.id) === 'saturn' || body?.hasRings) {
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

      backgroundStars.rotation.y += 0.00018 * dt;

      if (viewMode === 'universe') {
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
      diskTexture.dispose();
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
          {viewMode === 'universe' ? 'Explorador Multigalaxia (21 galaxias)' : currentGalaxy.name}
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
            <button type="button" onClick={handleFocusMilkyWayBlackHole}>
              Acercar al agujero negro central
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