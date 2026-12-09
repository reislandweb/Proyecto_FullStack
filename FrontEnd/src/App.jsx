import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import BodyInfoPanel from './components/BodyInfoPanel/BodyInfoPanel.jsx';
import GalaxyScene from './components/GalaxyScene/GalaxyScene.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import WelcomeScreen from './components/WelcomeScreen/WelcomeScreen.jsx';
import { useAuth } from './context/useAuth.js';
import {
  SOLAR_SYSTEM_BODIES,
  loadPlanetDetails,
  loadSolarBodies,
} from './data/solarSystemData.js';
import AuthPage from './pages/AuthPage/AuthPage.jsx';
import FavoritesPage from './pages/FavoritesPage/FavoritesPage.jsx';
import MyBodiesPage from './pages/MyBodiesPage/MyBodiesPage.jsx';
import AdminPage from './pages/AdminPage/AdminPage.jsx';
import './styles/space.css';

const CUSTOM_BODY_COLORS = ['#a855f7', '#ec4899', '#14b8a6', '#f97316', '#38bdf8', '#a3e635'];

function resolveBodyKey(item) {
  return String(
    item?.body_key ??
      item?.bodyId ??
      item?.body?.body_key ??
      item?.body?.id ??
      item?.body?._id ??
      item?.id ??
      item?._id ??
      item?.name ??
      ''
  );
}

function Home3DView() {
  const { isAuthenticated } = useAuth();
  const [bodies, setBodies] = useState(SOLAR_SYSTEM_BODIES);
  const [customBodies, setCustomBodies] = useState([]);
  const [selectedBody, setSelectedBody] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [favoriteKeys, setFavoriteKeys] = useState([]);
  const [togglingFavorite, setTogglingFavorite] = useState(false);

  useEffect(() => {
    let active = true;

    async function initBodies() {
      const data = await loadSolarBodies();
      if (active && Array.isArray(data) && data.length > 0) {
        setBodies(data);
      }
    }

    initBodies();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchCustomBodies() {
      if (!isAuthenticated) {
        if (active) {
          setCustomBodies([]);
        }
        return;
      }

      try {
        const response = await fetch('/api/bodies', { credentials: 'include' });
        if (!response.ok || !active) return;

        const data = await response.json().catch(() => ({}));
        const list = Array.isArray(data) ? data : data?.bodies ?? data?.data ?? [];
        if (active) {
          setCustomBodies(list);
        }
      } catch {
        // No bloqueamos la escena 3D si falla la carga de cuerpos propios
      }
    }

    fetchCustomBodies();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;

    async function syncFavorites() {
      if (!isAuthenticated) {
        if (active) {
          setFavoriteKeys([]);
        }
        return;
      }

      try {
        const response = await fetch('/api/favorites', { credentials: 'include' });
        if (!response.ok || !active) return;

        const data = await response.json();
        const list = Array.isArray(data) ? data : data?.favorites ?? data?.data ?? [];
        if (active) {
          const keys = list.map(resolveBodyKey).filter(Boolean);
          setFavoriteKeys(keys);
        }
      } catch {
        // Si falla la carga de favoritos, no bloqueamos la escena 3D
      }
    }

    syncFavorites();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleSelectBody = useCallback(async (body) => {
    if (!body) {
      setSelectedBody(null);
      setLoadingDetails(false);
      return;
    }

    setSelectedBody(body);
    setLoadingDetails(true);

    try {
      const enriched = await loadPlanetDetails(body);
      const nextKey = resolveBodyKey(body);

      setSelectedBody((prev) => {
        if (!prev) return null;
        return resolveBodyKey(prev) === nextKey ? enriched : prev;
      });
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  const handleToggleFavorite = useCallback(
    async (body) => {
      if (!isAuthenticated || !body || togglingFavorite) return;
      const bodyKey = resolveBodyKey(body);
      if (!bodyKey) return;

      const alreadyFav = favoriteKeys.includes(bodyKey);
      setTogglingFavorite(true);

      try {
        if (alreadyFav) {
          const response = await fetch(`/api/favorites/${encodeURIComponent(bodyKey)}`, {
            method: 'DELETE',
            credentials: 'include',
          });
          if (response.ok) {
            setFavoriteKeys((prev) => prev.filter((key) => key !== bodyKey));
          }
        } else {
          const response = await fetch('/api/favorites', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              body_key: bodyKey,
              name: body.name,
              body_type: body.body_type || body.type || 'Cuerpo celeste',
              image_url: body.image_url || body.image || '',
              metrics: body.metrics || { distance: body.distance ?? null },
            }),
          });
          if (response.ok || response.status === 409) {
            setFavoriteKeys((prev) => (prev.includes(bodyKey) ? prev : [...prev, bodyKey]));
          }
        }
      } catch {
        // Sin romper la vista si el backend no responde
      } finally {
        setTogglingFavorite(false);
      }
    },
    [favoriteKeys, isAuthenticated, togglingFavorite]
  );

  const baseSolarBodies =
    Array.isArray(bodies) && bodies.length > 0 ? bodies : SOLAR_SYSTEM_BODIES;

  const maxBaseDistance = baseSolarBodies.reduce((max, item) => {
    const dist = Number(item?.distance);
    return Number.isFinite(dist) && dist > max ? dist : max;
  }, 0);

  const outerBaseOrbit = Math.max(maxBaseDistance, 14);
  const safeCustomList = Array.isArray(customBodies) ? customBodies : [];

  const mappedCustomBodies = safeCustomList.map((item, idx) => {
    const rawDistance = Number(item?.distance);
    const hasValidCustomDistance = Number.isFinite(rawDistance) && rawDistance > 2;
    const computedDistance = hasValidCustomDistance
      ? rawDistance
      : outerBaseOrbit + (idx + 1) * 2.6;

    const rawRadius = Number(item?.radius);
    const computedRadius =
      Number.isFinite(rawRadius) && rawRadius > 0 ? rawRadius : 1.25 + (idx % 3) * 0.25;

    const rawSpeed = Number(item?.speed);
    const computedSpeed =
      Number.isFinite(rawSpeed) && rawSpeed !== 0
        ? rawSpeed
        : Math.max(0.002, 0.0055 - idx * 0.0004);

    return {
      ...item,
      id: item?.id ?? item?._id ?? item?.bodies_id ?? `custom-${idx}`,
      name: item?.name || `Cuerpo ${idx + 1}`,
      type: item?.body_type || item?.type || 'Cuerpo creado',
      summary: item?.description || item?.summary || '',
      details: item?.description || item?.details || item?.summary || '',
      radius: computedRadius,
      distance: computedDistance,
      speed: computedSpeed,
      color: item?.color || CUSTOM_BODY_COLORS[idx % CUSTOM_BODY_COLORS.length],
      isCustom: true,
    };
  });

  const sceneBodies = [...baseSolarBodies, ...mappedCustomBodies];
  const selectedKey = selectedBody ? resolveBodyKey(selectedBody) : '';
  const isSelectedFavorite = Boolean(selectedKey && favoriteKeys.includes(selectedKey));

  return (
    <main>
      <GalaxyScene bodies={sceneBodies} onSelectBody={handleSelectBody} />
      <BodyInfoPanel
        body={selectedBody}
        onClose={() => {
          setSelectedBody(null);
          setLoadingDetails(false);
        }}
        isAuthenticated={isAuthenticated}
        isFavorite={isSelectedFavorite}
        onToggleFavorite={handleToggleFavorite}
        isTogglingFavorite={togglingFavorite}
        loadingDetails={loadingDetails}
      />
    </main>
  );
}

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);

  // Pantalla de bienvenida breve (1.5s) antes de pasar a la app
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowWelcome(false);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, []);

  if (showWelcome) {
    return <WelcomeScreen />;
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home3DView />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/my-bodies" element={<MyBodiesPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Home3DView />} />
      </Routes>
    </>
  );
}