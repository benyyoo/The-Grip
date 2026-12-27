import { useEffect } from "react";
import { Link } from "react-router";
import { PRIO, TIPS } from "../data/siteData";
import { useBikePhoto } from "../lib/bikePhotos";
import { useContent } from "../store/ContentContext";
import type { Bike, GearItem, ModalItem } from "../types";
import styles from "./Modal.module.css";

type ModalProps = {
  item: ModalItem;
  onClose: () => void;
};

function BikeDetails({
  bike,
  onClose,
}: {
  bike: Bike;
  onClose: () => void;
}) {
  const photo = useBikePhoto();
  const firstWord = bike.type.split(" ")[0];
  const tip = TIPS[firstWord] ?? TIPS[bike.type] ?? "";
  const { content } = useContent();
  const shopUrl = content.shops.find((sh) => sh.name === bike.shop)?.url ?? "";

  const specRows: [string, string][] = [];
  for (const key in bike.spec) {
    specRows.push([key, bike.spec[key]]);
  }

  return (
    <>
      {photo(bike.name) && (
        <img className="bike-img" src={photo(bike.name)} alt={bike.name} />
      )}
      <span className="shop">{bike.shop}</span>
      <h3>{bike.name}</h3>
      <div className="price">
        {bike.price}
        {bike.old && <span className="old-price">{bike.old}</span>}
      </div>
      <table>
        <tbody>
          <tr>
            <th>Tip</th>
            <td>{bike.type}</td>
          </tr>
          {specRows.map(([k, v]) => (
            <tr key={k}>
              <th>{k}</th>
              <td>{v}</td>
            </tr>
          ))}
          <tr>
            <th>Vilica, mjenjač, kočnice, težina</th>
            <td className="missing">
              Prodavnica ne navodi na stranici. Pitaj prodavca ili provjeri na
              stranici proizvođača.
            </td>
          </tr>
        </tbody>
      </table>
      {tip && (
        <p>
          <strong>Za koga:</strong> {tip}
        </p>
      )}
      <p>
        <strong>Prije kupovine:</strong> isprobaj bicikl i provjeri veličinu
        rama, zatraži da prodavac podesi sjedalo i kočnice i pitaj za garanciju
        i servis.
      </p>
      <div className="row">
        {shopUrl && (
          <a
            className="btn ghost"
            href={shopUrl}
            target="_blank"
            rel="noreferrer"
          >
            Stranica prodavnice
          </a>
        )}
        <button type="button" className="btn" onClick={onClose}>
          Zatvori
        </button>
      </div>
    </>
  );
}

function GearDetails({
  gear,
  onClose,
}: {
  gear: GearItem;
  onClose: () => void;
}) {
  return (
    <>
      <span className="shop">{gear.grp}</span>
      <h3>{gear.cat}</h3>
      <span className={`tag p${gear.prio}`}>{PRIO[gear.prio]}</span>
      <p>{gear.sum}</p>
      <p>
        <strong>Šta tražiti:</strong>
      </p>
      <ul>
        {gear.look.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <p>
        <strong>Česta greška:</strong> {gear.mistake}
      </p>
      <p>
        <strong>Modeli i cijene:</strong>
      </p>
      {gear.models && gear.models.length > 0 ? (
        <table>
          <tbody>
            {gear.models.map((m) => (
              <tr key={m.name}>
                <th>{m.name}</th>
                <td>
                  {m.shop}
                  {m.price ? ` · ${m.price}` : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="missing">
          Konkretni modeli i cijene još nisu dodani. Pitaj u prodavnicama (vidi{" "}
          <Link to="/ducani" onClick={onClose}>
            Gdje kupiti
          </Link>
          ) i probaj opremu prije kupovine.
        </p>
      )}
      <div className="row">
        <Link className="btn ghost" to="/ducani" onClick={onClose}>
          Gdje kupiti
        </Link>
        <button type="button" className="btn" onClick={onClose}>
          Zatvori
        </button>
      </div>
    </>
  );
}

export default function Modal({ item, onClose }: ModalProps) {
  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [item]);

  if (!item) return null;

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.content}>
          {item.kind === "bike" ? (
            <BikeDetails bike={item.bike} onClose={onClose} />
          ) : (
            <GearDetails gear={item.gear} onClose={onClose} />
          )}
        </div>
      </div>
    </div>
  );
}
