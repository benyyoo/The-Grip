import { useState } from "react";
import { useContent } from "../store/ContentContext";
import type { Post } from "../types";
import styles from "./Blog.module.css";

type Filter = "sve" | "vijest" | "event";

const FILTERS: [string, Filter][] = [
  ["Sve", "sve"],
  ["Vijesti", "vijest"],
  ["Eventi", "event"],
];

export function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}.` : iso;
}

function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function PostCard({ post }: { post: Post }) {
  const [open, setOpen] = useState(false);
  const long = post.body.length > 220;
  const text = open || !long ? post.body : post.body.slice(0, 220).trimEnd() + "…";
  const upcoming = post.kind === "event" && post.eventDate >= todayIso();

  return (
    <article className={styles.card}>
      <div className={styles.meta}>
        <span className={`tag ${post.kind === "event" ? "Intermediate" : "Beginner"}`}>
          {post.kind === "event" ? "Event" : "Vijest"}
        </span>
        {post.kind === "event" && (
          <span className="tag">{upcoming ? "Uskoro" : "Završen"}</span>
        )}
        <span className={styles.date}>{formatDate(post.date)}</span>
      </div>
      <h3>{post.title}</h3>
      {post.kind === "event" && (post.eventDate || post.location) && (
        <p className={styles.when}>
          {post.eventDate && <strong>{formatDate(post.eventDate)}</strong>}
          {post.eventDate && post.location && " · "}
          {post.location}
        </p>
      )}
      <p className={styles.body}>{text}</p>
      {long && (
        <button
          type="button"
          className={styles.more}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Prikaži manje" : "Pročitaj više"}
        </button>
      )}
    </article>
  );
}

export default function Blog() {
  const { content } = useContent();
  const [filter, setFilter] = useState<Filter>("sve");

  const posts = content.posts
    .filter((p) => filter === "sve" || p.kind === filter)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section id="blog" className="section">
      <div className="container">
        <h2 className="section-title">
          Blog i <span>eventi</span>
        </h2>
        <p className="lead">
          Vijesti sa staza, najave vožnji i evenata. Objave dodaju administratori.
        </p>
        <div className="filter-bar-plain">
          {FILTERS.map(([label, f]) => (
            <button
              key={f}
              type="button"
              className={filter === f ? "chip active" : "chip"}
              onClick={() => setFilter(f)}
            >
              {label}
            </button>
          ))}
        </div>
        {posts.length === 0 ? (
          <p className="missing">Još nema objava u ovoj kategoriji.</p>
        ) : (
          <div className={styles.grid}>
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
