import { useState } from "react";
import type { FormEvent } from "react";
import { newId, useContent } from "../../store/ContentContext";
import type { Shop } from "../../types";
import { Field, inputClass } from "./Field";
import styles from "./Admin.module.css";

export default function ShopsEditor() {
  const { content, save, remove } = useContent();
  const [draft, setDraft] = useState<Shop | null>(null);
  const [isNew, setIsNew] = useState(false);

  const setField = (k: keyof Shop, v: string) =>
    setDraft((d) => (d ? { ...d, [k]: v } : d));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const url = draft.url.trim();
    if (url && !/^https?:\/\//i.test(url)) {
      window.alert("Link mora počinjati sa http:// ili https://");
      return;
    }
    save("shops", { ...draft, name: draft.name.trim(), url });
    setDraft(null);
  };

  return (
    <div>
      <div className={styles.toolbar}>
        <span className={styles.note}>Prodavnice za stranicu "Gdje kupiti".</span>
        <button
          type="button"
          className="btn compact"
          onClick={() => {
            setIsNew(true);
            setDraft({
              id: newId("s"),
              name: "",
              address: "",
              phone: "",
              desc: "",
              url: "",
              urlLabel: "",
            });
          }}
        >
          + Nova prodavnica
        </button>
      </div>

      {draft && (
        <form className={styles.form} onSubmit={submit}>
          <h3>{isNew ? "Nova prodavnica" : "Uredi prodavnicu"}</h3>
          <div className={styles.formGrid}>
            <Field label="Naziv">
              <input
                className={inputClass}
                value={draft.name}
                onChange={(e) => setField("name", e.target.value)}
                required
              />
            </Field>
            <Field label="Telefon">
              <input
                className={inputClass}
                value={draft.phone}
                onChange={(e) => setField("phone", e.target.value)}
              />
            </Field>
            <Field label="Adresa" wide>
              <input
                className={inputClass}
                value={draft.address}
                onChange={(e) => setField("address", e.target.value)}
              />
            </Field>
            <Field label="Opis" wide>
              <textarea
                className={inputClass}
                value={draft.desc}
                onChange={(e) => setField("desc", e.target.value)}
              />
            </Field>
            <Field label="Link (https://...)">
              <input
                className={inputClass}
                type="url"
                value={draft.url}
                onChange={(e) => setField("url", e.target.value)}
              />
            </Field>
            <Field label="Tekst linka (npr. spartansport.ba)">
              <input
                className={inputClass}
                value={draft.urlLabel}
                onChange={(e) => setField("urlLabel", e.target.value)}
              />
            </Field>
          </div>
          <div className={styles.actions}>
            <button type="submit" className="btn">
              Spremi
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
        {content.shops.map((s) => (
          <div className={styles.item} key={s.id}>
            <div className={styles.itemMain}>
              <strong>{s.name}</strong>
              <small>{s.address || s.phone || s.urlLabel}</small>
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                className="btn compact ghost"
                onClick={() => {
                  setIsNew(false);
                  setDraft(s);
                }}
              >
                Uredi
              </button>
              <button
                type="button"
                className={`btn compact ghost ${styles.danger}`}
                onClick={() => {
                  if (window.confirm(`Obrisati "${s.name}"?`)) {
                    remove("shops", s.id);
                  }
                }}
              >
                Obriši
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
