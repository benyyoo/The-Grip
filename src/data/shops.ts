import type { Shop } from "../types";

export const SHOPS: Omit<Shop, "id">[] = [
  {
    name: "Spartan Sport",
    address: "Džemala Bijedića 162, 71000 Sarajevo",
    phone: "+387 33 868 580",
    desc: "Sportska prodavnica; kontakt i informacije o ponudi dostupni su na službenoj web-stranici.",
    url: "https://spartansport.ba/",
    urlLabel: "spartansport.ba",
  },
  {
    name: "Jabih Capriolo",
    address: "",
    phone: "051 456 030",
    desc: "Prodajno mjesto za Capriolo bicikle; aktuelna ponuda dostupna je na web-stranici.",
    url: "https://jabihcapriolo.com/mtb-bicikli",
    urlLabel: "jabihcapriolo.com",
  },
  {
    name: "M-Bike Shop",
    address: "Dzemala Bijedica St bb, Sarajevo 71000",
    phone: "033 465-354",
    desc: "Prodavnica bicikala i opreme; lokacije i kontakt dostupni su na web-stranici.",
    url: "https://www.m-bikeshop.com/prodajna-mjesta/",
    urlLabel: "m-bikeshop.com",
  },
  {
    name: "Evolution Bike Service",
    address: "Riste Anđića 20, 71123",
    phone: "066 902-418",
    desc: "Biciklistički servis; informacije o lokaciji dostupne su putem Trailforks profila.",
    url: "https://trailforks.com/directory/16751",
    urlLabel: "Trailforks",
  },
];
