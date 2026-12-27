import { useState } from "react";
import type { FormEvent } from "react";
import { newId, tierFromPrice, useContent } from "../../store/ContentContext";
import type { Bike } from "../../types";
import { Field, inputClass } from "./Field";
import { uploadBikePhoto, useBikePhoto } from "../../lib/bikePhotos";
import styles from "./Admin.module.css";

type Draft = {
  id: string;
  shop: string;
  name: string;
  type: string;
  price: string;
  old: string;
  specText: string;
};

function toDraft(b: Bike | null, shop: string): Draft {
  return {
    id: b?.id ?? newId("b"),
    shop: b?.shop ?? shop,
    name: b?.name ?? "",
    type: b?.type ?? "",
    price: b?.price ?? "",
    old: b?.old ?? "",
    specText: b
      ? Object.entries(b.spec)
          .map(([k, v]) => `${k}: ${v}`)
          .join("\n")
      : "",
  };
}

function parseSpec(text: string): Record<string, string> {
  const spec: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    const k = line.slice(0, i).trim();
    const v = line.slice(i + 1).trim();
    if (k && v) spec[k] = v;
  }
  return spec;
}

export default function BikesEditor() {
  const { content, save, remove } = useContent();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);

  const photo = useBikePhoto();

  const changePhoto = async (name: string, file?: File) => {
    if (!file) return;
    const error = await uploadBikePhoto(name, file);
    window.alert(error ?? "Slika je sačuvana.");
  };

  const firstShop = content.shops[0]?.name ?? "";
  const shopNames = content.shops.map((s) => s.name);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const price = draft.price.trim();
    const prev = content.bikes.find((b) => b.id === draft.id);
    const bike: Bike = {
      id: draft.id,
      shop: draft.shop,
      name: draft.name.trim(),
      type: draft.type.trim(),
      price,
      old: draft.old.trim() || undefined,
      tier: tierFromPrice(price, prev?.tier),
      spec: parseSpec(draft.specText),
    };
    save("bikes", bike);
    setDraft(null);
  };

  const setField = (k: keyof Draft, v: string) =>
    setDraft((d) => (d ? { ...d, [k]: v } : d));

  const changePrice = (b: Bike, value: string) => {
    const price = value.trim();
    if (!price || price === b.price) return;
    save("bikes", { ...b, price, tier: tierFromPrice(price, b.tier) });
  };

  return (
    <div>
      <div className={styles.toolbar}>
        <span className={styles.note}>
          Cijenu možeš promijeniti direktno u polju. Budžetska grupa se računa
          automatski iz cijene.
        </span>
        <button
          type="button"
          className="btn compact"
          onClick={() => {
            setIsNew(true);
            setDraft(toDraft(null, firstShop));
          }}
        >
          + Novi bicikl
        </button>
      </div>

      {draft && (
        <form className={styles.form} onSubmit={submit}>
          <h3>{isNew ? "Novi bicikl" : "Uredi bicikl"}</h3>
          <div className={styles.formGrid}>
            <Field label="Naziv">
              <input
                className={inputClass}
                value={draft.name}
                onChange={(e) => setField("name", e.target.value)}
                required
              />
            </Field>
            <Field label="Prodavnica">
              <input
                className={inputClass}
                list="shop-names"
                value={draft.shop}
                onChange={(e) => setField("shop", e.target.value)}
                required
              />
              <datalist id="shop-names">
                {shopNames.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </Field>
            <Field label="Tip (npr. Hardtail)">
              <input
                className={inputClass}
                value={draft.type}
                onChange={(e) => setField("type", e.target.value)}
              />
            </Field>
            <Field label="Cijena (npr. 1.179 KM)">
              <input
                className={inputClass}
                value={draft.price}
                onChange={(e) => setField("price", e.target.value)}
                required
              />
            </Field>
            <Field label="Stara cijena (nije obavezno)">
              <input
                className={inputClass}
                value={draft.old}
                onChange={(e) => setField("old", e.target.value)}
              />
            </Field>
            <Field
              label="Specifikacije, jedna po redu u obliku Naziv: vrijednost"
              wide
            >
              <textarea
                className={inputClass}
                value={draft.specText}
                onChange={(e) => setField("specText", e.target.value)}
                placeholder={'Veličina točka: 29"\nVeličina rama: M\nBoja: crna'}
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
        {content.bikes.map((b) => (
          <div className={styles.item} key={b.id}>
            {photo(b.name) && <img src={photo(b.name)} alt={b.name} width={64} />}
            <label className="btn compact ghost">
              Slika
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => {
                  void changePhoto(b.name, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <div className={styles.itemMain}>
              <strong>{b.name}</strong>
              <small>
                {b.shop} · {b.type}
              </small>
            </div>
            <input
              key={b.id + b.price}
              className={`${inputClass} ${styles.priceInput}`}
              defaultValue={b.price}
              aria-label={`Cijena: ${b.name}`}
              onBlur={(e) => changePrice(b, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
            />
            <div className={styles.actions}>
              <button
                type="button"
                className="btn compact ghost"
                onClick={() => {
                  setIsNew(false);
                  setDraft(toDraft(b, firstShop));
                }}
              >
                Uredi
              </button>
              <button
                type="button"
                className={`btn compact ghost ${styles.danger}`}
                onClick={() => {
                  if (window.confirm(`Obrisati "${b.name}"?`)) {
                    remove("bikes", b.id);
                  }
                }}
              >
                Obriši
              </button>
            </div>
          </div>
        ))}
        {content.bikes.length === 0 && (
          <p className="missing">Nema bicikala. Dodaj prvi.</p>
        )}
      </div>
    </div>
  );
}
