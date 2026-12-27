// Modeli iz MTB vodiča (bez cijena).
export const CATALOG: { group: string; bikes: [name: string, where: string][] }[] = [
  { group: "Početnički hardtail", bikes: [
    ["Trek Marlin 5 / 6 / 7", "M-Bike Shop"],
    ["Specialized Rockhopper Sport / Comp", "Ciklo Centar"],
    ["Cube Aim / Analog / Attention", "M-Bike Shop, Ciklo Centar"],
    ["Scott Aspect 950 / 940 / 930", "Planet Bike"],
    ["Giant Talon 2 / 1 / 0", "Intersport / lokalni dileri"],
    ["Polar Mirage / Avalanche", "Planet Bike"],
    ["Capriolo Level / Monitor", "Lokalne sportske radnje"],
  ] },
  { group: "XC i maraton", bikes: [
    ["Trek X-Caliber / Procaliber", "M-Bike Shop"],
    ["Specialized Chisel / Epic", "Ciklo Centar"],
    ["Scott Scale / Spark", "Planet Bike"],
    ["Cube Reaction / AMS", "M-Bike Shop (po narudžbi/zalihi)"],
    ["Trek Top Fuel", "M-Bike Shop"],
  ] },
  { group: "Trail", bikes: [
    ["Trek Roscoe 7 / 8 / 9", "M-Bike Shop"],
    ["Trek Fuel EX", "M-Bike Shop"],
    ["Specialized Stumpjumper", "Ciklo Centar"],
    ["Scott Genius", "Planet Bike"],
    ["Giant Trance / Trance X", "Lokalni dileri / po narudžbi"],
    ["Cube Stereo 120 / 140 / 150", "M-Bike Shop (po narudžbi/zalihi)"],
  ] },
  { group: "Enduro, Downhill i E-MTB", bikes: [
    ["Trek Slash", "M-Bike Shop (po narudžbi)"],
    ["Specialized Enduro / Status", "Ciklo Centar (po narudžbi)"],
    ["Scott Ransom", "Planet Bike (po narudžbi)"],
    ["Trek Session / Specialized Demo", "Specijalizovana narudžba"],
    ["Specialized Turbo Levo (E-MTB)", "Ciklo Centar"],
    ["Trek Rail / Fuel EXe (E-MTB)", "M-Bike Shop"],
    ["Cube Stereo Hybrid (E-MTB)", "M-Bike Shop (po narudžbi/zalihi)"],
  ] },
];
