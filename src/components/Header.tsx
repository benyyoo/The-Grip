import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import AuthMenu from "./AuthMenu";
import LanguageSwitch from "./LanguageSwitch";
import styles from "./Header.module.css";

type HeaderProps = {
  darkMode: boolean;
  onToggleTheme: () => void;
};

const LINKS: [string, string][] = [
  ["/", "Početna"],
  ["/karta", "Karta"],
  ["/pocetak", "Kako početi"],
  ["/bicikli", "Bicikli i cijene"],
  ["/oprema", "Oprema"],
  ["/ducani", "Gdje kupiti"],
  ["/eventi", "Kalendar"],
  ["/snimaj", "Snimanje"],
  ["/leaderboard", "Leaderboard"],
  ["/blog", "Blog i eventi"],
  ["/vodic", "Vodič"],
  ["/profil", "Profil"],
];

export default function Header({ darkMode, onToggleTheme }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <Link className={styles.brandLink} to="/">
          <svg width="36" height="34" viewBox="200 75 196 190" aria-hidden="true"><path d="M351 116A76.5 76.5 0 1 0 373 178" fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="round"/><path fill="#9ccc12" d="M297 156h84q8 0 8 8v13q0 8-8 8h-84z"/><rect fill="#9ccc12" x="285" y="148" width="12" height="45" rx="5"/><path stroke="var(--logo-slit, #151513)" strokeWidth="6" d="M321 156v29M341 156v29M361 156v29"/></svg>
          THE GRIP
        </Link>
        <nav
          id="main-nav"
          className={open ? `${styles.nav} ${styles.navOpen}` : styles.nav}
        >
          {LINKS.map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className={location.pathname === to ? styles.current : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className={styles.tools}>
          <AuthMenu />
          <LanguageSwitch className={styles.themeBtn} />
          <button
            type="button"
            className={styles.themeBtn}
            onClick={onToggleTheme}
          >
            {darkMode ? "Light" : "Dark"}
          </button>
          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Zatvori" : "Meni"}
          </button>
        </div>
      </div>
    </header>
  );
}
