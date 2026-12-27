import { useEffect, useState } from "react";
import { Link } from "react-router";
import { db } from "../../lib/supabase";
import type { MapMessage, MsgStatus } from "../../lib/messages";
export default function Inbox() {
  const [messages, setMessages] = useState<MapMessage[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const refreshMessages = async () => {
    const { data, error } = await db.from("messages").select("*").order("created_at", { ascending: false });
    if (error) { setFeedback(error.message); return; }
    setFeedback(null);
    setMessages((data ?? []).map((message) => ({ ...message, senderName: message.sender_name, createdAt: message.created_at })));
  };
  useEffect(() => {
    void refreshMessages();
    const { data } = db.auth.onAuthStateChange(() => { window.setTimeout(() => void refreshMessages(), 0); });
    return () => data.subscription.unsubscribe();
  }, []);
  return <div className="container msgInbox">
    <h3>Poruke ({messages.filter((message) => message.status === "novo").length})</h3>
    {feedback && <p className="form-error">{feedback}</p>}
    {!messages.length && !feedback && <p>Nema poruka. Za pregled se prijavi preko opcije Moj nalog gore desno.</p>}
    {messages.map((message) => <article key={message.id}>
      <b>{message.type}</b> · {message.senderName} · {new Date(message.createdAt).toLocaleString("bs")}
      <p>{message.message}</p>
      <select value={message.status} onChange={(event) => db.from("messages").update({ status: event.target.value as MsgStatus }).eq("id", message.id).then(() => void refreshMessages())}>
        {["novo", "u obradi", "riješeno", "odbijeno"].map((status) => <option key={status}>{status}</option>)}
      </select>
      <Link className="btn compact ghost" to={`/karta?lat=${message.lat}&lng=${message.lng}&zoom=16`}>Prikaži na mapi</Link>
      <button type="button" className="btn compact ghost" onClick={() => db.from("messages").delete().eq("id", message.id).then(() => void refreshMessages())}>Obriši</button>
    </article>)}
  </div>;
}
