import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { BIKES } from "../data/bikes";
import { GEAR } from "../data/gear";
import { POSTS } from "../data/posts";
import { SHOPS } from "../data/shops";
import type {
  Bike,
  Content,
  GearItem,
  GearPriority,
  Post,
  Shop,
} from "../types";

const KEY = "staza.content.v1";

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

// "1.858,35 KM" -> 1858.35
export function parsePriceKM(price: string): number | null {
  const m = price.match(/[\d.,]+/);
  if (!m) return null;
  const n = parseFloat(m[0].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export function tierFromPrice(price: string, fallback: Bike["tier"] = 5000) {
  const n = parsePriceKM(price);
  if (n === null) return fallback;
  if (n <= 600) return 500;
  if (n <= 1200) return 1000;
  if (n <= 2000) return 2000;
  if (n <= 3000) return 3000;
  return 5000;
}

const str = (v: unknown, d = ""): string => (typeof v === "string" ? v : d);

function normBike(x: unknown, i: number): Bike | null {
  if (typeof x !== "object" || x === null) return null;
  const o = x as Record<string, unknown>;
  const name = str(o.name).trim();
  if (!name) return null;
  const spec: Record<string, string> = {};
  if (typeof o.spec === "object" && o.spec !== null) {
    for (const [k, v] of Object.entries(o.spec as Record<string, unknown>)) {
      spec[k] = String(v);
    }
  }
  const price = str(o.price).trim();
  return {
    id: str(o.id) || `b-${i}`,
    shop: str(o.shop),
    name,
    price,
    old: str(o.old).trim() || undefined,
    tier: tierFromPrice(price, 5000),
    type: str(o.type),
    spec,
  };
}

function normGear(x: unknown, i: number): GearItem | null {
  if (typeof x !== "object" || x === null) return null;
  const o = x as Record<string, unknown>;
  const cat = str(o.cat).trim();
  if (!cat) return null;
  const prio = [1, 2, 3].includes(Number(o.prio)) ? Number(o.prio) : 3;
  const models = Array.isArray(o.models)
    ? o.models
        .map((m) => {
          const r = (m ?? {}) as Record<string, unknown>;
          const name = str(r.name).trim();
          return name
            ? {
                name,
                shop: str(r.shop),
                price: str(r.price).trim() || undefined,
              }
            : null;
        })
        .filter((m): m is NonNullable<typeof m> => m !== null)
    : [];
  return {
    id: str(o.id) || `g-${i}`,
    grp: str(o.grp),
    cat,
    prio: prio as GearPriority,
    sum: str(o.sum),
    look: Array.isArray(o.look) ? o.look.map((l) => String(l)) : [],
    mistake: str(o.mistake),
    models: models.length > 0 ? models : undefined,
  };
}

function normShop(x: unknown, i: number): Shop | null {
  if (typeof x !== "object" || x === null) return null;
  const o = x as Record<string, unknown>;
  const name = str(o.name).trim();
  if (!name) return null;
  return {
    id: str(o.id) || `s-${i}`,
    name,
    address: str(o.address),
    phone: str(o.phone),
    desc: str(o.desc),
    url: str(o.url),
    urlLabel: str(o.urlLabel),
  };
}

function normPost(x: unknown, i: number): Post | null {
  if (typeof x !== "object" || x === null) return null;
  const o = x as Record<string, unknown>;
  const title = str(o.title).trim();
  if (!title) return null;
  return {
    id: str(o.id) || `p-${i}`,
    kind: o.kind === "event" ? "event" : "vijest",
    title,
    date: str(o.date),
    eventDate: str(o.eventDate),
    location: str(o.location),
    body: str(o.body),
  };
}

function list<T>(
  v: unknown,
  fn: (x: unknown, i: number) => T | null,
  fallback: T[]
): T[] {
  if (!Array.isArray(v)) return fallback;
  return v.map(fn).filter((x): x is T => x !== null);
}

function defaults(): Content {
  return {
    bikes: BIKES.map((b, i) => normBike(b, i) as Bike),
    gear: GEAR.map((g, i) => normGear(g, i) as GearItem),
    shops: SHOPS.map((s, i) => normShop({ ...s, id: `s-${i}` }, i) as Shop),
    posts: POSTS.map((p, i) => normPost({ ...p, id: `p-${i}` }, i) as Post),
  };
}

function normalize(raw: unknown): Content {
  const d = defaults();
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    bikes: list(o.bikes, normBike, d.bikes),
    gear: list(o.gear, normGear, d.gear),
    shops: list(o.shops, normShop, d.shops),
    posts: list(o.posts, normPost, d.posts),
  };
}

function load(): Content {
  try {
    const raw = localStorage.getItem(KEY);

    if (raw) {
      const saved = normalize(JSON.parse(raw));

      const migrationKey = "staza.shops.source.v1";

      if (!localStorage.getItem(migrationKey)) {
        localStorage.setItem(migrationKey, "1");

        return {
  ...saved,
  shops: defaults().shops,
};
      }

      return saved;
    }
  } catch {

  }

  return defaults();
}

type Collection = keyof Content;

type ContentApi = {
  content: Content;
  save: <K extends Collection>(key: K, item: Content[K][number]) => void;
  remove: (key: Collection, id: string) => void;
  reset: () => void;
  exportJson: () => string;
  importJson: (text: string) => string | null;
};

const Ctx = createContext<ContentApi | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(content));
    } catch {
      // puna pohrana ili privatni prozor: izmjene važe samo dok je stranica otvorena
    }
  }, [content]);

  const save = useCallback<ContentApi["save"]>((key, item) => {
    setContent((prev) => {
      const items = prev[key] as { id: string }[];
      const exists = items.some((x) => x.id === item.id);
      const next = exists
        ? items.map((x) => (x.id === item.id ? item : x))
        : [item, ...items];
      return { ...prev, [key]: next };
    });
  }, []);

  const remove = useCallback((key: Collection, id: string) => {
    setContent((prev) => ({
      ...prev,
      [key]: (prev[key] as { id: string }[]).filter((x) => x.id !== id),
    }));
  }, []);

  const reset = useCallback(() => setContent(defaults()), []);

  const exportJson = useCallback(
    () => JSON.stringify(content, null, 2),
    [content]
  );

  const importJson = useCallback((text: string): string | null => {
    try {
      const parsed: unknown = JSON.parse(text);
      if (typeof parsed !== "object" || parsed === null) {
        return "Datoteka nije ispravan JSON sa podacima stranice.";
      }
      setContent(normalize(parsed));
      return null;
    } catch {
      return "Datoteka nije ispravan JSON.";
    }
  }, []);

  const api = useMemo(
    () => ({ content, save, remove, reset, exportJson, importJson }),
    [content, save, remove, reset, exportJson, importJson]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useContent(): ContentApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useContent mora biti unutar ContentProvider");
  return v;
}
