import { useEffect, useState } from "react";
import Calendar from "./Calendar";
import { ROUTES } from "../data/siteData";
import { db } from "../lib/supabase";

type EventItem = {
  id: number;
  route: string;
  date: string;
  time: string;
  level: string;
  max: number;
  ok: boolean;
};
type EventForm = { route: string; date: string; time: string; level: string; max: number };

export default function Events({ admin = false }: { admin?: boolean }) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventForm>({ route: "", date: "", time: "", level: "Beginner", max: 8 });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<"error" | "ok">("error");

  const refreshEvents = async () => {
    const { data, error } = await db.from("events").select("*");
    if (error) {
      setFeedback(error.message);
      setFeedbackType("error");
      return;
    }
    setEvents((data ?? []) as EventItem[]);
  };

  useEffect(() => {
    void refreshEvents();
    const { data } = db.auth.onAuthStateChange(() => { window.setTimeout(() => void refreshEvents(), 0); });
    return () => data.subscription.unsubscribe();
  }, []);

  const visibleEvents = events
    .filter((event) => admin || event.ok)
    .sort((first, second) => (first.date + first.time).localeCompare(second.date + second.time));

  const submitEvent = async () => {
    setFeedback(null);
    if (!form.route.trim() || !form.date || !form.time) {
      setFeedbackType("error");
      setFeedback("Upiši stazu, datum i vrijeme.");
      return;
    }
    const { error } = await db.from("events").insert(form);
    if (error) {
      setFeedbackType("error");
      setFeedback("Za slanje zahtjeva potrebno je prijaviti se preko opcije Moj nalog gore desno.");
      return;
    }
    setForm((current) => ({ ...current, route: "" }));
    setFeedbackType("ok");
    setFeedback("Zahtjev čeka odobrenje admina.");
  };

  return (
    <section className="section"><div className="container msgInbox">
      <h3>{admin ? "Zahtjevi za evente" : "Kalendar spustova"}</h3>
      {feedback && <p className={feedbackType === "error" ? "form-error" : "form-ok"}>{feedback}</p>}
      {!admin && <div className="msgForm">
        <Calendar value={form.date} marked={events.filter((event) => event.ok).map((event) => event.date)} onPick={(date) => setForm((current) => ({ ...current, date }))} />
        {form.date && visibleEvents.filter((event) => event.date === form.date).map((event) => <p key={event.id}>{event.time.slice(0, 5)} · {event.route} · {event.level}</p>)}
        <div className="pills">{["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"].map((time) => <button type="button" key={time} className={form.time === time ? "chip active" : "chip"} onClick={() => setForm((current) => ({ ...current, time }))}>{time}</button>)}</div>
        <select value={form.route} onChange={(event) => setForm((current) => ({ ...current, route: event.target.value }))}><option value="">Izaberi stazu</option>{ROUTES.map((route) => <option key={route.id}>{route.name}</option>)}</select>
        <select value={form.level} onChange={(event) => setForm((current) => ({ ...current, level: event.target.value }))}>{["Beginner", "Intermediate", "Hard", "Park"].map((level) => <option key={level}>{level}</option>)}</select>
        <input type="number" min={1} aria-label="Maksimalan broj ljudi" value={form.max} onChange={(event) => setForm((current) => ({ ...current, max: Number(event.target.value) }))} />
        <button type="button" className="btn compact" onClick={() => void submitEvent()}>Pošalji zahtjev</button>
      </div>}
      {visibleEvents.map((event) => <article key={event.id}>
        <b>{event.date} {event.time}</b> · {event.route} · {event.level} · do {event.max} ljudi
        {admin && <div>
          {!event.ok && <button type="button" className="btn compact" onClick={() => db.from("events").update({ ok: true }).eq("id", event.id).then(() => void refreshEvents())}>Odobri</button>}
          <button type="button" className="btn compact ghost" onClick={() => db.from("events").delete().eq("id", event.id).then(() => void refreshEvents())}>Obriši</button>
        </div>}
      </article>)}
    </div></section>
  );
}
