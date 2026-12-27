import { useState } from "react";
import { db } from "../lib/supabase";
export default function Roles() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("admin");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<"error" | "ok">("error");
  const updateRole = async () => {
    if (!email.trim()) { setFeedback("Unesi email korisnika."); return; }
    const { error } = await db.rpc("set_role", { target_email: email.trim(), new_role: role });
    setFeedbackType(error ? "error" : "ok");
    setFeedback(error ? error.message : "Uloga je promijenjena.");
  };
  return <div className="container pills">
    <h3>Uloge</h3>
    <input className="nice" type="email" placeholder="Email korisnika" value={email} onChange={(event) => setEmail(event.target.value)} />
    <select className="nice" value={role} onChange={(event) => setRole(event.target.value)}>{["admin", "moderator", "user"].map((roleName) => <option key={roleName}>{roleName}</option>)}</select>
    <button type="button" className="btn compact" onClick={() => void updateRole()}>Sačuvaj</button>
    {feedback && <p className={feedbackType === "error" ? "form-error" : "form-ok"}>{feedback}</p>}
  </div>;
}
