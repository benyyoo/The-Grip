import { useEffect, useState } from "react";
import { RANKS } from "../lib/ranks";
import { db } from "../lib/supabase";
import { ROUTES } from "../data/siteData";

type Ride = { id: number; user_id: string; seconds: number; profiles: { username: string; avatar_url: string | null; rank: string; bio: string | null } | null };
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export default function Leaderboard() {
  const [route, setRoute] = useState(ROUTES[0].id);
  const [rank, setRank] = useState("");
  const [byRank, setByRank] = useState(false);
  const [all, setRides] = useState<Ride[]>([]);
  useEffect(() => {
    db.from("rides").select("id, user_id, seconds, profiles(username, avatar_url, rank, bio)").eq("route_id", route).order("seconds").limit(200).then(({ data }) => {
      const rows = (data ?? []) as unknown as Ride[];
      setRides(rows.filter((r, i) => rows.findIndex((x) => x.user_id === r.user_id) === i));
    });
  }, [route]);
  const level = (r: Ride) => RANKS.indexOf(r.profiles?.rank ?? "");
  const rides = all.filter((r) => !rank || r.profiles?.rank === rank);
  if (byRank) rides.sort((a, b) => level(a) - level(b) || a.seconds - b.seconds);
  return (
    <section className="section"><div className="container">
      <h2 className="section-title">Leader<span>board</span></h2>
      <div className="pills">{ROUTES.map((r) => <button type="button" key={r.id} className={r.id === route ? "chip active" : "chip"} onClick={() => setRoute(r.id)}>{r.name}</button>)}</div>
      <div className="filters">
        <select className="nice" value={rank} onChange={(e) => setRank(e.target.value)}><option value="">Svi rangovi</option>{RANKS.map((r) => <option key={r}>{r}</option>)}</select>
        <select className="nice" value={byRank ? "rank" : "time"} onChange={(e) => setByRank(e.target.value === "rank")}><option value="time">Po vremenu</option><option value="rank">Od početnika do experta</option></select>
      </div>
      {!rides.length && <p>Još nema vremena za ovu stazu.</p>}
      <div className="podium">{rides.slice(0, 3).map((r, i) => <div key={r.id} className={`place p${i + 1}`}>
        {r.profiles?.avatar_url ? <img src={r.profiles.avatar_url} alt="" /> : <span className="noimg">{r.profiles?.username[0]}</span>}
        <b>{byRank ? "" : ["🥇", "🥈", "🥉"][i]} {r.profiles?.username}</b><small>{r.profiles?.rank}</small>{r.profiles?.bio && <small>{r.profiles.bio.slice(0, 60)}</small>}<span>{fmt(r.seconds)}</span>
      </div>)}</div>
      {rides.slice(3).map((r, i) => <div key={r.id} className="row"><span>{i + 4}. {r.profiles?.username} · {r.profiles?.rank}</span><b>{fmt(r.seconds)}</b></div>)}
    </div></section>
  );
}
