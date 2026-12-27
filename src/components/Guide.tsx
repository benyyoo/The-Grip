import styles from "./Guide.module.css";

const PARTS: [title: string, text: string][] = [
  ["Osnove MTB-a", "Ram je najčešće od aluminija (povoljniji) ili karbona (lakši, skuplji). Viljuška ublažava udarce naprijed, a kod full-suspension bicikala amortizer radi isto nazad. Današnji standard su hidraulične disk kočnice, a moderni bicikli najčešće imaju 1× pogon i točkove od 29\" ili 27.5\". Dropper sjedište spuštaš i podižeš s volana, bez zaustavljanja. Za početak je dobar hardtail s hidrauličnim disk kočnicama, uz kacigu, rukavice, vodu i set za krpljenje gume."],
  ["Izbor bicikla", "XC (100–120 mm) je za duge ture i uspone, a Trail (120–150 mm) je najsvestraniji. Enduro (150–180 mm) je za strme i brze spustove, a Downhill (200 mm) samo za spust. E-MTB ima električnu asistenciju za duže ture i teže uspone. Za planine oko Sarajeva najuniverzalniji je Trail full-suspension ili hardtail s hodom 130–140 mm."],
  ["Tehnike za početnike i srednji nivo", "Nizbrdo spusti sic, stani na pedale i blago savij koljena i laktove. Koči jednim prstom, a prednju kočnicu koristi nježno i postepeno jer daje oko 70% snage kočenja. Gledaj 3–5 metara ispred sebe, tamo gdje želiš ići. Na strmom usponu sjedi na vrhu sica, spusti prsa prema volanu i na vrijeme prebaci u lakšu brzinu. U zavoju nagni bicikl, a težinu drži na spoljnoj, donjoj pedali."],
  ["Napredne tehnike", "Pumpanjem terena rukama i nogama dobijaš brzinu bez okretanja pedala. Na dropovima i skokovima drži atletski stav, ostani centriran i ne trzaj volan u zraku. U bermama i kamenjarima gledaj unaprijed, koči prije krivine i ne vozi presporo preko kamenja. Manual i bunny hop pomažu da preskočiš debla, rupe i kamenje. Za agresivnu vožnju obavezni su štitnici za koljena, uz full-face ili enduro kacigu."],
  ["Suspenzija i podešavanje", "Sag podesi pumpom za amortizere na oko 20% hoda naprijed i 25–30% nazad. Prebrz rebound te izbacuje s bicikla, a prespor ostavlja suspenziju sabijenu. Za prosječnog vozača s gumama 2.3–2.5\" kreni s oko 1.4–1.8 bar naprijed i 1.6–2.0 bar nazad, zavisno od težine, terena i tubeless sistema. Tubeless omogućava niži pritisak, bolji grip i samokrpljenje malih uboda. Vijke na ramu steži moment ključem da ih ne pretegneš."],
  ["Održavanje", "Ne usmjeravaj jak mlaz vode u ležajeve i semeringe viljuške. Poslije blatnjave ili prašnjave vožnje obriši i podmaži lanac. Ako kočnice metalno stružu, pakne odmah zamijeni. Suspenziju servisiraj barem jednom godišnje ili po satima vožnje. Nauči skinuti točak, zamijeniti ili zakrpiti gumu i spojiti lanac brzom spojnicom."],
  ["Sigurnost i etika", "Daj prednost pješacima, planinarima i biciklistima koji voze uzbrdo. Ne ostavljaj otpad, ne prepravljaj staze bez dozvole i ne blokiraj zadnji točak. Ako ideš sam, javi nekome rutu i vrijeme povratka i ponesi offline mape. Pij redovno, a za vožnje duže od sat i po ponesi hranu."],
  ["Geometrija", "Manji ugao viljuške (63°–65°) daje stabilnost na spustu, a strmiji (67°–69°) brže upravljanje. Veći reach daje više prostora i stabilnost pri brzini. Strmiji ugao cijevi sica (76°–78°) olakšava uspone. Kraći chainstay čini bicikl okretnijim, a duži mirnijim."],
  ["Tereni oko Sarajeva", "Vrelo Bosne i Ilidža su lagani i idealni za početnike. Barice, Čavljak i Crepoljsko imaju duge uspone za XC i Trail vožnju. Igman nudi lagane do srednje šumske ture. Trebević je srednje težak do težak i traži Trail ili Enduro bicikl. Bjelašnica je teška, sa strmim kamenim spustovima i naglim promjenama vremena."],
  ["Sedmični plan treninga", "Ponedjeljkom radi 30–40 minuta vježbi snage i trupa. Utorkom vozi 45–60 minuta s intervalima, a srijedom se lagano oporavi. Četvrtkom 60 minuta vježbaj tehniku. Petkom odmori i pripremi bicikl. Subotom vozi dugu turu (2–4 sata), a nedjelju ostavi za laganu vožnju ili odmor."],
  ["Kvarovi i zvukovi", "Ako kočnice cvile, očisti disk alkoholom, a zauljene pakne zamijeni. Ako lanac preskače, podesi mjenjač i provjeri nije li nosač mjenjača savijen. Za škripu pri pedaliranju očisti i podmaži navoje pedala i provjeri osovinu točka. Za lupkanje pri kočenju otpusti vijke lule, lagano dotegni gornji vijak i ponovo stegni lulu. Mekana ručica kočnice znači zrak u sistemu, pa je potrebno ozračivanje u servisu."],
  ["Oprema", "Ponesi laganu jaknu jer se vrijeme u planini brzo mijenja. Za brze spustove i bike parkove dolaze full-face kaciga i MTB naočale. GPS uređaj ili sportski sat pomaže u navigaciji. Za kućni servis korisni su stalak i moment ključ. Akciona kamera, folija za ram i blatobran su dodaci."],
  ["Bicikli i gdje ih tražiti", "Za početnike vodič navodi modele Trek Marlin, Specialized Rockhopper, Giant Talon, Scott Aspect i Cube Aim. Trail i Enduro modeli uključuju Trek Fuel EX, Specialized Stumpjumper, Giant Trance i Scott Ransom. Kao prodavnice vodič navodi M-Bike Shop, Ciklo Centar, Planet Bike i Intersport. Kod polovnog bicikla provjeri pukotine na ramu, suspenziju i račun. Dostupnost i veličinu rama provjeri direktno u prodavnici."],
];

export default function Guide() {
  return (
    <section className="section">
      <div className={`container ${styles.guide}`}>
        <h2 className="section-title">
          MTB <span>vodič</span>
        </h2>
        {PARTS.map(([title, text], i) => (
          <article key={title}>
            <h3>
              {i + 1}. {title}
            </h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
