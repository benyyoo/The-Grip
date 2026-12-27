import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { MOUNTS, ROUTES } from "../data/routes";
import type {
  Coord,
  GpxStore,
  LevelFilter,
  MapState,
  RouteItem,
} from "../types";
import {
  calculateGpxDistance,
  DEFAULT_MAP_STATE,
  focusMapStateOnRoute,
  latToTileY,
  lonToTileX,
  parseGPX,
  projectToPixels,
  tileXToLon,
  tileYToLat,
  zoomMapAtPoint,
} from "../utils/mapUtils";
import MessageForm from "./MessageForm";
import RouteExtras from "./RouteExtras";
import styles from "./MapSection.module.css";

type MapSectionProps = {
  gpxStore: GpxStore;
  selectedRouteId: string | null;
  onSelectRoute: (id: string | null) => void;
  onSaveGpx: (routeId: string, points: Coord[]) => void;
  onClearGpx: (routeId: string) => void;
};

type TileItem = {
  key: string;
  src: string;
  fallbackSrc: string;
  left: number;
  top: number;
};

type DragState = {
  active: boolean;
  startX: number;
  startY: number;
  startTx: number;
  startTy: number;
  dx: number;
  dy: number;
};

const LEVEL_FILTERS: LevelFilter[] = [
  "Sve",
  "Beginner",
  "Intermediate",
  "Hard",
  "Park",
];

function findRouteById(id: string | null): RouteItem | null {
  if (!id) return null;
  for (let i = 0; i < ROUTES.length; i++) {
    if (ROUTES[i].id === id) return ROUTES[i];
  }
  return null;
}

export default function MapSection({
  gpxStore,
  selectedRouteId,
  onSelectRoute,
  onSaveGpx,
  onClearGpx,
}: MapSectionProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("Sve");
  const [mapState, setMapState] = useState<MapState>(() => {
    const q = new URLSearchParams(window.location.search);
    const lat = Number(q.get("lat")), lon = Number(q.get("lng")), zoom = Math.round(Number(q.get("zoom")));
    return lat && lon ? { centerLat: lat, centerLon: lon, zoom: Math.min(16, Math.max(9, zoom || 13)) } : DEFAULT_MAP_STATE;
  });
  const [query, setQuery] = useState("");
  const [msgMode, setMsgMode] = useState(false);
  const [msgAt, setMsgAt] = useState<{ lat: number; lng: number; zoom: number } | null>(null);
  const [mapFeedback, setMapFeedback] = useState<string | null>(null);
  const moved = useRef(false);
  const pinch = useRef(0);
  useEffect(() => {
    const q = `?lat=${mapState.centerLat.toFixed(5)}&lng=${mapState.centerLon.toFixed(5)}&zoom=${mapState.zoom}`;
    window.history.replaceState(window.history.state, "", q);
  }, [mapState]);
  const locate = () => {
    setMapFeedback(null);
    if (!navigator.geolocation) {
      setMapFeedback("Preglednik ne podržava geolokaciju.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => setMapState({ centerLat: position.coords.latitude, centerLon: position.coords.longitude, zoom: 14 }),
      () => setMapFeedback("Lokacija nije dostupna. Provjeri dozvolu u pregledniku."),
    );
  };
  const [viewSize, setViewSize] = useState({ width: 800, height: 640 });
  const [drag, setDrag] = useState<DragState>({
    active: false,
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    dx: 0,
    dy: 0,
  });

  useEffect(() => {
    const updateSize = () => {
      const el = mapRef.current;
      if (el) {
        setViewSize({
          width: el.offsetWidth || 800,
          height: el.offsetHeight || 640,
        });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const viewport = mapRef.current;
    if (!viewport) return;

    let wheelLock = false;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (wheelLock) return;
      wheelLock = true;
      setTimeout(() => {
        wheelLock = false;
      }, 120);

      const rect = viewport.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const vw = viewport.offsetWidth || 800;
      const vh = viewport.offsetHeight || 640;
      const delta = e.deltaY < 0 ? 1 : -1;

      setMapState((prev) =>
        zoomMapAtPoint(prev, prev.zoom + delta, mouseX, mouseY, vw, vh)
      );
    };

    viewport.addEventListener("wheel", handleWheel);
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, []);

  const handleSelectRoute = (id: string) => {
    const route = findRouteById(id);
    if (!route) return;
    onSelectRoute(id);
    setMapState(
      focusMapStateOnRoute(
        route,
        gpxStore[id],
        viewSize.width,
        viewSize.height
      )
    );
  };

  const handleGpxFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    if (!input.files || !input.files[0] || !selectedRouteId) return;

    const routeId = selectedRouteId;
    const file = input.files[0];
    const reader = new FileReader();

    reader.onload = (loadEvent) => {
      const text = String(loadEvent.target?.result ?? "");
      const pts = parseGPX(text);
      input.value = "";

      if (pts.length < 2) {
        setMapFeedback("GPX fajl ne sadrži dovoljno tačaka za prikaz rute.");
        return;
      }
      setMapFeedback(null);

      const step = Math.max(1, Math.floor(pts.length / 800));
      const sampled: Coord[] = [];
      for (let i = 0; i < pts.length; i += step) {
        sampled.push(pts[i]);
      }

      onSaveGpx(routeId, sampled);
      const route = findRouteById(routeId);
      if (route) {
        setMapState(
          focusMapStateOnRoute(
            route,
            sampled,
            viewSize.width,
            viewSize.height
          )
        );
      }
    };

    reader.readAsText(file);
  };

  const vw = viewSize.width;
  const vh = viewSize.height;
  const z = mapState.zoom;
  const maxTileIndex = Math.pow(2, z) - 1;
  const centerTx = lonToTileX(mapState.centerLon, z);
  const centerTy = latToTileY(mapState.centerLat, z);

  const minTx = Math.max(0, Math.floor(centerTx - vw / 512) - 1);
  const maxTx = Math.min(maxTileIndex, Math.floor(centerTx + vw / 512) + 1);
  const minTy = Math.max(0, Math.floor(centerTy - vh / 512) - 1);
  const maxTy = Math.min(maxTileIndex, Math.floor(centerTy + vh / 512) + 1);

  const tiles: TileItem[] = [];
  for (let tx = minTx; tx <= maxTx; tx++) {
    for (let ty = minTy; ty <= maxTy; ty++) {
      tiles.push({
        key: `${z}-${tx}-${ty}`,
        src: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`,
        fallbackSrc: `https://tile.openstreetmap.org/${z}/${tx}/${ty}.png`,
        left: Math.round(vw / 2 + (tx - centerTx) * 256),
        top: Math.round(vh / 2 + (ty - centerTy) * 256),
      });
    }
  }

  const gpxDots: { key: string; left: number; top: number }[] = [];
  for (let r = 0; r < ROUTES.length; r++) {
    const route = ROUTES[r];
    const pts = gpxStore[route.id];
    if (!pts || pts.length < 2) continue;

    for (let i = 0; i < pts.length; i++) {
      const p1 = projectToPixels(
        pts[i][0],
        pts[i][1],
        vw,
        vh,
        centerTx,
        centerTy,
        z
      );
      if (p1.x >= -10 && p1.x <= vw + 10 && p1.y >= -10 && p1.y <= vh + 10) {
        gpxDots.push({
          key: `${route.id}-${i}`,
          left: Math.round(p1.x),
          top: Math.round(p1.y),
        });
      }

      if (i < pts.length - 1) {
        const p2 = projectToPixels(
          pts[i + 1][0],
          pts[i + 1][1],
          vw,
          vh,
          centerTx,
          centerTy,
          z
        );
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const distPx = Math.sqrt(dx * dx + dy * dy);
        let steps = Math.floor(distPx / 4);
        if (steps > 40) steps = 40;
        for (let s = 1; s < steps; s++) {
          const frac = s / steps;
          const ix = p1.x + dx * frac;
          const iy = p1.y + dy * frac;
          if (ix >= -10 && ix <= vw + 10 && iy >= -10 && iy <= vh + 10) {
            gpxDots.push({
              key: `${route.id}-${i}-${s}`,
              left: Math.round(ix),
              top: Math.round(iy),
            });
          }
        }
      }
    }
  }

  const filteredRoutes = ROUTES.filter(
    (route) => (levelFilter === "Sve" || route.lvl === levelFilter) &&
      `${route.name} ${route.area}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selectedRoute = findRouteById(selectedRouteId);
  const selectedGpx = selectedRoute ? gpxStore[selectedRoute.id] : undefined;
  const gpxKm = selectedGpx ? calculateGpxDistance(selectedGpx) : 0;

  const beginDrag = (x: number, y: number) => {
    moved.current = false;
    setDrag({
      active: true,
      startX: x,
      startY: y,
      startTx: lonToTileX(mapState.centerLon, mapState.zoom),
      startTy: latToTileY(mapState.centerLat, mapState.zoom),
      dx: 0,
      dy: 0,
    });
  };

  const moveDrag = (x: number, y: number) => {
    if (!drag.active) return;
    setDrag((prev) => ({ ...prev, dx: x - prev.startX, dy: y - prev.startY }));
  };

  const endDrag = (x: number, y: number) => {
    if (!drag.active) return;
    const dx = x - drag.startX;
    const dy = y - drag.startY;
    const sTx = drag.startTx;
    const sTy = drag.startTy;
    setDrag({
      active: false,
      startX: 0,
      startY: 0,
      startTx: 0,
      startTy: 0,
      dx: 0,
      dy: 0,
    });
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      moved.current = true;
      setMapState((prev) => ({
        ...prev,
        centerLon: tileXToLon(sTx - dx / 256, prev.zoom),
        centerLat: tileYToLat(sTy - dy / 256, prev.zoom),
      }));
    }
  };

  return (
    <section id="karta" className="section">
      <div className="container">
        <h2 className="section-title">
          Interaktivna <span>karta</span>
        </h2>
        <p className="lead">
          Klikni rutu u listi ili marker na karti. Tačne linije rute crtaju se
          iz GPX fajla.
        </p>

        {mapFeedback && <p className="form-error" role="status">{mapFeedback}</p>}
        <div className="mapTools">
          <input type="search" placeholder="Pretraži staze i područja" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="button" className="chip" onClick={locate}>Moja lokacija</button>
          <button type="button" className={msgMode ? "chip active" : "chip"} onClick={() => { setMsgMode(!msgMode); setMsgAt(null); }}>Message mode</button>
        </div>
        {msgMode && <p className="warn">Klikni na mapu gdje želiš ostaviti poruku.</p>}

        <div className={styles.layout}>
          <div className={styles.sidebar}>
            <div className={styles.filterBar}>
              {LEVEL_FILTERS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={levelFilter === lvl ? "chip active" : "chip"}
                  onClick={() => setLevelFilter(lvl)}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <div>
              {filteredRoutes.map((route) => {
                const lvlLabel =
                  route.lvl === "Unknown" ? "Težina nije navedena" : route.lvl;
                const hasGpx = Boolean(gpxStore[route.id]);
                return (
                  <button
                    key={route.id}
                    type="button"
                    className={
                      selectedRouteId === route.id
                        ? `${styles.routeBtn} ${styles.routeActive}`
                        : styles.routeBtn
                    }
                    onClick={() => handleSelectRoute(route.id)}
                  >
                    <h3>{route.name}</h3>
                    <span className={`tag ${route.lvl}`}>{lvlLabel}</span>
                    <span className="tag">{route.area}</span>
                    {(route.km || hasGpx) && (
                      <div className={styles.routeMeta}>
                        {route.km ? `${route.km} km` : ""}
                        {route.up ? ` · ↑ ${route.up} m` : ""}
                        {hasGpx ? " · ✓ GPX" : ""}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.main}>
            <div id="map" ref={mapRef} className={styles.viewport}>
              <div className={styles.controls}>
                <button
                  type="button"
                  className={styles.mapBtn}
                  onClick={() =>
                    setMapState((prev) => ({
                      ...prev,
                      zoom: Math.min(16, prev.zoom + 1),
                    }))
                  }
                >
                  +
                </button>
                <button
                  type="button"
                  className={styles.mapBtn}
                  onClick={() =>
                    setMapState((prev) => ({
                      ...prev,
                      zoom: Math.max(9, prev.zoom - 1),
                    }))
                  }
                >
                  -
                </button>
                <button
                  type="button"
                  className={styles.mapBtn}
                  onClick={() => setMapState(DEFAULT_MAP_STATE)}
                >
                  Reset
                </button>
              </div>

              <div
                className={styles.stage}
                style={{ left: `${drag.dx}px`, top: `${drag.dy}px`, cursor: msgMode ? "crosshair" : undefined }}
                onClick={(e) => {
                  if (!msgMode || moved.current || (e.target as HTMLElement).tagName === "BUTTON") return;
                  const r = mapRef.current!.getBoundingClientRect();
                  setMsgAt({ lat: tileYToLat(centerTy + (e.clientY - r.top - vh / 2) / 256, z), lng: tileXToLon(centerTx + (e.clientX - r.left - vw / 2) / 256, z), zoom: z });
                }}
                onMouseDown={(e) => {
                  const target = e.target as HTMLElement;
                  if (target && target.tagName === "BUTTON") return;
                  e.preventDefault();
                  beginDrag(e.clientX, e.clientY);
                }}
                onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
                onMouseUp={(e) => endDrag(e.clientX, e.clientY)}
                onTouchStart={(e) => {
                  const target = e.target as HTMLElement;
                  if (target && target.tagName === "BUTTON") return;
                  const t = e.touches[0];
                  const b = e.touches[1];
                  if (b) {
                    pinch.current = Math.hypot(t.clientX - b.clientX, t.clientY - b.clientY);
                    moved.current = true;
                    setDrag((prev) => ({ ...prev, active: false, dx: 0, dy: 0 }));
                    return;
                  }
                  if (t) beginDrag(t.clientX, t.clientY);
                }}
                onTouchMove={(e) => {
                  const t = e.touches[0];
                  const b = e.touches[1];
                  if (b) {
                    const d = Math.hypot(t.clientX - b.clientX, t.clientY - b.clientY);
                    const step = d > pinch.current * 1.35 ? 1 : d < pinch.current * 0.74 ? -1 : 0;
                    if (step) {
                      pinch.current = d;
                      const r = mapRef.current!.getBoundingClientRect();
                      setMapState((prev) => zoomMapAtPoint(prev, prev.zoom + step, (t.clientX + b.clientX) / 2 - r.left, (t.clientY + b.clientY) / 2 - r.top, vw, vh));
                    }
                    return;
                  }
                  if (t) moveDrag(t.clientX, t.clientY);
                }}
                onTouchEnd={(e) => {
                  const t = e.changedTouches[0];
                  if (t) endDrag(t.clientX, t.clientY);
                }}
                onTouchCancel={() => setDrag((prev) => ({ ...prev, active: false, dx: 0, dy: 0 }))}
                onDoubleClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (target && target.tagName === "BUTTON") return;
                  const viewport = mapRef.current;
                  if (!viewport) return;
                  const rect = viewport.getBoundingClientRect();
                  const mouseX = e.clientX - rect.left;
                  const mouseY = e.clientY - rect.top;
                  setMapState((prev) =>
                    zoomMapAtPoint(prev, prev.zoom + 1, mouseX, mouseY, vw, vh)
                  );
                }}
              >
                {tiles.map((tile) => (
                  <img
                    key={tile.key}
                    className={styles.tile}
                    src={tile.src}
                    alt=""
                    style={{ left: `${tile.left}px`, top: `${tile.top}px` }}
                    onDragStart={(e) => e.preventDefault()}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.getAttribute("data-fallback")) {
                        img.setAttribute("data-fallback", "1");
                        img.src = tile.fallbackSrc;
                      }
                    }}
                  />
                ))}

                {MOUNTS.map((mount) => {
                  const pos = projectToPixels(
                    mount[1],
                    mount[2],
                    vw,
                    vh,
                    centerTx,
                    centerTy,
                    z
                  );
                  return (
                    <div
                      key={mount[0]}
                      className={styles.mountLabel}
                      style={{
                        left: `${Math.round(pos.x)}px`,
                        top: `${Math.round(pos.y)}px`,
                      }}
                    >
                      {mount[0]}
                    </div>
                  );
                })}

                {gpxDots.map((dot) => (
                  <div
                    key={dot.key}
                    className={styles.gpxDot}
                    style={{ left: `${dot.left}px`, top: `${dot.top}px` }}
                  />
                ))}

                {ROUTES.map((route) => {
                  const pts = gpxStore[route.id];
                  const coord = pts && pts.length > 0 ? pts[0] : route.pos;
                  const pos = projectToPixels(
                    coord[0],
                    coord[1],
                    vw,
                    vh,
                    centerTx,
                    centerTy,
                    z
                  );
                  return (
                    <button
                      key={route.id}
                      type="button"
                      title={route.name}
                      className={
                        selectedRouteId === route.id
                          ? `${styles.pin} ${styles.pinActive}`
                          : styles.pin
                      }
                      style={{
                        left: `${Math.round(pos.x)}px`,
                        top: `${Math.round(pos.y)}px`,
                      }}
                      onClick={() => handleSelectRoute(route.id)}
                    />
                  );
                })}
              </div>

              <div className={styles.coords}>
                {mapState.centerLat.toFixed(3)} N,{" "}
                {mapState.centerLon.toFixed(3)} E · Zoom {mapState.zoom} · Tiles
                © Esri
              </div>
            </div>

            {msgAt && <MessageForm at={msgAt} onClose={() => { setMsgAt(null); setMsgMode(false); }} />}

            {selectedRoute && (
              <div className={styles.routeCard}>
                <div className={styles.cardHeader}>
                  <h3>{selectedRoute.name}</h3>
                  <button
                    type="button"
                    className={styles.cardClose}
                    onClick={() => onSelectRoute(null)}
                  >
                    ×
                  </button>
                </div>
                <div>
                  <span className={`tag ${selectedRoute.lvl}`}>
                    {selectedRoute.lvl === "Unknown"
                      ? "Težina nije navedena"
                      : selectedRoute.lvl}
                  </span>
                  <span className="tag">{selectedRoute.area}</span>
                </div>

                <div className={styles.kv}>
                  {selectedRoute.km && (
                    <div className={styles.kvItem}>
                      {selectedRoute.km} km
                      <small>dužina</small>
                    </div>
                  )}
                  {selectedRoute.up && (
                    <div className={styles.kvItem}>
                      ↑ {selectedRoute.up} m<small>uspon</small>
                    </div>
                  )}
                  {selectedRoute.down && (
                    <div className={styles.kvItem}>
                      ↓ {selectedRoute.down} m<small>spust</small>
                    </div>
                  )}
                  {selectedGpx && gpxKm > 0 && (
                    <div className={styles.kvItem}>
                      {gpxKm.toFixed(1)} km
                      <small>iz tvog GPX-a</small>
                    </div>
                  )}
                </div>

                <p className={styles.cardNote}>{selectedRoute.note}</p>
                <p className={styles.cardStatus}>
                  {selectedGpx
                    ? "Linija je nacrtana iz tvog GPX fajla."
                    : "Linija još nije nacrtana: marker pokazuje samo otprilike područje."}
                </p>

                <RouteExtras key={selectedRoute.id} id={selectedRoute.id} pos={selectedRoute.pos} gpx={selectedGpx} />

                <div className={styles.cardActions}>
                  <a
                    className="btn compact ghost"
                    href={selectedRoute.src}
                    target="_blank"
                  >
                    Izvor / GPX
                  </a>
                  <label htmlFor="gpxFile" className="btn compact">
                    Učitaj GPX
                  </label>
                  <input
                    id="gpxFile"
                    type="file"
                    accept=".gpx"
                    className="hide"
                    onChange={handleGpxFileChange}
                  />
                  {selectedGpx && (
                    <button
                      type="button"
                      className="btn compact ghost"
                      onClick={() => onClearGpx(selectedRoute.id)}
                    >
                      Ukloni liniju
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}