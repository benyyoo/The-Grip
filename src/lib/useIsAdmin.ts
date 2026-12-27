import { useEffect, useState } from "react";
import { db } from "./supabase";

export function useIsAdmin(): boolean {
  const [adminId, setAdminId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    db.from("profiles").select("role").eq("id", userId).single()
      .then(({ data }) => {
        if (active) setAdminId(data?.role === "admin" ? userId : null);
      });
    return () => { active = false; };
  }, [userId]);

  return userId !== null && adminId === userId;
}
