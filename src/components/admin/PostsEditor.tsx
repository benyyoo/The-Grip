import { useState } from "react";
import type { FormEvent } from "react";
import { newId, useContent } from "../../store/ContentContext";
import type { Post, PostKind } from "../../types";
import { formatDate } from "../Blog";
import { Field, inputClass } from "./Field";
import styles from "./Admin.module.css";

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export default function PostsEditor() {
  const { content, save, remove } = useContent();
  const [draft, setDraft] = useState<Post | null>(null);
  const [isNew, setIsNew] = useState(false);

  const setField = (k: keyof Post, v: string) =>
    setDraft((d) => (d ? ({ ...d, [k]: v } as Post) : d));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    save("posts", {
      ...draft,
      title: draft.title.trim(),
      body: draft.body.trim(),
      location: draft.location.trim(),
      eventDate: draft.kind === "event" ? draft.eventDate : "",
    });
    setDraft(null);
  };

  const posts = [...content.posts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div className={styles.toolbar}>
        <span className={styles.note}>
          Vijesti i eventi koji se prikazuju na stranici Blog i eventi.
        </span>
        <button
          type="button"
          className="btn compact"
          onClick={() => {
            setIsNew(true);
            setDraft({
              id: newId("p"),
              kind: "vijest",
              title: "",
              date: today(),
              eventDate: "",
              location: "",
              body: "",
            });
          }}
        >
          + Nova objava
        </button>
      </div>

      {draft && (
        <form className={styles.form} onSubmit={submit}>
          <h3>{isNew ? "Nova objava" : "Uredi objavu"}</h3>
          <div className={styles.formGrid}>
            <Field label="Vrsta">
              <select
                className={inputClass}
                value={draft.kind}
                onChange={(e) => setField("kind", e.target.value as PostKind)}
              >
                <option value="vijest">Vijest</option>
                <option value="event">Event</option>
              </select>
            </Field>
            <Field label="Datum objave">
              <input
                className={inputClass}
                type="date"
                value={draft.date}
                onChange={(e) => setField("date", e.target.value)}
                required
              />
            </Field>
            <Field label="Naslov" wide>
              <input
                className={inputClass}
                value={draft.title}
                onChange={(e) => setField("title", e.target.value)}
                required
              />
            </Field>
            {draft.kind === "event" && (
              <>
                <Field label="Datum eventa">
                  <input
                    className={inputClass}
                    type="date"
                    value={draft.eventDate}
                    onChange={(e) => setField("eventDate", e.target.value)}
                    required
                  />
                </Field>
                <Field label="Lokacija">
                  <input
                    className={inputClass}
                    value={draft.location}
                    onChange={(e) => setField("location", e.target.value)}
                  />
                </Field>
              </>
            )}
            <Field label="Tekst" wide>
              <textarea
                className={inputClass}
                style={{ minHeight: 160 }}
                value={draft.body}
                onChange={(e) => setField("body", e.target.value)}
                required
              />
            </Field>
          </div>
          <div className={styles.actions}>
            <button type="submit" className="btn">
              Objavi
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setDraft(null)}
            >
              Odustani
            </button>
          </div>
        </form>
      )}

      <div className={styles.list}>
        {posts.map((p) => (
          <div className={styles.item} key={p.id}>
            <div className={styles.itemMain}>
              <strong>{p.title}</strong>
              <small>
                {p.kind === "event" ? "Event" : "Vijest"} · {formatDate(p.date)}
                {p.kind === "event" && p.eventDate
                  ? ` · održava se ${formatDate(p.eventDate)}`
                  : ""}
              </small>
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                className="btn compact ghost"
                onClick={() => {
                  setIsNew(false);
                  setDraft(p);
                }}
              >
                Uredi
              </button>
              <button
                type="button"
                className={`btn compact ghost ${styles.danger}`}
                onClick={() => {
                  if (window.confirm(`Obrisati "${p.title}"?`)) {
                    remove("posts", p.id);
                  }
                }}
              >
                Obriši
              </button>
            </div>
          </div>
        ))}
        {posts.length === 0 && <p className="missing">Nema objava.</p>}
      </div>
    </div>
  );
}
