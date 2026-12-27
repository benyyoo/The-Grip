import { useState } from "react";
import type { ChangeEvent } from "react";
import { useContent } from "../../store/ContentContext";
import styles from "./Admin.module.css";

export default function DataTools() {
  const { exportJson, importJson, reset } = useContent();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const download = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "staza-podaci.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const err = importJson(String(reader.result));
      setMsg(
        err
          ? { ok: false, text: err }
          : { ok: true, text: "Podaci su učitani." }
      );
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <p className={styles.note}>
        Izmjene iz admin panela se spremaju u ovom pregledniku (localStorage).
        Posjetioci na drugim uređajima ih ne vide dok stranica nema backend.
        Izvezi podatke kao rezervnu kopiju ili da ih preneseš u drugi preglednik.
      </p>
      {msg && (
        <p className={msg.ok ? styles.ok : styles.error} role="status">
          {msg.text}
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className="btn" onClick={download}>
          Izvezi podatke (JSON)
        </button>
        <label className="btn ghost" htmlFor="import-json">
          Uvezi podatke
        </label>
        <input
          id="import-json"
          className="hide"
          type="file"
          accept="application/json,.json"
          onChange={onFile}
        />
        {confirmReset ? (
          <>
            <button
              type="button"
              className={`btn ghost ${styles.danger}`}
              onClick={() => {
                reset();
                setConfirmReset(false);
                setMsg({ ok: true, text: "Vraćeni su zadani podaci." });
              }}
            >
              Potvrdi vraćanje zadanih
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setConfirmReset(false)}
            >
              Odustani
            </button>
          </>
        ) : (
          <button
            type="button"
            className={`btn ghost ${styles.danger}`}
            onClick={() => setConfirmReset(true)}
          >
            Vrati zadane podatke
          </button>
        )}
      </div>
    </div>
  );
}
