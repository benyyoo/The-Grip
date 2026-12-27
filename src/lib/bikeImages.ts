
// Naziv bicikla -> tačan naziv slike u public/bikes
const IMAGES: Record<string, string> = {
  // ORBEA
  "Orbea Oiz M30": "orbea-oiz-m30.webp",
  "Orbea Alma M50": "orbea-alma-m50.webp",
  "Orbea Laufey H30": "orbea-laufey-h30.webp",

  // CAPRIOLO
  "Capriolo Adrenalin Disc 29": "capriolo-adrenalin-disc-29.webp",
  "Capriolo LC 29-4 HDS-9": "capriolo-lc-29-4.webp",
  "Capriolo LC 29-MDS21": "capriolo-lc-29-mds21.webp",
  "Capriolo Oxygen Disc 29": "capriolo-oxygen-disc-29.webp",
  "Capriolo LC 9.3 HDZ 24": "capriolo-lc-9-3.webp",
  "Capriolo Passion 29": "capriolo-passion-29.webp",
  "Capriolo LC 29-6 HDS-10": "capriolo-lc-29-6.webp",
  "Capriolo Level / Monitor": "capriolo-level.webp",
  "Capriolo Level": "capriolo level.jfif",
  "Adrenalin Disc 29 Capriolo": "capriolo-adrenalin-disc-29.webp",
  "Oxygen Disc 29 (2026) Capriolo": "capriolo-oxygen-disc-29.webp",
  "Passion 29 Capriolo": "capriolo-passion-29.webp",

  // C-PRO
  "C-PRO AL-Mo 9.7 HDT12 FLS": "c-pro-al-mo-9-7.webp",
  "C-PRO AL-PHA 9.6 HDT11 XC": "c-pro-al-pha-9-6.webp",
  "C-PRO Al-Pha 9.7 XC": "c-pro-al-pha-9-7.webp",
  "C-PRO AL-Ro 9.7 XC": "c-pro-al-ro-9-7.webp",

  // GIANT
  "Giant Fathom 2": "giant-fathom-2.webp",
  "Giant Talon 1": "giant-talon-1.webp",
  "Giant Talon E+ 1": "giant-talon-e-1.webp",
  "Giant Talon 2 / 1 / 0": "giant-talon-guide.webp",
  "Giant ATX 26/27.5": "giant-atx.webp",
  "Giant Trance / Trance X": "giant-trance.webp",

  // GHOST
  "Ghost Kato 29": "ghost-kato-29.webp",
  "Ghost SLAMR 2.9": "ghost-slamr-29.webp",

  // LIV
  "Liv Tempt 2 GE": "liv-tempt-2-ge.webp",

  // SCOTT
  "Scott Ransom": "scott-ransom.webp",
  "Scott Genius": "scott-genius.webp",
  "Scott Scale / Spark": "scott-scale.webp",
  "Scott Aspect 950 / 940 / 930": "scott-aspect.webp",

  // CUBE
  "Cube Stereo Hybrid (E-MTB)": "cube-stereo-hybrid.webp",
  "Cube Stereo 120 / 140 / 150": "cube-stereo.webp",
  "Cube Reaction / AMS": "cube-reaction.webp",
  "Cube Aim / Analog / Attention": "cube-aim.webp",

  // SPECIALIZED
  "Specialized Turbo Levo (E-MTB)": "specialized-turbo-levo.webp",
  "Specialized Enduro / Status": "specialized-enduro.webp",
  "Specialized Stumpjumper": "specialized-stumpjumper.webp",
  "Specialized Chisel / Epic": "specialized-chisel.webp",
  "Specialized Rockhopper Sport / Comp": "specialized-rockhopper.webp",

  // TREK - originalne slike iz public/bikes
  "Trek Marlin 5 / 6 / 7": "Trek marlin.jpeg",
  "Trek X-Caliber / Procaliber": "Trek xcaliber.jfif",
  "Trek Top Fuel": "Trek top fuel.jpg",
  "Trek Roscoe 7 / 8 / 9": "Trek roscoe.jfif",
  "Trek Fuel EX": "Trek fuel x.jpg",
  "Trek Slash": "Trek slash.jpg",
  "Trek Session / Specialized Demo": "Trek session.jpg",
  "Trek Rail / Fuel EXe (E-MTB)": "Trek rail.jpg",

  // POLAR
  "Polar Mirage / Avalanche": "Polar mirage.jpg",

  // DAKOTA
  "Dakota 26 DS Lupos": "dakota-26-ds-lupos.webp",
};

export function bikeImage(name: string): string | undefined {
  const filename = IMAGES[name.trim()];

  return filename
    ? `${import.meta.env.BASE_URL}bikes/${encodeURIComponent(filename)}`
    : undefined;
}
