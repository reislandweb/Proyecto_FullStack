import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createOrbitLine(radius, color = 0x475569, opacity = 0.35) {
  const segments = 128;
  const points = [];

  for (let i = 0; i <= segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });

  return new THREE.LineLoop(geometry, material);
}

function createStarfield(count = 1400) {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const radius = 55 + Math.random() * 90;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 0.45,
    transparent: true,
    opacity: 0.85,
  });

  return new THREE.Points(geometry, material);
}

export default function GalaxyScene({ bodies = [], onSelectBody }) {
  const containerRef = useRef(null);
  const onSelectRef = useRef(onSelectBody);

  useEffect(() => {
    onSelectRef.current = onSelectBody;
  }, [onSelectBody]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight * 0.75;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 300);
    camera.position.set(0, 14, 28);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    // Iluminación básica: luz ambiental suave + luz puntual desde el centro (el Sol)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xfff3c4, 2.5, 140, 0.4);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Fondo de estrellas de la galaxia/sistema solar
    const starfield = createStarfield(1400);
    scene.add(starfield);

    const orbitLines = [];
    const interactiveMeshes = [];
    const animatedBodies = [];

    bodies.forEach((body, index) => {
      const radius = Number(body.radius) > 0 ? Number(body.radius) : 0.6;
      const distance =
        body.distance !== undefined && body.distance !== null && body.distance !== ''
          ? Number(body.distance)
          : index * 3;
      const speed = Number(body.speed) || 0;
      const isSun = distance === 0 || String(body.id) === 'sun';

      if (distance > 0) {
        const orbitColor = body.isCustom ? 0x94a3b8 : 0x475569;
        const orbitOpacity = body.isCustom ? 0.5 : 0.35;
        const orbit = createOrbitLine(distance, orbitColor, orbitOpacity);
        scene.add(orbit);
        orbitLines.push(orbit);
      }

      const geometry = new THREE.SphereGeometry(radius, 32, 32);
      const material = isSun
        ? new THREE.MeshBasicMaterial({ color: body.color || '#fbbf24' })
        : new THREE.MeshStandardMaterial({
            color: body.color || '#60a5fa',
            roughness: 0.6,
            metalness: 0.1,
          });

      const mesh = new THREE.Mesh(geometry, material);
      const initialAngle = index * 2.39996;

      if (distance === 0) {
        mesh.position.set(0, 0, 0);
      } else {
        mesh.position.set(Math.cos(initialAngle) * distance, 0, Math.sin(initialAngle) * distance);
      }

      mesh.userData = { bodyData: body };
      scene.add(mesh);
      interactiveMeshes.push(mesh);

      const moonData = body.moon;

      if (moonData) {
        const moonRadius = Number(moonData.radius) > 0 ? Number(moonData.radius) : 0.2;
        const moonDistance = Number(moonData.distance) > 0 ? Number(moonData.distance) : radius + 1;
        const moonGeometry = new THREE.SphereGeometry(moonRadius, 20, 20);
        const moonMaterial = new THREE.MeshStandardMaterial({
          color: moonData.color || '#e5e7eb',
          roughness: 0.8,
        });
        const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
        moonMesh.userData = { bodyData: moonData };
        scene.add(moonMesh);
        interactiveMeshes.push(moonMesh);

        animatedBodies.push({
          mesh,
          distance,
          speed,
          angle: initialAngle,
          moonMesh,
          moonDistance,
          moonSpeed: Number(moonData.speed) || 0.04,
          moonAngle: 0,
        });
      } else {
        animatedBodies.push({
          mesh,
          distance,
          speed,
          angle: initialAngle,
          moonMesh: null,
        });
      }
    });

    // Rotación simple arrastrando y zoom con rueda
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let yaw = 0;
    let pitch = 0.45;
    let zoomDistance = 30;

    function updateCameraPosition() {
      const clampedPitch = Math.max(0.12, Math.min(1.25, pitch));
      const horiz = Math.cos(clampedPitch) * zoomDistance;
      camera.position.set(
        Math.sin(yaw) * horiz,
        Math.sin(clampedPitch) * zoomDistance,
        Math.cos(yaw) * horiz
      );
      camera.lookAt(0, 0, 0);
    }

    updateCameraPosition();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function handlePointerDown(event) {
      isDragging = true;
      prevX = event.clientX;
      prevY = event.clientY;
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
    }

    function handlePointerMove(event) {
      if (!isDragging) return;
      const dx = event.clientX - prevX;
      const dy = event.clientY - prevY;
      prevX = event.clientX;
      prevY = event.clientY;

      yaw -= dx * 0.006;
      pitch += dy * 0.006;
      updateCameraPosition();
    }

    function handlePointerUp(event) {
      if (!isDragging) return;
      isDragging = false;

      const movedDist = Math.hypot(
        event.clientX - pointerDownX,
        event.clientY - pointerDownY
      );

      // Solo tratamos como clic si el usuario no arrastró la cámara
      if (movedDist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);

        if (hits.length > 0 && hits[0].object?.userData?.bodyData) {
          onSelectRef.current?.(hits[0].object.userData.bodyData);
        }
      }
    }

    function handleWheel(event) {
      event.preventDefault();
      zoomDistance = Math.max(10, Math.min(75, zoomDistance + event.deltaY * 0.02));
      updateCameraPosition();
    }

    const domElement = renderer.domElement;
    domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    domElement.addEventListener('wheel', handleWheel, { passive: false });

    function handleResize() {
      const nextWidth = container.clientWidth || window.innerWidth;
      const nextHeight = container.clientHeight || window.innerHeight * 0.75;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    }

    window.addEventListener('resize', handleResize);

    let animationFrameId = 0;

    function animate() {
      animationFrameId = window.requestAnimationFrame(animate);

      animatedBodies.forEach((item) => {
        if (item.distance > 0 && item.speed !== 0) {
          item.angle += item.speed;
          item.mesh.position.x = Math.cos(item.angle) * item.distance;
          item.mesh.position.z = Math.sin(item.angle) * item.distance;
        }
        item.mesh.rotation.y += 0.005;

        if (item.moonMesh) {
          item.moonAngle += item.moonSpeed;
          item.moonMesh.position.x =
            item.mesh.position.x + Math.cos(item.moonAngle) * item.moonDistance;
          item.moonMesh.position.y = item.mesh.position.y;
          item.moonMesh.position.z =
            item.mesh.position.z + Math.sin(item.moonAngle) * item.moonDistance;
          item.moonMesh.rotation.y += 0.01;
        }
      });

      starfield.rotation.y += 0.0003;
      renderer.render(scene, camera);
    }

    animate();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      domElement.removeEventListener('wheel', handleWheel);

      orbitLines.forEach((orbit) => {
        orbit.geometry?.dispose();
        orbit.material?.dispose();
      });
      interactiveMeshes.forEach((mesh) => {
        mesh.geometry?.dispose();
        mesh.material?.dispose();
      });
      starfield.geometry?.dispose();
      starfield.material?.dispose();
      renderer.dispose();

      if (domElement.parentNode === container) {
        container.removeChild(domElement);
      }
    };
  }, [bodies]);

  return <div ref={containerRef} aria-label="Escena 3D del sistema solar" />;
}