import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { db } from "../lib/supabase";
import { ROUTES } from "../data/siteData";
import { downloadGpx } from "../lib/gpx";
import type { Coord } from "../types";

export default function Record() {
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const [trackPoints, setTrackPoints] = useState<Coord[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState(ROUTES[0].id);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<"error" | "ok">("error");

  useEffect(() => {
    if (!mapElementRef.current) return;
    const map = L.map(mapElementRef.current).setView([43.82, 18.41], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map);
    routeLineRef.current = L.polyline([], { color: "#e4572e", weight: 5 }).addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
    };
  }, []);

  useEffect(() => {
    routeLineRef.current?.setLatLngs(trackPoints);
    if (trackPoints.length) mapRef.current?.setView(trackPoints[trackPoints.length - 1], 16);
  }, [trackPoints]);

  useEffect(() => {
    if (!isRecording) return;
    const timerId = window.setInterval(() => setElapsedSeconds(Math.round((Date.now() - startedAt) / 1000)), 500);
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        if (position.coords.accuracy <= 40) {
          setTrackPoints((current) => [...current, [position.coords.latitude, position.coords.longitude]]);
        }
      },
      () => {
        setFeedbackType("error");
        setFeedback("GPS nije dostupan. Provjeri dozvolu za lokaciju u pregledniku.");
        setIsRecording(false);
      },
      { enableHighAccuracy: true },
    );
    const wakeLockPromise = navigator.wakeLock?.request("screen").catch(() => undefined);
    return () => {
      window.clearInterval(timerId);
      navigator.geolocation.clearWatch(watchId);
      wakeLockPromise?.then((wakeLock) => wakeLock?.release());
    };
  }, [isRecording, startedAt]);

  const toggleRecording = () => {
    setFeedback(null);
    if (isRecording) {
      setElapsedSeconds(Math.round((Date.now() - startedAt) / 1000));
      setIsRecording(false);
      return;
    }
    setTrackPoints([]);
    setElapsedSeconds(0);
    setStartedAt(Date.now());
    setIsRecording(true);
  };

  const publishRide = async () => {
    const { error } = await db.from("rides").insert({ route_id: selectedRouteId, seconds: elapsedSeconds });
    if (error) {
      setFeedback("Za objavu vremena prijavi se preko opcije Moj nalog gore desno.");
      setFeedbackType("error");
      return;
    }
    setFeedbackType("ok");
    setFeedback("Vrijeme je objavljeno na leaderboard.");
    setElapsedSeconds(0);
  };

  return (
    <section className="section"><div className="container">
      <h2 className="section-title">Snimi <span>vožnju</span></h2>
      <div className="timer">{String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:{String(elapsedSeconds % 60).padStart(2, "0")}</div>
      {feedback && <p className={feedbackType === "error" ? "form-error" : "form-ok"}>{feedback}</p>}
      <div className="pills">
        <select className="nice" value={selectedRouteId} onChange={(event) => setSelectedRouteId(event.target.value)}>{ROUTES.map((route) => <option key={route.id} value={route.id}>{route.name}</option>)}</select>
        <button type="button" className="btn" onClick={toggleRecording}>{isRecording ? "Stop" : "Start"}</button>
        {!isRecording && elapsedSeconds > 0 && <button type="button" className="btn" onClick={() => void publishRide()}>Objavi na leaderboard</button>}
        {!isRecording && trackPoints.length > 1 && <button type="button" className="chip" onClick={() => downloadGpx("voznja", trackPoints)}>GPX</button>}
      </div>
      <div ref={mapElementRef} className="recMap" />
    </div></section>
  );
}
