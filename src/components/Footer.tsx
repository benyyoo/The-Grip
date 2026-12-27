import { Link } from "react-router";

const FULL =
  "Podaci o rutama: Trailforks, Komoot, Bikemap, Visit Sarajevo. Cijene: spartansport.ba i jabihcapriolo.com. Karta: Esri, © OpenStreetMap.";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span className="footer-text" title={FULL}>
          {FULL}
        </span>
        <Link className="footer-admin" to="/admin">
          Admin
        </Link>
      </div>
    </footer>
  );
}
