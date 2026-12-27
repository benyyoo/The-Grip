import { useState } from "react";
import type { FormEvent } from "react";
import { PRIO } from "../../data/siteData";
import { newId, useContent } from "../../store/ContentContext";
import type { GearItem, GearPriority } from "../../types";
import { Field, inputClass } from "./Field";
import styles from "./Admin.module.css";

type Draft = {
  id: string;
  grp: string;
  cat: string;
  prio: GearPriority;
  sum: string;
  lookText: string;
  mistake: string;
  modelsText: string;
};

function toDraft(g: GearItem | null): Draft {
  return {
    id: g?.id ?? newId("g"),
    grp: g?.grp ?? "Zaštita",
    cat: g?.cat ?? "",
    prio: g?.prio ?? 2,
    sum: g?.sum ?? "",
    lookText: g ? g.look.join("\n") : "",
    mistake: g?.mistake ?? "",
    modelsText: g?.models
      ? g.models.map((m) => [m.name, m.shop, m.price ?? ""].join(" | ")).join("\n")
      : "",
  };
}

function parseModels(text: string): GearItem["models"] {
  const models = text
    .split("\n")
    .map((line) => line.split("|").map((p) => p.trim()))
    .filter((p) => p[0])
    .map((p) => ({ name: p[0], shop: p[1] ?? "", price: p[2] || undefined }));
  return models.length > 0 ? models : undefined;
}

export default function GearEditor() {
  const { content, save, remove } = useContent();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);

  const setField = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setDraft((d) => (d ? { ...d, [k]: v } : d));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    save("gear", {
      id: draft.id,
      grp: draft.grp.trim(),
      cat: draft.cat.trim(),
      prio: draft.prio,
      sum: draft.sum.trim(),
      look: draft.lookText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      mistake: draft.mistake.trim(),
      models: parseModels(draft.modelsText),
    });
    setDraft(null);
  };

  return (
    <div>
      <div className={styles.toolbar}>
        <span className={styles.note}>
          Modeli i cijene: jedan model po redu u obliku Naziv | Prodavnica |
          Cijena.
        </span>
        <button
          type="button"
          className="btn compact"
          onClick={() => {
            setIsNew(true);
            setDraft(toDraft(null));
          }}
        >
          + Nova oprema
        </button>
      </div>

      {draft && (
        <form className={styles.form} onSubmit={submit}>
          <h3>{isNew ? "Nova oprema" : "Uredi opremu"}</h3>
          <div className={styles.formGrid}>
            <Field label="Naziv (npr. Kaciga)">
              <input
                className={inputClass}
                value={draft.cat}
                onChange={(e) => setField("cat", e.target.value)}
                required
              />
            </Field>
            <Field label="Grupa (npr. Zaštita)">
              <input
                className={inputClass}
                value={draft.grp}
                onChange={(e) => setField("grp", e.target.value)}
              />
            </Field>
            <Field label="Važnost">
              <select
                className={inputClass}
                value={draft.prio}
                onChange={(e) =>
                  setField("prio", Number(e.target.value) as GearPriority)
                }
              >
                {([1, 2, 3] as GearPriority[]).map((p) => (
                  <option key={p} value={p}>
                    {PRIO[p]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Kratki opis" wide>
              <textarea
                className={inputClass}
                value={draft.sum}
                onChange={(e) => setField("sum", e.target.value)}
              />
            </Field>
            <Field label="Šta tražiti (jedna stavka po redu)" wide>
              <textarea
                className={inputClass}
                value={draft.lookText}
                onChange={(e) => setField("lookText", e.target.value)}
              />
            </Field>
            <Field label="Česta greška" wide>
              <textarea
                className={inputClass}
                value={draft.mistake}
                onChange={(e) => setField("mistake", e.target.value)}
              />
            </Field>
            <Field label="Modeli i cijene (Naziv | Prodavnica | Cijena)" wide>
              <textarea
                className={inputClass}
                value={draft.modelsText}
                onChange={(e) => setField("modelsText", e.target.value)}
                placeholder="Giro Fixture | Spartan Sport | 89 KM"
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
        {content.gear.map((g) => (
          <div className={styles.item} key={g.id}>
            <div className={styles.itemMain}>
              <strong>{g.cat}</strong>
              <small>
                {g.grp} · {PRIO[g.prio]}
                {g.models ? ` · ${g.models.length} modela` : ""}
              </small>
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                className="btn compact ghost"
                onClick={() => {
                  setIsNew(false);
                  setDraft(toDraft(g));
                }}
              >
                Uredi
              </button>
              <button
                type="button"
                className={`btn compact ghost ${styles.danger}`}
                onClick={() => {
                  if (window.confirm(`Obrisati "${g.cat}"?`)) {
                    remove("gear", g.id);
                  }
                }}
              >
                Obriši
              </button>
            </div>
          </div>
        ))}
        {content.gear.length === 0 && (
          <p className="missing">Nema opreme. Dodaj prvu stavku.</p>
        )}
      </div>
    </div>
  );
}
