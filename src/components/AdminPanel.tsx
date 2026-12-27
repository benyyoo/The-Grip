import { useState } from "react";
import { db } from "../lib/supabase";
import BikesEditor from "./admin/BikesEditor";
import DataTools from "./admin/DataTools";
import GearEditor from "./admin/GearEditor";
import PostsEditor from "./admin/PostsEditor";
import ShopsEditor from "./admin/ShopsEditor";
import Events from "./Events";
import Roles from "./Roles";
import Inbox from "./admin/Inbox";
import styles from "./admin/Admin.module.css";

type Tab = "bikes" | "gear" | "shops" | "posts" | "data" | "manage";

const TABS: [string, Tab][] = [
  ["Bicikli", "bikes"],
  ["Oprema", "gear"],
  ["Dućani", "shops"],
  ["Blog i eventi", "posts"],
  ["Podaci", "data"],
  ["Uloge i poruke", "manage"],
];

export default function AdminPanel({ isAdmin }: { isAdmin: boolean }) {
  const [tab, setTab] = useState<Tab>("bikes");

  if (!isAdmin)
    return (
      <section className="section">
        <div className="container">
          <p>Prijavi se admin nalogom (dugme za prijavu u zaglavlju).</p>
        </div>
      </section>
    );

  return (
    <section className="section">
      <div className={`container ${styles.wrap}`}>
        <div className={styles.top}>
          <h2 className="section-title">
            Admin <span>panel</span>
          </h2>
          <button type="button" className="btn compact ghost" onClick={() => void db.auth.signOut()}>
            Odjava
          </button>
        </div>
        <div className={styles.tabs}>
          {TABS.map(([label, t]) => (
            <button
              key={t}
              type="button"
              className={tab === t ? "chip active" : "chip"}
              onClick={() => setTab(t)}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "bikes" && <BikesEditor />}
        {tab === "gear" && <GearEditor />}
        {tab === "shops" && <ShopsEditor />}
        {tab === "posts" && <PostsEditor />}
        {tab === "data" && <DataTools />}
        {tab === "manage" && (
          <>
            <Roles />
            <Inbox />
            <Events admin />
          </>
        )}
      </div>
    </section>
  );
}
