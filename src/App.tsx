import { useEffect, useState } from "react";
import { Route, Routes } from "react-router";
import AdminPanel from "./components/AdminPanel";
import BikesSection from "./components/BikesSection";
import Leaderboard from "./components/Leaderboard";
import Record from "./components/Record";
import Profile from "./components/Profile";
import Blog from "./components/Blog";
import Events from "./components/Events";
import Footer from "./components/Footer";
import GearSection from "./components/GearSection";
import GettingStarted from "./components/GettingStarted";
import Header from "./components/Header";
import Guide from "./components/Guide";
import Hero from "./components/Hero";
import MapSection from "./components/MapSection";
import Modal from "./components/Modal";
import ShopsSection from "./components/ShopsSection";
import { MOUNTS, ROUTES } from "./data/routes";
import { useIsAdmin } from "./lib/useIsAdmin";
import type { Coord, GpxStore, ModalItem } from "./types";
import {
  countGpxTracks,
  loadGpxStore,
  loadThemePreference,
  saveGpxStore,
  saveThemePreference,
} from "./utils/mapUtils";

export default function App() {
  const [gpxStore, setGpxStore] = useState<GpxStore>(loadGpxStore());
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [modalItem, setModalItem] = useState<ModalItem>(null);
  const isAdmin = useIsAdmin();
  const [darkMode, setDarkMode] = useState<boolean>(loadThemePreference());

  useEffect(() => {
    saveGpxStore(gpxStore);
  }, [gpxStore]);

  useEffect(() => {
    document.body.className = darkMode ? "dark" : "";
    saveThemePreference(darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modalItem !== null) {
          setModalItem(null);
        } else if (selectedRouteId !== null) {
          setSelectedRouteId(null);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalItem, selectedRouteId]);

  const handleSaveGpx = (routeId: string, points: Coord[]) => {
    setGpxStore((prev) => ({ ...prev, [routeId]: points }));
  };

  const handleClearGpx = (routeId: string) => {
    setGpxStore((prev) => {
      const next: GpxStore = {};
      for (const key in prev) {
        if (key !== routeId) {
          next[key] = prev[key];
        }
      }
      return next;
    });
  };

  return (
    <>
      <Header
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
      />
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <Hero
                routeCount={ROUTES.length}
                mountCount={MOUNTS.length}
                gpxCount={countGpxTracks(gpxStore)}
              />
            }
          />
          <Route
            path="/karta"
            element={
              <MapSection
                gpxStore={gpxStore}
                selectedRouteId={selectedRouteId}
                onSelectRoute={setSelectedRouteId}
                onSaveGpx={handleSaveGpx}
                onClearGpx={handleClearGpx}
              />
            }
          />
          <Route path="/pocetak" element={<GettingStarted />} />
          <Route
            path="/bicikli"
            element={
              <BikesSection
                onOpenBike={(bike) => setModalItem({ kind: "bike", bike })}
              />
            }
          />
          <Route
            path="/oprema"
            element={
              <GearSection
                onOpenGear={(gear) => setModalItem({ kind: "gear", gear })}
              />
            }
          />
          <Route path="/ducani" element={<ShopsSection />} />
          <Route path="/eventi" element={<Events />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/snimaj" element={<Record />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/vodic" element={<Guide />} />
          <Route
            path="/admin"
            element={
              <>
              <AdminPanel isAdmin={isAdmin} />
              </>
            }
          />
        </Routes>
      </main>
      <Footer />
      <Modal item={modalItem} onClose={() => setModalItem(null)} />
    </>
  );
}