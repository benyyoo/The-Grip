import { Link } from "react-router";
import styles from "./Hero.module.css";

type HeroProps = {
  routeCount: number;
  mountCount: number;
  gpxCount: number;
};

export default function Hero({ routeCount, mountCount, gpxCount }: HeroProps) {
  return (
    <>
      <section id="top" className={styles.hero}>
        <div className="container">
          <div className={styles.heroCard}>
            <p className={styles.kicker}>
              Trebević · Igman · Bjelašnica · Jahorina
            </p>
            <h1 className={styles.title}>
              Planine su
              <br />
              iznad <em className={styles.accent}>grada</em>
            </h1>
            <p className={styles.lead}>
              Karta ruta oko Sarajeva, oprema koja ti treba i bicikli sa
              cijenama iz sarajevskih prodavnica.
            </p>
            <div className={styles.actions}>
              <Link className="btn" to="/karta">
                Otvori kartu
              </Link>
              <Link className="btn ghost" to="/bicikli">
                Bicikli i cijene
              </Link>
            </div>
            <div className={styles.stats}>
              <div className={styles.statBox}>
                <span className={styles.statNum}>{routeCount}</span>
                <small>ruta u bazi</small>
              </div>
              <div className={styles.statBox}>
                <span className={styles.statNum}>{mountCount}</span>
                <small>planine</small>
              </div>
              <div className={styles.statBox}>
                <span className={styles.statNum}>{gpxCount}</span>
                <small>GPX učitano</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card-grid">
            <Link className={styles.quickLink} to="/karta">
              <h3>Interaktivna karta</h3>
              <p>
                8 MTB ruta oko Sarajeva sa težinama, visinskim razlikama i
                učitavanjem GPX tragova.
              </p>
              <span className={styles.quickMore}>Otvori kartu →</span>
            </Link>
            <Link className={styles.quickLink} to="/pocetak">
              <h3>Kako početi</h3>
              <p>
                Šta ponijeti na prvu vožnju, savjeti za početnike i upozorenje
                za minski sumnjiva područja.
              </p>
              <span className={styles.quickMore}>Pogledaj savjete →</span>
            </Link>
            <Link className={styles.quickLink} to="/bicikli">
              <h3>Bicikli i cijene</h3>
              <p>
                Modeli i cijene iz sarajevskih prodavnica sa filterom po
                budžetu i specifikacijama.
              </p>
              <span className={styles.quickMore}>Pregledaj bicikle →</span>
            </Link>
            <Link className={styles.quickLink} to="/oprema">
              <h3>MTB oprema</h3>
              <p>
                Kaciga, rukavice, zaštita, alat i odjeća poredani po važnosti i
                na šta paziti pri kupovini.
              </p>
              <span className={styles.quickMore}>Vidi opremu →</span>
            </Link>
            <Link className={styles.quickLink} to="/blog">
              <h3>Blog i eventi</h3>
              <p>
                Vijesti sa staza i najave vožnji i evenata koje objavljuju
                administratori.
              </p>
              <span className={styles.quickMore}>Pročitaj objave →</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}