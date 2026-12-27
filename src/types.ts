export type RouteLevel =
  | "Beginner"
  | "Intermediate"
  | "Hard"
  | "Park"
  | "Unknown";

export type LevelFilter = "Sve" | "Beginner" | "Intermediate" | "Hard" | "Park";

export type Coord = [number, number];

export type RouteItem = {
  id: string;
  name: string;
  area: string;
  lvl: RouteLevel;
  km?: number;
  up?: number;
  down?: number;
  note: string;
  pos: Coord;
  src: string;
};

export type MountItem = [string, number, number];

export type BudgetTier = 0 | 500 | 1000 | 2000 | 3000 | 5000;

export type Bike = {
  id: string;
  shop: string;
  name: string;
  price: string;
  old?: string;
  tier: Exclude<BudgetTier, 0>;
  type: string;
  spec: Record<string, string>;
};

export type GearPriority = 1 | 2 | 3;

export type GearModel = {
  name: string;
  shop: string;
  price?: string;
};

export type GearItem = {
  id: string;
  grp: string;
  cat: string;
  prio: GearPriority;
  sum: string;
  look: string[];
  mistake: string;
  models?: GearModel[];
};

export type Shop = {
  id: string;
  name: string;
  address: string;
  phone: string;
  desc: string;
  url: string;
  urlLabel: string;
};

export type PostKind = "vijest" | "event";

export type Post = {
  id: string;
  kind: PostKind;
  title: string;
  date: string; // YYYY-MM-DD, datum objave
  eventDate: string; // YYYY-MM-DD, samo za evente (može biti prazno)
  location: string;
  body: string;
};

export type Content = {
  bikes: Bike[];
  gear: GearItem[];
  shops: Shop[];
  posts: Post[];
};

export type GpxStore = Record<string, Coord[]>;

export type MapState = {
  centerLat: number;
  centerLon: number;
  zoom: number;
};

export type ModalItem =
  | { kind: "bike"; bike: Bike }
  | { kind: "gear"; gear: GearItem }
  | null;