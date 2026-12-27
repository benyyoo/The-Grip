import { useState } from "react";
import { db } from "../lib/supabase";

export default function MessageForm({ at, onClose }: { at: { lat: number; lng: number; zoom: number }; onClose: () => void }) {
  const [messageType, setMessageType] = useState("Upozorenje na terenu");
  const [message, setMessage] = useState("");
  const [senderName, setSenderName] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const sendMessage = async () => {
    if (!message.trim()) { setFeedback("Unesi tekst poruke prije slanja."); return; }
    setIsSending(true);
    setFeedback(null);
    const { error } = await db.from("messages").insert({ ...at, type: messageType, message: message.trim(), sender_name: senderName.trim() || "Anonimno" });
    setIsSending(false);
    if (error) { setFeedback("Poruka nije poslana. Pokušaj ponovo."); return; }
    onClose();
  };
  return <div className="msgForm drawer">
    {feedback && <p className="form-error">{feedback}</p>}
    <select value={messageType} onChange={(event) => setMessageType(event.target.value)}>
      {["Bug / greška", "Prijedlog lokacije", "Upozorenje na terenu", "Opšta poruka"].map((type) => <option key={type}>{type}</option>)}
    </select>
    <textarea rows={3} placeholder="Tvoja poruka" value={message} onChange={(event) => setMessage(event.target.value)} />
    <input placeholder="Ime / kontakt (opciono)" value={senderName} onChange={(event) => setSenderName(event.target.value)} />
    <button type="button" className="btn compact" disabled={isSending} onClick={() => void sendMessage()}>{isSending ? "Šaljem…" : "Pošalji"}</button>
    <button type="button" className="btn compact ghost" onClick={onClose}>Odustani</button>
  </div>;
}
