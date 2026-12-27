import { useEffect, useState } from "react";
import { load, save } from "../lib/messages";
import { db } from "../lib/supabase";
import { downloadGpx } from "../lib/gpx";
import type { Coord } from "../types";

type RouteStatus = { text: string; at: string };
export default function RouteExtras({ id, pos, gpx }: { id: string; pos: Coord; gpx?: Coord[] }) {
  const [status, setStatus] = useState<RouteStatus>();
  const [isFavorite, setIsFavorite] = useState(() => load<string[]>("favs", []).includes(id));
  const [weather, setWeather] = useState("");
  const [feedback, setFeedback] = useState<{ type: "error" | "ok"; text: string } | null>(null);
  useEffect(() => {
    db.from("route_status").select("text, at").eq("route_id", id).order("at", { ascending: false }).limit(1)
      .then(({ data }) => setStatus(data?.[0]));
  }, [id]);
  const reportStatus = async (statusText: string) => {
    setFeedback(null);
    const { error } = await db.from("route_status").insert({ route_id: id, text: statusText });
    if (error) {
      setFeedback({
        type: "error",
        text: "Za prijavu stanja prijavi se preko opcije Moj nalog gore desno.",
      });
      return;
    }
    setStatus({ text: statusText, at: new Date().toISOString() });
    setFeedback({ type: "ok", text: "Stanje staze je prijavljeno." });
  };
  const toggleFavorite = () => {
    const favorites = load<string[]>("favs", []).filter((favoriteId) => favoriteId !== id);
    save("favs", isFavorite ? favorites : [...favorites, id]);
    setIsFavorite((current) => !current);
  };
  const loadForecast = async () => {
    setWeather("Učitavam…");
    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos[0]}&longitude=${pos[1]}&current=temperature_2m,precipitation,wind_speed_10m`);
      if (!response.ok) throw new Error("Forecast request failed");
      const currentWeather = (await response.json()).current;
      setWeather(`${currentWeather.temperature_2m} °C · padavine ${currentWeather.precipitation} mm · vjetar ${currentWeather.wind_speed_10m} km/h`);
    } catch { setWeather("Prognoza nije dostupna."); }
  };
  const statusColor = !status ? "gray" : status.text === "Suho" ? "green" : status.text === "Zatvoreno" ? "red" : "orange";
  return <div className="mapTools">
    <p style={{ width: "100%" }}><span style={{ color: statusColor }}>●</span> {status ? `${status.text} (${new Date(status.at).toLocaleString("bs")})` : "Nema prijave o stanju"}</p>
    {feedback && (
      <p className={feedback.type === "error" ? "form-error" : "form-ok"}>
        {feedback.text}
      </p>
    )}
    {["Suho", "Blato", "Palo drvo", "Zatvoreno"].map((statusText) => <button type="button" className="chip" key={statusText} onClick={() => void reportStatus(statusText)}>{statusText}</button>)}
    <button type="button" className="chip" onClick={toggleFavorite}>{isFavorite ? "★ Favorit" : "☆ Favorit"}</button>
    <button type="button" className="chip" onClick={() => void loadForecast()}>Vrijeme</button>
    {gpx && <button type="button" className="chip" onClick={() => downloadGpx(id, gpx)}>Preuzmi GPX</button>}
    {weather && <p>{weather}</p>}
  </div>;
}
