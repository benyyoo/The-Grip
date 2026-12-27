import { useMemo, useState } from "react";
import { CATALOG } from "../data/catalogBikes";
import { useContent } from "../store/ContentContext";
import { useBikePhoto } from "../lib/bikePhotos";
import { parsePriceKM } from "../store/ContentContext";
import type { Bike } from "../types";

const GUIDE_BIKES: Bike[] = CATALOG.flatMap(({ group, bikes }) =>
  bikes.map(([name, where]) => ({
    id: `vodic-${name}`,
    shop: where,
    name,
    price: "Cijena na upit",
    tier: 0 as Bike["tier"],
    type: group,
    spec: { Izvor: "MTB vodič" },
  }))
);

type BikesSectionProps = {
  onOpenBike: (bike: Bike) => void;
};

type PriceRange = "" | "under600" | "600to1200" | "1200to2000" | "2000to3000" | "over3000" | "unknown";
type SortOption = "" | "priceAsc" | "priceDesc" | "name" | "shop" | "brand" | "type";

function getBrand(name: string): string {
  const knownBrands = [
    "Specialized", "Capriolo", "Giant", "Trek", "Scott", "Cube",
    "Orbea", "Ghost", "Liv", "Polar", "Dakota", "C-PRO",
  ];
  const match = knownBrands.find((brand) =>
    name.toLowerCase().startsWith(brand.toLowerCase())
  );
  return match ?? name.trim().split(/\s+/)[0] ?? "";
}

export default function BikesSection({ onOpenBike }: BikesSectionProps) {
  const photo = useBikePhoto();
  const { content } = useContent();
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [sort, setSort] = useState<SortOption>("");
  const [priceRange, setPriceRange] = useState<PriceRange>("");
  const [bikeType, setBikeType] = useState("");
  const [selectedShops, setSelectedShops] = useState<string[]>([]);

  const allBikes = useMemo(() => [...content.bikes, ...GUIDE_BIKES], [content.bikes]);
  const brands = useMemo(
    () => [...new Set(allBikes.map((bike) => getBrand(bike.name)).filter(Boolean))].sort((a, b) => a.localeCompare(b, "bs")),
    [allBikes]
  );
  const bikeTypes = useMemo(
    () => [...new Set(allBikes.map((bike) => bike.type).filter(Boolean))].sort((a, b) => a.localeCompare(b, "bs")),
    [allBikes]
  );
  const shops = useMemo(
    () => [...new Set(allBikes.map((bike) => bike.shop).filter(Boolean))].sort((a, b) => a.localeCompare(b, "bs")),
    [allBikes]
  );

  const toggleShop = (shop: string) => {
    setSelectedShops((current) =>
      current.includes(shop)
        ? current.filter((item) => item !== shop)
        : [...current, shop]
    );
  };

  const resetFilters = () => {  
    setQuery("");
    setBrand("");
    setSort("");
    setPriceRange("");
    setBikeType("");
    setSelectedShops([]);
  };

  const visibleBikes = useMemo(() => {
    const filtered = allBikes.filter((bike) => {
      const price = parsePriceKM(bike.price);
      const matchesBrand = !brand || getBrand(bike.name) === brand;
      const matchesQuery =
        !query.trim() ||
        `${bike.name} ${bike.shop} ${bike.type}`.toLowerCase().includes(query.trim().toLowerCase());
      const matchesType = !bikeType || bike.type === bikeType;
      const matchesShop =
        selectedShops.length === 0 ||
        selectedShops.some((shop) => bike.shop === shop);
      let matchesPrice = true;
      if (priceRange === "unknown") matchesPrice = price === null;
      else if (priceRange === "under600") matchesPrice = price !== null && price < 600;
      else if (priceRange === "600to1200") matchesPrice = price !== null && price >= 600 && price < 1200;
      else if (priceRange === "1200to2000") matchesPrice = price !== null && price >= 1200 && price < 2000;
      else if (priceRange === "2000to3000") matchesPrice = price !== null && price >= 2000 && price <= 3000;
      else if (priceRange === "over3000") matchesPrice = price !== null && price > 3000;

      return matchesBrand && matchesQuery && matchesType && matchesShop && matchesPrice;
    });

    const brandName = (bike: Bike) => getBrand(bike.name).toLocaleLowerCase("bs");
    return filtered.sort((a, b) => {
      if (sort === "priceAsc" || sort === "priceDesc") {
        const aPrice = parsePriceKM(a.price);
        const bPrice = parsePriceKM(b.price);
        if (aPrice === null && bPrice === null) return a.name.localeCompare(b.name, "bs");
        if (aPrice === null) return 1;
        if (bPrice === null) return -1;
        return (aPrice - bPrice) * (sort === "priceAsc" ? 1 : -1);
      }
      if (sort === "name") return a.name.localeCompare(b.name, "bs");
      if (sort === "shop") return a.shop.localeCompare(b.shop, "bs") || a.name.localeCompare(b.name, "bs");
      if (sort === "brand") return brandName(a).localeCompare(brandName(b), "bs") || a.name.localeCompare(b.name, "bs");
      if (sort === "type") return a.type.localeCompare(b.type, "bs") || a.name.localeCompare(b.name, "bs");
      return 0;
    });
  }, [allBikes, brand, query, bikeType, selectedShops, priceRange, sort]);
  const hasActiveFilters =
  !!query || !!brand || !!sort || !!priceRange ||
  !!bikeType || selectedShops.length > 0;
  return (
    <section id="bicikli" className="section">
      <div className="container">
        <h2 className="section-title">
          Bicikli i <span>cijene</span>
        </h2>
        <p className="lead">
          Stvarne cijene sa web stranica prodavnica (očitano 6.12.2026). Klikni
          bicikl za sve podatke koje prodavnica navodi. Cijene i zalihe se
          mijenjaju, potvrdi u prodavnici.
        </p>

        <div className="bike-filter-panel">
        <div className="pills bike-filter-controls">
  <input
    className="nice"
    type="search"
    placeholder="Pretraži model ili prodavnicu"
    aria-label="Pretraži model ili prodavnicu"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
  />

  <select
    className="nice"
    aria-label="Filtriraj po brendu"
    value={brand}
    onChange={(e) => setBrand(e.target.value)}
  >
    <option value="">Svi brendovi</option>
    {brands.map((item) => (
      <option key={item} value={item}>{item}</option>
    ))}
  </select>

  <select
    className="nice"
    aria-label="Filtriraj po tipu bicikla"
    value={bikeType}
    onChange={(e) => setBikeType(e.target.value)}
  >
    <option value="">Svi tipovi bicikla</option>
    {bikeTypes.map((item) => (
      <option key={item} value={item}>{item}</option>
    ))}
  </select>

  <select
    className="nice"
    aria-label="Filtriraj po cijeni"
    value={priceRange}
    onChange={(e) => setPriceRange(e.target.value as PriceRange)}
  >
    <option value="">Sve cijene</option>
    <option value="under600">Ispod 600 KM</option>
    <option value="600to1200">600–1.200 KM</option>
    <option value="1200to2000">1.200–2.000 KM</option>
    <option value="2000to3000">2.000–3.000 KM</option>
    <option value="over3000">Preko 3.000 KM</option>
    <option value="unknown">Cijena na upit</option>
  </select>

  <select
    className="nice"
    aria-label="Sortiraj bicikle"
    value={sort}
    onChange={(e) => setSort(e.target.value as SortOption)}
  >
    <option value="">Zadani redoslijed</option>
    <option value="priceAsc">Cijena: najniža prvo</option>
    <option value="priceDesc">Cijena: najviša prvo</option>
    <option value="name">Naziv: A–Ž</option>
    <option value="shop">Prodavnica: A–Ž</option>
    <option value="brand">Brend: A–Ž</option>
    <option value="type">Tip bicikla: A–Ž</option>
  </select>

  { }
  <details className="shop-dropdown">
    <summary className="nice shop-dropdown-trigger">
      <span>
        Prodavnica
        {selectedShops.length > 0 && (
          <span className="shop-selected-count">
            {" "}({selectedShops.length})
          </span>
        )}
      </span>
      <span className="dropdown-chevron" aria-hidden="true">▾</span>
    </summary>

    <div className="shop-dropdown-menu">
      <div className="shop-dropdown-heading">
        <span>Odaberi prodavnice</span>
        {selectedShops.length > 0 && (
          <button
            type="button"
            className="shop-clear"
            onClick={() => setSelectedShops([])}
          >
            Očisti
          </button>
        )}
      </div>

      {shops.map((shop) => (
        <label className="shop-check" key={shop}>
          <input
            type="checkbox"
            checked={selectedShops.includes(shop)}
            onChange={() => toggleShop(shop)}
          />
          <span>{shop}</span>
        </label>
      ))}
    </div>
  </details>
</div>


          <div className="filter-footer">
            <span className="filter-count">Prikazano: {visibleBikes.length} / {allBikes.length} bicikala</span>
            {hasActiveFilters && (
              <button type="button" className="btn ghost compact" onClick={resetFilters}>
                Poništi filtere
              </button>
            )}
          </div>
        </div>

        <div className="card-grid">
          {visibleBikes.length === 0 && (
            <p className="missing">Nema bicikala koji odgovaraju odabranim filterima.</p>
          )}
          {visibleBikes.map((bike) => (
            <button
              key={bike.id}
              type="button"
              className="bike"
              onClick={() => onOpenBike(bike)}
            >
              {photo(bike.name) ? (
                <img className="bike-img" src={photo(bike.name)} alt={bike.name} loading="lazy" />
              ) : (
                <span className="bike-img bike-img-missing">Slika uskoro</span>
              )}
              <span className="shop">{bike.shop}</span>
              <h3>{bike.name}</h3>
              <span className="bike-type">{bike.type}</span>
              <span className="price">
                {bike.price}
                {bike.old && <span className="old-price">{bike.old}</span>}
              </span>
              <span className="card-more">Specifikacije →</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
