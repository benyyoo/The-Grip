import type { GearItem, GearPriority } from "../types";

export const TIPS: Record<string, string> = {
  Hardtail:
    "Najbolji izbor za početak: jednostavan, lagan i jeftin za održavanje.",
  "Full-suspension":
    "Udobniji na grubim spustovima. Traži više održavanja i bolje je tek kad voziš tehničke staze.",
  "Električni MTB":
    "Lakše uspone, ali teži bicikl. Provjeri doseg baterije za dugu turu.",
  "Cross-country": "Brz i lagan, za duge ture i uspone.",
};

export const PRIO: Record<GearPriority, string> = {
  1: "Obavezno",
  2: "Uskoro dobro",
  3: "Može čekati",
};

export const GEAR: Omit<GearItem, "id">[] = [
  {
    grp: "Zaštita",
    cat: "Kaciga",
    prio: 1,
    sum: "Bez nje se ne vozi. Mora čvrsto da sjedi i da je u ispravnom stanju.",
    look: [
      "Oznaka CE / EN 1078 na kacigi.",
      "Prava veličina i podešavanje: kaciga sjedi ravno, rub je otprilike dva prsta iznad obrva, ne pomjera se kad zatreseš glavom, a remen je zategnut ispod brade.",
      "Produžena zaštita pozadi glave i vizir protiv sunca i grančica.",
      "Dobra ventilacija za uspone. MIPS ili sličan sistem je plus ako ti budžet dozvoljava.",
    ],
    mistake:
      'Kupovina kacige "na oko" ili vožnja u kacigi koja je već pala. Poslije jačeg udarca kacigu zamijeni, čak i ako izgleda neoštećeno.',
  },
  {
    grp: "Zaštita",
    cat: "Rukavice",
    prio: 1,
    sum: "Štite dlanove pri padu i smanjuju umor ruku na dugom spustu.",
    look: [
      "Prsti pokriveni do kraja i ojačan dlan.",
      "Dobar osjećaj na ručkama i kočnicama: ne smiju klizati ni se nabirati u dlanu.",
      "Prava veličina: probaj ih sa stisnutom šakom.",
      "Za hladne mjesece deblje ili vjetrootporne rukavice, jer prsti brzo promrznu na spustu.",
    ],
    mistake: "Preširoke rukavice zbog kojih gubiš osjećaj na kočnicama.",
  },
  {
    grp: "Zaštita",
    cat: "Naočale",
    prio: 1,
    sum: "Štite oči od prašine, grančica i blata, a i od sunca.",
    look: [
      "Leća otporna na udarac, sa UV zaštitom.",
      "Svijetla ili zamjenjiva leća za šumske staze, tamna za sunčane dane.",
      "Čvrsto drže i ne klize s nosa na spustu.",
      "Staju ispod kacige bez pritiska na sljepoočnice.",
    ],
    mistake:
      "Obične sunčane naočale koje nisu otporne na udarac ili se u šumi zamagle.",
  },
  {
    grp: "Alat",
    cat: "Pumpa, zračnica i alat",
    prio: 1,
    sum: "Probušena guma je najčešći kvar. Treba ti sve da je popraviš na stazi.",
    look: [
      "Rezervna zračnica tačne veličine tvoje gume.",
      "Ručna pumpa koja odgovara tvom ventilu.",
      "Multialat sa imbus ključevima, lopaticama za skidanje gume (monteri) i kompletom za krpljenje.",
      "Rezervna spojnica za lanac za slučaj da lanac pukne.",
    ],
    mistake:
      "Nositi alat, a nikad ga nisi isprobao. Zamijeni zračnicu kod kuće prije prve ture.",
  },
  {
    grp: "Nošenje",
    cat: "Ruksak, voda i prva pomoć",
    prio: 1,
    sum: "Za ture duže od sat vremena nosi vodu, hranu i osnovnu pomoć.",
    look: [
      "Mali ruksak za biciklizam sa ventilacijom na leđima ili bidon na okviru.",
      "Dovoljno vode i nešto za jelo: pločice, banane ili orašasti plodovi.",
      "Mala prva pomoć: flasteri, zavoj i folija za zagrijavanje.",
      "Napunjen telefon, a za duže ture i power bank.",
    ],
    mistake:
      "Polazak sa premalo vode i hrane, posebno ispred dugog uspona.",
  },
  {
    grp: "Zaštita",
    cat: "Štitnici za koljena",
    prio: 2,
    sum: "Koljena prva udare o zemlju pri padu. Dobri su i za vožnju uzbrdo.",
    look: [
      "Lagani, mekani štitnici koji se mogu nositi i na usponima.",
      "Čvrsto prianjanje: ne spuštaju se niz nogu dok voziš.",
      "Veličina po obimu koljena, proizvođači daju tabelu veličina.",
      "Prozračan materijal, inače je ljeti prevruće.",
    ],
    mistake:
      "Preveliki štitnici koji kližu i nisu na koljenu kad ti zatrebaju.",
  },
  {
    grp: "Odjeća",
    cat: "Hlače i dres",
    prio: 2,
    sum: "Podstavljene hlače (padded) čine duže ture mnogo ugodnijim.",
    look: [
      "Uske hlače sa podstavom, a preko njih široki MTB šorts sa džepovima.",
      "Dres ili majica od brzosušeće tkanine, bez pamuka: pamuk se natopi znojem i hladi.",
      "Za hladnije dane termo majica ispod i vjetrovka preko.",
    ],
    mistake:
      "Nošenje donjeg rublja ispod podstavljenih hlača. Podstava je napravljena da se nosi direktno na koži.",
  },
  {
    grp: "Obuća",
    cat: "Patike i ravni pedali",
    prio: 2,
    sum: "Ravni pedali i dobre patike su najlakši i najsigurniji početak.",
    look: [
      "Ravni pedali sa pinovima za bolje prianjanje.",
      "Patike sa ravnim, mekim đonom koji se dobro hvata za pedalu (posebne MTB patike za ravne pedale).",
      "Dovoljno čvrst đon da ti stopala ne bole poslije sat vremena vožnje.",
    ],
    mistake:
      "Vožnja u običnim patikama sa glatkim đonom: stopalo ti sklizne sa pedale baš na tehničkom dijelu.",
  },
  {
    grp: "Odjeća",
    cat: "Kabanica i slojevi",
    prio: 2,
    sum: "Vrijeme na planini se brzo mijenja i gore je hladnije nego u gradu.",
    look: [
      "Lagana vodootporna jakna koja stane u ruksak.",
      "Vjetrovka za spust, jer te na spustu hladi najviše.",
      "Tanka kapa ispod kacige i tople rukavice za hladne mjesece.",
      "Svjetla (prednje i zadnje) ako se možeš vratiti po mraku, a zimi se brzo smrkava.",
    ],
    mistake:
      "Polazak u majici zato što je u gradu toplo. Na Trebeviću i Igmanu je primjetno hladnije i vjetrovitije.",
  },
  {
    grp: "Zaštita",
    cat: "Full-face kaciga i dodatna zaštita",
    prio: 3,
    sum: "Treba ti tek kad kreneš u bike park ili na brze, strme spustove.",
    look: [
      "Full-face kaciga sa zaštitom brade, za spustove i bike park.",
      "Štitnici za laktove i zaštita za leđa za brže i strmije staze.",
      "Čvršći štitnici za koljena sa tvrdom školjkom.",
      "Provjeri šta traži bike park koji posjećuješ.",
    ],
    mistake:
      "Kupovina skupe zaštite prije nego što znaš koje staze ćeš voziti.",
  },
  {
    grp: "Obuća",
    cat: "Clipless pedale i cipele",
    prio: 3,
    sum: "Cipela se zakopča za pedalu. Bolji prenos snage, ali traži navikavanje.",
    look: [
      "Pedale i cipele moraju biti istog sistema (npr. SPD).",
      "Napetost opruge na pedali podesi na najlakše dok se ne navikneš.",
      "Vježbaj iskopčavanje na ravnom prije nego što kreneš na stazu.",
      "Cipele sa đonom po kojem se može hodati.",
    ],
    mistake:
      "Vožnja tehničke staze prije nego što iskopčavanje postane navika.",
  },
];
