import { useState } from "react";
import { PRIO } from "../data/siteData";
import { useContent } from "../store/ContentContext";
import type { GearItem, GearPriority } from "../types";

type GearSectionProps = {
  onOpenGear: (gear: GearItem) => void;
};

type GearFilter = 0 | GearPriority;

const GEAR_FILTERS: [string, GearFilter][] = [
  ["Sve", 0],
  [PRIO[1], 1],
  [PRIO[2], 2],
  [PRIO[3], 3],
];

export default function GearSection({ onOpenGear }: GearSectionProps) {
  const [prioFilter, setPrioFilter] = useState<GearFilter>(0);
  const { content } = useContent();

  const visibleGear = content.gear.filter(
    (item) => prioFilter === 0 || item.prio === prioFilter
  );

  return (
    <section id="oprema" className="section section-alt">
      <div className="container">
        <h2 className="section-title">
          MTB <span>oprema</span>
        </h2>
        <p className="lead">
          Šta ti treba za vožnju po sarajevskim planinama, poredano po važnosti
          kao u dijelu "Kako početi". Klikni karticu da vidiš šta tražiti pri
          kupovini. Modele i cijene provjeri u prodavnici.
        </p>

        <div className="filter-bar-plain">
          {GEAR_FILTERS.map(([label, prio]) => (
            <button
              key={prio}
              type="button"
              className={prioFilter === prio ? "chip active" : "chip"}
              onClick={() => setPrioFilter(prio)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="card-grid">
          {visibleGear.map((item) => (
            <button
              key={item.id}
              type="button"
              className="bike"
              onClick={() => onOpenGear(item)}
            >
              <span className="shop">{item.grp}</span>
              <h3>{item.cat}</h3>
              <span>
                <span className={`tag p${item.prio}`}>{PRIO[item.prio]}</span>
              </span>
              <span>{item.sum}</span>
              <span className="card-more">
                {item.models && item.models.length > 0
                  ? `${item.models.length} modela · `
                  : ""}
                Šta tražiti →
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}