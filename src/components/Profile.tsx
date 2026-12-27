import { useEffect, useState } from "react";
import { db } from "../lib/supabase";
import { RANKS } from "../lib/ranks";

export default function Profile() {
  const [id, setId] = useState("");
  const [p, setP] = useState({ username: "", bio: "", rank: RANKS[0], avatar_url: "" });
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_e, s) => {
      setId(s?.user.id ?? "");
      if (s) setTimeout(async () => {
        const { data: row } = await db.from("profiles").select("username, bio, rank, avatar_url").eq("id", s.user.id).single();
        if (row) setP({ ...row, bio: row.bio ?? "", avatar_url: row.avatar_url ?? "" });
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const saveProfile = async () => {
    const { error } = await db.from("profiles").update({ bio: p.bio, rank: p.rank }).eq("id", id);
    alert(error ? error.message : "Profil je sačuvan.");
  };
  const avatar = async (file?: File) => {
    if (!file) return;
    const up = await db.storage.from("avatars").upload(id, file, { upsert: true, contentType: file.type });
    if (up.error) return alert(up.error.message);
    const url = `${db.storage.from("avatars").getPublicUrl(id).data.publicUrl}?v=${Date.now()}`;
    const { error } = await db.from("profiles").update({ avatar_url: url }).eq("id", id);
    if (error) alert(error.message); else setP((x) => ({ ...x, avatar_url: url }));
  };
  return (
    <section className="section"><div className="container">
      <h2 className="section-title">Moj <span>profil</span></h2>
      {!id ? <p>Prijavi se gore desno.</p> : <div className="msgForm profile">
        {p.avatar_url && <img src={p.avatar_url} alt="Slika profila" />}
        <b>{p.username}</b>
        <label>Slika (PNG/JPG, do 2 MB) <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => avatar(e.target.files?.[0])} /></label>
        <textarea rows={4} maxLength={500} placeholder="Opis: o tebi, tvom biciklu…" value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} />
        <select value={p.rank} onChange={(e) => setP({ ...p, rank: e.target.value })}>{RANKS.map((r) => <option key={r}>{r}</option>)}</select>
        <button type="button" className="btn compact" onClick={saveProfile}>Sačuvaj</button>
        <button type="button" className="btn compact ghost" onClick={() => db.auth.signOut()}>Odjava</button>
      </div>}
    </div></section>
  );
}
