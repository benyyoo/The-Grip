export default function GettingStarted() {
  return (
    <section id="pocetak" className="section section-alt">
      <div className="container">
        <h2 className="section-title">
          Kako <span>početi</span>
        </h2>
        <p className="lead">Općeniti savjeti, nisu vezani za konkretnu rutu.</p>
        <div className="card-grid">
          <div className="panel panel-dark">
            <h3>Obavezno</h3>
            <ul>
              <li>Bicikl tvoje veličine</li>
              <li>Kaciga</li>
              <li>Rukavice i naočale</li>
              <li>Voda i hrana</li>
              <li>Rezervna zračnica, pumpa, alat</li>
              <li>Telefon i mala prva pomoć</li>
            </ul>
          </div>
          <div className="panel panel-dark">
            <h3>Uskoro dobro</h3>
            <ul>
              <li>Štitnici za koljena</li>
              <li>Padded hlače</li>
              <li>Ravni pedali i prianjajuće patike</li>
              <li>Kabanica</li>
            </ul>
          </div>
          <div className="panel panel-dark">
            <h3>Može čekati</h3>
            <ul>
              <li>Karbonski točkovi</li>
              <li>Elektronski mjenjač</li>
              <li>Clipless pedale</li>
              <li>Full-face kaciga dok ne kreneš u bike park</li>
            </ul>
          </div>
          <div className="panel panel-dark">
            <h3>Za početnika</h3>
            <ul>
              <li>Počni na Veliko Polje (Igman), označene staze</li>
              <li>Prvu vožnju radi sa iskusnijim</li>
              <li>Izbjegavaj duge ture i hladno vrijeme prvih sedmica</li>
              <li>Provjeri uvjete na stazi prije polaska</li>
            </ul>
          </div>
        </div>
        <div className="warn warn-top">
          <strong>Mine:</strong> BiH još ima minski sumnjivih područja. Vozi
          samo označene i poznate staze, ne prelazi trake i znakove upozorenja
          i provjeri aktuelno stanje kod BHMAC-a.{" "}
          <a
            href="https://n1info.ba/english/news/a490146-Istocni-Stari-Grad-and-Trebevic-mountain-finally-clear-of-land-mines"
            target="_blank"
          >
            Izvještaj: Trebević očišćen
          </a>
          .
        </div>
      </div>
    </section>
  );
}